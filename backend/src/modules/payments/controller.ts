import { Request, Response, NextFunction } from 'express';
import * as paymentService from './service';
import { PaymentStatusCode } from './model';
import { Payment } from './model';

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

export async function initPaymentHandler(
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

    const result = await paymentService.initPaymentForOrder(userId, orderId);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function webhookHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { orderId, status, gatewayReference, rawResponse } = req.body;

    const parsedOrderId = Number(orderId);
    const parsedStatusNumber = Number(status);

    if (!parsedOrderId || Number.isNaN(parsedOrderId)) {
      res.status(400).json({ message: 'orderId inválido' });
      return;
    }

    if (![1, 2, 3].includes(parsedStatusNumber)) {
      res.status(400).json({ message: 'status inválido, debe ser 1, 2 o 3' });
      return;
    }

    const parsedStatus = parsedStatusNumber as PaymentStatusCode;

    const result = await paymentService.processPaymentWebhook({
      orderId: parsedOrderId,
      status: parsedStatus,
      gatewayReference,
      rawResponse,
    });

    res.status(200).json({
      message: 'Pago procesado',
      order: result.order,
      payment: result.payment,
    });
  } catch (error) {
    next(error);
  }
}

export async function getPaymentHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const paymentIdParam = req.params.paymentId;
    const paymentId = Number(paymentIdParam);

    if (!paymentId || Number.isNaN(paymentId)) {
      res.status(400).json({ message: 'paymentId inválido' });
      return;
    }

    const payment: Payment | null = await paymentService.getPaymentById(paymentId);

    if (!payment) {
      res.status(404).json({ message: 'Pago no encontrado' });
      return;
    }

    res.json(payment);
  } catch (error) {
    next(error);
  }
}
