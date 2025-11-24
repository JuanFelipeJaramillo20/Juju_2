import * as courseRepository from './repository';
import { Course, CourseWithLessons, Lesson } from './model';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

export async function listCourses(): Promise<Course[]> {
  return courseRepository.findAllActiveCourses();
}

export async function getCourseWithLessons(
  courseId: number,
): Promise<CourseWithLessons> {
  if (!courseId || Number.isNaN(courseId)) {
    throw createError('courseId inválido', 400);
  }

  const course = await courseRepository.findCourseById(courseId);

  if (!course) {
    throw createError('Curso no encontrado', 404);
  }

  const lessons = await courseRepository.findLessonsByCourseId(courseId);

  return {
    ...course,
    lessons,
  };
}

export async function getCourseLessons(
  courseId: number,
): Promise<Lesson[]> {
  if (!courseId || Number.isNaN(courseId)) {
    throw createError('courseId inválido', 400);
  }

  const course = await courseRepository.findCourseById(courseId);

  if (!course) {
    throw createError('Curso no encontrado', 404);
  }

  return courseRepository.findLessonsByCourseId(courseId);
}

export async function getCourseLessonDetail(
  courseId: number,
  lessonId: number,
): Promise<Lesson> {
  if (
    !courseId ||
    Number.isNaN(courseId) ||
    !lessonId ||
    Number.isNaN(lessonId)
  ) {
    throw createError('courseId o lessonId inválidos', 400);
  }

  const course = await courseRepository.findCourseById(courseId);
  if (!course) {
    throw createError('Curso no encontrado', 404);
  }

  const lesson = await courseRepository.findLessonByIdForCourse(courseId, lessonId);
  if (!lesson) {
    throw createError('Lección no encontrada para este curso', 404);
  }

  return lesson;
}
