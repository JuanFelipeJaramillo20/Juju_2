export interface Certificate {
  id: number;
  userId: number;
  courseId: number;
  examAttemptId: number | null;
  fullNameSnapshot: string;
  issuedAt: Date;
  fileUrl: string | null;
}

export interface CertificateWithCourse extends Certificate {
  courseTitle: string;
}
