import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { Course, Lesson } from './model';

interface CourseRow extends QueryResultRow {
  id: number;
  title: string;
  description: string | null;
  price: string;
  is_active: boolean;
  created_at: Date;
}

interface LessonRow extends QueryResultRow {
  id: number;
  course_id: number;
  title: string;
  content_url: string | null;
  sort_order: number;
  created_at: Date;
}

function mapCourseRow(row: CourseRow): Course {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

function mapLessonRow(row: LessonRow): Lesson {
  return {
    id: row.id,
    courseId: row.course_id,
    title: row.title,
    contentUrl: row.content_url,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  };
}

export async function findAllActiveCourses(): Promise<Course[]> {
  const result: QueryResult<CourseRow> = await query<CourseRow>(
    `
    SELECT *
    FROM courses
    WHERE is_active = TRUE
    ORDER BY created_at DESC
    `,
  );

  return result.rows.map(mapCourseRow);
}

export async function findCourseById(courseId: number): Promise<Course | null> {
  const result: QueryResult<CourseRow> = await query<CourseRow>(
    `
    SELECT *
    FROM courses
    WHERE id = $1
      AND is_active = TRUE
    LIMIT 1
    `,
    [courseId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapCourseRow(result.rows[0]);
}

export async function findLessonsByCourseId(courseId: number): Promise<Lesson[]> {
  const result: QueryResult<LessonRow> = await query<LessonRow>(
    `
    SELECT *
    FROM lessons
    WHERE course_id = $1
    ORDER BY sort_order ASC, id ASC
    `,
    [courseId],
  );

  return result.rows.map(mapLessonRow);
}

export async function findLessonByIdForCourse(
  courseId: number,
  lessonId: number,
): Promise<Lesson | null> {
  const result: QueryResult<LessonRow> = await query<LessonRow>(
    `
    SELECT *
    FROM lessons
    WHERE id = $1
      AND course_id = $2
    LIMIT 1
    `,
    [lessonId, courseId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapLessonRow(result.rows[0]);
}
