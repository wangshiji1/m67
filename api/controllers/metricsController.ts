import type { Request, Response } from 'express';
import type { QueryFilter } from '../../shared/types';
import {
  calculateCoreMetrics,
  calculateTimeSlotData,
  calculateAreaData,
} from '../services/metricsCalculation';

const parseFilter = (req: Request): QueryFilter | undefined => {
  const { dateRange, timeRange, areas, driverLevels, driverTags, minRating } = req.query;
  
  if (!dateRange && !timeRange && !areas && !driverLevels && !driverTags && !minRating) {
    return undefined;
  }

  const filter: QueryFilter = {};

  if (dateRange && typeof dateRange === 'string') {
    const dates = dateRange.split(',');
    if (dates.length === 2) {
      filter.dateRange = [dates[0], dates[1]];
    }
  }

  if (timeRange && typeof timeRange === 'string') {
    const times = timeRange.split(',').map(Number);
    if (times.length === 2 && !isNaN(times[0]) && !isNaN(times[1])) {
      filter.timeRange = [times[0], times[1]];
    }
  }

  if (areas && typeof areas === 'string') {
    filter.areas = areas.split(',');
  }

  if (driverLevels && typeof driverLevels === 'string') {
    const levels = driverLevels.split(',').map(Number).filter(n => !isNaN(n));
    if (levels.length > 0) {
      filter.driverLevels = levels;
    }
  }

  if (driverTags && typeof driverTags === 'string') {
    filter.driverTags = driverTags.split(',');
  }

  if (minRating && typeof minRating === 'string') {
    const rating = parseFloat(minRating);
    if (!isNaN(rating)) {
      filter.minRating = rating;
    }
  }

  return filter;
};

export const getCoreMetrics = (req: Request, res: Response) => {
  try {
    const filter = parseFilter(req);
    const metrics = calculateCoreMetrics(filter);
    res.json(metrics);
  } catch (error) {
    console.error('Error calculating core metrics:', error);
    res.status(500).json({ error: 'Failed to calculate core metrics' });
  }
};

export const getTimeSlotMetrics = (req: Request, res: Response) => {
  try {
    const filter = parseFilter(req);
    const data = calculateTimeSlotData(filter);
    res.json(data);
  } catch (error) {
    console.error('Error calculating time slot metrics:', error);
    res.status(500).json({ error: 'Failed to calculate time slot metrics' });
  }
};

export const getAreaMetrics = (req: Request, res: Response) => {
  try {
    const filter = parseFilter(req);
    const data = calculateAreaData(filter);
    res.json(data);
  } catch (error) {
    console.error('Error calculating area metrics:', error);
    res.status(500).json({ error: 'Failed to calculate area metrics' });
  }
};
