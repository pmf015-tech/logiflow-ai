import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'zh-HK';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  'en': {
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.orders': 'Order Processing',
    'nav.dispatch': 'Dispatch & Track',
    'nav.fleet': 'Fleet Management',
    'nav.reconciliation': 'Reconciliation',
    'nav.modules': 'Modules',
    'nav.manager': 'Logistics Manager',
    
    // Header
    'header.search': 'Search orders, drivers, or invoices...',
    'header.company': 'Global Logistics HK',

    // Dashboard
    'dash.title': 'Executive Overview',
    'dash.subtitle': 'Real-time logistics performance metrics.',
    'dash.stat.orders': 'Total Orders',
    'dash.stat.fleet': 'Active Fleet',
    'dash.stat.exceptions': 'Exceptions',
    'dash.stat.ontime': 'On-Time Rate',
    'dash.chart.volume': 'Order Volume',
    'dash.chart.trends': 'Performance Trends',
    'dash.sub.yesterday': '+12% from yesterday',
    'dash.sub.utilization': '90% Utilization',
    'dash.sub.attention': 'Requires attention',
    'dash.sub.target': 'Target: 95%',

    // Fleet Management (New)
    'fleet.title': 'Fleet Management',
    'fleet.subtitle': 'Manage your drivers, vehicles, and personal details.',
    'fleet.btn.add': 'Add Driver',
    'fleet.form.title': 'Add New Driver',
    'fleet.form.name': 'Full Name',
    'fleet.form.phone': 'Phone Number',
    'fleet.form.plate': 'License Plate',
    'fleet.form.type': 'Vehicle Type',
    'fleet.plate': 'Plate',
    'fleet.capacity': 'Max Capacity',

    // Order Processing
    'orders.title': 'Smart Order Processing',
    'orders.subtitle': 'Automated intake and validation using Gemini AI.',
    'orders.btn.create': 'Create Order',
    'orders.card.intake': 'Document Intake',
    'orders.upload.label': 'Upload Delivery Note',
    'orders.ai.title': 'AI Capabilities',
    'orders.ai.ocr': 'OCR Analysis',
    'orders.ai.handwriting': 'Handwriting',
    'orders.ai.extraction': 'Auto Extraction',
    'orders.analyzing': 'Analyzing document structure...',
    'orders.list.title': 'Recent Orders',
    'orders.col.id': 'Order ID',
    'orders.col.customer': 'Customer & Location',
    'orders.col.cargo': 'Cargo Details',
    'orders.col.status': 'Status',
    'orders.col.score': 'Score',
    'orders.col.actions': 'Actions',
    'orders.empty': 'No active orders',
    'orders.empty.sub': 'Upload a document to begin processing.',
    
    // Dispatch
    'dispatch.title': 'Live Dispatch & Tracking',
    'dispatch.subtitle': 'Real-time GPS tracking and route optimization.',
    'dispatch.btn.checkTraffic': 'Check Traffic',
    'dispatch.btn.optimize': 'Auto-Optimize',
    'dispatch.alert.traffic': 'Live Traffic',
    'dispatch.card.fleet': 'Active Drivers',
    'dispatch.card.route': 'Route Plan',
    'dispatch.map.title': 'Live Map View (HK Region)',
    'dispatch.map.live': 'Live GPS',
    'dispatch.map.active': 'In Transit',
    'dispatch.map.idle': 'Idle',
    'dispatch.map.order': 'Pending Order',
    'dispatch.pending.queue': 'Pending Orders',
    'dispatch.empty.queue': 'All orders assigned.',
    'dispatch.route.plan': 'Generated Plan',
    
    // Reconciliation
    'recon.title': 'AI Reconciliation',
    'recon.subtitle': 'Automated financial matching and discrepancy detection.',
    'recon.btn.demo': 'Load Demo Data',
    'recon.card.input': 'Statement Input',
    'recon.status.internal': 'Internal System Status',
    'recon.records': 'Records',
    'recon.active': 'Active',
    'recon.period': 'Period: Oct 2025',
    'recon.totalValue': 'Total Value',
    'recon.upload.label': 'Upload Client Statement',
    'recon.processing': 'Comparing datasets...',
    'recon.processing.sub': 'Analyzing patterns & values',
    'recon.report.title': 'Reconciliation Report',
    'recon.col.invoice': 'Invoice No',
    'recon.col.clientAmt': 'Client Amt',
    'recon.col.sysAmt': 'Sys Amt',
    'recon.col.status': 'Status',
    'recon.col.analysis': 'AI Analysis',
    'recon.empty': 'Awaiting data input',
    'recon.results': 'Results',
    'recon.matched': 'Matched',
    'recon.exceptions': 'Exceptions',
    'recon.btn.export': 'Export Report',

    // Statuses
    'status.Pending': 'Pending',
    'status.Processing': 'Processing',
    'status.Assigned': 'Assigned',
    'status.InTransit': 'In Transit',
    'status.Delivered': 'Delivered',
    'status.Exception': 'Exception',
    'status.Available': 'Available',
    'status.Busy': 'Busy',
    'status.Offline': 'Offline',
    'status.Matched': 'Matched',
    'status.Discrepancy': 'Discrepancy',
    'status.Missing': 'Missing',
  },
  'zh-HK': {
    'common.save': '儲存',
    'common.cancel': '取消',

    'nav.dashboard': '儀表板',
    'nav.orders': '智能訂單',
    'nav.dispatch': '調度與追蹤',
    'nav.fleet': '車隊管理',
    'nav.reconciliation': '對賬系統',
    'nav.modules': '模組',
    'nav.manager': '物流經理',

    'header.search': '搜尋...',
    'header.company': '環球物流 (香港)',

    'dash.title': '行政總覽',
    'dash.subtitle': '實時物流績效指標。',
    'dash.stat.orders': '總訂單',
    'dash.stat.fleet': '活躍車隊',
    'dash.stat.exceptions': '異常',
    'dash.stat.ontime': '準時率',
    'dash.chart.volume': '訂單量',
    'dash.chart.trends': '趨勢',
    'dash.sub.yesterday': '較昨日 +12%',
    'dash.sub.utilization': '90% 使用率',
    'dash.sub.attention': '需要關注',
    'dash.sub.target': '目標: 95%',

    'fleet.title': '車隊管理',
    'fleet.subtitle': '管理您的司機、車輛及個人資料。',
    'fleet.btn.add': '新增司機',
    'fleet.form.title': '新增司機資料',
    'fleet.form.name': '全名',
    'fleet.form.phone': '電話號碼',
    'fleet.form.plate': '車牌號碼',
    'fleet.form.type': '車輛類型',
    'fleet.plate': '車牌',
    'fleet.capacity': '載重量',

    'orders.title': '智能訂單處理',
    'orders.subtitle': 'Gemini AI 自動攝取驗證。',
    'orders.btn.create': '建立訂單',
    'orders.card.intake': '文件攝取',
    'orders.upload.label': '上傳送貨單',
    'orders.ai.title': 'AI 功能',
    'orders.ai.ocr': 'OCR 分析',
    'orders.ai.handwriting': '手寫識別',
    'orders.ai.extraction': '自動提取',
    'orders.analyzing': '分析中...',
    'orders.list.title': '最近訂單',
    'orders.col.id': '編號',
    'orders.col.customer': '客戶',
    'orders.col.cargo': '貨物',
    'orders.col.status': '狀態',
    'orders.col.score': '置信度',
    'orders.col.actions': '操作',
    'orders.empty': '沒有訂單',
    'orders.empty.sub': '上傳文件開始。',

    'dispatch.title': '實時調度與追蹤',
    'dispatch.subtitle': '實時 GPS 追蹤與路線優化。',
    'dispatch.btn.checkTraffic': '檢查交通',
    'dispatch.btn.optimize': '自動優化',
    'dispatch.alert.traffic': '實時交通',
    'dispatch.card.fleet': '活躍司機',
    'dispatch.card.route': '路線計劃',
    'dispatch.map.title': '實時地圖 (香港區)',
    'dispatch.map.live': '實時 GPS',
    'dispatch.map.active': '運送中',
    'dispatch.map.idle': '閒置',
    'dispatch.map.order': '待處理',
    'dispatch.pending.queue': '待處理訂單',
    'dispatch.empty.queue': '所有訂單已分配。',
    'dispatch.route.plan': '已生成計劃',

    'recon.title': 'AI 對賬',
    'recon.subtitle': '自動化財務配對。',
    'recon.btn.demo': '載入演示',
    'recon.card.input': '報表輸入',
    'recon.status.internal': '內部狀態',
    'recon.records': '記錄',
    'recon.active': '活躍',
    'recon.period': '期間: 2025年10月',
    'recon.totalValue': '總價值',
    'recon.upload.label': '上傳報表',
    'recon.processing': '比對中...',
    'recon.processing.sub': '分析模式',
    'recon.report.title': '對賬報告',
    'recon.col.invoice': '發票',
    'recon.col.clientAmt': '客戶金額',
    'recon.col.sysAmt': '系統金額',
    'recon.col.status': '狀態',
    'recon.col.analysis': 'AI 分析',
    'recon.empty': '等待輸入',
    'recon.results': '結果',
    'recon.matched': '已配對',
    'recon.exceptions': '異常',
    'recon.btn.export': '導出',

    'status.Pending': '待處理',
    'status.Processing': '處理中',
    'status.Assigned': '已分配',
    'status.InTransit': '運送中',
    'status.Delivered': '已送達',
    'status.Exception': '異常',
    'status.Available': '可用',
    'status.Busy': '忙碌',
    'status.Offline': '離線',
    'status.Matched': '已配對',
    'status.Discrepancy': '差異',
    'status.Missing': '缺失',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};