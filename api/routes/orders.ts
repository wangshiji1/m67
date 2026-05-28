import { Router } from 'express';
import { getOrderFlow } from '../controllers/reportController';
import { getOrders } from '../controllers/orderController';

const router = Router();

router.get('/', getOrders);
router.get('/flow', getOrderFlow);

export default router;
