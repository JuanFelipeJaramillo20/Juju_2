import { Request, Response, NextFunction } from 'express';
import * as certificatesService from './service';
import { CertificateWithCourse, Certificate } from './model';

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

export async function listMyCertificates(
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

    const certificates: CertificateWithCourse[] =
      await certificatesService.listUserCertificates(userId);

    res.json(certificates);
  } catch (error) {
    next(error);
  }
}

export async function issueCertificateHandler(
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

    const certificate: Certificate = await certificatesService.issueCertificateForCourse(
      userId,
      courseId,
    );

    res.status(201).json(certificate);
  } catch (error) {
    next(error);
  }
}
