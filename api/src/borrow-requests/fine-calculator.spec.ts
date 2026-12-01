import { describe, expect, it } from 'vitest';
import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  const dueDate = new Date('2026-11-01T10:00:00.000Z');

  it('returns zero when a book is returned on time', () => {
    const returnDate = new Date('2026-11-01T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('calculates a fine of KSh 20 for two days late', () => {
    const returnDate = new Date('2026-11-03T10:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(20);
  });

  it('charges a full day for a partial day late', () => {
    const returnDate = new Date('2026-11-01T12:00:00.000Z');

    expect(calculateFine(dueDate, returnDate)).toBe(10);
  });
});