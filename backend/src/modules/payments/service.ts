import * as paymentsRepository from './repository';
import { Payment, PaymentStatusCode } from './model';
import * as ordersRepository from '../orders/repository';
import { Order, OrderStatus } from '../orders/model';
import { OrderItem } from '../orders/model';
import { findItemsByOrderId } from '../orders/repository';
import * as enrollmentsService from '../enrollments/service';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

export interface PaymentInitResult {
  orderId: number;
  amount: string;
  fakePaymentUrl: string;
}

export async function initPaymentForOrder(
  userId: number,
  orderId: number,
): Promise<PaymentInitResult> {
  const order = await ordersRepository.findOrderById(orderId);

  if (!order) {
    throw createError('Orden no encontrada', 404);
  }

  if (order.userId !== userId) {
    throw createError('No tienes permiso para pagar esta orden', 403);
  }

  if (order.status !== 'PENDING') {
    throw createError('La orden no está en estado pendiente', 400);
  }

  const fakeUrl = `https://fake-gateway.local/pay?orderId=${order.id}&amount=${order.totalAmount}`;

  return {
    orderId: order.id,
    amount: order.totalAmount,
    fakePaymentUrl: fakeUrl,
  };
}

export interface PaymentWebhookInput {
  orderId: number;
  status: PaymentStatusCode;
  gatewayReference?: string;
  rawResponse?: unknown;
}

export async function processPaymentWebhook(
  input: PaymentWebhookInput,
): Promise<{ order: Order; payment: Payment }> {
  const { orderId, status, gatewayReference, rawResponse } = input;

  const order = await ordersRepository.findOrderById(orderId);

  if (!order) {
    throw createError('Orden no encontrada', 404);
  }

  const payment = await paymentsRepository.createPayment({
    orderId,
    status,
    amount: order.totalAmount,
    gatewayReference,
    rawResponse,
  });

  let newStatus: OrderStatus;

  if (status === 1) {
    newStatus = 'PAID';
  } else if (status === 2) {
    newStatus = 'REJECTED';
  } else {
    newStatus = 'ERROR';
  }

  const updatedOrder = await ordersRepository.updateOrderStatus(orderId, newStatus);

  if (status === 1) {
    const items: OrderItem[] = await findItemsByOrderId(orderId);
    const courseIds = items.map((item) => item.courseId);
    await enrollmentsService.enrollUserInCourses(order.userId, courseIds);
  }

  return {
    order: updatedOrder,
    payment,
  };
}

export async function getPaymentById(paymentId: number): Promise<Payment | null> {
  return paymentsRepository.findPaymentById(paymentId);
}
