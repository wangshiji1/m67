import type { OrderPrediction, QueryFilter, TimeSlotData } from '../../shared/types';
import { calculateTimeSlotData } from './metricsCalculation';

export const predictOrders = (hours: number = 24, filter?: QueryFilter): OrderPrediction[] => {
  const historicalData = calculateTimeSlotData(filter);
  const predictions: OrderPrediction[] = [];

  const currentHour = new Date().getHours();

  for (let i = 1; i <= hours; i++) {
    const targetHour = (currentHour + i) % 24;

    const weights = [0.5, 0.3, 0.2];
    const historicalHours = [
      targetHour,
      (targetHour - 1 + 24) % 24,
      (targetHour + 1) % 24,
    ];

    let weightedSum = 0;
    let weightTotal = 0;

    historicalHours.forEach((h, idx) => {
      const data = historicalData.find(d => d.hour === h);
      if (data && data.orders > 0) {
        weightedSum += data.orders * weights[idx];
        weightTotal += weights[idx];
      }
    });

    const basePrediction = weightTotal > 0 ? weightedSum / weightTotal : 100;

    const hourMultipliers: Record<number, number> = {
      7: 1.3, 8: 1.5, 9: 1.4,
      11: 1.2, 12: 1.3, 13: 1.2,
      17: 1.4, 18: 1.6, 19: 1.5,
      21: 1.3, 22: 1.4, 23: 1.2,
      0: 0.8, 1: 0.5, 2: 0.3, 3: 0.2, 4: 0.2, 5: 0.3,
    };

    const hourMultiplier = hourMultipliers[targetHour] || 1.0;

    const dayOfWeek = new Date().getDay();
    const weekendMultiplier = (dayOfWeek === 0 || dayOfWeek === 6) ? 1.2 : 1.0;

    const trendFactor = i <= 6 ? 1 + (i * 0.02) : 1 - ((i - 6) * 0.01);

    let predictedOrders = Math.round(
      basePrediction * hourMultiplier * weekendMultiplier * trendFactor
    );
    predictedOrders = Math.max(10, predictedOrders);

    const stdDev = predictedOrders * 0.15;
    const lowerBound = Math.max(0, Math.round(predictedOrders - stdDev * 1.645));
    const upperBound = Math.round(predictedOrders + stdDev * 1.645);

    const baseConfidence = 85;
    const timeDecay = Math.min(i * 2, 30);
    const peakHourPenalty = hourMultiplier > 1.2 ? 10 : 0;
    const confidence = Math.max(50, baseConfidence - timeDecay - peakHourPenalty);

    const prevHour = (targetHour - 1 + 24) % 24;
    const prevData = historicalData.find(d => d.hour === prevHour);
    const currData = historicalData.find(d => d.hour === targetHour);

    let trend: 'up' | 'down' | 'stable' = 'stable';
    if (prevData && currData) {
      const changePercent = ((currData.orders - prevData.orders) / prevData.orders) * 100;
      if (changePercent > 10) trend = 'up';
      else if (changePercent < -10) trend = 'down';
    }

    predictions.push({
      hour: targetHour,
      predictedOrders,
      lowerBound,
      upperBound,
      confidence,
      trend,
    });
  }

  return predictions;
};

export const calculateCapacityRecommendation = (predictions: OrderPrediction[], currentDrivers: number, areaData?: any[]) => {
  const totalPredicted = predictions.reduce((sum, p) => sum + p.predictedOrders, 0);
  const avgOrdersPerHour = totalPredicted / predictions.length;
  const requiredDrivers = Math.ceil(avgOrdersPerHour / 8);

  const peakPredictions = predictions.filter(p => p.predictedOrders > avgOrdersPerHour * 1.2);
  const peakDriversNeeded = peakPredictions.length > 0
    ? Math.ceil(Math.max(...peakPredictions.map(p => p.predictedOrders)) / 8)
    : requiredDrivers;

  const peakHour = peakPredictions.length > 0
    ? peakPredictions.reduce((max, p) => p.predictedOrders > max.predictedOrders ? p : max).hour
    : predictions[0]?.hour || 0;

  const gap = Math.max(0, peakDriversNeeded - Math.ceil(currentDrivers / 24));

  const hotspots = areaData && areaData.length > 0
    ? areaData
        .filter(a => a.capacityGap > 5)
        .sort((a, b) => b.capacityGap - a.capacityGap)
        .slice(0, 3)
        .map(a => ({
          areaName: a.areaName,
          gap: a.capacityGap,
          orders: a.orders,
        }))
    : [];

  return {
    totalPredictedOrders: totalPredicted,
    avgOrdersPerHour: Math.round(avgOrdersPerHour),
    currentDrivers,
    requiredDrivers,
    peakDriversNeeded,
    gap,
    peakHour,
    hotspots,
    suggestions: generateRecommendations(predictions, Math.ceil(currentDrivers / 24)),
  };
};

const generateRecommendations = (predictions: OrderPrediction[], currentDriversPerHour: number) => {
  const recommendations: string[] = [];
  const peakHours = predictions.filter(p => p.predictedOrders > 200);
  const lowHours = predictions.filter(p => p.predictedOrders < 50);

  if (peakHours.length > 0) {
    const peakTimes = peakHours.map(p => `${p.hour}:00`).join('、');
    recommendations.push(`高峰时段(${peakTimes})预计订单激增，建议增加${Math.round(peakHours.length * 0.8)}名机动司机待命`);
  }

  if (lowHours.length > 3) {
    recommendations.push('低峰时段订单量较少，可安排司机进行车辆维护和培训');
  }

  const highConfidence = predictions.filter(p => p.confidence >= 80);
  if (highConfidence.length >= 12) {
    recommendations.push('预测置信度较高，建议参考预测结果提前30分钟调度车辆');
  }

  const uptrendHours = predictions.filter(p => p.trend === 'up');
  if (uptrendHours.length >= 3) {
    const uptrendTimes = uptrendHours.slice(0, 3).map(p => `${p.hour}:00`).join('、');
    recommendations.push(`${uptrendTimes}时段呈上升趋势，建议提前发布运力激励政策`);
  }

  if (recommendations.length === 0) {
    recommendations.push('预测时段订单平稳，当前运力配置可满足需求');
  }

  return recommendations;
};
