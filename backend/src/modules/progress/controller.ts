import { Request, Response, NextFunction } from 'express';
import * as progressService from './service';
import { CourseProgress } from './model';

function getUserIdFromRequest(req: Request): number | null {
  const raw = req.headers['x-user-id'];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) {
    return null;
  }
  const parsed = Number(value);
  if (Number.isNaN(parsed)) {
    return null;
  }
  return parsed;
}

export async function getCourseProgressHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getUserIdFromRequest(req);

    if (!userId) {
      res.status(401).json({ message: 'Usuario no autenticado (x-user-id requerido)' });
      return;
    }

    const courseIdParam = req.params.courseId;
    const courseId = Number(courseIdParam);

    if (!courseId || Number.isNaN(courseId)) {
      res.status(400).json({ message: 'courseId inválido' });
      return;
    }

    const progress: CourseProgress = await progressService.getCourseProgress(
      userId,
      courseId,
    );

    res.json(progress);
  } catch (error) {
    next(error);
  }
}

export async function completeLessonHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getUserIdFromRequest(req);

    if (!userId) {
      res.status(401).json({ message: 'Usuario no autenticado (x-user-id requerido)' });
      return;
    }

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

    const progress: CourseProgress = await progressService.completeLesson(
      userId,
      courseId,
      lessonId,
    );

    res.status(200).json(progress);
  } catch (error) {
    next(error);
  }
}
