export interface Course {
  id: number;
  title: string;
  description: string | null;
  price: string;
  isActive: boolean;
  createdAt: Date;
}

export interface Lesson {
  id: number;
  courseId: number;
  title: string;
  contentUrl: string | null;
  sortOrder: number;
  createdAt: Date;
}

export interface CourseWithLessons extends Course {
  lessons: Lesson[];
}
