import { Router } from 'express';
import {
  initPaymentHandler,
  webhookHandler,
  getPaymentHandler,
} from './controller';

const router = Router();

router.post('/:orderId/init', initPaymentHandler);

router.post('/webhook', webhookHandler);

router.get('/by-id/:paymentId', getPaymentHandler);

export default router;
