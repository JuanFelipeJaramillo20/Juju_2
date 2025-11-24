import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { LessonProgress, CourseProgress } from './model';

interface LessonProgressRow extends QueryResultRow {
  id: number;
  user_id: number;
  course_id: number;
  lesson_id: number;
  completed_at: Date;
}

interface LastLessonRow extends QueryResultRow {
  lesson_id: number;
  title: string;
}

interface CountRow extends QueryResultRow {
  count: string;
}

function mapLessonProgressRow(row: LessonProgressRow): LessonProgress {
  return {
    id: row.id,
    userId: row.user_id,
    courseId: row.course_id,
    lessonId: row.lesson_id,
    completedAt: row.completed_at,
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
      AND status = 'ACTIVE'
    LIMIT 1
    `,
    [userId, courseId],
  );

  return result.rows.length > 0;
}

export async function lessonBelongsToCourse(
  lessonId: number,
  courseId: number,
): Promise<boolean> {
  const result: QueryResult<QueryResultRow> = await query<QueryResultRow>(
    `
    SELECT 1
    FROM lessons
    WHERE id = $1
      AND course_id = $2
    LIMIT 1
    `,
    [lessonId, courseId],
  );

  return result.rows.length > 0;
}

export async function insertLessonProgress(
  userId: number,
  courseId: number,
  lessonId: number,
): Promise<LessonProgress | null> {
  const result: QueryResult<LessonProgressRow> = await query<LessonProgressRow>(
    `
    INSERT INTO lesson_progress (user_id, course_id, lesson_id, completed_at)
    VALUES ($1, $2, $3, NOW())
    ON CONFLICT (user_id, lesson_id) DO NOTHING
    RETURNING *
    `,
    [userId, courseId, lessonId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapLessonProgressRow(result.rows[0]);
}

export async function getCourseProgressData(
  userId: number,
  courseId: number,
): Promise<CourseProgress> {
  const totalLessonsResult: QueryResult<CountRow> = await query<CountRow>(
    `
    SELECT COUNT(*)::text AS count
    FROM lessons
    WHERE course_id = $1
    `,
    [courseId],
  );

  const totalLessons = Number(totalLessonsResult.rows[0]?.count ?? '0');

  const completedLessonsResult: QueryResult<CountRow> = await query<CountRow>(
    `
    SELECT COUNT(*)::text AS count
    FROM lesson_progress
    WHERE user_id = $1
      AND course_id = $2
    `,
    [userId, courseId],
  );

  const completedLessons = Number(completedLessonsResult.rows[0]?.count ?? '0');

  let lastCompletedLessonId: number | null = null;
  let lastCompletedLessonTitle: string | null = null;

  if (completedLessons > 0) {
    const lastLessonResult: QueryResult<LastLessonRow> = await query<LastLessonRow>(
      `
      SELECT lp.lesson_id, l.title
      FROM lesson_progress lp
      JOIN lessons l ON l.id = lp.lesson_id
      WHERE lp.user_id = $1
        AND lp.course_id = $2
      ORDER BY lp.completed_at DESC
      LIMIT 1
      `,
      [userId, courseId],
    );

    if (lastLessonResult.rows.length > 0) {
      lastCompletedLessonId = lastLessonResult.rows[0].lesson_id;
      lastCompletedLessonTitle = lastLessonResult.rows[0].title;
    }
  }

  const progressPercent =
    totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);

  return {
    courseId,
    totalLessons,
    completedLessons,
    progressPercent,
    lastCompletedLessonId,
    lastCompletedLessonTitle,
  };
}
