import React, { useState, useEffect } from 'react';
import { Card, Button, FileUpload, Badge } from '../components/UI';
import { ReconciliationRecord, Order } from '../types';
import { reconcileDatasets } from '../services/geminiService';
import { fetchOrders, saveReconciliationResults } from '../services/dataService';
import { ArrowRightLeft, Check, Download, AlertCircle, FileText } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export const Reconciliation: React.FC = () => {
  const [results, setResults] = useState<ReconciliationRecord[]>([]);
  const [internalOrders, setInternalOrders] = useState<Order[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    loadInternalData();
  }, []);

  const loadInternalData = async () => {
    const orders = await fetchOrders();
    setInternalOrders(orders);
  };

  const handleFileUpload = async (file: File) => {
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      try {
        // Convert orders to the format expected by the reconciliation service
        const internalDataForAI = internalOrders.map(o => ({
          invoiceNo: o.id, // Assuming ID acts as Invoice No for now
          amount: o.quantity * 100, // Mock amount calculation if not in Order type
          date: '2025-10-01', // Mock date if not in Order type
          customer: o.customerName
        }));

        const matches = await reconcileDatasets(text, internalDataForAI);
        setResults(matches);
        
        // Save results to Firestore
        await saveReconciliationResults(`BATCH-${Date.now()}`, matches);
        
      } catch (error) {
        console.error(error);
        alert("Reconciliation failed. Please check file format.");
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsText(file);
  };

  const loadDemoFile = () => {
    const demoCsv = `InvoiceNo,Date,Amount,Notes
INV-2025-001,2025-10-01,1500,Payment scheduled
INV-2025-002,2025-10-02,2250,Short payment?
INV-999-MISS,2025-10-04,500,Unknown invoice
INV-2025-004,2025-10-05,1200,Matched OK`;
    
    const file = new File([demoCsv], "client_statement.csv", { type: "text/csv" });
    handleFileUpload(file);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t('recon.title')}</h2>
          <p className="text-slate-500 mt-1">{t('recon.subtitle')}</p>
        </div>
        <Button variant="outline" onClick={loadDemoFile} className="bg-white">
          <FileText className="w-4 h-4 mr-2" /> {t('recon.btn.demo')}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1 h-fit" title={t('recon.card.input')}>
          <div className="space-y-6">
            <div className="p-6 bg-[#0f172a] rounded-xl text-white shadow-lg shadow-slate-900/20 relative overflow-hidden border border-slate-800">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10"></div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">{t('recon.status.internal')}</p>
              <div className="flex justify-between items-end mb-1">
                 <span className="text-3xl font-bold tracking-tight">4 {t('recon.records')}</span>
                 <span className="text-emerald-400 text-xs font-bold uppercase tracking-wide bg-emerald-900/30 px-2 py-1 rounded border border-emerald-800/50">{t('recon.active')}</span>
              </div>
              <p className="text-sm text-slate-400">{t('recon.period')}</p>
              <div className="mt-5 pt-4 border-t border-slate-800 flex justify-between text-sm">
                <span className="text-slate-400">{t('recon.totalValue')}</span>
                <span className="font-mono font-semibold">HK$ 5,500</span>
              </div>
            </div>

            <FileUpload onFileSelect={handleFileUpload} accept=".csv,.txt" label={t('recon.upload.label')} />
            
            {isProcessing && (
               <div className="flex flex-col items-center justify-center p-6 bg-white rounded-xl border border-indigo-100 shadow-sm">
                 <ArrowRightLeft className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
                 <p className="text-indigo-900 font-medium">{t('recon.processing')}</p>
                 <p className="text-xs text-indigo-500 mt-1">{t('recon.processing.sub')}</p>
               </div>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-2 p-0 !overflow-hidden" title={t('recon.report.title')}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('recon.col.invoice')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">{t('recon.col.clientAmt')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">{t('recon.col.sysAmt')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">{t('recon.col.status')}</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('recon.col.analysis')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {results.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center text-slate-400">
                      <div className="flex flex-col items-center">
                        <FileText className="w-12 h-12 text-slate-200 mb-3" />
                        <p className="font-medium text-slate-600">{t('recon.empty')}</p>
                      </div>
                    </td>
                  </tr>
                )}
                {results.map((row, idx) => (
                  <tr key={idx} className={`hover:bg-slate-50 transition-colors ${row.status === 'Discrepancy' ? 'bg-rose-50/30' : ''}`}>
                    <td className="px-6 py-4 font-medium text-slate-900 font-mono text-sm">{row.invoiceNo}</td>
                    <td className="px-6 py-4 text-right font-mono text-slate-700">${row.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right font-mono text-slate-500">
                      {row.internalRecord ? `$${row.internalRecord.amount.toLocaleString()}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <Badge variant={row.status === 'Matched' ? 'success' : row.status === 'Discrepancy' ? 'error' : 'warning'}>
                        {t(`status.${row.status}`)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      <div className="flex items-start max-w-xs">
                        {row.status === 'Discrepancy' && <AlertCircle className="w-4 h-4 text-rose-500 mr-2 flex-shrink-0 mt-0.5" />}
                        {row.status === 'Matched' && <Check className="w-4 h-4 text-emerald-500 mr-2 flex-shrink-0 mt-0.5" />}
                        <span className="truncate-2-lines">{row.notes}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {results.length > 0 && (
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                <span className="text-sm text-slate-600 font-medium px-2">
                    {t('recon.results')}: <span className="text-emerald-600 font-bold">{results.filter(r => r.status === 'Matched').length} {t('recon.matched')}</span>, <span className="text-rose-600 font-bold">{results.filter(r => r.status !== 'Matched').length} {t('recon.exceptions')}</span>
                </span>
                <Button variant="primary" className="!py-1.5 !text-xs shadow-sm">
                  <Download className="w-3 h-3 mr-2" /> {t('recon.btn.export')}
                </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};