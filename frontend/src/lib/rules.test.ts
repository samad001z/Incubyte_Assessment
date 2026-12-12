import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canBook, canCancel } from './rules';

const NOW = '2030-06-15T18:00:00.000Z';
const ONE_SECOND_LATER = '2030-06-15T18:00:01.000Z';
const ONE_SECOND_EARLIER = '2030-06-15T17:59:59.000Z';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('canBook', () => {
  it('should allow booking an upcoming event with one seat left', () => {
    expect(canBook({ date: ONE_SECOND_LATER, seatsAvailable: 1 })).toBe(true);
  });

  it('should not allow booking a sold out event', () => {
    expect(canBook({ date: ONE_SECOND_LATER, seatsAvailable: 0 })).toBe(false);
  });

  it('should not allow booking an event that has already started', () => {
    expect(canBook({ date: ONE_SECOND_EARLIER, seatsAvailable: 10 })).toBe(false);
  });

  it('should not allow booking at the exact start time', () => {
    expect(canBook({ date: NOW, seatsAvailable: 10 })).toBe(false);
  });
});

describe('canCancel', () => {
  it('should allow cancelling a confirmed booking before the event starts', () => {
    expect(canCancel({ status: 'CONFIRMED', event: { date: ONE_SECOND_LATER } })).toBe(true);
  });

  it('should not allow cancelling an already cancelled booking', () => {
    expect(canCancel({ status: 'CANCELLED', event: { date: ONE_SECOND_LATER } })).toBe(false);
  });

  it('should not allow cancelling after the event has started', () => {
    expect(canCancel({ status: 'CONFIRMED', event: { date: ONE_SECOND_EARLIER } })).toBe(false);
  });

  it('should not allow cancelling at the exact start time', () => {
    expect(canCancel({ status: 'CONFIRMED', event: { date: NOW } })).toBe(false);
  });
});
