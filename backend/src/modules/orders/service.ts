import { Order, OrderWithItems } from './model';
import * as ordersRepository from './repository';
import * as cartRepository from '../cart/repository';
import { CartItem } from '../cart/model';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

export async function createOrderFromCart(userId: number): Promise<OrderWithItems> {
  const cart = await cartRepository.findOpenCartByUserId(userId);

  if (!cart) {
    throw createError('No hay carrito abierto para el usuario', 400);
  }

  const items: CartItem[] = await cartRepository.findItemsByCartId(cart.id);

  if (items.length === 0) {
    throw createError('El carrito está vacío', 400);
  }

  const total = items.reduce((acc, item) => {
    const value = Number(item.priceSnapshot);
    if (Number.isNaN(value)) {
      return acc;
    }
    return acc + value;
  }, 0);

  const totalAmount = total.toFixed(2);

  const order: Order = await ordersRepository.createOrder(userId, totalAmount);

  const orderItemsPromises = items.map((item) =>
    ordersRepository.addOrderItem(order.id, item.courseId, item.priceSnapshot),
  );
  const orderItems = await Promise.all(orderItemsPromises);

  await cartRepository.updateCartStatus(cart.id, 'CONVERTED');

  return {
    ...order,
    items: orderItems,
  };
}

export async function listOrdersForUser(userId: number): Promise<Order[]> {
  return ordersRepository.findOrdersByUserId(userId);
}

export async function getOrderDetailForUser(
  userId: number,
  orderId: number,
): Promise<OrderWithItems> {
  const order = await ordersRepository.findOrderByIdForUser(orderId, userId);

  if (!order) {
    throw createError('Orden no encontrada para este usuario', 404);
  }

  const items = await ordersRepository.findItemsByOrderId(orderId);

  return {
    ...order,
    items,
  };
}
