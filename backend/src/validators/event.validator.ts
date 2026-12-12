import { AppError } from '../lib/AppError';

export type EventDetails = {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  date: string;
  ticketPrice: number;
  seatsAvailable: number;
};

export function validateEventDetails(data: EventDetails) {
  for (const [field, value] of Object.entries(data)) {
    if (value == null || (typeof value === 'string' && !value.trim())) {
      const label = field === 'eventCode' ? 'Event code' : field;
      throw new AppError(400, `${label} is required`);
    }
  }
}
