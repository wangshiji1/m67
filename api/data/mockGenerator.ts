import type { Order, Driver, Trajectory, OrderReview } from '../../shared/types';
import { AREAS, getWeightedRandomArea, getRandomArea, getAreaName } from './areas';
import { generateCancelReason } from '../services/cancellationAnalysis';

const DRIVER_NAMES = [
  '张师傅', '李师傅', '王师傅', '刘师傅', '陈师傅', '杨师傅', '赵师傅', '黄师傅',
  '周师傅', '吴师傅', '徐师傅', '孙师傅', '马师傅', '朱师傅', '胡师傅', '林师傅',
  '何师傅', '高师傅', '罗师傅', '郑师傅', '梁师傅', '谢师傅', '宋师傅', '唐师傅',
  '许师傅', '韩师傅', '冯师傅', '邓师傅', '曹师傅', '彭师傅', '曾师傅', '萧师傅',
  '田师傅', '董师傅', '袁师傅', '潘师傅', '于师傅', '蒋师傅', '蔡师傅', '余师傅',
  '杜师傅', '叶师傅', '程师傅', '苏师傅', '魏师傅', '吕师傅', '丁师傅', '任师傅',
  '沈师傅', '姚师傅', '卢师傅', '傅师傅', '钟师傅', '姜师傅', '崔师傅', '谭师傅',
  '廖师傅', '范师傅', '汪师傅', '陆师傅', '金师傅', '石师傅', '戴师傅', '贾师傅',
];

const VEHICLE_TYPES = ['经济型', '舒适型', '商务型', '豪华型'];

const DRIVER_TAGS = ['新手司机', '老司机', '星级司机', '优质服务', '平稳驾驶', '熟悉路况', '准时达人', '新能源', '舒适车型', '商务用车', '夜班司机', '早班司机', '高峰活跃', '周末活跃', '区域熟手', '好评如潮', '零投诉', '高完单率', '快速响应', '礼让行人'];

const REVIEW_TAGS_POSITIVE = ['服务热情', '驾驶平稳', '车况良好', '路线熟悉', '准时到达', '车内干净', '主动帮忙', '沟通顺畅'];
const REVIEW_TAGS_NEGATIVE = ['服务态度差', '驾驶不平稳', '车况较差', '绕路', '迟到', '车内异味', '不熟悉路线', '沟通困难'];

const REVIEW_COMMENTS = [
  '司机师傅非常专业，一路平稳，推荐！',
  '准时到达，服务态度很好，下次还会叫车。',
  '车内很干净，驾驶平稳，体验很棒。',
  '司机熟悉路况，选择了最优路线，节省时间。',
  '服务热情，主动帮忙搬行李，点赞！',
  '整体体验不错，价格合理，车况良好。',
  '司机很健谈，旅途很愉快。',
  '车况很好，空调制冷效果棒。',
  '稍微有点迟到，但服务态度很好。',
  '希望司机能更熟悉路线。',
];

let orderCounter = 0;
let driverCounter = 0;
let trajectoryCounter = 0;
let reviewCounter = 0;

const generateId = (prefix: string, counter: number): string => {
  return `${prefix}${String(counter).padStart(6, '0')}`;
};

const randomInRange = (min: number, max: number): number => {
  return Math.random() * (max - min) + min;
};

const randomInt = (min: number, max: number): number => {
  return Math.floor(randomInRange(min, max + 1));
};

const getHourWeight = (hour: number): number => {
  if (hour >= 7 && hour <= 9) return 2.5;
  if (hour >= 17 && hour <= 19) return 2.8;
  if (hour >= 11 && hour <= 13) return 1.5;
  if (hour >= 21 && hour <= 23) return 1.8;
  if (hour >= 0 && hour <= 5) return 0.3;
  return 1.0;
};

const isPeakHour = (hour: number): boolean => {
  return (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 19);
};

export const generateDriver = (): Driver => {
  driverCounter++;
  const level = randomInt(1, 3);
  const baseRating = 4.2 + (level - 1) * 0.3;
  const area = getRandomArea();
  
  const tagCount = randomInt(1, 4);
  const tags: string[] = [];
  for (let i = 0; i < tagCount; i++) {
    const tag = DRIVER_TAGS[randomInt(0, DRIVER_TAGS.length - 1)];
    if (!tags.includes(tag)) {
      tags.push(tag);
    }
  }
  
  return {
    driverId: generateId('D', driverCounter),
    name: DRIVER_NAMES[driverCounter % DRIVER_NAMES.length],
    level,
    rating: Math.min(5, baseRating + randomInRange(-0.2, 0.3)),
    isOnline: Math.random() > 0.25,
    currentLng: area.centerLng + randomInRange(-0.02, 0.02),
    currentLat: area.centerLat + randomInRange(-0.02, 0.02),
    totalOrders: randomInt(50, 800),
    onlineHours: randomInt(4, 12),
    income: randomInt(200, 1500),
    vehicleType: VEHICLE_TYPES[randomInt(0, VEHICLE_TYPES.length - 1)],
    tags,
  };
};

export const generateDrivers = (count: number): Driver[] => {
  const drivers: Driver[] = [];
  for (let i = 0; i < count; i++) {
    drivers.push(generateDriver());
  }
  return drivers;
};

export const generateOrder = (baseDate: Date, availableDrivers: Driver[]): Order | null => {
  if (availableDrivers.length === 0) return null;
  
  const hour = randomInt(0, 23);
  const hourWeight = getHourWeight(hour);
  
  if (Math.random() > hourWeight) return null;
  
  orderCounter++;
  
  const peakHour = isPeakHour(hour);
  const startArea = getWeightedRandomArea(peakHour);
  const endArea = getWeightedRandomArea(false);
  
  const orderDate = new Date(baseDate);
  orderDate.setHours(hour, randomInt(0, 59), randomInt(0, 59));
  
  const acceptDelay = randomInt(10, 120);
  const pickupDelay = randomInt(60, 600);
  const rideDuration = randomInt(600, 3600);
  
  const distance = randomInRange(1.5, 25);
  const baseAmount = distance * 2.5 + 8;
  const peakSurcharge = peakHour ? baseAmount * 0.15 : 0;
  const amount = Math.round((baseAmount + peakSurcharge) * 100) / 100;
  
  const driver = availableDrivers[randomInt(0, availableDrivers.length - 1)];
  
  const status: Order['status'] = Math.random() > 0.05 ? 'completed' : 'cancelled';
  
  const order: Order = {
    orderId: generateId('O', orderCounter),
    driverId: driver.driverId,
    areaId: startArea.areaId,
    createdAt: orderDate.toISOString(),
    acceptedAt: new Date(orderDate.getTime() + acceptDelay * 1000).toISOString(),
    pickupAt: new Date(orderDate.getTime() + (acceptDelay + pickupDelay) * 1000).toISOString(),
    completedAt: new Date(orderDate.getTime() + (acceptDelay + pickupDelay + rideDuration) * 1000).toISOString(),
    startArea: startArea.areaId,
    endArea: endArea.areaId,
    pickupArea: startArea.name,
    dropoffArea: endArea.name,
    startLng: startArea.centerLng + randomInRange(-0.01, 0.01),
    startLat: startArea.centerLat + randomInRange(-0.01, 0.01),
    endLng: endArea.centerLng + randomInRange(-0.01, 0.01),
    endLat: endArea.centerLat + randomInRange(-0.01, 0.01),
    distance,
    amount,
    fare: amount,
    status,
  };

  if (status === 'cancelled') {
    const cancelInfo = generateCancelReason();
    order.cancelledAt = new Date(orderDate.getTime() + (acceptDelay + randomInt(60, 600)) * 1000).toISOString();
    order.cancelReason = cancelInfo.reason;
    order.cancelCategory = cancelInfo.category;
  }

  return order;
};

export const generateOrders = (baseDate: Date, count: number, drivers: Driver[]): Order[] => {
  const orders: Order[] = [];
  const availableDrivers = drivers.filter(d => d.isOnline);
  
  for (let i = 0; i < count * 3; i++) {
    const order = generateOrder(baseDate, availableDrivers);
    if (order) {
      orders.push(order);
      if (orders.length >= count) break;
    }
  }
  
  return orders;
};

export const generateTrajectory = (order: Order): Trajectory[] => {
  const trajectories: Trajectory[] = [];
  const pointCount = randomInt(10, 20);
  
  const startTime = new Date(order.pickupAt).getTime();
  const endTime = new Date(order.completedAt).getTime();
  const interval = (endTime - startTime) / pointCount;
  
  for (let i = 0; i < pointCount; i++) {
    trajectoryCounter++;
    const progress = i / (pointCount - 1);
    const currentTime = startTime + interval * i;
    
    trajectories.push({
      trajectoryId: generateId('T', trajectoryCounter),
      driverId: order.driverId,
      orderId: order.orderId,
      timestamp: new Date(currentTime).toISOString(),
      lng: order.startLng + (order.endLng - order.startLng) * progress + randomInRange(-0.001, 0.001),
      lat: order.startLat + (order.endLat - order.startLat) * progress + randomInRange(-0.001, 0.001),
      speed: randomInRange(20, 80),
    });
  }
  
  return trajectories;
};

export const generateReview = (order: Order): OrderReview | null => {
  if (order.status !== 'completed' || Math.random() > 0.95) return null;
  
  reviewCounter++;
  
  const baseRating = 3.5 + Math.random() * 1.5;
  const rating = Math.min(5, Math.max(1, Math.round(baseRating)));
  
  const isPositive = rating >= 4;
  const tagPool = isPositive ? REVIEW_TAGS_POSITIVE : REVIEW_TAGS_NEGATIVE;
  const tagCount = randomInt(1, 3);
  const tags: string[] = [];
  
  for (let i = 0; i < tagCount; i++) {
    const tag = tagPool[randomInt(0, tagPool.length - 1)];
    if (!tags.includes(tag)) tags.push(tag);
  }
  
  return {
    orderId: order.orderId,
    driverId: order.driverId,
    rating,
    tags,
    comment: REVIEW_COMMENTS[randomInt(0, REVIEW_COMMENTS.length - 1)],
    createdAt: new Date(new Date(order.completedAt).getTime() + randomInt(300000, 3600000)).toISOString(),
    areaName: getAreaName(order.startArea),
  };
};

export const generateReviews = (orders: Order[]): OrderReview[] => {
  const reviews: OrderReview[] = [];
  for (const order of orders) {
    const review = generateReview(order);
    if (review) reviews.push(review);
  }
  return reviews;
};

export interface MockDataset {
  drivers: Driver[];
  orders: Order[];
  trajectories: Trajectory[];
  reviews: OrderReview[];
  areas: typeof AREAS;
}

export const generateFullDataset = (): MockDataset => {
  const today = new Date();
  const drivers = generateDrivers(500);
  const orders = generateOrders(today, 8000, drivers);
  const trajectories: Trajectory[] = [];
  
  for (const order of orders) {
    if (order.status === 'completed') {
      trajectories.push(...generateTrajectory(order));
    }
  }
  
  const reviews = generateReviews(orders);
  
  return {
    drivers,
    orders,
    trajectories,
    reviews,
    areas: AREAS,
  };
};
