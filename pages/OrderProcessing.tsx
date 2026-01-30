import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, FileUpload, Input } from '../components/UI';
import { Order, OrderStatus } from '../types';
import { analyzeOrderDocument, verifyAddressWithMaps } from '../services/geminiService';
import { saveOrder, fetchOrders, uploadOrderImage } from '../services/dataService';
import { Upload, CheckCircle, AlertTriangle, MapPin, FileText, Plus, RefreshCw } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export const OrderProcessing: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    const data = await fetchOrders();
    // Sort by most recent
    setOrders(data.sort((a, b) => (b.id > a.id ? 1 : -1)));
  };

  const handleFileUpload = async (file: File) => {
    setIsAnalyzing(true);
    try {
      // 1. Upload to Firebase Storage
      const imageUrl = await uploadOrderImage(file);
      
      // 2. Convert to base64 for Gemini (Optimization: could use URL with Gemini 1.5 but keeping existing flow for now)
      // We still need base64 for the current geminiService implementation or we update it.
      // For speed, let's keep the existing base64 logic for Gemini but save the URL to Firestore.
      const base64 = await fileToBase64(file);
      
      // 3. AI Analysis
      const extractedData = await analyzeOrderDocument(base64);
      
      const newOrder: Order = {
        id: `ORD-${Date.now().toString().slice(-5)}`,
        customerName: extractedData.customerName || "Unknown",
        address: extractedData.address || "",
        items: extractedData.items || "",
        quantity: extractedData.quantity || 1,
        weight: extractedData.weight || "1kg",
        status: OrderStatus.Pending,
        confidenceScore: extractedData.confidenceScore,
        deliveryTimeWindow: extractedData.deliveryTimeWindow,
        imageUrl: imageUrl 
      };

      // 4. Save to Firestore
      const docId = await saveOrder(newOrder);
      
      // 5. Update UI
      setOrders(prev => [{...newOrder, id: docId}, ...prev]);
    } catch (error) {
      console.error(error);
      alert("Failed to process document. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Convert file to Base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = reader.result as string;
        resolve(res.split(',')[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleVerifyAddress = async (orderId: string, address: string) => {
    setVerifyingId(orderId);
    const result = await verifyAddressWithMaps(address);
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, verifiedAddress: result.valid };
      }
      return o;
    }));
    setVerifyingId(null);
    if (!result.valid) {
      alert(`Address Issue: ${result.details}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t('orders.title')}</h2>
          <p className="text-slate-500 mt-1">{t('orders.subtitle')}</p>
        </div>
        <Button variant="primary" className="shadow-md shadow-indigo-200">
          <Plus className="w-4 h-4 mr-2" /> {t('orders.btn.create')}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upload Area */}
        <div className="lg:col-span-1 space-y-6">
          <Card title={t('orders.card.intake')}>
            <div className="space-y-5">
               <FileUpload onFileSelect={handleFileUpload} accept="image/*" label={t('orders.upload.label')} />
               
               <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-100/60">
                 <h4 className="text-sm font-semibold text-indigo-900 mb-2 flex items-center">
                   <FileText className="w-4 h-4 mr-2" /> {t('orders.ai.title')}
                 </h4>
                 <ul className="text-xs text-indigo-800 space-y-1.5 list-disc pl-4">
                   <li>{t('orders.ai.ocr')}</li>
                   <li>{t('orders.ai.handwriting')}</li>
                   <li>{t('orders.ai.extraction')}</li>
                 </ul>
               </div>

               {isAnalyzing && (
                 <div className="flex items-center justify-center p-4 bg-white border border-indigo-100 shadow-sm rounded-lg text-indigo-600 animate-pulse">
                   <RefreshCw className="w-5 h-5 mr-3 animate-spin" />
                   <span className="font-medium text-sm">{t('orders.analyzing')}</span>
                 </div>
               )}
            </div>
          </Card>
        </div>

        {/* Order List */}
        <Card className="lg:col-span-2 p-0 !overflow-hidden" title={t('orders.list.title')}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('orders.col.id')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('orders.col.customer')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('orders.col.cargo')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('orders.col.status')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('orders.col.score')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">{t('orders.col.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center text-slate-400 bg-slate-50/30">
                      <div className="flex flex-col items-center justify-center">
                        <FileText className="w-12 h-12 mb-4 text-slate-300" />
                        <p className="font-medium text-slate-600">{t('orders.empty')}</p>
                        <p className="text-sm mt-1">{t('orders.empty.sub')}</p>
                      </div>
                    </td>
                  </tr>
                )}
                {orders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 font-medium text-indigo-600 whitespace-nowrap font-mono text-sm">{order.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 text-sm">{order.customerName}</div>
                      <div className="text-xs text-slate-500 truncate max-w-[180px] flex items-center mt-1">
                        <MapPin className="w-3 h-3 mr-1 flex-shrink-0 text-slate-400" /> {order.address}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      <div>{order.quantity}x <span className="text-slate-300 mx-1">|</span> {order.weight}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{order.items}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={order.status === OrderStatus.Pending ? 'warning' : 'success'}>
                        {t(`status.${order.status}`)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      {order.confidenceScore && (
                        <div className="flex items-center">
                          <div className={`h-1.5 w-16 rounded-full mr-2 bg-slate-100 overflow-hidden`}>
                            <div 
                              className={`h-full rounded-full ${order.confidenceScore > 80 ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                              style={{ width: `${order.confidenceScore}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-slate-600">{order.confidenceScore}%</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="outline" 
                          className="!p-2 !rounded-full border-slate-200 hover:border-indigo-300 hover:text-indigo-600" 
                          title="Verify Address"
                          isLoading={verifyingId === order.id}
                          onClick={() => handleVerifyAddress(order.id, order.address)}
                        >
                          <MapPin className={`w-4 h-4 ${order.verifiedAddress ? 'text-emerald-500' : 'currentColor'}`} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};