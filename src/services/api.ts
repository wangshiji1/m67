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
  OrderPrediction,
  CancellationReason,
  ReportField,
  CustomReportRequest,
} from '../../shared/types';

const API_BASE = '/api';

const buildQueryParams = (params: Record<string, any>): string => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        searchParams.append(key, value.join(','));
      } else {
        searchParams.append(key, String(value));
      }
    }
  });
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
};

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const api = {
  get: (url: string): Promise<any> => {
    return fetch(url).then(handleResponse);
  },

  getBlob: (url: string): Promise<Blob> => {
    return fetch(url).then(res => {
      if (!res.ok) throw new Error('Request failed');
      return res.blob();
    });
  },

  metrics: {
    getCore: (filter?: QueryFilter): Promise<CoreMetrics> => {
      const params = filter ? {
        dateRange: filter.dateRange?.join(','),
        timeRange: Array.isArray(filter.timeRange) ? filter.timeRange.join(',') : filter.timeRange,
        areas: filter.areas,
        driverLevels: filter.driverLevels,
        driverTags: filter.driverTags,
        minRating: filter.minRating,
      } : {};
      return fetch(`${API_BASE}/metrics/core${buildQueryParams(params)}`)
        .then(handleResponse<CoreMetrics>);
    },

    getTimeSlots: (filter?: QueryFilter): Promise<TimeSlotData[]> => {
      const params = filter ? {
        dateRange: filter.dateRange?.join(','),
        timeRange: Array.isArray(filter.timeRange) ? filter.timeRange.join(',') : filter.timeRange,
        areas: filter.areas,
        driverLevels: filter.driverLevels,
      } : {};
      return fetch(`${API_BASE}/metrics/timeslots${buildQueryParams(params)}`)
        .then(handleResponse<TimeSlotData[]>);
    },

    getAreas: (filter?: QueryFilter): Promise<AreaData[]> => {
      const params = filter ? {
        dateRange: filter.dateRange?.join(','),
        timeRange: Array.isArray(filter.timeRange) ? filter.timeRange.join(',') : filter.timeRange,
        areas: filter.areas,
        driverLevels: filter.driverLevels,
      } : {};
      return fetch(`${API_BASE}/metrics/areas${buildQueryParams(params)}`)
        .then(handleResponse<AreaData[]>);
    },
  },

  heatmap: {
    getData: (type: 'order' | 'driver' = 'order', filter?: QueryFilter) => {
      const params = filter ? {
        type,
        dateRange: filter.dateRange?.join(','),
        timeRange: Array.isArray(filter.timeRange) ? filter.timeRange.join(',') : filter.timeRange,
        areas: filter.areas,
      } : { type };
      return fetch(`${API_BASE}/heatmap${buildQueryParams(params)}`)
        .then(handleResponse) as Promise<any>;
    },

    getCapacity: (filter?: QueryFilter) => {
      const params = filter ? {
        dateRange: filter.dateRange?.join(','),
        timeRange: Array.isArray(filter.timeRange) ? filter.timeRange.join(',') : filter.timeRange,
        areas: filter.areas,
      } : {};
      return fetch(`${API_BASE}/heatmap/capacity${buildQueryParams(params)}`)
        .then(handleResponse) as Promise<any>;
    },

    getBounds: () => {
      return fetch(`${API_BASE}/heatmap/bounds`)
        .then(handleResponse) as Promise<any>;
    },
  },

  drivers: {
    getRanking: (limit: number = 20, filter?: QueryFilter): Promise<DriverData[]> => {
      const params = filter ? {
        limit,
        dateRange: filter.dateRange?.join(','),
        driverLevels: filter.driverLevels,
      } : { limit };
      return fetch(`${API_BASE}/drivers/ranking${buildQueryParams(params)}`)
        .then(handleResponse<DriverData[]>);
    },

    getList: (page: number = 1, pageSize: number = 20, filter?: QueryFilter) => {
      const params = filter ? {
        page,
        pageSize,
        dateRange: filter.dateRange?.join(','),
        driverLevels: filter.driverLevels,
      } : { page, pageSize };
      return fetch(`${API_BASE}/drivers/list${buildQueryParams(params)}`)
        .then(handleResponse) as Promise<any>;
    },

    getDetail: (driverId: string): Promise<any> => {
      return fetch(`${API_BASE}/drivers/${driverId}`)
        .then(handleResponse);
    },
  },

  reports: {
    getData: (filter?: QueryFilter) => {
      const params = filter ? {
        dateRange: filter.dateRange?.join(','),
        timeRange: Array.isArray(filter.timeRange) ? filter.timeRange.join(',') : filter.timeRange,
        areas: filter.areas,
        driverLevels: filter.driverLevels,
      } : {};
      return fetch(`${API_BASE}/reports${buildQueryParams(params)}`)
        .then(handleResponse);
    },

    getOrderFlow: (limit: number = 15, filter?: QueryFilter): Promise<OrderFlow[]> => {
      const params = filter ? {
        limit,
        dateRange: filter.dateRange?.join(','),
        timeRange: Array.isArray(filter.timeRange) ? filter.timeRange.join(',') : filter.timeRange,
        areas: filter.areas,
      } : { limit };
      return fetch(`${API_BASE}/reports/flow${buildQueryParams(params)}`)
        .then(handleResponse<OrderFlow[]>);
    },

    getReviewTags: (filter?: QueryFilter): Promise<ReviewTagStats[]> => {
      const params = filter ? {
        dateRange: filter.dateRange?.join(','),
        timeRange: Array.isArray(filter.timeRange) ? filter.timeRange.join(',') : filter.timeRange,
        areas: filter.areas,
      } : {};
      return fetch(`${API_BASE}/reports/tags${buildQueryParams(params)}`)
        .then(handleResponse<ReviewTagStats[]>);
    },

    getReviews: (minRating?: number, limit: number = 50, filter?: QueryFilter): Promise<OrderReview[]> => {
      const params = filter ? {
        minRating,
        limit,
        dateRange: filter.dateRange?.join(','),
        timeRange: Array.isArray(filter.timeRange) ? filter.timeRange.join(',') : filter.timeRange,
        areas: filter.areas,
      } : { minRating, limit };
      return fetch(`${API_BASE}/reports/reviews${buildQueryParams(params)}`)
        .then(handleResponse<OrderReview[]>);
    },

    export: (type: string, format: 'csv' | 'json' = 'csv', filter?: QueryFilter): Promise<Blob> => {
      return fetch(`${API_BASE}/reports/export/${type}/${format}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: filter ? JSON.stringify(filter) : undefined,
      }).then(res => {
        if (!res.ok) throw new Error('Export failed');
        return res.blob();
      });
    },
  },

  analytics: {
    getPrediction: (hours: number = 24, filter?: QueryFilter) => {
      const params = filter ? {
        hours,
        dateRange: filter.dateRange?.join(','),
        timeRange: Array.isArray(filter.timeRange) ? filter.timeRange.join(',') : filter.timeRange,
        areas: filter.areas,
        driverLevels: filter.driverLevels,
        driverTags: filter.driverTags,
        minRating: filter.minRating,
      } : { hours };
      return fetch(`${API_BASE}/analytics/prediction${buildQueryParams(params)}`)
        .then(handleResponse);
    },

    getCancellationAnalysis: (filter?: QueryFilter) => {
      const params = filter ? {
        dateRange: filter.dateRange?.join(','),
        timeRange: Array.isArray(filter.timeRange) ? filter.timeRange.join(',') : filter.timeRange,
        areas: filter.areas,
        driverLevels: filter.driverLevels,
        driverTags: filter.driverTags,
        minRating: filter.minRating,
      } : {};
      return fetch(`${API_BASE}/analytics/cancellations${buildQueryParams(params)}`)
        .then(handleResponse);
    },

    getReportFields: (): Promise<ReportField[]> => {
      return fetch(`${API_BASE}/analytics/reports/fields`)
        .then(handleResponse<ReportField[]>);
    },

    previewCustomReport: (request: CustomReportRequest) => {
      return fetch(`${API_BASE}/analytics/reports/preview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      }).then(handleResponse);
    },

    exportCustomReport: (request: CustomReportRequest): Promise<Blob> => {
      return fetch(`${API_BASE}/analytics/reports/export?format=${request.format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      }).then(res => {
        if (!res.ok) throw new Error('Export failed');
        return res.blob();
      });
    },
  },
};
