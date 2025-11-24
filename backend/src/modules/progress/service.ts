import * as progressRepository from './repository';
import { CourseProgress } from './model';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

export async function getCourseProgress(
  userId: number,
  courseId: number,
): Promise<CourseProgress> {
  if (!courseId || Number.isNaN(courseId)) {
    throw createError('courseId inválido', 400);
  }

  const hasEnrollment = await progressRepository.userHasEnrollment(userId, courseId);

  if (!hasEnrollment) {
    throw createError('El usuario no está inscrito en este curso', 403);
  }

  const data = await progressRepository.getCourseProgressData(userId, courseId);

  return data;
}

export async function completeLesson(
  userId: number,
  courseId: number,
  lessonId: number,
): Promise<CourseProgress> {
  if (!courseId || Number.isNaN(courseId) || !lessonId || Number.isNaN(lessonId)) {
    throw createError('courseId o lessonId inválidos', 400);
  }

  const hasEnrollment = await progressRepository.userHasEnrollment(userId, courseId);

  if (!hasEnrollment) {
    throw createError('El usuario no está inscrito en este curso', 403);
  }

  const belongs = await progressRepository.lessonBelongsToCourse(lessonId, courseId);

  if (!belongs) {
    throw createError('La lección no pertenece a este curso', 400);
  }

  await progressRepository.insertLessonProgress(userId, courseId, lessonId);

  const data = await progressRepository.getCourseProgressData(userId, courseId);

  return data;
}
