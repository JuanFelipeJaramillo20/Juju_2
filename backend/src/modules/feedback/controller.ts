import { Request, Response, NextFunction } from 'express';
import * as feedbackService from './service';
import { CourseFeedback, MyFeedbackWithCourse } from './model';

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

export async function listMyFeedbackHandler(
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

    const feedback: MyFeedbackWithCourse[] = await feedbackService.listMyFeedback(
      userId,
    );

    res.json(feedback);
  } catch (error) {
    next(error);
  }
}

export async function submitFeedbackHandler(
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

    const { rating, comment } = req.body;

    const parsedRating = Number(rating);

    const feedback: CourseFeedback = await feedbackService.submitFeedback(
      userId,
      courseId,
      parsedRating,
      typeof comment === 'string' ? comment : undefined,
    );

    res.status(201).json(feedback);
  } catch (error) {
    next(error);
  }
}
