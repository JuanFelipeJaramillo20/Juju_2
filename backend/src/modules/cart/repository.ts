import { QueryResult, QueryResultRow } from 'pg';
import { query } from '../../config/db';
import { Cart, CartItem, CartStatus } from './model';

interface CartRow extends QueryResultRow {
  id: number;
  user_id: number;
  status: string;
  created_at: Date;
  updated_at: Date | null;
}

interface CartItemRow extends QueryResultRow {
  id: number;
  cart_id: number;
  course_id: number;
  price_snapshot: string;
  created_at: Date;
}

interface CourseRow extends QueryResultRow {
  id: number;
  price: string;
}

function mapCartRow(row: CartRow): Cart {
  return {
    id: row.id,
    userId: row.user_id,
    status: row.status as CartStatus,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCartItemRow(row: CartItemRow): CartItem {
  return {
    id: row.id,
    cartId: row.cart_id,
    courseId: row.course_id,
    priceSnapshot: row.price_snapshot,
    createdAt: row.created_at,
  };
}

export async function findOpenCartByUserId(userId: number): Promise<Cart | null> {
  const result: QueryResult<CartRow> = await query<CartRow>(
    `
    SELECT *
    FROM carts
    WHERE user_id = $1 AND status = 'OPEN'
    ORDER BY id DESC
    LIMIT 1
    `,
    [userId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapCartRow(result.rows[0]);
}

export async function createCart(userId: number): Promise<Cart> {
  const result: QueryResult<CartRow> = await query<CartRow>(
    `
    INSERT INTO carts (user_id, status, created_at, updated_at)
    VALUES ($1, 'OPEN', NOW(), NOW())
    RETURNING *
    `,
    [userId],
  );

  return mapCartRow(result.rows[0]);
}

export async function findItemsByCartId(cartId: number): Promise<CartItem[]> {
  const result: QueryResult<CartItemRow> = await query<CartItemRow>(
    `
    SELECT *
    FROM cart_items
    WHERE cart_id = $1
    ORDER BY id ASC
    `,
    [cartId],
  );

  return result.rows.map(mapCartItemRow);
}

export async function findItemByCartIdAndCourseId(
  cartId: number,
  courseId: number,
): Promise<CartItem | null> {
  const result: QueryResult<CartItemRow> = await query<CartItemRow>(
    `
    SELECT *
    FROM cart_items
    WHERE cart_id = $1 AND course_id = $2
    LIMIT 1
    `,
    [cartId, courseId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapCartItemRow(result.rows[0]);
}

export async function addItemToCart(
  cartId: number,
  courseId: number,
  priceSnapshot: string,
): Promise<CartItem> {
  const result: QueryResult<CartItemRow> = await query<CartItemRow>(
    `
    INSERT INTO cart_items (cart_id, course_id, price_snapshot, created_at)
    VALUES ($1, $2, $3, NOW())
    RETURNING *
    `,
    [cartId, courseId, priceSnapshot],
  );

  return mapCartItemRow(result.rows[0]);
}

export async function removeItemForUser(
  cartItemId: number,
  userId: number,
): Promise<CartItem | null> {
  const result: QueryResult<CartItemRow> = await query<CartItemRow>(
    `
    DELETE FROM cart_items ci
    USING carts c
    WHERE ci.id = $1
      AND ci.cart_id = c.id
      AND c.user_id = $2
      AND c.status = 'OPEN'
    RETURNING ci.*
    `,
    [cartItemId, userId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return mapCartItemRow(result.rows[0]);
}

export async function findActiveCourseById(courseId: number): Promise<CourseRow | null> {
  const result: QueryResult<CourseRow> = await query<CourseRow>(
    `
    SELECT id, price
    FROM courses
    WHERE id = $1 AND is_active = TRUE
    `,
    [courseId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0];
}

export async function updateCartStatus(cartId: number, status: CartStatus): Promise<Cart> {
  const result = await query<CartRow>(
    `
    UPDATE carts
    SET status = $2,
        updated_at = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [cartId, status],
  );

  return mapCartRow(result.rows[0]);
}