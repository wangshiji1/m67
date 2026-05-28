import type { Request, Response } from 'express';
import type { QueryFilter } from '../../shared/types';
import {
  calculateHeatmapData,
  calculateCapacityHeatmap,
  getHeatmapBounds,
} from '../services/heatmapAnalysis';

const parseFilter = (req: Request): QueryFilter | undefined => {
  const { dateRange, timeRange, areas } = req.query;
  
  if (!dateRange && !timeRange && !areas) {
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

  return filter;
};

export const getHeatmapData = (req: Request, res: Response) => {
  try {
    const { type } = req.query;
    const heatmapType = type === 'driver' ? 'driver' : 'order';
    const filter = parseFilter(req);
    const data = calculateHeatmapData(heatmapType, filter);
    res.json({
      type: heatmapType,
      data,
      bounds: getHeatmapBounds(),
    });
  } catch (error) {
    console.error('Error calculating heatmap data:', error);
    res.status(500).json({ error: 'Failed to calculate heatmap data' });
  }
};

export const getCapacityHeatmap = (req: Request, res: Response) => {
  try {
    const filter = parseFilter(req);
    const data = calculateCapacityHeatmap(filter);
    res.json({
      data,
      bounds: getHeatmapBounds(),
    });
  } catch (error) {
    console.error('Error calculating capacity heatmap:', error);
    res.status(500).json({ error: 'Failed to calculate capacity heatmap' });
  }
};

export const getHeatmapBoundsInfo = (_req: Request, res: Response) => {
  try {
    const bounds = getHeatmapBounds();
    res.json(bounds);
  } catch (error) {
    console.error('Error getting heatmap bounds:', error);
    res.status(500).json({ error: 'Failed to get heatmap bounds' });
  }
};
