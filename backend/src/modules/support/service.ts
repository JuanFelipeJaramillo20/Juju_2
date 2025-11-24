import * as supportRepository from './repository';
import { SupportTicket } from './model';

export interface ServiceError extends Error {
  status?: number;
}

function createError(message: string, status: number): ServiceError {
  const error = new Error(message) as ServiceError;
  error.status = status;
  return error;
}

export async function createSupportTicket(
  userId: number,
  subject: string,
  message: string,
): Promise<SupportTicket> {
  const normalizedSubject = subject ? subject.trim() : '';
  const normalizedMessage = message ? message.trim() : '';

  if (!normalizedSubject || normalizedSubject.length < 3) {
    throw createError('El asunto debe tener al menos 3 caracteres', 400);
  }

  if (!normalizedMessage || normalizedMessage.length < 5) {
    throw createError('El mensaje debe tener al menos 5 caracteres', 400);
  }

  const ticket = await supportRepository.createTicket(
    userId,
    normalizedSubject,
    normalizedMessage,
  );

  return ticket;
}

export async function listUserTickets(userId: number): Promise<SupportTicket[]> {
  return supportRepository.findTicketsByUserId(userId);
}
