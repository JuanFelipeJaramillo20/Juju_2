import { Request, Response, NextFunction } from 'express';
import * as orderService from './service';
import { Order, OrderWithItems } from './model';

function getUserIdFromRequest(req: Request): number | null {
  const raw = req.headers['x-user-id'];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) {
    return null;
  }
  const parsed = Number(value);
  if (Number.isNaN(parsed)) {
    return null;
  }
  return parsed;
}

export async function createOrderFromCartHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getUserIdFromRequest(req);

    if (!userId) {
      res.status(401).json({ message: 'Usuario no autenticado (x-user-id requerido)' });
      return;
    }

    const order: OrderWithItems = await orderService.createOrderFromCart(userId);

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
}

export async function listOrdersHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getUserIdFromRequest(req);

    if (!userId) {
      res.status(401).json({ message: 'Usuario no autenticado (x-user-id requerido)' });
      return;
    }

    const orders: Order[] = await orderService.listOrdersForUser(userId);

    res.json(orders);
  } catch (error) {
    next(error);
  }
}

export async function getOrderDetailHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = getUserIdFromRequest(req);

    if (!userId) {
      res.status(401).json({ message: 'Usuario no autenticado (x-user-id requerido)' });
      return;
    }

    const orderIdParam = req.params.orderId;
    const orderId = Number(orderIdParam);

    if (!orderId || Number.isNaN(orderId)) {
      res.status(400).json({ message: 'orderId inválido' });
      return;
    }

    const order: OrderWithItems = await orderService.getOrderDetailForUser(userId, orderId);

    res.json(order);
  } catch (error) {
    next(error);
  }
}
