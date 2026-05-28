import { Router } from 'express';
import {
  getCoreMetrics,
  getTimeSlotMetrics,
  getAreaMetrics,
} from '../controllers/metricsController';

const router = Router();

router.get('/core', getCoreMetrics);
router.get('/timeslots', getTimeSlotMetrics);
router.get('/areas', getAreaMetrics);

export default router;
