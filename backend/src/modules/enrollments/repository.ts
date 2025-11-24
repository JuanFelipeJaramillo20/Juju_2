import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { Enrollment, EnrollmentStatus, EnrollmentWithCourse } from './model';

interface EnrollmentRow extends QueryResultRow {
  id: number;
  user_id: number;
  course_id: number;
  status: string;
  enrolled_at: Date;
}

interface EnrollmentWithCourseRow extends QueryResultRow {
  enrollment_id: number;
  user_id: number;
  course_id: number;
  course_title: string;
  course_description: string | null;
  status: string;
  enrolled_at: Date;
}

function mapEnrollmentRow(row: EnrollmentRow): Enrollment {
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    status: row.status as EnrollmentStatus,
    enrolledAt: row.enrolled_at,
  };
}

function mapEnrollmentWithCourseRow(row: EnrollmentWithCourseRow): EnrollmentWithCourse {
  return {
    enrollmentId: row.enrollment_id,
    userId: row.user_id,
    courseId: row.course_id,
    courseTitle: row.course_title,
    courseDescription: row.course_description,
    status: row.status as EnrollmentStatus,
    enrolledAt: row.enrolled_at,
  };
}

export async function createEnrollment(
  userId: number,
  courseId: number,
): Promise<Enrollment | null> {
  const result: QueryResult<EnrollmentRow> = await query<EnrollmentRow>(
    `
    INSERT INTO enrollments (user_id, course_id, status, enrolled_at)
    VALUES ($1, $2, 'ACTIVE', NOW())
    ON CONFLICT (user_id, course_id) DO NOTHING
    RETURNING *
    `,
    [userId, courseId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapEnrollmentRow(result.rows[0]);
}

export async function findEnrollmentsWithCourseByUserId(
  userId: number,
): Promise<EnrollmentWithCourse[]> {
  const result: QueryResult<EnrollmentWithCourseRow> = await query<EnrollmentWithCourseRow>(
    `
    SELECT
      e.id AS enrollment_id,
      e.user_id,
      e.course_id,
      c.title AS course_title,
      c.description AS course_description,
      e.status,
      e.enrolled_at
    FROM enrollments e
    JOIN courses c ON c.id = e.course_id
    WHERE e.user_id = $1
    ORDER BY e.enrolled_at DESC
    `,
    [userId],
  );

  return result.rows.map(mapEnrollmentWithCourseRow);
}
