import type { Request, Response } from 'express';
import { getCleanedDataset } from '../services/dataCleaning';
import type { QueryFilter } from '../../shared/types';

const parseFilter = (req: Request): QueryFilter | undefined => {
  const { timeRange, areaId } = req.query;
  
  if (!timeRange && !areaId) {
    return undefined;
  }

  const filter: QueryFilter = {};

  if (timeRange && typeof timeRange === 'string') {
    filter.timeRange = timeRange as any;
  }

  if (areaId && typeof areaId === 'string') {
    filter.areas = [areaId];
  }

  return filter;
};

export const getOrders = (req: Request, res: Response) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const filter = parseFilter(req);
    const { orders } = getCleanedDataset(filter);

    const pageNum = parseInt(page as string, 10);
    const pageSizeNum = parseInt(pageSize as string, 10);
    const startIndex = (pageNum - 1) * pageSizeNum;
    const endIndex = startIndex + pageSizeNum;

    const sortedOrders = [...orders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const paginatedOrders = sortedOrders.slice(startIndex, endIndex);

    res.json({
      orders: paginatedOrders,
      total: sortedOrders.length,
      page: pageNum,
      pageSize: pageSizeNum,
    });
  } catch (error) {
    console.error('Error getting orders:', error);
    res.status(500).json({ error: 'Failed to get orders' });
  }
};
