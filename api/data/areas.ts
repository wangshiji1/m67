import type { Area } from '../../shared/types';

export const AREAS: Area[] = [
  { areaId: 'A001', name: '中心商业区', centerLng: 116.397, centerLat: 39.908, type: 'commercial', densityWeight: 2.5 },
  { areaId: 'A002', name: '国贸CBD', centerLng: 116.465, centerLat: 39.915, type: 'commercial', densityWeight: 2.3 },
  { areaId: 'A003', name: '中关村科技园', centerLng: 116.315, centerLat: 39.985, type: 'commercial', densityWeight: 1.9 },
  { areaId: 'A004', name: '望京SOHO', centerLng: 116.475, centerLat: 40.005, type: 'commercial', densityWeight: 1.8 },
  { areaId: 'A005', name: '三里屯', centerLng: 116.455, centerLat: 39.935, type: 'entertainment', densityWeight: 2.0 },
  { areaId: 'A006', name: '西单商圈', centerLng: 116.375, centerLat: 39.915, type: 'commercial', densityWeight: 1.9 },
  { areaId: 'A007', name: '王府井', centerLng: 116.415, centerLat: 39.915, type: 'commercial', densityWeight: 1.8 },
  { areaId: 'A008', name: '北京西站', centerLng: 116.325, centerLat: 39.895, type: 'transport', densityWeight: 2.2 },
  { areaId: 'A009', name: '北京南站', centerLng: 116.385, centerLat: 39.865, type: 'transport', densityWeight: 2.4 },
  { areaId: 'A010', name: '首都机场T3', centerLng: 116.605, centerLat: 40.085, type: 'transport', densityWeight: 2.1 },
  { areaId: 'A011', name: '大兴机场', centerLng: 116.415, centerLat: 39.525, type: 'transport', densityWeight: 1.9 },
  { areaId: 'A012', name: '朝阳公园', centerLng: 116.485, centerLat: 39.935, type: 'entertainment', densityWeight: 1.4 },
  { areaId: 'A013', name: '欢乐谷', centerLng: 116.495, centerLat: 39.875, type: 'entertainment', densityWeight: 1.3 },
  { areaId: 'A014', name: '什刹海', centerLng: 116.385, centerLat: 39.945, type: 'entertainment', densityWeight: 1.5 },
  { areaId: 'A015', name: '南锣鼓巷', centerLng: 116.405, centerLat: 39.935, type: 'entertainment', densityWeight: 1.6 },
  { areaId: 'A016', name: '回龙观', centerLng: 116.345, centerLat: 40.075, type: 'residential', densityWeight: 1.8 },
  { areaId: 'A017', name: '天通苑', centerLng: 116.415, centerLat: 40.065, type: 'residential', densityWeight: 1.9 },
  { areaId: 'A018', name: '通州北苑', centerLng: 116.655, centerLat: 39.915, type: 'residential', densityWeight: 1.7 },
  { areaId: 'A019', name: '亦庄', centerLng: 116.515, centerLat: 39.795, type: 'residential', densityWeight: 1.6 },
  { areaId: 'A020', name: '五道口', centerLng: 116.335, centerLat: 39.995, type: 'commercial', densityWeight: 1.7 },
  { areaId: 'A021', name: '上地', centerLng: 116.315, centerLat: 40.035, type: 'commercial', densityWeight: 1.5 },
  { areaId: 'A022', name: '西二旗', centerLng: 116.305, centerLat: 40.055, type: 'commercial', densityWeight: 1.6 },
  { areaId: 'A023', name: '东直门', centerLng: 116.435, centerLat: 39.945, type: 'transport', densityWeight: 1.8 },
  { areaId: 'A024', name: '西直门', centerLng: 116.355, centerLat: 39.945, type: 'transport', densityWeight: 1.7 },
  { areaId: 'A025', name: '建国门', centerLng: 116.435, centerLat: 39.905, type: 'commercial', densityWeight: 1.6 },
  { areaId: 'A026', name: '亮马桥', centerLng: 116.465, centerLat: 39.955, type: 'commercial', densityWeight: 1.5 },
  { areaId: 'A027', name: '酒仙桥', centerLng: 116.495, centerLat: 39.985, type: 'residential', densityWeight: 1.4 },
  { areaId: 'A028', name: '北苑', centerLng: 116.415, centerLat: 40.035, type: 'residential', densityWeight: 1.5 },
  { areaId: 'A029', name: '双桥', centerLng: 116.555, centerLat: 39.905, type: 'residential', densityWeight: 1.3 },
  { areaId: 'A030', name: '古城', centerLng: 116.235, centerLat: 39.915, type: 'residential', densityWeight: 1.4 },
];

export const getAreaName = (areaId: string): string => {
  const area = AREAS.find(a => a.areaId === areaId);
  return area?.name || '未知区域';
};

export const getRandomArea = (): Area => {
  return AREAS[Math.floor(Math.random() * AREAS.length)];
};

export const getWeightedRandomArea = (peakHour: boolean): Area => {
  const weights = AREAS.map(area => {
    let weight = area.densityWeight;
    if (peakHour) {
      if (area.type === 'commercial' || area.type === 'transport') {
        weight *= 1.8;
      }
    }
    return weight;
  });
  
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  let random = Math.random() * totalWeight;
  
  for (let i = 0; i < AREAS.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      return AREAS[i];
    }
  }
  
  return AREAS[0];
};
