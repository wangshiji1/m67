import { Router } from 'express';
import {
  getPrediction,
  getCancellationAnalysis,
  getReportFields,
  previewCustomReport,
  exportCustomReportHandler,
} from '../controllers/analyticsController';

const router = Router();

router.get('/prediction', getPrediction);
router.get('/cancellations', getCancellationAnalysis);
router.get('/reports/fields', getReportFields);
router.post('/reports/preview', previewCustomReport);
router.post('/reports/export', exportCustomReportHandler);
router.post('/reports/export/:format', exportCustomReportHandler);

export default router;
