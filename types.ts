export enum OrderStatus {
  Pending = 'Pending',
  Processing = 'Processing',
  Assigned = 'Assigned',
  InTransit = 'In Transit',
  Delivered = 'Delivered',
  Exception = 'Exception'
}

export interface Order {
  id: string;
  customerName: string;
  address: string;
  items: string;
  quantity: number;
  weight?: string;
  status: OrderStatus;
  confidenceScore?: number; // For OCR
  verifiedAddress?: boolean;
  deliveryTimeWindow?: string;
  assignedDriverId?: string;
  lat?: number; // For map visualization
  lng?: number;
  imageUrl?: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  licensePlate: string;
  vehicleType: 'Van' | 'Truck' | 'Motorcycle';
  status: 'Available' | 'Busy' | 'Offline' | 'InTransit';
  currentLoad: number;
  maxLoad: number;
  assignedOrders: string[]; // Order IDs
  location: {
    lat: number;
    lng: number;
    heading: number; // Degrees for rotation
  };
  lastUpdate?: string;
}

export interface RoutePlan {
  driverId: string;
  stops: {
    orderId: string;
    address: string;
    estimatedArrival: string;
  }[];
  totalDistance: string;
  totalTime: string;
}

export interface ReconciliationRecord {
  id: string;
  invoiceNo: string;
  date: string;
  amount: number;
  status: 'Matched' | 'Discrepancy' | 'Missing';
  internalRecord?: {
    invoiceNo: string;
    amount: number;
    date: string;
  };
  notes?: string;
}

export interface TrafficAlert {
  summary: string;
  severity: 'low' | 'medium' | 'high';
  source: string;
}