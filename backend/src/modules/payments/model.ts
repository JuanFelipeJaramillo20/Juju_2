export type PaymentStatusCode = 1 | 2 | 3;

export interface Payment {
  id: number;
  orderId: number;
  status: PaymentStatusCode;
  gatewayReference: string | null;
  amount: string | null;
  rawResponse: unknown | null;
  createdAt: Date;
  updatedAt: Date | null;
}
