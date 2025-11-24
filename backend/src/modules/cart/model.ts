export type CartStatus = 'OPEN' | 'LOCKED' | 'CONVERTED';

export interface Cart {
  id: number;
  userId: number;
  status: CartStatus;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface CartItem {
  id: number;
  cartId: number;
  courseId: number;
  priceSnapshot: string;
  createdAt: Date;
}

export interface CartWithItems extends Cart {
  items: CartItem[];
}
