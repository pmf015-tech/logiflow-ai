import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Driver, Order, OrderStatus } from '../types';
import { fetchOrders } from '../services/dataService';

interface DataContextType {
  drivers: Driver[];
  orders: Order[];
  addDriver: (driver: Driver) => void;
  removeDriver: (id: string) => void;
  addOrder: (order: Order) => void;
  updateDriverStatus: (id: string, status: Driver['status']) => void;
}

const INITIAL_DRIVERS: Driver[] = [
  { 
    id: 'D001', 
    name: 'Chan Tai Man', 
    phone: '+852 9123 4567',
    licensePlate: 'AB 1234',
    vehicleType: 'Van', 
    status: 'InTransit', 
    currentLoad: 150, 
    maxLoad: 800, 
    assignedOrders: ['ORD-501'],
    location: { lat: 22.3193, lng: 114.1694, heading: 45 } // Mong Kok area
  },
  { 
    id: 'D002', 
    name: 'Lee Siu Lung', 
    phone: '+852 6789 1234',
    licensePlate: 'XY 9988',
    vehicleType: 'Truck', 
    status: 'Available', 
    currentLoad: 0, 
    maxLoad: 2500, 
    assignedOrders: [],
    location: { lat: 22.2800, lng: 114.1588, heading: 90 } // Central area
  },
  { 
    id: 'D003', 
    name: 'John Smith', 
    phone: '+852 5555 4444',
    licensePlate: 'MM 2025',
    vehicleType: 'Motorcycle', 
    status: 'Offline', 
    currentLoad: 0, 
    maxLoad: 50, 
    assignedOrders: [],
    location: { lat: 22.3027, lng: 114.1772, heading: 0 } // TST
  },
];

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [drivers, setDrivers] = useState<Driver[]>(INITIAL_DRIVERS);
  const [orders, setOrders] = useState<Order[]>([]);

  // Load orders from Firestore
  useEffect(() => {
    const loadData = async () => {
      const data = await fetchOrders();
      if (data.length > 0) {
        setOrders(data);
      } else {
        // Fallback or empty
        setOrders([]);
      }
    };
    loadData();
  }, []);

  const addDriver = (driver: Driver) => {
    setDrivers(prev => [...prev, driver]);
  };

  const removeDriver = (id: string) => {
    setDrivers(prev => prev.filter(d => d.id !== id));
  };

  const addOrder = (order: Order) => {
    setOrders(prev => [order, ...prev]);
  };

  const updateDriverStatus = (id: string, status: Driver['status']) => {
    setDrivers(prev => prev.map(d => d.id === id ? { ...d, status } : d));
  };

  // Simulation Effect: Move "InTransit" drivers like Uber
  useEffect(() => {
    const interval = setInterval(() => {
      setDrivers(prevDrivers => prevDrivers.map(driver => {
        if (driver.status === 'InTransit' || driver.status === 'Busy') {
          // Simulate random movement
          const latMove = (Math.random() - 0.5) * 0.001;
          const lngMove = (Math.random() - 0.5) * 0.001;
          
          // Calculate crude heading for icon rotation
          const heading = Math.atan2(lngMove, latMove) * (180 / Math.PI);

          return {
            ...driver,
            location: {
              lat: driver.location.lat + latMove,
              lng: driver.location.lng + lngMove,
              heading: heading
            }
          };
        }
        return driver;
      }));
    }, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <DataContext.Provider value={{ drivers, orders, addDriver, removeDriver, addOrder, updateDriverStatus }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
};