import { Request, Response, NextFunction } from 'express';
import * as courseService from './service';
import { Course, CourseWithLessons, Lesson } from './model';

export async function listCoursesHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const courses: Course[] = await courseService.listCourses();
    res.json(courses);
  } catch (error) {
    next(error);
  }
}

export async function getCourseDetailHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const courseIdParam = req.params.courseId;
    const courseId = Number(courseIdParam);

    if (!courseId || Number.isNaN(courseId)) {
      res.status(400).json({ message: 'courseId inválido' });
      return;
    }

    const course: CourseWithLessons = await courseService.getCourseWithLessons(
      courseId,
    );

    res.json(course);
  } catch (error) {
    next(error);
  }
}

export async function getCourseLessonsHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const courseIdParam = req.params.courseId;
    const courseId = Number(courseIdParam);

    if (!courseId || Number.isNaN(courseId)) {
      res.status(400).json({ message: 'courseId inválido' });
      return;
    }

    const lessons: Lesson[] = await courseService.getCourseLessons(courseId);

    res.json(lessons);
  } catch (error) {
    next(error);
  }
}

export async function getLessonDetailHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const courseIdParam = req.params.courseId;
    const lessonIdParam = req.params.lessonId;

    const courseId = Number(courseIdParam);
    const lessonId = Number(lessonIdParam);

    if (
      !courseId ||
      Number.isNaN(courseId) ||
      !lessonId ||
      Number.isNaN(lessonId)
    ) {
      res.status(400).json({ message: 'courseId o lessonId inválidos' });
      return;
    }

    const lesson: Lesson = await courseService.getCourseLessonDetail(
      courseId,
      lessonId,
    );

    res.json(lesson);
  } catch (error) {
    next(error);
  }
}
