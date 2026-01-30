import { GoogleGenAI, Type, SchemaType } from "@google/genai";
import { Order, ReconciliationRecord, TrafficAlert } from "../types";

// Initialize Gemini Client
// NOTE: The API key is injected via process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Module 1: Analyze Document Image (OCR)
 * Uses gemini-3-pro-preview for high reasoning capabilities on images.
 */
export const analyzeOrderDocument = async (base64Image: string): Promise<Partial<Order>> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png', // Assuming PNG/JPEG from upload
              data: base64Image
            }
          },
          {
            text: `Extract logistics order details from this image. Return a JSON object.
            Fields required: customerName, address, items, quantity (number), weight (string), deliveryTimeWindow.
            Also provide a 'confidenceScore' (0-100) based on legibility.
            If a field is missing, use null or empty string.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            customerName: { type: Type.STRING },
            address: { type: Type.STRING },
            items: { type: Type.STRING },
            quantity: { type: Type.NUMBER },
            weight: { type: Type.STRING },
            deliveryTimeWindow: { type: Type.STRING },
            confidenceScore: { type: Type.NUMBER }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    return JSON.parse(text);
  } catch (error) {
    console.error("OCR Error:", error);
    throw error;
  }
};

/**
 * Module 1 & 2: Verify Address using Google Maps Grounding
 * Uses gemini-2.5-flash with googleMaps tool.
 */
export const verifyAddressWithMaps = async (address: string): Promise<{ valid: boolean; formattedAddress?: string; details?: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Verify if this address exists in Hong Kong: "${address}".
      If it exists, provide the official formatted address and any location notes (e.g., is it a commercial building?).
      If it does not exist or is vague, explain why.`,
      config: {
        tools: [{ googleMaps: {} }],
      }
    });

    // Grounding returns text + chunks. We parse the text for the user.
    const text = response.text || "Could not verify address.";
    
    // Simple heuristic for demo: if text contains "found" or "exists" or gives a specific location, assume valid.
    const valid = !text.toLowerCase().includes("cannot find") && !text.toLowerCase().includes("does not exist");

    return {
      valid,
      details: text,
      // In a real app, we would parse groundingChunks for precise lat/lng
    };
  } catch (error) {
    console.error("Maps Grounding Error:", error);
    return { valid: false, details: "Verification service unavailable." };
  }
};

/**
 * Module 2: Check Traffic/News using Google Search Grounding
 * Uses gemini-2.5-flash with googleSearch tool.
 */
export const checkTrafficConditions = async (district: string): Promise<TrafficAlert> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `What are the current traffic conditions or major road incidents in ${district}, Hong Kong right now? 
      Focus on logistics impacts (tunnel jams, accidents). Summarize in one sentence.`,
      config: {
        tools: [{ googleSearch: {} }],
      }
    });

    const summary = response.text || "No traffic data available.";
    const severity = summary.toLowerCase().includes("accident") || summary.toLowerCase().includes("severe") ? 'high' : 'low';

    return {
      summary,
      severity,
      source: 'Google Search Grounding'
    };
  } catch (error) {
    console.error("Search Grounding Error:", error);
    return { summary: "Unable to fetch traffic data.", severity: "low", source: "System" };
  }
};

/**
 * Module 2: Optimize Routes (Simulation)
 * Uses gemini-2.5-flash to logically assign orders.
 */
export const optimizeRoutePlan = async (orders: Order[], drivers: any[]): Promise<any> => {
  try {
    // We send a simplified JSON of orders and drivers to Gemini to solve the VRP logically.
    const promptData = {
      orders: orders.map(o => ({ id: o.id, address: o.address, weight: o.weight })),
      drivers: drivers.map(d => ({ id: d.id, name: d.name, capacity: d.maxLoad }))
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a logistics dispatcher. Assign these orders to drivers to minimize travel time.
      Group nearby addresses if possible (infer from address text).
      Do not exceed driver capacity (assume weight is in kg).
      Return a JSON object with a 'routes' array. Each route has 'driverId' and 'stops' (array of orderIds).
      
      Data: ${JSON.stringify(promptData)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            routes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  driverId: { type: Type.STRING },
                  stops: { type: Type.ARRAY, items: { type: Type.STRING } },
                  reasoning: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    return text ? JSON.parse(text) : { routes: [] };
  } catch (error) {
    console.error("Route Optimization Error:", error);
    return { routes: [] };
  }
};

/**
 * Module 3: Reconcile Data
 * Uses gemini-2.5-flash to compare datasets.
 */
export const reconcileDatasets = async (clientCsv: string, internalJson: any[]): Promise<ReconciliationRecord[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Compare these two datasets. 
      Dataset A (Client CSV content):
      ${clientCsv}

      Dataset B (Internal System Data):
      ${JSON.stringify(internalJson)}

      Identify matches based on Invoice Number (preferred) or loosely on Date/Amount.
      Return a JSON array of results.
      Each item should have: invoiceNo, status ('Matched' | 'Discrepancy' | 'Missing'), internalRecord (if found), and notes (explaining discrepancy).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              invoiceNo: { type: Type.STRING },
              date: { type: Type.STRING },
              amount: { type: Type.NUMBER },
              status: { type: Type.STRING, enum: ['Matched', 'Discrepancy', 'Missing'] },
              notes: { type: Type.STRING },
              internalRecord: {
                type: Type.OBJECT,
                properties: {
                  invoiceNo: { type: Type.STRING },
                  amount: { type: Type.NUMBER },
                  date: { type: Type.STRING }
                },
                nullable: true
              }
            }
          }
        }
      }
    });

    const text = response.text;
    return text ? JSON.parse(text) : [];
  } catch (error) {
    console.error("Reconciliation Error:", error);
    throw error;
  }
};
