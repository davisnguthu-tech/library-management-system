import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 when a book is returned on time', () => {
    const dueDate = new Date('2026-01-10');
    const returnDate = new Date('2026-01-10');

    expect(calculateFine(dueDate, returnDate)).toBe(0);
  });

  it('charges Ksh 10 for each day late', () => {
    const dueDate = new Date('2026-01-10');
    const returnDate = new Date('2026-01-13');

    expect(calculateFine(dueDate, returnDate)).toBe(30);
  });
});