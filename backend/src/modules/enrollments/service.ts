import * as enrollmentsRepository from './repository';
import { EnrollmentWithCourse } from './model';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

export async function enrollUserInCourses(
  userId: number,
  courseIds: number[],
): Promise<void> {
  const uniqueCourseIds = Array.from(new Set(courseIds));

  const promises = uniqueCourseIds.map((courseId) =>
    enrollmentsRepository.createEnrollment(userId, courseId),
  );

  await Promise.all(promises);
}

export async function getUserEnrollmentsWithCourse(
  userId: number,
): Promise<EnrollmentWithCourse[]> {
  if (!userId || Number.isNaN(userId)) {
    throw createError('userId inválido', 400);
  }

  return enrollmentsRepository.findEnrollmentsWithCourseByUserId(userId);
}
