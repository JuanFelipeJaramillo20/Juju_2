export type OrderStatus = 'PENDING' | 'PAID' | 'REJECTED' | 'ERROR';

export interface Order {
  id: number;
  userId: number;
  totalAmount: string;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface OrderItem {
  id: number;
  orderId: number;
  courseId: number;
  priceSnapshot: string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
}
