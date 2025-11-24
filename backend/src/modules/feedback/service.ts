import * as feedbackRepository from './repository';
import { CourseFeedback, MyFeedbackWithCourse } from './model';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

export async function submitFeedback(
  userId: number,
  courseId: number,
  rating: number,
  comment?: string,
): Promise<CourseFeedback> {
  if (!courseId || Number.isNaN(courseId)) {
    throw createError('courseId inválido', 400);
  }

  if (!rating || Number.isNaN(rating) || rating < 1 || rating > 5) {
    throw createError('rating debe estar entre 1 y 5', 400);
  }

  const hasEnrollment = await feedbackRepository.userHasEnrollment(userId, courseId);
  if (!hasEnrollment) {
    throw createError('El usuario no está inscrito en este curso', 403);
  }

  const trimmedComment = comment ? comment.trim() : null;

  const feedback = await feedbackRepository.upsertFeedback(
    userId,
    courseId,
    rating,
    trimmedComment && trimmedComment.length > 0 ? trimmedComment : null,
  );

  return feedback;
}

export async function listMyFeedback(
  userId: number,
): Promise<MyFeedbackWithCourse[]> {
  return feedbackRepository.findMyFeedbackWithCourse(userId);
}
