import type { Request, Response } from 'express';
import type { QueryFilter, CustomReportRequest } from '../../shared/types';
import { predictOrders, calculateCapacityRecommendation } from '../services/predictionService';
import { analyzeCancellations } from '../services/cancellationAnalysis';
import { getAvailableFields, generateCustomReport, exportCustomReport } from '../services/customReportService';
import { getCleanedDataset } from '../services/dataCleaning';
import { calculateAreaData } from '../services/metricsCalculation';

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

export const getPrediction = (req: Request, res: Response) => {
  try {
    const { hours = '24' } = req.query;
    const filter = parseFilter(req);
    const predictionHours = parseInt(hours as string, 10);
    
    const predictions = predictOrders(Math.min(72, Math.max(1, predictionHours)), filter);
    const { drivers } = getCleanedDataset(filter);
    const onlineDrivers = drivers.filter(d => d.isOnline).length;
    const areaData = calculateAreaData(filter);
    const recommendation = calculateCapacityRecommendation(predictions, onlineDrivers, areaData);

    res.json({
      predictions,
      recommendation,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error generating prediction:', error);
    res.status(500).json({ error: 'Failed to generate prediction' });
  }
};

export const getCancellationAnalysis = (req: Request, res: Response) => {
  try {
    const filter = parseFilter(req);
    const analysis = analyzeCancellations(filter);
    res.json(analysis);
  } catch (error) {
    console.error('Error analyzing cancellations:', error);
    res.status(500).json({ error: 'Failed to analyze cancellations' });
  }
};

export const getReportFields = (req: Request, res: Response) => {
  try {
    const fields = getAvailableFields();
    res.json(fields);
  } catch (error) {
    console.error('Error getting report fields:', error);
    res.status(500).json({ error: 'Failed to get report fields' });
  }
};

export const previewCustomReport = (req: Request, res: Response) => {
  try {
    const { fields, filter } = req.body;
    
    if (!fields || !Array.isArray(fields) || fields.length === 0) {
      return res.status(400).json({ error: 'Please select at least one field' });
    }

    const request: CustomReportRequest = {
      fields,
      filter: filter || parseFilter(req),
      format: 'json',
    };

    const report = generateCustomReport(request);
    res.json(report);
  } catch (error) {
    console.error('Error generating custom report:', error);
    res.status(500).json({ error: 'Failed to generate custom report' });
  }
};

export const exportCustomReportHandler = (req: Request, res: Response) => {
  try {
    const { fields, filter, fileName } = req.body;
    const format = (req.query.format as string) || 'csv';
    
    if (!fields || !Array.isArray(fields) || fields.length === 0) {
      return res.status(400).json({ error: 'Please select at least one field' });
    }

    const validFormats = ['csv', 'json', 'excel'];
    if (!validFormats.includes(format)) {
      return res.status(400).json({ error: 'Invalid format. Use csv, json, or excel' });
    }

    const request: CustomReportRequest = {
      fields,
      filter: filter || parseFilter(req),
      format: format as any,
      fileName,
    };

    const result = exportCustomReport(request, format as any);

    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(result.fileName)}`);
    res.send(result.content);
  } catch (error) {
    console.error('Error exporting custom report:', error);
    res.status(500).json({ error: 'Failed to export custom report' });
  }
};
