import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { CourseFeedback, MyFeedbackWithCourse } from './model';

interface FeedbackRow extends QueryResultRow {
  id: number;
  user_id: number;
  course_id: number;
  rating: number;
  comment: string | null;
  created_at: Date;
}

interface MyFeedbackWithCourseRow extends QueryResultRow {
  feedback_id: number;
  course_id: number;
  course_title: string;
  rating: number;
  comment: string | null;
  created_at: Date;
}

function mapFeedbackRow(row: FeedbackRow): CourseFeedback {
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
  };
}

function mapMyFeedbackWithCourseRow(row: MyFeedbackWithCourseRow): MyFeedbackWithCourse {
  return {
    feedbackId: row.feedback_id,
    courseId: row.course_id,
    courseTitle: row.course_title,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at,
  };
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

export async function upsertFeedback(
  userId: number,
  courseId: number,
  rating: number,
  comment: string | null,
): Promise<CourseFeedback> {
  const result: QueryResult<FeedbackRow> = await query<FeedbackRow>(
    `
    INSERT INTO course_feedback (user_id, course_id, rating, comment, created_at)
    VALUES ($1, $2, $3, $4, NOW())
    ON CONFLICT (user_id, course_id)
    DO UPDATE SET
      rating = EXCLUDED.rating,
      comment = EXCLUDED.comment,
      created_at = NOW()
    RETURNING *
    `,
    [userId, courseId, rating, comment],
  );

  return mapFeedbackRow(result.rows[0]);
}

export async function findMyFeedbackWithCourse(
  userId: number,
): Promise<MyFeedbackWithCourse[]> {
  const result: QueryResult<MyFeedbackWithCourseRow> =
    await query<MyFeedbackWithCourseRow>(
      `
      SELECT
        f.id AS feedback_id,
        f.course_id,
        c.title AS course_title,
        f.rating,
        f.comment,
        f.created_at
      FROM course_feedback f
      JOIN courses c ON c.id = f.course_id
      WHERE f.user_id = $1
      ORDER BY f.created_at DESC
      `,
      [userId],
    );

  return result.rows.map(mapMyFeedbackWithCourseRow);
}
