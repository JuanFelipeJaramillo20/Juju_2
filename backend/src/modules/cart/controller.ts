import { Request, Response, NextFunction } from 'express';
import * as cartService from './service';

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

export async function getCart(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = getUserIdFromRequest(req);

    if (!userId) {
      res.status(401).json({ message: 'Usuario no autenticado (x-user-id requerido)' });
      return;
    }

    const cart = await cartService.getOrCreateOpenCart(userId);
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

export async function addItem(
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

    const { courseId } = req.body;
    const parsedCourseId = Number(courseId);

    const cart = await cartService.addCourseToCart(userId, parsedCourseId);

    res.status(201).json(cart);
  } catch (error) {
    next(error);
  }
}

export async function removeItem(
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

    const cartItemIdParam = req.params.itemId;
    const cartItemId = Number(cartItemIdParam);

    const cart = await cartService.removeItemFromCart(userId, cartItemId);

    res.json(cart);
  } catch (error) {
    next(error);
  }
}
