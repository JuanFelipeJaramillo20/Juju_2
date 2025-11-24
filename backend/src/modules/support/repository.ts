import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { SupportTicket, SupportTicketStatus } from './model';

interface SupportTicketRow extends QueryResultRow {
  id: number;
  user_id: number;
  subject: string;
  message: string;
  status: string;
  created_at: Date;
}

function mapTicketRow(row: SupportTicketRow): SupportTicket {
  return {
    id: row.id,
    userId: row.user_id,
    subject: row.subject,
    message: row.message,
    status: row.status as SupportTicketStatus,
    createdAt: row.created_at,
  };
}

export async function createTicket(
  userId: number,
  subject: string,
  message: string,
): Promise<SupportTicket> {
  const result: QueryResult<SupportTicketRow> = await query<SupportTicketRow>(
    `
    INSERT INTO support_tickets (user_id, subject, message, status, created_at)
    VALUES ($1, $2, $3, 'OPEN', NOW())
    RETURNING *
    `,
    [userId, subject, message],
  );

  return mapTicketRow(result.rows[0]);
}

export async function findTicketsByUserId(userId: number): Promise<SupportTicket[]> {
  const result: QueryResult<SupportTicketRow> = await query<SupportTicketRow>(
    `
    SELECT *
    FROM support_tickets
    WHERE user_id = $1
    ORDER BY created_at DESC
    `,
    [userId],
  );

  return result.rows.map(mapTicketRow);
}
