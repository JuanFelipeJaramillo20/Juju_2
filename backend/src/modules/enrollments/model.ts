export type EnrollmentStatus = 'ACTIVE' | 'CANCELLED' | 'COMPLETED';

export interface Enrollment {
  id: number;
  userId: number;
  courseId: number;
  status: EnrollmentStatus;
  enrolledAt: Date;
}

export interface EnrollmentWithCourse {
  enrollmentId: number;
  userId: number;
  courseId: number;
  courseTitle: string;
  courseDescription: string | null;
  status: EnrollmentStatus;
  enrolledAt: Date;
}
