import { Router } from 'express';
import {
  getDriverRanking,
  getDriverDetail,
  getDriverList,
} from '../controllers/driverController';

const router = Router();

router.get('/ranking', getDriverRanking);
router.get('/list', getDriverList);
router.get('/:driverId', getDriverDetail);

export default router;
