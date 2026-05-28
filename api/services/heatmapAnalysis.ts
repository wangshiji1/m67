import type { HeatPoint, QueryFilter } from '../../shared/types';
import { getCleanedDataset } from './dataCleaning';

const generateHeatPoints = (
  centerLng: number,
  centerLat: number,
  count: number,
  intensity: number,
  spread: number = 0.03
): HeatPoint[] => {
  const points: HeatPoint[] = [];
  
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * spread;
    
    points.push({
      lng: centerLng + Math.cos(angle) * radius,
      lat: centerLat + Math.sin(angle) * radius,
      value: intensity * (0.5 + Math.random() * 0.5),
      type: 'order',
    });
  }
  
  return points;
};

export const calculateHeatmapData = (
  type: 'order' | 'driver' = 'order',
  filter?: QueryFilter
): HeatPoint[] => {
  const { orders, drivers, areas } = getCleanedDataset(filter);
  const allPoints: HeatPoint[] = [];

  if (type === 'order') {
    const areaOrderCounts = new Map<string, number>();
    
    orders.forEach(order => {
      const count = areaOrderCounts.get(order.startArea) || 0;
      areaOrderCounts.set(order.startArea, count + 1);
    });

    areas.forEach(area => {
      const count = areaOrderCounts.get(area.areaId) || 0;
      if (count > 0) {
        const intensity = Math.min(100, count * 2);
        const pointCount = Math.min(30, Math.ceil(count / 10));
        const points = generateHeatPoints(
          area.centerLng,
          area.centerLat,
          pointCount,
          intensity,
          0.04
        );
        allPoints.push(...points.map(p => ({ ...p, type: 'order' as const })));
      }
    });

    orders.slice(0, 200).forEach(order => {
      allPoints.push({
        lng: order.startLng,
        lat: order.startLat,
        value: 5 + Math.random() * 15,
        type: 'order',
      });
    });
  } else {
    const onlineDrivers = drivers.filter(d => d.isOnline);
    
    onlineDrivers.forEach(driver => {
      const intensity = 10 + (driver.level - 1) * 15 + Math.random() * 10;
      allPoints.push({
        lng: driver.currentLng,
        lat: driver.currentLat,
        value: intensity,
        type: 'driver',
      });
    });

    areas.forEach(area => {
      const areaDrivers = onlineDrivers.filter(d =>
        Math.abs(d.currentLng - area.centerLng) < 0.05 &&
        Math.abs(d.currentLat - area.centerLat) < 0.05
      );
      
      if (areaDrivers.length > 0) {
        const intensity = Math.min(100, areaDrivers.length * 8);
        const pointCount = Math.min(20, Math.ceil(areaDrivers.length / 3));
        const points = generateHeatPoints(
          area.centerLng,
          area.centerLat,
          pointCount,
          intensity,
          0.035
        );
        allPoints.push(...points.map(p => ({ ...p, type: 'driver' as const })));
      }
    });
  }

  return allPoints;
};

export const calculateCapacityHeatmap = (filter?: QueryFilter): Array<{
  lng: number;
  lat: number;
  value: number;
  capacityGap: number;
  areaName: string;
}> => {
  const { orders, drivers, areas } = getCleanedDataset(filter);
  const onlineDrivers = drivers.filter(d => d.isOnline);

  const result: Array<{
    lng: number;
    lat: number;
    value: number;
    capacityGap: number;
    areaName: string;
  }> = [];

  areas.forEach(area => {
    const areaOrders = orders.filter(o => o.startArea === area.areaId).length;
    const areaDrivers = onlineDrivers.filter(d =>
      Math.abs(d.currentLng - area.centerLng) < 0.05 &&
      Math.abs(d.currentLat - area.centerLat) < 0.05
    ).length;

    const expectedDrivers = Math.ceil(areaOrders / 10);
    const capacityGap = Math.max(0, expectedDrivers - areaDrivers);
    
    const value = capacityGap > 0 
      ? Math.min(100, capacityGap * 15) 
      : Math.max(0, 50 - (areaDrivers - expectedDrivers) * 5);

    result.push({
      lng: area.centerLng,
      lat: area.centerLat,
      value,
      capacityGap,
      areaName: area.name,
    });

    for (let i = 0; i < Math.min(10, Math.ceil(areaOrders / 50)); i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 0.03;
      result.push({
        lng: area.centerLng + Math.cos(angle) * radius,
        lat: area.centerLat + Math.sin(angle) * radius,
        value: value * (0.3 + Math.random() * 0.4),
        capacityGap,
        areaName: area.name,
      });
    }
  });

  return result;
};

export const getHeatmapBounds = () => {
  const { areas } = getCleanedDataset();
  
  let minLng = Infinity, maxLng = -Infinity;
  let minLat = Infinity, maxLat = -Infinity;
  
  areas.forEach(area => {
    minLng = Math.min(minLng, area.centerLng - 0.05);
    maxLng = Math.max(maxLng, area.centerLng + 0.05);
    minLat = Math.min(minLat, area.centerLat - 0.05);
    maxLat = Math.max(maxLat, area.centerLat + 0.05);
  });

  return {
    minLng: Math.round(minLng * 1000) / 1000,
    maxLng: Math.round(maxLng * 1000) / 1000,
    minLat: Math.round(minLat * 1000) / 1000,
    maxLat: Math.round(maxLat * 1000) / 1000,
    centerLng: Math.round(((minLng + maxLng) / 2) * 1000) / 1000,
    centerLat: Math.round(((minLat + maxLat) / 2) * 1000) / 1000,
  };
};
