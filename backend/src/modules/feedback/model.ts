export interface CourseFeedback {
  id: number;
  userId: number;
  courseId: number;
  rating: number;
  comment: string | null;
  createdAt: Date;
}

export interface MyFeedbackWithCourse {
  feedbackId: number;
  courseId: number;
  courseTitle: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
}
