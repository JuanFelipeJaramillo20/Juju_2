export type SupportTicketStatus = 'OPEN' | 'IN_PROGRESS' | 'CLOSED';

export interface SupportTicket {
  id: number;
  userId: number;
  subject: string;
  message: string;
  status: SupportTicketStatus;
  createdAt: Date;
}
