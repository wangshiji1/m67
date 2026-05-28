import type { QueryFilter, TimeSlotData, AreaData, DriverData, OrderReview } from '../../shared/types';
import { getCleanedDataset, enrichOrderData } from './dataCleaning';
import {
  calculateCoreMetrics,
  calculateTimeSlotData,
  calculateAreaData,
  calculateDriverRanking,
  calculateReviewTagStats,
} from './metricsCalculation';

export interface ReportData {
  coreMetrics: ReturnType<typeof calculateCoreMetrics>;
  timeSlotData: TimeSlotData[];
  areaData: AreaData[];
  driverRanking: DriverData[];
  reviewTagStats: ReturnType<typeof calculateReviewTagStats>;
  recentReviews: OrderReview[];
  summary: {
    peakHour: number;
    peakArea: string;
    bestDriver: string;
    avgWaitTime: number;
    capacityAlert: string[];
  };
}

export const generateReportData = (filter?: QueryFilter): ReportData => {
  const coreMetrics = calculateCoreMetrics(filter);
  const timeSlotData = calculateTimeSlotData(filter);
  const areaData = calculateAreaData(filter);
  const driverRanking = calculateDriverRanking(20, filter);
  const reviewTagStats = calculateReviewTagStats(filter);
  const { reviews } = getCleanedDataset(filter);

  const recentReviews = [...reviews]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 50);

  const peakHour = timeSlotData.reduce((max, slot) =>
    slot.orders > max.orders ? slot : max
  ).hour;

  const peakArea = areaData[0]?.areaName || '-';
  const bestDriver = driverRanking[0]?.driverName || '-';
  const avgWaitTime = coreMetrics.avgPickupTime;

  const capacityAlert = areaData
    .filter(area => area.capacityGap > 5)
    .map(area => `${area.areaName}: 运力缺口 ${area.capacityGap} 人`);

  return {
    coreMetrics,
    timeSlotData,
    areaData,
    driverRanking,
    reviewTagStats,
    recentReviews,
    summary: {
      peakHour,
      peakArea,
      bestDriver,
      avgWaitTime,
      capacityAlert,
    },
  };
};

export const exportToCSV = (data: any[], filename: string): string => {
  if (data.length === 0) return '';

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      }).join(',')
    )
  ].join('\n');

  return csvContent;
};

export const generateTimeSlotReport = (filter?: QueryFilter) => {
  const timeSlotData = calculateTimeSlotData(filter);
  
  return timeSlotData.map(slot => ({
    时段: `${slot.hour}:00-${slot.hour + 1}:00`,
    订单量: slot.orders,
    可用司机: slot.availableDrivers,
    运力缺口: slot.capacityGap,
    接单率: `${slot.acceptanceRate}%`,
    平均接驾时长: `${slot.avgPickupTime}分钟`,
    营收: slot.revenue,
  }));
};

export const generateAreaReport = (filter?: QueryFilter) => {
  const areaData = calculateAreaData(filter);
  
  return areaData.map(area => ({
    区域ID: area.areaId,
    区域名称: area.areaName,
    订单量: area.orders,
    可用司机: area.availableDrivers,
    运力缺口: area.capacityGap,
    订单密度: area.orderDensity,
    平均评分: area.avgRating,
    营收: area.revenue,
  }));
};

export const generateDriverReport = (filter?: QueryFilter) => {
  const driverRanking = calculateDriverRanking(50, filter);
  
  return driverRanking.map(driver => ({
    司机ID: driver.driverId,
    司机姓名: driver.driverName,
    司机等级: driver.level,
    完成订单: driver.ordersCompleted,
    接单率: `${driver.acceptanceRate}%`,
    平均评分: driver.avgRating,
    在线时长: `${driver.onlineHours}小时`,
    服务时长: `${driver.serviceDuration}分钟`,
    收入: driver.income,
  }));
};

export const generateOrderDetailReport = (filter?: QueryFilter) => {
  const { orders, reviews } = getCleanedDataset(filter);
  
  return orders.slice(0, 1000).map(order => {
    const enriched = enrichOrderData(order, reviews);
    return {
      订单ID: enriched.orderId,
      司机ID: enriched.driverId,
      创建时间: enriched.createdAt,
      出发地: enriched.areaName,
      目的地: enriched.endArea,
      距离: `${enriched.distance.toFixed(1)}公里`,
      金额: enriched.amount,
      订单状态: enriched.status,
      接驾等待: `${enriched.pickupWaitTime}分钟`,
      行程时长: `${enriched.rideDuration}分钟`,
      是否评价: enriched.hasReview ? '是' : '否',
      评价评分: enriched.reviewRating || '-',
    };
  });
};

export type ReportType = 'timeslot' | 'area' | 'driver' | 'order';

export const generateExportData = (type: ReportType, filter?: QueryFilter) => {
  switch (type) {
    case 'timeslot':
      return generateTimeSlotReport(filter);
    case 'area':
      return generateAreaReport(filter);
    case 'driver':
      return generateDriverReport(filter);
    case 'order':
      return generateOrderDetailReport(filter);
    default:
      return [];
  }
};
