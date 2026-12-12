import { createTestUser } from './auth';
import { createTestEvent, eventFixture } from './events';

export function createBookingEvent(ticketPrice = 49.95) {
  return createTestEvent({
    ...eventFixture('Jazz Night', 1),
    eventCode: 'JAZZ-001',
    ticketPrice,
    seatsAvailable: 10,
  });
}

export async function setupBooking(ticketPrice?: number) {
  const { user, token } = await createTestUser('Asha Rao', 'asha@example.com');
  const event = await createBookingEvent(ticketPrice);
  return { user, token, event };
}
