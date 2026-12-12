import { AppError } from '../lib/AppError';

export function validateTicketCount(tickets: number) {
  if (!Number.isInteger(tickets) || tickets <= 0) {
    throw new AppError(400, 'Tickets must be a positive integer');
  }
}
