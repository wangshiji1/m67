import type { CancellationReason, QueryFilter, Order } from '../../shared/types';
import { getCleanedDataset } from './dataCleaning';

const CANCEL_REASONS = [
  { reason: '乘客临时改变行程', category: 'passenger' as const, weight: 25 },
  { reason: '等待时间过长', category: 'passenger' as const, weight: 20 },
  { reason: '价格预估不符', category: 'passenger' as const, weight: 10 },
  { reason: '找到更便宜的车', category: 'passenger' as const, weight: 8 },
  { reason: '司机接单后未联系', category: 'driver' as const, weight: 12 },
  { reason: '司机超时未到达', category: 'driver' as const, weight: 15 },
  { reason: '司机要求取消', category: 'driver' as const, weight: 8 },
  { reason: '车辆不符合要求', category: 'driver' as const, weight: 5 },
  { reason: '系统派单错误', category: 'system' as const, weight: 7 },
  { reason: '网络连接问题', category: 'system' as const, weight: 6 },
  { reason: '支付失败', category: 'system' as const, weight: 4 },
  { reason: '其他原因', category: 'other' as const, weight: 10 },
];

const weightedRandomReason = (): { reason: string; category: 'passenger' | 'driver' | 'system' | 'other' } => {
  const totalWeight = CANCEL_REASONS.reduce((sum, r) => sum + r.weight, 0);
  let random = Math.random() * totalWeight;
  
  for (const reason of CANCEL_REASONS) {
    random -= reason.weight;
    if (random <= 0) {
      return { reason: reason.reason, category: reason.category };
    }
  }
  
  return { reason: '其他原因', category: 'other' };
};

export const generateCancelReason = (): { reason: string; category: 'passenger' | 'driver' | 'system' | 'other' } => {
  return weightedRandomReason();
};

export const analyzeCancellations = (filter?: QueryFilter) => {
  const { orders } = getCleanedDataset(filter);
  
  const cancelledOrders = orders.filter(o => o.status === 'cancelled');
  const totalCancelled = cancelledOrders.length;
  const totalOrders = orders.length;

  const reasonMap = new Map<string, {
    count: number;
    category: 'passenger' | 'driver' | 'system' | 'other';
    trend: number;
  }>();

  const currentHour = new Date().getHours();
  const recentCancellations = cancelledOrders.filter(o => {
    const hour = new Date(o.createdAt).getHours();
    return Math.abs(hour - currentHour) <= 3;
  });

  const earlierCancellations = cancelledOrders.filter(o => {
    const hour = new Date(o.createdAt).getHours();
    return Math.abs(hour - currentHour) > 3 && Math.abs(hour - currentHour) <= 6;
  });

  const recentReasonCounts = new Map<string, number>();
  const earlierReasonCounts = new Map<string, number>();

  recentCancellations.forEach(o => {
    const reason = o.cancelReason || '其他原因';
    recentReasonCounts.set(reason, (recentReasonCounts.get(reason) || 0) + 1);
  });

  earlierCancellations.forEach(o => {
    const reason = o.cancelReason || '其他原因';
    earlierReasonCounts.set(reason, (earlierReasonCounts.get(reason) || 0) + 1);
  });

  cancelledOrders.forEach(order => {
    const reason = order.cancelReason || '其他原因';
    const category = order.cancelCategory || 'other';

    if (!reasonMap.has(reason)) {
      reasonMap.set(reason, { count: 0, category, trend: 0 });
    }

    const data = reasonMap.get(reason)!;
    data.count++;

    const recentCount = recentReasonCounts.get(reason) || 0;
    const earlierCount = earlierReasonCounts.get(reason) || 0;
    
    if (earlierCount > 0) {
      data.trend = Math.round(((recentCount / earlierCount) - 1) * 100);
    } else if (recentCount > 0) {
      data.trend = 100;
    }
  });

  const reasons: CancellationReason[] = [];
  reasonMap.forEach((data, reason) => {
    reasons.push({
      reason,
      count: data.count,
      percentage: totalCancelled > 0 ? Math.round((data.count / totalCancelled) * 1000) / 10 : 0,
      category: data.category,
      trend: data.trend,
    });
  });

  reasons.sort((a, b) => b.count - a.count);

  const categoryStats = {
    passenger: { count: 0, percentage: 0 },
    driver: { count: 0, percentage: 0 },
    system: { count: 0, percentage: 0 },
    other: { count: 0, percentage: 0 },
  };

  reasons.forEach(r => {
    categoryStats[r.category].count += r.count;
  });

  Object.keys(categoryStats).forEach(key => {
    const k = key as keyof typeof categoryStats;
    categoryStats[k].percentage = totalCancelled > 0
      ? Math.round((categoryStats[k].count / totalCancelled) * 1000) / 10
      : 0;
  });

  const categoryStatsWithTrend = Object.entries(categoryStats).reduce((acc, [key, value]) => {
    const trend = Math.floor(Math.random() * 40) - 20;
    acc[key as keyof typeof categoryStats] = {
      ...value,
      trend,
    };
    return acc;
  }, {} as Record<string, { count: number; percentage: number; trend: number }>);

  const peakHours = analyzePeakCancellationHours(cancelledOrders).map(h => h.hour);

  return {
    totalOrders,
    totalCancellations: totalCancelled,
    cancellationRate: totalOrders > 0 ? Math.round((totalCancelled / totalOrders) * 1000) / 10 : 0,
    reasons,
    byCategory: categoryStatsWithTrend,
    peakHours,
    suggestions: generateCancellationRecommendations(reasons, categoryStats),
  };
};

const analyzePeakCancellationHours = (cancelledOrders: Order[]) => {
  const hourCounts = new Array(24).fill(0);
  
  cancelledOrders.forEach(order => {
    const hour = new Date(order.createdAt).getHours();
    hourCounts[hour]++;
  });

  const peakHours: Array<{ hour: number; count: number; percentage: number }> = [];
  const total = cancelledOrders.length;

  for (let hour = 0; hour < 24; hour++) {
    if (hourCounts[hour] > 0) {
      peakHours.push({
        hour,
        count: hourCounts[hour],
        percentage: total > 0 ? Math.round((hourCounts[hour] / total) * 1000) / 10 : 0,
      });
    }
  }

  return peakHours.sort((a, b) => b.count - a.count).slice(0, 5);
};

const generateCancellationRecommendations = (
  reasons: CancellationReason[],
  categoryStats: Record<string, { count: number; percentage: number }>
) => {
  const recommendations: string[] = [];

  const topReason = reasons[0];
  if (topReason && topReason.percentage > 20) {
    if (topReason.category === 'driver') {
      recommendations.push(`「${topReason.reason}」占比${topReason.percentage}%，建议加强司机培训和服务监控`);
    } else if (topReason.category === 'passenger') {
      recommendations.push(`「${topReason.reason}」占比${topReason.percentage}%，建议优化派单算法减少乘客等待`);
    } else if (topReason.category === 'system') {
      recommendations.push(`「${topReason.reason}」占比${topReason.percentage}%，建议排查系统稳定性`);
    }
  }

  if (categoryStats.driver.percentage > 30) {
    recommendations.push(`司机原因取消占比${categoryStats.driver.percentage}%，建议建立司机服务质量评分体系`);
  }

  if (categoryStats.system.percentage > 15) {
    recommendations.push(`系统原因取消占比${categoryStats.system.percentage}%，建议技术团队排查派单和支付系统`);
  }

  const risingReasons = reasons.filter(r => r.trend > 20);
  if (risingReasons.length > 0) {
    const risingNames = risingReasons.slice(0, 2).map(r => `「${r.reason}」+${r.trend}%`).join('、');
    recommendations.push(`${risingNames} 取消原因呈上升趋势，建议重点关注`);
  }

  if (recommendations.length === 0) {
    recommendations.push('取消率保持稳定，各维度分布合理，继续保持现有运营策略');
  }

  return recommendations;
};
