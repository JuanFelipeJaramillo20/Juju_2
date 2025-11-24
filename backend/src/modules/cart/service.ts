import {
  Cart,
  CartItem,
  CartWithItems,
} from './model';
import * as cartRepository from './repository';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

/**
 * Obtiene el carrito OPEN del usuario o lo crea si no existe.
 */
export async function getOrCreateOpenCart(userId: number): Promise<CartWithItems> {
  let cart: Cart | null = await cartRepository.findOpenCartByUserId(userId);

  if (!cart) {
    cart = await cartRepository.createCart(userId);
  }

  const items: CartItem[] = await cartRepository.findItemsByCartId(cart.id);

  return {
    ...cart,
    items,
  };
}

/**
 * Agrega un curso al carrito del usuario.
 * - Valida que el curso exista y esté activo.
 * - No duplica el curso si ya está en el carrito.
 */
export async function addCourseToCart(
  userId: number,
  courseId: number,
): Promise<CartWithItems> {
  if (!courseId || Number.isNaN(courseId)) {
    throw createError('courseId inválido', 400);
  }

  const course = await cartRepository.findActiveCourseById(courseId);

  if (!course) {
    throw createError('Curso no encontrado o inactivo', 404);
  }

  // Obtener o crear carrito abierto
  const cartWithItems = await getOrCreateOpenCart(userId);

  // Evitar duplicados del mismo curso
  const existingItem = await cartRepository.findItemByCartIdAndCourseId(
    cartWithItems.id,
    courseId,
  );
  if (!existingItem) {
    await cartRepository.addItemToCart(
      cartWithItems.id,
      courseId,
      course.price,
    );
  }

  // Devolver carrito actualizado
  const updatedItems = await cartRepository.findItemsByCartId(cartWithItems.id);

  return {
    ...cartWithItems,
    items: updatedItems,
  };
}

export async function removeItemFromCart(
  userId: number,
  cartItemId: number,
): Promise<CartWithItems> {
  if (!cartItemId || Number.isNaN(cartItemId)) {
    throw createError('cartItemId inválido', 400);
  }

  const deleted = await cartRepository.removeItemForUser(cartItemId, userId);

  if (!deleted) {
    throw createError('Item no encontrado en el carrito del usuario', 404);
  }

  const cart = await cartRepository.findOpenCartByUserId(userId);

  if (!cart) {
    const newCart = await cartRepository.createCart(userId);
    return {
      ...newCart,
      items: [],
    };
  }

  const items = await cartRepository.findItemsByCartId(cart.id);

  return {
    ...cart,
    items,
  };
}
