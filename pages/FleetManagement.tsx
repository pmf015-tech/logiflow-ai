import React, { useState } from 'react';
import { Card, Button, Input, Badge } from '../components/UI';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Driver } from '../types';
import { UserPlus, Trash2, Truck, Phone, Bike, Car, CreditCard } from 'lucide-react';

export const FleetManagement: React.FC = () => {
  const { drivers, addDriver, removeDriver } = useData();
  const { t } = useLanguage();
  const [isAdding, setIsAdding] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    licensePlate: '',
    vehicleType: 'Van' as Driver['vehicleType'],
    maxLoad: 800
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newDriver: Driver = {
      id: `D-${Date.now().toString().slice(-4)}`,
      name: formData.name,
      phone: formData.phone,
      licensePlate: formData.licensePlate,
      vehicleType: formData.vehicleType,
      status: 'Available',
      currentLoad: 0,
      maxLoad: formData.maxLoad,
      assignedOrders: [],
      location: { lat: 22.3193, lng: 114.1694, heading: 0 } // Default to HK center
    };
    addDriver(newDriver);
    setIsAdding(false);
    setFormData({ name: '', phone: '', licensePlate: '', vehicleType: 'Van', maxLoad: 800 });
  };

  const getVehicleIcon = (type: string) => {
    switch (type) {
      case 'Motorcycle': return <Bike className="w-5 h-5" />;
      case 'Truck': return <Truck className="w-5 h-5" />;
      default: return <Car className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{t('fleet.title')}</h2>
          <p className="text-slate-500 mt-1">{t('fleet.subtitle')}</p>
        </div>
        <Button onClick={() => setIsAdding(!isAdding)} variant="primary" className="shadow-md shadow-indigo-200">
          <UserPlus className="w-4 h-4 mr-2" /> {t('fleet.btn.add')}
        </Button>
      </div>

      {isAdding && (
        <Card title={t('fleet.form.title')} className="bg-indigo-50/50 border-indigo-100">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label={t('fleet.form.name')} 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})} 
              required 
              placeholder="e.g. Wong Ka Ming"
            />
            <Input 
              label={t('fleet.form.phone')} 
              value={formData.phone} 
              onChange={e => setFormData({...formData, phone: e.target.value})} 
              required 
              placeholder="+852 9876 5432"
            />
            <Input 
              label={t('fleet.form.plate')} 
              value={formData.licensePlate} 
              onChange={e => setFormData({...formData, licensePlate: e.target.value})} 
              required 
              placeholder="e.g. AB 1234"
            />
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t('fleet.form.type')}</label>
              <select 
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                value={formData.vehicleType}
                onChange={e => setFormData({...formData, vehicleType: e.target.value as any})}
              >
                <option value="Van">Van (800kg)</option>
                <option value="Truck">Truck (2000kg+)</option>
                <option value="Motorcycle">Motorcycle (50kg)</option>
              </select>
            </div>
            <div className="md:col-span-2 flex justify-end space-x-3">
              <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>{t('common.cancel')}</Button>
              <Button type="submit">{t('common.save')}</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {drivers.map(driver => (
          <Card key={driver.id} className="group hover:border-indigo-300 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                  {getVehicleIcon(driver.vehicleType)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{driver.name}</h3>
                  <div className="flex items-center text-xs text-slate-500 mt-0.5">
                    <Phone className="w-3 h-3 mr-1" /> {driver.phone}
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end space-y-2">
                 <Badge variant={driver.status === 'Available' ? 'success' : driver.status === 'Offline' ? 'neutral' : 'warning'}>
                    {t(`status.${driver.status}`)}
                 </Badge>
                 <button onClick={() => removeDriver(driver.id)} className="text-slate-300 hover:text-rose-500 transition-colors p-1">
                    <Trash2 className="w-4 h-4" />
                 </button>
              </div>
            </div>
            
            <div className="bg-slate-50 rounded-lg p-3 space-y-2 text-sm border border-slate-100 group-hover:bg-white transition-colors">
              <div className="flex justify-between">
                <span className="text-slate-500 flex items-center"><CreditCard className="w-3.5 h-3.5 mr-1.5"/> {t('fleet.plate')}</span>
                <span className="font-mono font-medium text-slate-700">{driver.licensePlate}</span>
              </div>
              <div className="flex justify-between">
                 <span className="text-slate-500">{t('fleet.capacity')}</span>
                 <span className="font-medium text-slate-700">{driver.maxLoad} kg</span>
              </div>
            </div>
          </Card>
        ))}
        
        {/* Add New Placeholder */}
        <div onClick={() => setIsAdding(true)} className="border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-6 text-slate-400 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/10 transition-all cursor-pointer min-h-[200px]">
          <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-3 group-hover:bg-white">
            <UserPlus className="w-6 h-6" />
          </div>
          <p className="font-semibold">{t('fleet.btn.add')}</p>
        </div>
      </div>
    </div>
  );
};