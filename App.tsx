import React, { useState } from 'react';
import { HashRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Truck, FileSpreadsheet, Bell, Settings, Menu, X, Search, ChevronDown, LogOut, Zap, Globe, Users } from 'lucide-react';
import { OrderProcessing } from './pages/OrderProcessing';
import { DispatchRouting } from './pages/Dispatch';
import { Reconciliation } from './pages/Reconciliation';
import { FleetManagement } from './pages/FleetManagement';
import { Card } from './components/UI';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Line } from 'recharts';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { DataProvider } from './contexts/DataContext';

// Mock Data for Dashboard
const DASH_DATA = [
  { name: 'Mon', orders: 40, late: 2 },
  { name: 'Tue', orders: 30, late: 1 },
  { name: 'Wed', orders: 20, late: 0 },
  { name: 'Thu', orders: 27, late: 3 },
  { name: 'Fri', orders: 18, late: 0 },
  { name: 'Sat', orders: 23, late: 1 },
  { name: 'Sun', orders: 34, late: 4 },
];

const LanguageSwitcher = () => {
  const { language, setLanguage } = useLanguage();
  
  return (
    <div className="relative group">
      <button className="flex items-center space-x-2 text-slate-500 hover:text-indigo-600 transition-colors p-2 rounded-lg hover:bg-slate-50">
        <Globe className="w-5 h-5" />
        <span className="text-sm font-medium hidden sm:block">{language === 'en' ? 'English' : '繁體中文'}</span>
      </button>
      <div className="absolute right-0 mt-2 w-32 bg-white rounded-lg shadow-lg border border-slate-100 py-1 hidden group-hover:block z-50">
        <button onClick={() => setLanguage('en')} className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 ${language === 'en' ? 'text-indigo-600 font-medium' : 'text-slate-600'}`}>
          English
        </button>
        <button onClick={() => setLanguage('zh-HK')} className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 ${language === 'zh-HK' ? 'text-indigo-600 font-medium' : 'text-slate-600'}`}>
          繁體中文
        </button>
      </div>
    </div>
  );
};

const DashboardHome: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t('dash.title')}</h2>
        <p className="text-slate-500 mt-1">{t('dash.subtitle')}</p>
      </div>
      
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: t('dash.stat.orders'), val: '142', sub: t('dash.sub.yesterday'), color: 'text-indigo-600', bg: 'bg-indigo-50', icon: Package },
          { label: t('dash.stat.fleet'), val: '18/20', sub: t('dash.sub.utilization'), color: 'text-emerald-600', bg: 'bg-emerald-50', icon: Truck },
          { label: t('dash.stat.exceptions'), val: '5', sub: t('dash.sub.attention'), color: 'text-rose-600', bg: 'bg-rose-50', icon: Zap },
          { label: t('dash.stat.ontime'), val: '98.2%', sub: t('dash.sub.target'), color: 'text-slate-800', bg: 'bg-slate-50', icon: LayoutDashboard }
        ].map((stat, i) => (
          <Card key={i} className="relative overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm font-medium text-slate-500 mb-1">{stat.label}</div>
                <div className={`text-3xl font-bold tracking-tight ${stat.color}`}>{stat.val}</div>
                <div className="text-xs text-slate-400 mt-2 font-medium">{stat.sub}</div>
              </div>
              <div className={`p-2.5 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title={t('dash.chart.volume')} className="min-h-[380px]">
          <div className="h-80 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DASH_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                />
                <Bar dataKey="orders" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title={t('dash.chart.trends')} className="min-h-[380px]">
          <div className="h-80 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DASH_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                <Area type="monotone" dataKey="orders" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorOrders)" />
                <Line type="monotone" dataKey="late" stroke="#f43f5e" strokeWidth={2.5} dot={{r: 4, strokeWidth: 2, fill: '#fff'}} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

const Sidebar: React.FC<{ isOpen: boolean, setIsOpen: (v: boolean) => void }> = ({ isOpen, setIsOpen }) => {
  const { t } = useLanguage();
  
  const navItems = [
    { icon: LayoutDashboard, label: t('nav.dashboard'), path: '/' },
    { icon: Users, label: t('nav.fleet'), path: '/fleet' },
    { icon: Package, label: t('nav.orders'), path: '/orders' },
    { icon: Truck, label: t('nav.dispatch'), path: '/dispatch' },
    { icon: FileSpreadsheet, label: t('nav.reconciliation'), path: '/reconciliation' },
  ];
  
  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-30 lg:hidden" onClick={() => setIsOpen(false)} />}
      
      <div className={`fixed top-0 left-0 h-full w-64 bg-[#0f172a] text-white z-40 transform transition-transform duration-300 lg:translate-x-0 shadow-2xl flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo Area */}
        <div className="h-16 flex items-center px-6 border-b border-white/5 bg-[#0f172a]">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
              <Truck className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">LogiFlow<span className="text-indigo-400">.ai</span></span>
          </div>
          <button className="lg:hidden ml-auto text-slate-400 hover:text-white" onClick={() => setIsOpen(false)}><X className="w-6 h-6" /></button>
        </div>

        {/* Navigation */}
        <nav className="mt-6 px-3 space-y-1 flex-1">
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">{t('nav.modules')}</div>
          {navItems.map((item) => (
            <NavLink 
              key={item.path} 
              to={item.path} 
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => `group flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium ${isActive ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            >
              <item.icon className={`w-5 h-5 transition-colors ${(({ isActive }: any) => isActive ? 'text-white' : 'text-slate-500 group-hover:text-white')}`} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Profile Snippet */}
        <div className="p-4 border-t border-white/5 bg-white/[0.02]">
          <div className="flex items-center space-x-3 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer group">
             <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 text-indigo-300 font-semibold text-xs">
               JD
             </div>
             <div className="flex-1 overflow-hidden">
               <p className="text-sm font-medium text-white truncate">John Doe</p>
               <p className="text-xs text-slate-400 truncate">{t('nav.manager')}</p>
             </div>
             <Settings className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
          </div>
        </div>
      </div>
    </>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { t } = useLanguage();

  const getPageTitle = () => {
    switch(location.pathname) {
      case '/orders': return t('nav.orders');
      case '/dispatch': return t('nav.dispatch');
      case '/fleet': return t('nav.fleet');
      case '/reconciliation': return t('nav.reconciliation');
      default: return t('nav.dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans antialiased">
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white h-16 border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20 shadow-sm/50">
          <div className="flex items-center flex-1">
            <button className="mr-4 lg:hidden text-slate-500 hover:text-slate-700" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            
            {/* Search Bar (Desktop) */}
            <div className="hidden md:flex items-center w-full max-w-md mr-4">
              <div className="relative w-full group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <Search className="w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                </span>
                <input 
                  type="text" 
                  placeholder={t('header.search')}
                  className="w-full py-2 pl-10 pr-4 bg-slate-100 border-transparent text-slate-900 text-sm rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:bg-white focus:border-indigo-500 transition-all placeholder-slate-500 border border-slate-200"
                />
              </div>
            </div>

            <h1 className="text-lg font-semibold text-slate-800 lg:hidden">{getPageTitle()}</h1>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-5">
             <LanguageSwitcher />
             <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors rounded-full hover:bg-slate-100">
               <Bell className="w-5 h-5" />
               <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
             </button>
             <div className="h-6 w-px bg-slate-200 mx-2 hidden sm:block"></div>
             <div className="flex items-center space-x-2 cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition-colors">
               <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center text-xs font-bold shadow-sm">
                 HK
               </div>
               <div className="hidden sm:block text-left">
                 <div className="text-sm font-medium text-slate-700">{t('header.company')}</div>
               </div>
               <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
             </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

import { Login } from './pages/Login';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Navigate } from 'react-router-dom';

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="flex h-screen items-center justify-center text-indigo-600">Loading...</div>;
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <LanguageProvider>
      <DataProvider>
        <AuthProvider>
          <HashRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/*" element={
                <RequireAuth>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<DashboardHome />} />
                      <Route path="/orders" element={<OrderProcessing />} />
                      <Route path="/dispatch" element={<DispatchRouting />} />
                      <Route path="/fleet" element={<FleetManagement />} />
                      <Route path="/reconciliation" element={<Reconciliation />} />
                    </Routes>
                  </Layout>
                </RequireAuth>
              } />
            </Routes>
          </HashRouter>
        </AuthProvider>
      </DataProvider>
    </LanguageProvider>
  );
}