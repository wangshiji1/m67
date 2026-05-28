import type {
  CoreMetrics,
  TimeSlotData,
  AreaData,
  DriverData,
  OrderFlow,
  QueryFilter,
  ReviewTagStats,
} from '../../shared/types';
import { getCleanedDataset, enrichOrderData } from './dataCleaning';
import { getAreaName } from '../data/areas';

export const calculateCoreMetrics = (filter?: QueryFilter): CoreMetrics => {
  const { orders, drivers, reviews } = getCleanedDataset(filter);
  const onlineDrivers = drivers.filter(d => d.isOnline);

  const completedOrders = orders.filter(o => o.status === 'completed');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.amount, 0);

  const pickupWaitTimes: number[] = [];
  completedOrders.forEach(order => {
    const enriched = enrichOrderData(order, reviews);
    if (enriched.pickupWaitTime > 0) {
      pickupWaitTimes.push(enriched.pickupWaitTime);
    }
  });

  const avgPickupTime = pickupWaitTimes.length > 0
    ? Math.round(pickupWaitTimes.reduce((a, b) => a + b, 0) / pickupWaitTimes.length * 10) / 10
    : 0;

  const capacityGaps: number[] = [];
  for (let hour = 0; hour < 24; hour++) {
    const hourOrders = completedOrders.filter(o => new Date(o.createdAt).getHours() === hour).length;
    const hourDrivers = Math.round(onlineDrivers.length / 24);
    if (hourOrders > 0) {
      const expectedDrivers = Math.ceil(hourOrders / 8);
      capacityGaps.push(Math.max(0, expectedDrivers - hourDrivers));
    }
  }

  const totalCapacityGap = capacityGaps.reduce((a, b) => a + b, 0);
  const avgRating = reviews.length > 0
    ? Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length * 100) / 100
    : 4.5;

  const acceptanceRate = orders.length > 0
    ? Math.round((orders.filter(o => o.status !== 'cancelled').length / orders.length) * 1000) / 10
    : 0;

  return {
    totalOrders: orders.length,
    onlineDrivers: onlineDrivers.length,
    completionRate: completedOrders.length > 0
      ? Math.round((completedOrders.length / orders.length) * 1000) / 10
      : 0,
    avgPickupTime,
    capacityGap: totalCapacityGap,
    orderDensity: Math.round(orders.length / 30 * 10) / 10,
    acceptanceRate,
    avgRating,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
    avgOrderAmount: completedOrders.length > 0
      ? Math.round((totalRevenue / completedOrders.length) * 100) / 100
      : 0,
  };
};

export const calculateTimeSlotData = (filter?: QueryFilter): TimeSlotData[] => {
  const { orders, drivers, reviews } = getCleanedDataset(filter);
  const onlineDrivers = drivers.filter(d => d.isOnline);

  const timeSlots: TimeSlotData[] = [];

  for (let hour = 0; hour < 24; hour++) {
    const hourOrders = orders.filter(o => {
      const orderHour = new Date(o.createdAt).getHours();
      return orderHour === hour;
    });

    const completedHourOrders = hourOrders.filter(o => o.status === 'completed');
    const revenue = completedHourOrders.reduce((sum, o) => sum + o.amount, 0);

    const pickupWaitTimes: number[] = [];
    completedHourOrders.forEach(order => {
      const enriched = enrichOrderData(order, reviews);
      if (enriched.pickupWaitTime > 0) {
        pickupWaitTimes.push(enriched.pickupWaitTime);
      }
    });

    const avgPickupTime = pickupWaitTimes.length > 0
      ? Math.round(pickupWaitTimes.reduce((a, b) => a + b, 0) / pickupWaitTimes.length * 10) / 10
      : 0;

    const availableDrivers = Math.round(onlineDrivers.length / 24 * (1 + Math.sin((hour - 12) * Math.PI / 12) * 0.3));
    const expectedDrivers = Math.ceil(hourOrders.length / 8);

    const acceptanceRate = hourOrders.length > 0
      ? Math.round((hourOrders.filter(o => o.status !== 'cancelled').length / hourOrders.length) * 1000) / 10
      : 0;

    timeSlots.push({
      hour,
      orders: hourOrders.length,
      availableDrivers,
      capacityGap: Math.max(0, expectedDrivers - availableDrivers),
      acceptanceRate,
      avgPickupTime,
      revenue: Math.round(revenue * 100) / 100,
    });
  }

  return timeSlots;
};

export const calculateAreaData = (filter?: QueryFilter): AreaData[] => {
  const { orders, drivers, reviews, areas } = getCleanedDataset(filter);
  const onlineDrivers = drivers.filter(d => d.isOnline);

  const areaDataMap = new Map<string, {
    orders: number;
    revenue: number;
    ratings: number[];
    waitTimes: number[];
    fares: number[];
  }>();

  orders.forEach(order => {
    const areaId = order.startArea;
    if (!areaDataMap.has(areaId)) {
      areaDataMap.set(areaId, { orders: 0, revenue: 0, ratings: [], waitTimes: [], fares: [] });
    }
    const data = areaDataMap.get(areaId)!;
    data.orders++;
    if (order.status === 'completed') {
      data.revenue += order.amount;
      data.fares.push(order.fare || order.amount);
      const pickupTime = new Date(order.pickupAt).getTime();
      const acceptTime = new Date(order.acceptedAt).getTime();
      const waitTime = (pickupTime - acceptTime) / 60000;
      data.waitTimes.push(Math.max(0, waitTime));
    }
    const review = reviews.find(r => r.orderId === order.orderId);
    if (review) {
      data.ratings.push(review.rating);
    }
  });

  const areaData: AreaData[] = areas.map(area => {
    const data = areaDataMap.get(area.areaId) || { orders: 0, revenue: 0, ratings: [], waitTimes: [], fares: [] };
    const availableDrivers = onlineDrivers.filter(d =>
      Math.abs(d.currentLng - area.centerLng) < 0.05 &&
      Math.abs(d.currentLat - area.centerLat) < 0.05
    ).length;

    const expectedDrivers = Math.ceil(data.orders / 15);
    const avgRating = data.ratings.length > 0
      ? Math.round(data.ratings.reduce((a, b) => a + b, 0) / data.ratings.length * 100) / 100
      : 4.5;
    const avgWaitTime = data.waitTimes.length > 0
      ? Math.round(data.waitTimes.reduce((a, b) => a + b, 0) / data.waitTimes.length * 10) / 10
      : 5.0;
    const avgFare = data.fares.length > 0
      ? Math.round(data.fares.reduce((a, b) => a + b, 0) / data.fares.length * 10) / 10
      : 20.0;

    return {
      areaId: area.areaId,
      areaName: area.name,
      lng: area.centerLng,
      lat: area.centerLat,
      orders: data.orders,
      availableDrivers,
      capacityGap: Math.max(0, expectedDrivers - availableDrivers),
      orderDensity: Math.round(data.orders * area.densityWeight * 10) / 10,
      avgRating,
      revenue: Math.round(data.revenue * 100) / 100,
      avgWaitTime,
      avgFare,
    };
  });

  return areaData.sort((a, b) => b.orders - a.orders);
};

export const calculateDriverRanking = (limit: number = 20, filter?: QueryFilter): DriverData[] => {
  const { drivers, orders, reviews } = getCleanedDataset(filter);

  const driverStatsMap = new Map<string, {
    orders: number;
    accepted: number;
    totalRating: number;
    ratingCount: number;
    income: number;
    onlineHours: number;
    serviceDuration: number;
  }>();

  orders.forEach(order => {
    if (!driverStatsMap.has(order.driverId)) {
      driverStatsMap.set(order.driverId, {
        orders: 0,
        accepted: 0,
        totalRating: 0,
        ratingCount: 0,
        income: 0,
        onlineHours: 0,
        serviceDuration: 0,
      });
    }
    const stats = driverStatsMap.get(order.driverId)!;
    stats.orders++;
    if (order.status !== 'cancelled') {
      stats.accepted++;
      stats.income += order.amount;
    }
    const enriched = enrichOrderData(order, reviews);
    stats.serviceDuration += enriched.rideDuration;
  });

  reviews.forEach(review => {
    const stats = driverStatsMap.get(review.driverId);
    if (stats) {
      stats.totalRating += review.rating;
      stats.ratingCount++;
    }
  });

  const driverData: DriverData[] = drivers.map(driver => {
    const stats = driverStatsMap.get(driver.driverId) || {
      orders: 0,
      accepted: 0,
      totalRating: 0,
      ratingCount: 0,
      income: 0,
      onlineHours: driver.onlineHours,
      serviceDuration: 0,
    };

    const ordersPerHour = driver.onlineHours > 0 ? stats.orders / driver.onlineHours : 0;
    const acceptanceRate = stats.orders > 0
      ? Math.round((stats.accepted / stats.orders) * 1000) / 10
      : 0;
    const efficiencyScore = Math.min(100, Math.round(ordersPerHour * 15 + acceptanceRate * 0.3));

    return {
      driverId: driver.driverId,
      driverName: driver.name,
      level: driver.level,
      ordersCompleted: stats.orders,
      acceptanceRate: stats.orders > 0
        ? Math.round((stats.accepted / stats.orders) * 1000) / 10
        : 0,
      avgRating: stats.ratingCount > 0
        ? Math.round(stats.totalRating / stats.ratingCount * 100) / 100
        : Math.round(driver.rating * 100) / 100,
      onlineHours: driver.onlineHours,
      income: Math.round(stats.income * 100) / 100,
      serviceDuration: stats.serviceDuration,
      vehicleType: driver.vehicleType,
      efficiencyScore,
    };
  });

  return driverData
    .sort((a, b) => b.ordersCompleted - a.ordersCompleted)
    .slice(0, limit);
};

export const calculateOrderFlow = (limit: number = 15, filter?: QueryFilter): OrderFlow[] => {
  const { orders } = getCleanedDataset(filter);

  const flowMap = new Map<string, number>();

  orders.forEach(order => {
    if (order.startArea && order.endArea && order.startArea !== order.endArea) {
      const key = `${order.startArea}->${order.endArea}`;
      flowMap.set(key, (flowMap.get(key) || 0) + 1);
    }
  });

  const flows: OrderFlow[] = [];
  flowMap.forEach((value, key) => {
    const [source, target] = key.split('->');
    flows.push({
      source: getAreaName(source),
      target: getAreaName(target),
      value,
    });
  });

  return flows.sort((a, b) => b.value - a.value).slice(0, limit);
};

export const calculateReviewTagStats = (filter?: QueryFilter): ReviewTagStats[] => {
  const { reviews } = getCleanedDataset(filter);

  const tagMap = new Map<string, { count: number; positive: boolean }>();

  reviews.forEach(review => {
    review.tags.forEach(tag => {
      if (!tagMap.has(tag)) {
        const positiveTags = ['服务热情', '驾驶平稳', '车况良好', '路线熟悉', '准时到达', '车内干净', '主动帮忙', '沟通顺畅'];
        tagMap.set(tag, { count: 0, positive: positiveTags.includes(tag) });
      }
      const data = tagMap.get(tag)!;
      data.count++;
    });
  });

  const stats: ReviewTagStats[] = [];
  const negativeTags = ['服务态度差', '绕路', '迟到', '车内异味', '驾驶鲁莽', '收费不合理', '沟通困难', '车况差'];
  tagMap.forEach((value, tag) => {
    let sentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
    if (value.positive) {
      sentiment = 'positive';
    } else if (negativeTags.includes(tag)) {
      sentiment = 'negative';
    }
    stats.push({ tag, count: value.count, positive: value.positive, sentiment });
  });

  return stats.sort((a, b) => b.count - a.count);
};
