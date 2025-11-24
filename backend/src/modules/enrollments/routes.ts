import { Router } from 'express';
import { listMyEnrollments } from './controller';

const router = Router();

router.get('/', listMyEnrollments);

export default router;
