import { create } from 'zustand';
import type {
  CoreMetrics,
  TimeSlotData,
  AreaData,
  HeatPoint,
  DriverData,
  OrderFlow,
  OrderReview,
  QueryFilter,
  ReviewTagStats,
  ReportData,
  OrderPrediction,
  CancellationReason,
  ReportField,
  CustomReportRequest,
} from '../../shared/types';
import { api } from '../services/api';

interface DataState {
  coreMetrics: CoreMetrics | null;
  timeSlotData: TimeSlotData[];
  areaData: AreaData[];
  driverRanking: DriverData[];
  orderFlow: OrderFlow[];
  reviewTags: ReviewTagStats[];
  recentReviews: OrderReview[];
  heatmapData: HeatPoint[];
  reportData: ReportData | null;
  predictions: OrderPrediction[];
  capacityRecommendation: any;
  cancellationAnalysis: any;
  reportFields: ReportField[];
  customReportData: any;
  capacityHeatmap: Array<{
    lng: number;
    lat: number;
    value: number;
    capacityGap: number;
    areaName: string;
  }>;
  heatmapBounds: {
    minLng: number;
    maxLng: number;
    minLat: number;
    maxLat: number;
    centerLng: number;
    centerLat: number;
  } | null;
  loading: boolean;
  error: string | null;
  filter: QueryFilter;

  setFilter: (filter: Partial<QueryFilter>) => void;
  fetchCoreMetrics: () => Promise<void>;
  fetchTimeSlotData: () => Promise<void>;
  fetchAreaData: () => Promise<void>;
  fetchDriverRanking: (limit?: number) => Promise<void>;
  fetchOrderFlow: (limit?: number) => Promise<void>;
  fetchReviewTags: () => Promise<void>;
  fetchRecentReviews: (limit?: number) => Promise<void>;
  fetchHeatmapData: (type?: 'order' | 'driver') => Promise<void>;
  fetchCapacityHeatmap: () => Promise<void>;
  fetchReportData: (filter?: QueryFilter) => Promise<void>;
  fetchPrediction: (hours?: number, filter?: QueryFilter) => Promise<void>;
  fetchCancellationAnalysis: (filter?: QueryFilter) => Promise<void>;
  fetchReportFields: () => Promise<void>;
  fetchCustomReportPreview: (request: CustomReportRequest) => Promise<void>;
  exportCustomReport: (request: CustomReportRequest) => Promise<Blob | null>;
  fetchAllDashboardData: () => Promise<void>;
  fetchAllReportData: (filter?: QueryFilter) => Promise<void>;
}

export const useDataStore = create<DataState>((set, get) => ({
  coreMetrics: null,
  timeSlotData: [],
  areaData: [],
  driverRanking: [],
  orderFlow: [],
  reviewTags: [],
  recentReviews: [],
  heatmapData: [],
  reportData: null,
  predictions: [],
  capacityRecommendation: null,
  cancellationAnalysis: null,
  reportFields: [],
  customReportData: null,
  capacityHeatmap: [],
  heatmapBounds: null,
  loading: false,
  error: null,
  filter: {},

  setFilter: (newFilter) => {
    set(state => ({ filter: { ...state.filter, ...newFilter } }));
  },

  fetchCoreMetrics: async () => {
    try {
      const { filter } = get();
      const data = await api.metrics.getCore(filter);
      set({ coreMetrics: data, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch core metrics' });
      console.error('Error fetching core metrics:', error);
    }
  },

  fetchTimeSlotData: async () => {
    try {
      const { filter } = get();
      const data = await api.metrics.getTimeSlots(filter);
      set({ timeSlotData: data, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch time slot data' });
      console.error('Error fetching time slot data:', error);
    }
  },

  fetchAreaData: async () => {
    try {
      const { filter } = get();
      const data = await api.metrics.getAreas(filter);
      set({ areaData: data, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch area data' });
      console.error('Error fetching area data:', error);
    }
  },

  fetchDriverRanking: async (limit = 20) => {
    try {
      const { filter } = get();
      const data = await api.drivers.getRanking(limit, filter);
      set({ driverRanking: data, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch driver ranking' });
      console.error('Error fetching driver ranking:', error);
    }
  },

  fetchOrderFlow: async (limit = 15) => {
    try {
      const { filter } = get();
      const data = await api.reports.getOrderFlow(limit, filter);
      set({ orderFlow: data, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch order flow' });
      console.error('Error fetching order flow:', error);
    }
  },

  fetchReviewTags: async () => {
    try {
      const { filter } = get();
      const data = await api.reports.getReviewTags(filter);
      set({ reviewTags: data, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch review tags' });
      console.error('Error fetching review tags:', error);
    }
  },

  fetchRecentReviews: async (limit = 50) => {
    try {
      const { filter } = get();
      const data = await api.reports.getReviews(undefined, limit, filter);
      set({ recentReviews: data, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch recent reviews' });
      console.error('Error fetching recent reviews:', error);
    }
  },

  fetchHeatmapData: async (type = 'order') => {
    try {
      const { filter } = get();
      const response = await api.heatmap.getData(type, filter);
      set({
        heatmapData: response.data,
        heatmapBounds: response.bounds,
        error: null,
      });
    } catch (error) {
      set({ error: 'Failed to fetch heatmap data' });
      console.error('Error fetching heatmap data:', error);
    }
  },

  fetchCapacityHeatmap: async () => {
    try {
      const { filter } = get();
      const response = await api.heatmap.getCapacity(filter);
      set({
        capacityHeatmap: response.data,
        heatmapBounds: response.bounds,
        error: null,
      });
    } catch (error) {
      set({ error: 'Failed to fetch capacity heatmap' });
      console.error('Error fetching capacity heatmap:', error);
    }
  },

  fetchReportData: async (filter?: QueryFilter) => {
    try {
      const data = await api.reports.getData(filter) as any;
      set({ reportData: data, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch report data' });
      console.error('Error fetching report data:', error);
    }
  },

  fetchPrediction: async (hours: number = 24, filter?: QueryFilter) => {
    try {
      const data = await api.analytics.getPrediction(hours, filter) as any;
      set({
        predictions: data.predictions || [],
        capacityRecommendation: data.recommendation || null,
        error: null,
      });
    } catch (error) {
      set({ error: 'Failed to fetch prediction' });
      console.error('Error fetching prediction:', error);
    }
  },

  fetchCancellationAnalysis: async (filter?: QueryFilter) => {
    try {
      const data = await api.analytics.getCancellationAnalysis(filter);
      set({ cancellationAnalysis: data, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch cancellation analysis' });
      console.error('Error fetching cancellation analysis:', error);
    }
  },

  fetchReportFields: async () => {
    try {
      const data = await api.analytics.getReportFields();
      set({ reportFields: data, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch report fields' });
      console.error('Error fetching report fields:', error);
    }
  },

  fetchCustomReportPreview: async (request: CustomReportRequest) => {
    try {
      const data = await api.analytics.previewCustomReport(request);
      set({ customReportData: data, error: null });
    } catch (error) {
      set({ error: 'Failed to generate custom report' });
      console.error('Error generating custom report:', error);
    }
  },

  exportCustomReport: async (request: CustomReportRequest): Promise<Blob | null> => {
    try {
      const blob = await api.analytics.exportCustomReport(request);
      return blob;
    } catch (error) {
      set({ error: 'Failed to export custom report' });
      console.error('Error exporting custom report:', error);
      return null;
    }
  },

  fetchAllDashboardData: async () => {
    set({ loading: true });
    try {
      await Promise.all([
        get().fetchCoreMetrics(),
        get().fetchTimeSlotData(),
        get().fetchAreaData(),
        get().fetchDriverRanking(10),
        get().fetchOrderFlow(15),
        get().fetchHeatmapData('order'),
        get().fetchCapacityHeatmap(),
        get().fetchPrediction(24),
      ]);
    } catch (error) {
      set({ error: 'Failed to fetch dashboard data' });
      console.error('Error fetching dashboard data:', error);
    } finally {
      set({ loading: false });
    }
  },

  fetchAllReportData: async (filter?: QueryFilter) => {
    if (filter) {
      set({ filter });
    }
    set({ loading: true });
    try {
      await Promise.all([
        get().fetchReportData(filter),
        get().fetchTimeSlotData(),
        get().fetchAreaData(),
        get().fetchDriverRanking(50),
        get().fetchReviewTags(),
        get().fetchRecentReviews(100),
        get().fetchCancellationAnalysis(filter),
        get().fetchReportFields(),
      ]);
    } catch (error) {
      set({ error: 'Failed to fetch report data' });
      console.error('Error fetching report data:', error);
    } finally {
      set({ loading: false });
    }
  },
}));
