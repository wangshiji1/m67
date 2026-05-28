import { Router } from 'express';
import {
  getHeatmapData,
  getCapacityHeatmap,
  getHeatmapBoundsInfo,
} from '../controllers/heatmapController';

const router = Router();

router.get('/', getHeatmapData);
router.get('/capacity', getCapacityHeatmap);
router.get('/bounds', getHeatmapBoundsInfo);

export default router;
