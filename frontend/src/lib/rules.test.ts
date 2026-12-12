import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canBook } from './rules';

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
