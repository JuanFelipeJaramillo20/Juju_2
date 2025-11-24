import { Router } from 'express';
import {
  listCoursesHandler,
  getCourseDetailHandler,
  getCourseLessonsHandler,
  getLessonDetailHandler,
} from './controller';

const router = Router();

router.get('/', listCoursesHandler);

router.get('/:courseId', getCourseDetailHandler);

router.get('/:courseId/lessons', getCourseLessonsHandler);

router.get('/:courseId/lessons/:lessonId', getLessonDetailHandler);

export default router;
