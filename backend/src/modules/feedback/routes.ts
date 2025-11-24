import { Router } from 'express';
import {
  listMyFeedbackHandler,
  submitFeedbackHandler,
} from './controller';

const router = Router();

router.get('/', listMyFeedbackHandler);
router.post('/courses/:courseId', submitFeedbackHandler);

export default router;
