import { Request, Response, NextFunction } from 'express';
import * as enrollmentsService from './service';
import { EnrollmentWithCourse } from './model';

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

export async function listMyEnrollments(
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

    const enrollments: EnrollmentWithCourse[] =
      await enrollmentsService.getUserEnrollmentsWithCourse(userId);

    res.json(enrollments);
  } catch (error) {
    next(error);
  }
}
