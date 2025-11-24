import { Router } from 'express';
import {
  createOrderFromCartHandler,
  listOrdersHandler,
  getOrderDetailHandler,
} from './controller';

const router = Router();

router.post('/', createOrderFromCartHandler);

router.get('/', listOrdersHandler);

router.get('/:orderId', getOrderDetailHandler);

export default router;
