import { Router, Request, Response } from 'express';
import authRoutes from '../modules/auth/routes';
import cartRoutes from '../modules/cart/routes';
import orderRoutes from '../modules/orders/routes';
import paymentRoutes from '../modules/payments/routes';
import enrollmentsRoutes from '../modules/enrollments/routes';
import progressRoutes from '../modules/progress/routes';
import coursesRoutes from '../modules/courses/routes';
import certificatesRoutes from '../modules/certificates/routes';
import feedbackRoutes from '../modules/feedback/routes';
import supportRoutes from '../modules/support/routes';


const router = Router();

router.use('/auth', authRoutes);
router.use('/cart', cartRoutes);
router.use('/courses', coursesRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/me/enrollments', enrollmentsRoutes);
router.use('/me/courses', progressRoutes);
router.use('/me/certificates', certificatesRoutes);
router.use('/me/feedback', feedbackRoutes);
router.use('/me/support', supportRoutes);


router.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

export default router;
