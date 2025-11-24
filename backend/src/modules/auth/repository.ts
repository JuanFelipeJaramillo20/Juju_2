import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { User } from './model';

interface UserRow extends QueryResultRow {
  id: number;
  email: string;
  password_hash: string;
  full_name: string;
  is_verified: boolean;
  created_at: Date;
}

function mapRowToUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    fullName: row.full_name,
    isVerified: row.is_verified,
    createdAt: row.created_at,
  };
}

export async function findByEmail(email: string): Promise<User | null> {
  const result: QueryResult<UserRow> = await query<UserRow>(
    'SELECT * FROM users WHERE email = $1',
    [email],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapRowToUser(result.rows[0]);
}

export async function createUser(params: {
  email: string;
  passwordHash: string;
  fullName: string;
}): Promise<User> {
  const result: QueryResult<UserRow> = await query<UserRow>(
    `INSERT INTO users (email, password_hash, full_name, is_verified)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [params.email, params.passwordHash, params.fullName, false],
  );

  return mapRowToUser(result.rows[0]);
}

export async function markUserVerified(email: string): Promise<User | null> {
  const result: QueryResult<UserRow> = await query<UserRow>(
    `UPDATE users
     SET is_verified = true
     WHERE email = $1
     RETURNING *`,
    [email],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapRowToUser(result.rows[0]);
}

export async function findById(id: number): Promise<User | null> {
  const result: QueryResult<UserRow> = await query<UserRow>(
    'SELECT * FROM users WHERE id = $1',
    [id],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapRowToUser(result.rows[0]);
}
