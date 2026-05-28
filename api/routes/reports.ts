import { Router } from 'express';
import {
  getReportData,
  getOrderFlow,
  getReviewTags,
  exportReport,
  getReviews,
} from '../controllers/reportController';

const router = Router();

router.get('/', getReportData);
router.get('/flow', getOrderFlow);
router.get('/tags', getReviewTags);
router.get('/reviews', getReviews);
router.get('/export', exportReport);
router.get('/export/:type/:format?', exportReport);
router.post('/export/:type/:format?', exportReport);

export default router;
