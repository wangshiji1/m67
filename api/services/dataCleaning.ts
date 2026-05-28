import type { Order, Driver, Trajectory, OrderReview, QueryFilter } from '../../shared/types';
import { dataStore } from '../data/stores';
import { getAreaName } from '../data/areas';

export const cleanOrders = (orders: Order[], filter?: QueryFilter): Order[] => {
  const seenOrderIds = new Set<string>();
  
  let cleaned = orders.filter(order => {
    if (seenOrderIds.has(order.orderId)) return false;
    if (order.status === 'created' || order.status === 'accepted') return false;
    if (order.amount <= 0 || order.distance <= 0) return false;
    if (!order.startArea || !order.endArea) return false;
    seenOrderIds.add(order.orderId);
    return true;
  });

  if (filter) {
    if (filter.dateRange && filter.dateRange.length === 2) {
      const [start, end] = filter.dateRange;
      const startTime = new Date(start).getTime();
      const endTime = new Date(end).getTime() + 86400000;
      cleaned = cleaned.filter(o => {
        const orderTime = new Date(o.createdAt).getTime();
        return orderTime >= startTime && orderTime < endTime;
      });
    }

    if (filter.timeRange && Array.isArray(filter.timeRange) && filter.timeRange.length === 2) {
      const [startHour, endHour] = filter.timeRange;
      cleaned = cleaned.filter(o => {
        const hour = new Date(o.createdAt).getHours();
        return hour >= startHour && hour <= endHour;
      });
    }

    if (filter.areas && filter.areas.length > 0) {
      cleaned = cleaned.filter(o => filter.areas!.includes(o.startArea));
    }
  }

  return cleaned;
};

export const cleanDrivers = (drivers: Driver[], filter?: QueryFilter): Driver[] => {
  let cleaned = drivers.filter(driver => {
    if (driver.rating < 0 || driver.rating > 5) return false;
    if (driver.totalOrders < 0) return false;
    return true;
  });

  if (filter) {
    if (filter.driverLevels && filter.driverLevels.length > 0) {
      cleaned = cleaned.filter(d => filter.driverLevels!.includes(d.level));
    }

    if (filter.driverTags && filter.driverTags.length > 0) {
      cleaned = cleaned.filter(d => 
        d.tags && filter.driverTags!.some(tag => d.tags.includes(tag))
      );
    }

    if (filter.minRating !== undefined && filter.minRating > 0) {
      cleaned = cleaned.filter(d => d.rating >= filter.minRating!);
    }
  }

  return cleaned;
};

export const cleanReviews = (reviews: OrderReview[], filter?: QueryFilter): OrderReview[] => {
  let cleaned = reviews.filter(review => {
    if (review.rating < 1 || review.rating > 5) return false;
    if (!review.orderId || !review.driverId) return false;
    return true;
  });

  if (filter && filter.dateRange && filter.dateRange.length === 2) {
    const [start, end] = filter.dateRange;
    const startTime = new Date(start).getTime();
    const endTime = new Date(end).getTime() + 86400000;
    cleaned = cleaned.filter(r => {
      const reviewTime = new Date(r.createdAt).getTime();
      return reviewTime >= startTime && reviewTime < endTime;
    });
  }

  return cleaned;
};

export const cleanTrajectories = (trajectories: Trajectory[]): Trajectory[] => {
  const basicFiltered = trajectories.filter(t => {
    if (t.speed < 0 || t.speed > 200) return false;
    if (t.lng < 73 || t.lng > 135) return false;
    if (t.lat < 3 || t.lat > 54) return false;
    return true;
  });

  const groupedByOrder = new Map<string, Trajectory[]>();
  basicFiltered.forEach(t => {
    if (!groupedByOrder.has(t.orderId)) {
      groupedByOrder.set(t.orderId, []);
    }
    groupedByOrder.get(t.orderId)!.push(t);
  });

  const cleaned: Trajectory[] = [];
  
  groupedByOrder.forEach((orderTrajectories) => {
    const sorted = orderTrajectories.sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    for (let i = 0; i < sorted.length; i++) {
      const current = sorted[i];
      
      if (i === 0 || i === sorted.length - 1) {
        cleaned.push(current);
        continue;
      }

      const prev = sorted[i - 1];
      const next = sorted[i + 1];

      const prevTime = new Date(prev.timestamp).getTime();
      const currTime = new Date(current.timestamp).getTime();
      const nextTime = new Date(next.timestamp).getTime();

      const haversineDistance = (lng1: number, lat1: number, lng2: number, lat2: number): number => {
        const R = 6371000;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
          Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
      };

      const distPrevToCurr = haversineDistance(prev.lng, prev.lat, current.lng, current.lat);
      const distCurrToNext = haversineDistance(current.lng, current.lat, next.lng, next.lat);
      const distPrevToNext = haversineDistance(prev.lng, prev.lat, next.lng, next.lat);

      const timePrevToCurr = (currTime - prevTime) / 1000;
      const timeCurrToNext = (nextTime - currTime) / 1000;

      const speedPrevToCurr = timePrevToCurr > 0 ? distPrevToCurr / timePrevToCurr * 3.6 : 0;
      const speedCurrToNext = timeCurrToNext > 0 ? distCurrToNext / timeCurrToNext * 3.6 : 0;

      const isDrift = (distPrevToCurr + distCurrToNext) > distPrevToNext * 3 ||
                      speedPrevToCurr > 150 ||
                      speedCurrToNext > 150 ||
                      Math.abs(current.speed - (prev.speed + next.speed) / 2) > 60;

      if (!isDrift) {
        cleaned.push(current);
      }
    }
  });

  return cleaned;
};

export const getCleanedDataset = (filter?: QueryFilter) => {
  const orders = cleanOrders(dataStore.getOrders(), filter);
  const drivers = cleanDrivers(dataStore.getDrivers(), filter);
  const reviews = cleanReviews(dataStore.getReviews(), filter);
  const trajectories = cleanTrajectories(dataStore.getTrajectories());
  const areas = dataStore.getAreas();

  return { orders, drivers, reviews, trajectories, areas };
};

export const enrichOrderData = (order: Order, reviews: OrderReview[]): Order & {
  pickupWaitTime: number;
  rideDuration: number;
  areaName: string;
  hasReview: boolean;
  reviewRating?: number;
} => {
  const acceptedTime = new Date(order.acceptedAt).getTime();
  const pickupTime = new Date(order.pickupAt).getTime();
  const completedTime = new Date(order.completedAt).getTime();
  const review = reviews.find(r => r.orderId === order.orderId);

  return {
    ...order,
    pickupWaitTime: Math.round((pickupTime - acceptedTime) / 60000),
    rideDuration: Math.round((completedTime - pickupTime) / 60000),
    areaName: getAreaName(order.startArea),
    hasReview: !!review,
    reviewRating: review?.rating,
  };
};
