import { Router } from 'express';
import {
  getCourseProgressHandler,
  completeLessonHandler,
} from './controller';

const router = Router();

router.get('/:courseId/progress', getCourseProgressHandler);

router.post('/:courseId/lessons/:lessonId/complete', completeLessonHandler);

export default router;
