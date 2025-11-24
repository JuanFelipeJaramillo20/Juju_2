import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { Payment, PaymentStatusCode } from './model';

interface PaymentRow extends QueryResultRow {
  id: number;
  order_id: number;
  status: number;
  gateway_reference: string | null;
  amount: string | null;
  raw_response: unknown | null;
  created_at: Date;
  updated_at: Date | null;
}

function mapPaymentRow(row: PaymentRow): Payment {
  return {
    id: row.id,
    orderId: row.order_id,
    status: row.status as PaymentStatusCode,
    gatewayReference: row.gateway_reference,
    amount: row.amount,
    rawResponse: row.raw_response,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function createPayment(params: {
  orderId: number;
  status: PaymentStatusCode;
  amount: string | null;
  gatewayReference?: string;
  rawResponse?: unknown;
}): Promise<Payment> {
  const result: QueryResult<PaymentRow> = await query<PaymentRow>(
    `
    INSERT INTO payments (order_id, status, gateway_reference, amount, raw_response, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
    RETURNING *
    `,
    [
      params.orderId,
      params.status,
      params.gatewayReference ?? null,
      params.amount,
      params.rawResponse ?? null,
    ],
  );

  return mapPaymentRow(result.rows[0]);
}

export async function findPaymentById(paymentId: number): Promise<Payment | null> {
  const result: QueryResult<PaymentRow> = await query<PaymentRow>(
    `
    SELECT *
    FROM payments
    WHERE id = $1
    LIMIT 1
    `,
    [paymentId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapPaymentRow(result.rows[0]);
}
