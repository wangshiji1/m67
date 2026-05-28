import type { Request, Response } from 'express';
import type { QueryFilter } from '../../shared/types';
import {
  generateReportData,
  generateExportData,
  exportToCSV,
  type ReportType,
} from '../services/reportGenerator';
import { calculateOrderFlow, calculateReviewTagStats } from '../services/metricsCalculation';

const parseFilter = (req: Request): QueryFilter | undefined => {
  const { dateRange, timeRange, areas, driverLevels } = req.query;
  
  if (!dateRange && !timeRange && !areas && !driverLevels) {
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

  return filter;
};

export const getReportData = (req: Request, res: Response) => {
  try {
    const filter = parseFilter(req);
    const data = generateReportData(filter);
    res.json(data);
  } catch (error) {
    console.error('Error generating report data:', error);
    res.status(500).json({ error: 'Failed to generate report data' });
  }
};

export const getOrderFlow = (req: Request, res: Response) => {
  try {
    const { limit } = req.query;
    const limitNum = limit ? parseInt(limit as string, 10) : 15;
    const filter = parseFilter(req);
    const data = calculateOrderFlow(Math.min(30, limitNum), filter);
    res.json(data);
  } catch (error) {
    console.error('Error calculating order flow:', error);
    res.status(500).json({ error: 'Failed to calculate order flow' });
  }
};

export const getReviewTags = (req: Request, res: Response) => {
  try {
    const filter = parseFilter(req);
    const data = calculateReviewTagStats(filter);
    res.json(data);
  } catch (error) {
    console.error('Error calculating review tags:', error);
    res.status(500).json({ error: 'Failed to calculate review tags' });
  }
};

export const exportReport = (req: Request, res: Response) => {
  try {
    const { type: paramType, format: paramFormat } = req.params;
    const { type: queryType, format: queryFormat = 'csv' } = req.query;
    const type = paramType || queryType || 'order';
    const format = paramFormat || queryFormat || 'csv';
    const filter = parseFilter(req) || req.body;

    const reportTypes: ReportType[] = ['timeslot', 'area', 'driver', 'order'];
    if (!reportTypes.includes(type as ReportType)) {
      return res.status(400).json({ error: 'Invalid report type' });
    }

    const data = generateExportData(type as ReportType, filter);

    if (format === 'csv') {
      const csvContent = exportToCSV(data, `${type}_report.csv`);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${type}_report.csv"`);
      res.send('\uFEFF' + csvContent);
    } else if (format === 'json') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${type}_report.json"`);
      res.json(data);
    } else {
      res.status(400).json({ error: 'Unsupported format. Use csv or json.' });
    }
  } catch (error) {
    console.error('Error exporting report:', error);
    res.status(500).json({ error: 'Failed to export report' });
  }
};

export const getReviews = (req: Request, res: Response) => {
  try {
    const { minRating, limit = 50 } = req.query;
    const filter = parseFilter(req);
    const { reviews } = getCleanedDataset(filter);

    let filteredReviews = reviews;
    if (minRating) {
      const minRatingNum = parseInt(minRating as string, 10);
      filteredReviews = reviews.filter(r => r.rating >= minRatingNum);
    }

    const sortedReviews = [...filteredReviews]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, Math.min(200, parseInt(limit as string, 10)));

    res.json(sortedReviews);
  } catch (error) {
    console.error('Error getting reviews:', error);
    res.status(500).json({ error: 'Failed to get reviews' });
  }
};

function getCleanedDataset(filter: QueryFilter | undefined) {
  const { getCleanedDataset } = require('../services/dataCleaning');
  return getCleanedDataset(filter);
}
