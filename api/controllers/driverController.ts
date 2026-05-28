import type { Request, Response } from 'express';
import type { QueryFilter } from '../../shared/types';
import { calculateDriverRanking } from '../services/metricsCalculation';
import { getCleanedDataset } from '../services/dataCleaning';

const parseFilter = (req: Request): QueryFilter | undefined => {
  const { dateRange, driverLevels } = req.query;
  
  if (!dateRange && !driverLevels) {
    return undefined;
  }

  const filter: QueryFilter = {};

  if (dateRange && typeof dateRange === 'string') {
    const dates = dateRange.split(',');
    if (dates.length === 2) {
      filter.dateRange = [dates[0], dates[1]];
    }
  }

  if (driverLevels && typeof driverLevels === 'string') {
    const levels = driverLevels.split(',').map(Number).filter(n => !isNaN(n));
    if (levels.length > 0) {
      filter.driverLevels = levels;
    }
  }

  return filter;
};

export const getDriverRanking = (req: Request, res: Response) => {
  try {
    const { limit } = req.query;
    const limitNum = limit ? parseInt(limit as string, 10) : 20;
    const filter = parseFilter(req);
    const data = calculateDriverRanking(Math.min(100, limitNum), filter);
    res.json(data);
  } catch (error) {
    console.error('Error getting driver ranking:', error);
    res.status(500).json({ error: 'Failed to get driver ranking' });
  }
};

export const getDriverDetail = (req: Request, res: Response) => {
  try {
    const { driverId } = req.params;
    const { drivers, orders, reviews } = getCleanedDataset();
    
    const driver = drivers.find(d => d.driverId === driverId);
    if (!driver) {
      return res.status(404).json({ error: 'Driver not found' });
    }

    const driverOrders = orders.filter(o => o.driverId === driverId);
    const driverReviews = reviews.filter(r => r.driverId === driverId);
    
    const completedOrders = driverOrders.filter(o => o.status === 'completed');
    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.amount, 0);
    const avgRating = driverReviews.length > 0
      ? driverReviews.reduce((sum, r) => sum + r.rating, 0) / driverReviews.length
      : driver.rating;

    res.json({
      driver,
      stats: {
        totalOrders: driverOrders.length,
        completedOrders: completedOrders.length,
        cancelledOrders: driverOrders.filter(o => o.status === 'cancelled').length,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        avgOrderAmount: completedOrders.length > 0
          ? Math.round((totalRevenue / completedOrders.length) * 100) / 100
          : 0,
        avgRating: Math.round(avgRating * 100) / 100,
        reviewCount: driverReviews.length,
      },
      recentOrders: driverOrders
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 20),
      recentReviews: driverReviews
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 20),
    });
  } catch (error) {
    console.error('Error getting driver detail:', error);
    res.status(500).json({ error: 'Failed to get driver detail' });
  }
};

export const getDriverList = (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 20 } = req.query;
    const { drivers } = getCleanedDataset(parseFilter(req));
    
    const pageNum = parseInt(page as string, 10);
    const sizeNum = parseInt(pageSize as string, 10);
    const start = (pageNum - 1) * sizeNum;
    const end = start + sizeNum;

    res.json({
      total: drivers.length,
      page: pageNum,
      pageSize: sizeNum,
      data: drivers.slice(start, end),
    });
  } catch (error) {
    console.error('Error getting driver list:', error);
    res.status(500).json({ error: 'Failed to get driver list' });
  }
};
