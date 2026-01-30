import { supabase } from './supabase';
import { Order, ReconciliationRecord, OrderStatus } from '../types';

// --- Order Services ---

export const saveOrder = async (order: Order) => {
  try {
    // Map CamelCase to SnakeCase for DB
    const dbOrder = {
      id: order.id,
      customer_name: order.customerName,
      address: order.address,
      items: order.items,
      quantity: order.quantity,
      weight: order.weight,
      status: order.status,
      confidence_score: order.confidenceScore,
      delivery_time_window: order.deliveryTimeWindow,
      verified_address: order.verifiedAddress,
      assigned_driver_id: order.assignedDriverId,
      lat: order.lat,
      lng: order.lng,
      image_url: order.imageUrl
    };

    const { data, error } = await supabase
      .from('orders')
      .insert(dbOrder)
      .select()
      .single();

    if (error) throw error;
    return data.id;
  } catch (error) {
    console.error("Error adding document: ", error);
    throw error;
  }
};

export const fetchOrders = async (): Promise<Order[]> => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Map SnakeCase to CamelCase for App
    return (data || []).map((doc: any) => ({
      id: doc.id,
      customerName: doc.customer_name,
      address: doc.address,
      items: doc.items,
      quantity: doc.quantity,
      weight: doc.weight,
      status: doc.status as OrderStatus,
      confidenceScore: doc.confidence_score,
      deliveryTimeWindow: doc.delivery_time_window,
      verifiedAddress: doc.verified_address,
      assignedDriverId: doc.assigned_driver_id,
      lat: doc.lat,
      lng: doc.lng,
      imageUrl: doc.image_url
    } as Order));
  } catch (error) {
    console.error("Error fetching documents: ", error);
    return [];
  }
};

export const updateOrderStatus = async (orderId: string, status: string) => {
  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId);
  
  if (error) throw error;
};

// --- Storage Services ---

export const uploadOrderImage = async (file: File): Promise<string> => {
  const fileName = `${Date.now()}_${file.name}`;
  const { data, error } = await supabase.storage
    .from('order-images')
    .upload(fileName, file);

  if (error) throw error;

  const { data: { publicUrl } } = supabase.storage
    .from('order-images')
    .getPublicUrl(fileName);

  return publicUrl;
};

// --- Reconciliation Services ---

export const saveReconciliationResults = async (batchId: string, results: ReconciliationRecord[]) => {
  try {
    const dbRecords = results.map(rec => ({
      batch_id: batchId,
      invoice_no: rec.invoiceNo,
      date: rec.date,
      amount: rec.amount,
      status: rec.status,
      notes: rec.notes,
      internal_record: rec.internalRecord
    }));

    const { error } = await supabase
      .from('reconciliations')
      .insert(dbRecords);

    if (error) throw error;
  } catch (error) {
    console.error("Error saving reconciliation: ", error);
    throw error;
  }
};
