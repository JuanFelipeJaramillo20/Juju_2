export interface LessonProgress {
  id: number;
  userId: number;
  courseId: number;
  lessonId: number;
  completedAt: Date;
}

export interface CourseProgress {
  courseId: number;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
  lastCompletedLessonId: number | null;
  lastCompletedLessonTitle: string | null;
}
