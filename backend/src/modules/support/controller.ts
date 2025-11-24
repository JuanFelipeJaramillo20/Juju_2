import { Request, Response, NextFunction } from 'express';
import * as supportService from './service';
import { SupportTicket } from './model';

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

export async function listMyTicketsHandler(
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

    const tickets: SupportTicket[] = await supportService.listUserTickets(userId);

    res.json(tickets);
  } catch (error) {
    next(error);
  }
}

export async function createTicketHandler(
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

    const { subject, message } = req.body;

    const ticket: SupportTicket = await supportService.createSupportTicket(
      userId,
      typeof subject === 'string' ? subject : '',
      typeof message === 'string' ? message : '',
    );

    res.status(201).json(ticket);
  } catch (error) {
    next(error);
  }
}
