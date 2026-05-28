export interface QueryFilter {
  dateRange?: [string, string];
  timeRange?: [number, number] | string;
  areas?: string[];
  driverLevels?: number[];
  areaId?: string;
  driverLevel?: string;
  minRating?: number;
  driverTags?: string[];
}

export interface CoreMetrics {
  totalOrders: number;
  onlineDrivers: number;
  completionRate: number;
  avgPickupTime: number;
  capacityGap: number;
  orderDensity: number;
  acceptanceRate: number;
  avgRating: number;
  totalRevenue: number;
  avgOrderAmount: number;
}

export interface TimeSlotData {
  hour: number;
  orders: number;
  availableDrivers: number;
  capacityGap: number;
  acceptanceRate: number;
  avgPickupTime: number;
  revenue: number;
}

export interface AreaData {
  areaId: string;
  areaName: string;
  lng: number;
  lat: number;
  orders: number;
  availableDrivers: number;
  capacityGap: number;
  orderDensity: number;
  avgRating: number;
  revenue: number;
  avgWaitTime: number;
  avgFare: number;
}

export interface HeatPoint {
  lng: number;
  lat: number;
  value: number;
  type: 'order' | 'driver';
}

export interface DriverData {
  driverId: string;
  driverName: string;
  level: number;
  ordersCompleted: number;
  acceptanceRate: number;
  avgRating: number;
  onlineHours: number;
  income: number;
  serviceDuration: number;
  vehicleType: string;
  efficiencyScore: number;
}

export interface OrderFlow {
  source: string;
  target: string;
  value: number;
}

export interface OrderReview {
  orderId: string;
  driverId: string;
  rating: number;
  tags: string[];
  comment: string;
  createdAt: string;
  areaName: string;
}

export interface Order {
  orderId: string;
  driverId: string;
  areaId: string;
  createdAt: string;
  acceptedAt: string;
  pickupAt: string;
  completedAt: string;
  cancelledAt?: string;
  startArea: string;
  endArea: string;
  pickupArea: string;
  dropoffArea: string;
  startLng: number;
  startLat: number;
  endLng: number;
  endLat: number;
  distance: number;
  amount: number;
  fare: number;
  status: 'created' | 'accepted' | 'picked' | 'completed' | 'cancelled' | 'processing';
  cancelReason?: string;
  cancelCategory?: 'passenger' | 'driver' | 'system' | 'other';
}

export interface Driver {
  driverId: string;
  name: string;
  level: number;
  rating: number;
  isOnline: boolean;
  currentLng: number;
  currentLat: number;
  totalOrders: number;
  onlineHours: number;
  income: number;
  vehicleType: string;
  tags: string[];
}

export interface Trajectory {
  trajectoryId: string;
  driverId: string;
  orderId: string;
  timestamp: string;
  lng: number;
  lat: number;
  speed: number;
}

export interface Area {
  areaId: string;
  name: string;
  centerLng: number;
  centerLat: number;
  type: 'commercial' | 'residential' | 'transport' | 'entertainment';
  densityWeight: number;
}

export interface ReviewTagStats {
  tag: string;
  count: number;
  positive: boolean;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface ReportData {
  totalOrders: number;
  totalRevenue: number;
  avgFare: number;
  avgDistance: number;
  avgDuration: number;
  completionRate: number;
  cancellationRate: number;
}

export interface OrderPrediction {
  hour: number;
  predictedOrders: number;
  lowerBound: number;
  upperBound: number;
  confidence: number;
  trend: 'up' | 'down' | 'stable';
}

export interface CancellationReason {
  reason: string;
  count: number;
  percentage: number;
  category: 'passenger' | 'driver' | 'system' | 'other';
  trend: number;
}

export interface ReportField {
  key: string;
  label: string;
  type: 'number' | 'string' | 'currency' | 'percentage' | 'time' | 'date' | 'datetime';
  category: 'order' | 'driver' | 'area' | 'financial';
  selected: boolean;
}

export interface CustomReportRequest {
  fields: string[];
  filter?: QueryFilter;
  format: 'csv' | 'json' | 'excel';
  fileName?: string;
}
