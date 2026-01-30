import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from '../components/UI';
import { TrafficAlert } from '../types';
import { optimizeRoutePlan, checkTrafficConditions } from '../services/geminiService';
import { Truck, Map as MapIcon, RefreshCw, AlertTriangle, MapPin, Navigation, Car, Bike, Smartphone } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useData } from '../contexts/DataContext';

// Simulated Map Component
const SimulatedMap: React.FC<{ drivers: any[], orders: any[] }> = ({ drivers, orders }) => {
  const { t } = useLanguage();
  // HK rough bounding box for relative positioning (Visual approximation only)
  const MIN_LAT = 22.2000, MAX_LAT = 22.4000;
  const MIN_LNG = 113.9000, MAX_LNG = 114.3000;

  const getPosition = (lat?: number, lng?: number) => {
    if (!lat || !lng) return { top: '50%', left: '50%' };
    const top = ((MAX_LAT - lat) / (MAX_LAT - MIN_LAT)) * 100;
    const left = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * 100;
    return { top: `${top}%`, left: `${left}%` };
  };

  return (
    <div className="relative w-full h-[500px] bg-slate-100 rounded-xl overflow-hidden border border-slate-200 shadow-inner group">
      {/* Background Pattern (Map Grid) */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#64748b 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
      
      {/* Water/Land stylization (Abstract) */}
      <div className="absolute top-1/2 left-0 w-full h-20 bg-blue-200/20 -rotate-3 transform blur-3xl"></div>
      
      {/* Orders (Static Markers) */}
      {orders.filter(o => o.status === 'Pending' || o.status === 'Assigned').map(order => {
        // Assign random pos if missing for demo
        const lat = order.lat || 22.3100 + (Math.random() - 0.5) * 0.1;
        const lng = order.lng || 114.1800 + (Math.random() - 0.5) * 0.1;
        const pos = getPosition(lat, lng);
        return (
           <div key={order.id} className="absolute w-3 h-3 bg-amber-400 rounded-full shadow-sm border border-white transform -translate-x-1/2 -translate-y-1/2 z-10 hover:scale-150 transition-transform cursor-pointer"
                style={pos} title={`${order.customerName} (${order.status})`}>
           </div>
        );
      })}

      {/* Drivers (Moving Markers) */}
      {drivers.map(driver => {
        const pos = getPosition(driver.location.lat, driver.location.lng);
        const isMoving = driver.status === 'InTransit';
        
        return (
          <div 
            key={driver.id} 
            className="absolute flex flex-col items-center transform -translate-x-1/2 -translate-y-1/2 transition-all duration-[2000ms] ease-linear z-20"
            style={pos}
          >
            <div className={`relative p-1.5 rounded-full text-white shadow-lg ${isMoving ? 'bg-indigo-600' : 'bg-slate-600'}`}>
              {isMoving && <div className="absolute inset-0 rounded-full bg-indigo-500 animate-ping opacity-75"></div>}
              <div style={{ transform: `rotate(${driver.location.heading}deg)`, transition: 'transform 2s' }}>
                 {driver.vehicleType === 'Motorcycle' ? <Bike className="w-4 h-4" /> : 
                  driver.vehicleType === 'Truck' ? <Truck className="w-4 h-4" /> : <Car className="w-4 h-4" />}
              </div>
            </div>
            <div className="mt-1 px-1.5 py-0.5 bg-slate-900/80 text-white text-[10px] rounded font-medium whitespace-nowrap backdrop-blur-sm">
              {driver.name}
            </div>
          </div>
        );
      })}

      {/* Controls Overlay */}
      <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur p-2 rounded-lg shadow-sm border border-slate-200 text-xs space-y-1">
         <div className="flex items-center"><span className="w-2 h-2 bg-indigo-600 rounded-full mr-2"></span> {t('dispatch.map.active')}</div>
         <div className="flex items-center"><span className="w-2 h-2 bg-slate-600 rounded-full mr-2"></span> {t('dispatch.map.idle')}</div>
         <div className="flex items-center"><span className="w-2 h-2 bg-amber-400 rounded-full mr-2"></span> {t('dispatch.map.order')}</div>
      </div>
      
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full shadow-sm border border-slate-200 text-xs font-medium text-indigo-600 flex items-center">
        <span className="relative flex h-2 w-2 mr-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
        </span>
        {t('dispatch.map.live')}
      </div>
    </div>
  );
};

export const DispatchRouting: React.FC = () => {
  const { drivers, orders } = useData(); // Use Global Data
  const [routePlan, setRoutePlan] = useState<any>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [trafficAlert, setTrafficAlert] = useState<TrafficAlert | null>(null);
  const [checkingTraffic, setCheckingTraffic] = useState(false);
  const { t } = useLanguage();

  const pendingOrders = orders.filter(o => o.status === 'Pending');

  const handleOptimize = async () => {
    setIsOptimizing(true);
    try {
      const result = await optimizeRoutePlan(pendingOrders, drivers);
      setRoutePlan(result);
    } catch (e) {
      alert("Optimization failed.");
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleCheckTraffic = async () => {
    setCheckingTraffic(true);
    const alert = await checkTrafficConditions("Kowloon and Cross Harbour Tunnels");
    setTrafficAlert(alert);
    setCheckingTraffic(false);
  };

  useEffect(() => {
    handleCheckTraffic();
  }, []);

  return (
    <div className="space-y-8 h-[calc(100vh-140px)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6 flex-shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t('dispatch.title')}</h2>
          <p className="text-slate-500 mt-1">{t('dispatch.subtitle')}</p>
        </div>
        <div className="flex space-x-3">
           <Button variant="outline" onClick={handleCheckTraffic} isLoading={checkingTraffic} className="bg-white">
             <RefreshCw className="w-4 h-4 mr-2" /> 
             {t('dispatch.btn.checkTraffic')}
           </Button>
           <Button onClick={handleOptimize} isLoading={isOptimizing} className="shadow-md shadow-indigo-200">
             <MapIcon className="w-4 h-4 mr-2" /> 
             {t('dispatch.btn.optimize')}
           </Button>
        </div>
      </div>

      {/* Traffic Alert */}
      {trafficAlert && (
        <div className={`p-4 rounded-xl border flex items-start shadow-sm flex-shrink-0 ${trafficAlert.severity === 'high' ? 'bg-rose-50 border-rose-100 text-rose-900' : 'bg-sky-50 border-sky-100 text-sky-900'}`}>
          <div className={`p-1.5 rounded-full mr-3 ${trafficAlert.severity === 'high' ? 'bg-rose-100 text-rose-600' : 'bg-sky-100 text-sky-600'}`}>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="flex-1">
             <span className="text-sm font-bold uppercase tracking-wider opacity-80 mr-2">{t('dispatch.alert.traffic')}:</span>
             <span className="text-sm font-medium">{trafficAlert.summary}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-hidden min-h-[600px]">
        {/* Left: Fleet List & Pending Orders */}
        <div className="lg:col-span-1 flex flex-col gap-6 overflow-y-auto pr-1">
          <Card title={t('dispatch.card.fleet')} className="flex-shrink-0">
            <div className="space-y-3">
              {drivers.map(driver => (
                <div key={driver.id} className="p-3 border border-slate-200 rounded-xl bg-white hover:border-indigo-300 transition-all cursor-pointer">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-slate-600 mr-3 ${driver.status === 'InTransit' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100'}`}>
                        {driver.vehicleType === 'Motorcycle' ? <Bike className="w-4 h-4"/> : <Truck className="w-4 h-4"/>}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 text-sm">{driver.name}</div>
                        <div className="text-[10px] text-slate-500 font-mono bg-slate-100 px-1 rounded inline-block">{driver.licensePlate}</div>
                      </div>
                    </div>
                    <Badge variant={driver.status === 'Available' ? 'success' : driver.status === 'InTransit' ? 'info' : 'neutral'}>
                        {t(`status.${driver.status}`)}
                    </Badge>
                  </div>
                  
                  {driver.status === 'InTransit' && (
                    <div className="flex items-center text-xs text-indigo-600 bg-indigo-50 p-2 rounded mt-2">
                       <Smartphone className="w-3 h-3 mr-2" />
                       <span className="animate-pulse">Sending GPS data...</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
          
          <Card title={t('dispatch.pending.queue')} className="flex-1">
             <ul className="space-y-2">
                {pendingOrders.length === 0 ? (
                    <p className="text-slate-400 text-sm italic text-center py-4">{t('dispatch.empty.queue')}</p>
                ) : pendingOrders.map(o => (
                    <li key={o.id} className="flex items-start text-sm text-slate-600 bg-slate-50 p-2 rounded border border-slate-100">
                      <span className="w-1.5 h-1.5 bg-amber-400 rounded-full mt-1.5 mr-2 flex-shrink-0"></span>
                      <div>
                        <div className="font-medium text-slate-800">{o.customerName}</div>
                        <div className="text-xs text-slate-400 truncate w-48">{o.address}</div>
                      </div>
                    </li>
                ))}
             </ul>
          </Card>
        </div>

        {/* Right: Live Map */}
        <Card className="lg:col-span-2 p-0 overflow-hidden flex flex-col bg-slate-900 border-slate-800 shadow-xl h-full" title={t('dispatch.map.title')}>
           <SimulatedMap drivers={drivers} orders={orders} />
           
           {/* Route Results Overlay */}
           {routePlan && (
             <div className="p-4 bg-white border-t border-slate-200 max-h-48 overflow-y-auto">
               <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">{t('dispatch.route.plan')}</h4>
               <div className="space-y-2">
                 {routePlan.routes?.map((route: any, idx: number) => (
                   <div key={idx} className="text-sm flex items-center p-2 bg-slate-50 rounded border border-slate-100">
                     <Badge variant="info" className="mr-2">{route.driverId}</Badge>
                     <span className="text-slate-600">{route.stops.length} stops</span>
                     <span className="mx-2 text-slate-300">|</span>
                     <span className="text-slate-500 italic text-xs">{route.reasoning}</span>
                   </div>
                 ))}
               </div>
             </div>
           )}
        </Card>
      </div>
    </div>
  );
};