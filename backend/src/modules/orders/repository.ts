import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { Order, OrderItem, OrderStatus } from './model';

interface OrderRow extends QueryResultRow {
  id: number;
  user_id: number;
  total_amount: string;
  status: string;
  created_at: Date;
  updated_at: Date | null;
}

interface OrderItemRow extends QueryResultRow {
  id: number;
  order_id: number;
  course_id: number;
  price_snapshot: string;
}

function mapOrderRow(row: OrderRow): Order {
  return {
    id: row.id,
    userId: row.user_id,
    totalAmount: row.total_amount,
    status: row.status as OrderStatus,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapOrderItemRow(row: OrderItemRow): OrderItem {
  return {
    id: row.id,
    orderId: row.order_id,
    courseId: row.course_id,
    priceSnapshot: row.price_snapshot,
  };
}

export async function createOrder(
  userId: number,
  totalAmount: string,
): Promise<Order> {
  const result: QueryResult<OrderRow> = await query<OrderRow>(
    `
    INSERT INTO orders (user_id, total_amount, status, created_at, updated_at)
    VALUES ($1, $2, 'PENDING', NOW(), NOW())
    RETURNING *
    `,
    [userId, totalAmount],
  );

  return mapOrderRow(result.rows[0]);
}

export async function addOrderItem(
  orderId: number,
  courseId: number,
  priceSnapshot: string,
): Promise<OrderItem> {
  const result: QueryResult<OrderItemRow> = await query<OrderItemRow>(
    `
    INSERT INTO order_items (order_id, course_id, price_snapshot)
    VALUES ($1, $2, $3)
    RETURNING *
    `,
    [orderId, courseId, priceSnapshot],
  );

  return mapOrderItemRow(result.rows[0]);
}

export async function findOrdersByUserId(userId: number): Promise<Order[]> {
  const result: QueryResult<OrderRow> = await query<OrderRow>(
    `
    SELECT *
    FROM orders
    WHERE user_id = $1
    ORDER BY created_at DESC
    `,
    [userId],
  );

  return result.rows.map(mapOrderRow);
}

export async function findOrderByIdForUser(
  orderId: number,
  userId: number,
): Promise<Order | null> {
  const result: QueryResult<OrderRow> = await query<OrderRow>(
    `
    SELECT *
    FROM orders
    WHERE id = $1 AND user_id = $2
    LIMIT 1
    `,
    [orderId, userId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapOrderRow(result.rows[0]);
}

export async function findItemsByOrderId(orderId: number): Promise<OrderItem[]> {
  const result: QueryResult<OrderItemRow> = await query<OrderItemRow>(
    `
    SELECT *
    FROM order_items
    WHERE order_id = $1
    ORDER BY id ASC
    `,
    [orderId],
  );

  return result.rows.map(mapOrderItemRow);
}

export async function findOrderById(orderId: number): Promise<Order | null> {
  const result: QueryResult<OrderRow> = await query<OrderRow>(
    `
    SELECT *
    FROM orders
    WHERE id = $1
    LIMIT 1
    `,
    [orderId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapOrderRow(result.rows[0]);
}

export async function updateOrderStatus(
  orderId: number,
  status: OrderStatus,
): Promise<Order> {
  const result: QueryResult<OrderRow> = await query<OrderRow>(
    `
    UPDATE orders
    SET status = $2,
        updated_at = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [orderId, status],
  );

  return mapOrderRow(result.rows[0]);
}
