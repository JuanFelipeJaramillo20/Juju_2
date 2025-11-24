import { CertificateWithCourse, Certificate } from './model';
import * as certificatesRepository from './repository';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

export async function listUserCertificates(
  userId: number,
): Promise<CertificateWithCourse[]> {
  return certificatesRepository.findCertificatesWithCourseByUserId(userId);
}

export async function issueCertificateForCourse(
  userId: number,
  courseId: number,
): Promise<Certificate> {
  if (!courseId || Number.isNaN(courseId)) {
    throw createError('courseId inválido', 400);
  }

  const hasEnrollment = await certificatesRepository.userHasEnrollment(userId, courseId);
  if (!hasEnrollment) {
    throw createError('El usuario no está inscrito en este curso', 403);
  }

  const existing = await certificatesRepository.findCertificateByUserAndCourse(
    userId,
    courseId,
  );
  if (existing) {
    return existing;
  }

  const examAttempt = await certificatesRepository.findLastPassedExamAttemptForCourse(
    userId,
    courseId,
  );

  if (!examAttempt) {
    throw createError('El usuario no tiene examen aprobado para este curso', 400);
  }

  const fullName = await certificatesRepository.getUserFullName(userId);
  if (!fullName) {
    throw createError('No se encontró el nombre del usuario', 400);
  }

  const fileUrl = null;

  const certificate = await certificatesRepository.createCertificate({
    userId,
    courseId,
    examAttemptId: examAttempt.id,
    fullNameSnapshot: fullName,
    fileUrl,
  });

  return certificate;
}
