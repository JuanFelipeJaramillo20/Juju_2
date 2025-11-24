import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { Certificate, CertificateWithCourse } from './model';

interface CertificateRow extends QueryResultRow {
  id: number;
  user_id: number;
  course_id: number;
  exam_attempt_id: number | null;
  full_name_snapshot: string;
  issued_at: Date;
  file_url: string | null;
}

interface CertificateWithCourseRow extends QueryResultRow {
  id: number;
  user_id: number;
  course_id: number;
  exam_attempt_id: number | null;
  full_name_snapshot: string;
  issued_at: Date;
  file_url: string | null;
  course_title: string;
}

interface ExamAttemptRow extends QueryResultRow {
  id: number;
  exam_id: number;
  user_id: number;
  score: number;
  passed: boolean;
  attempted_at: Date;
}

interface UserRow extends QueryResultRow {
  full_name: string;
}

function mapCertificateRow(row: CertificateRow): Certificate {
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    examAttemptId: row.exam_attempt_id,
    fullNameSnapshot: row.full_name_snapshot,
    issuedAt: row.issued_at,
    fileUrl: row.file_url,
  };
}

function mapCertificateWithCourseRow(row: CertificateWithCourseRow): CertificateWithCourse {
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    examAttemptId: row.exam_attempt_id,
    fullNameSnapshot: row.full_name_snapshot,
    issuedAt: row.issued_at,
    fileUrl: row.file_url,
    courseTitle: row.course_title,
  };
}

export async function findCertificatesWithCourseByUserId(
  userId: number,
): Promise<CertificateWithCourse[]> {
  const result: QueryResult<CertificateWithCourseRow> = await query<CertificateWithCourseRow>(
    `
    SELECT
      c.id,
      c.user_id,
      c.course_id,
      c.exam_attempt_id,
      c.full_name_snapshot,
      c.issued_at,
      c.file_url,
      co.title AS course_title
    FROM certificates c
    JOIN courses co ON co.id = c.course_id
    WHERE c.user_id = $1
    ORDER BY c.issued_at DESC
    `,
    [userId],
  );

  return result.rows.map(mapCertificateWithCourseRow);
}

export async function findCertificateByUserAndCourse(
  userId: number,
  courseId: number,
): Promise<Certificate | null> {
  const result: QueryResult<CertificateRow> = await query<CertificateRow>(
    `
    SELECT *
    FROM certificates
    WHERE user_id = $1
      AND course_id = $2
    LIMIT 1
    `,
    [userId, courseId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapCertificateRow(result.rows[0]);
}

export async function userHasEnrollment(
  userId: number,
  courseId: number,
): Promise<boolean> {
  const result: QueryResult<QueryResultRow> = await query<QueryResultRow>(
    `
    SELECT 1
    FROM enrollments
    WHERE user_id = $1
      AND course_id = $2
      AND status IN ('ACTIVE', 'COMPLETED')
    LIMIT 1
    `,
    [userId, courseId],
  );

  return result.rows.length > 0;
}

export async function findLastPassedExamAttemptForCourse(
  userId: number,
  courseId: number,
): Promise<ExamAttemptRow | null> {
  const result: QueryResult<ExamAttemptRow> = await query<ExamAttemptRow>(
    `
    SELECT ea.*
    FROM exam_attempts ea
    JOIN exams ex ON ex.id = ea.exam_id
    WHERE ex.course_id = $1
      AND ea.user_id = $2
      AND ea.passed = TRUE
    ORDER BY ea.attempted_at DESC
    LIMIT 1
    `,
    [courseId, userId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0];
}

export async function getUserFullName(userId: number): Promise<string | null> {
  const result: QueryResult<UserRow> = await query<UserRow>(
    `
    SELECT full_name
    FROM users
    WHERE id = $1
    LIMIT 1
    `,
    [userId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0].full_name;
}

export async function createCertificate(params: {
  userId: number;
  courseId: number;
  examAttemptId: number | null;
  fullNameSnapshot: string;
  fileUrl: string | null;
}): Promise<Certificate> {
  const result: QueryResult<CertificateRow> = await query<CertificateRow>(
    `
    INSERT INTO certificates (user_id, course_id, exam_attempt_id, full_name_snapshot, issued_at, file_url)
    VALUES ($1, $2, $3, $4, NOW(), $5)
    RETURNING *
    `,
    [
      params.userId,
      params.courseId,
      params.examAttemptId,
      params.fullNameSnapshot,
      params.fileUrl,
    ],
  );

  return mapCertificateRow(result.rows[0]);
}
