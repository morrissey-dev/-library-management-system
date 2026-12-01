import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('BorrowRequestsService', () => {
  const tx = {
    borrowing: {
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    borrowRequest: {
      update: vi.fn(),
    },
  };

  const prisma = {
    borrowRequest: {
      findUnique: vi.fn(),
    },
    $transaction: vi.fn(
      async (callback: (transaction: typeof tx) => Promise<unknown>) =>
        callback(tx),
    ),
  };

  let service: BorrowRequestsService;

  beforeEach(() => {
    vi.clearAllMocks();

    service = new BorrowRequestsService(
      prisma as unknown as PrismaService,
    );
  });

  describe('updateStatus - RETURNED', () => {
    it('should calculate and store a fine when a book is returned late', async () => {
      vi.useFakeTimers();

      const returnDate = new Date('2026-12-01T10:00:00.000Z');
      vi.setSystemTime(returnDate);

      const request = {
        id: 1,
        userId: 6,
        bookId: 1,
        bookTitle: 'Things Fall Apart',
        bookAuthor: 'Chinua Achebe',
        status: 'BORROWED',
        dueDate: new Date('2026-11-29T10:00:00.000Z'),
        returnDate: null,
        fineAmount: 0,
      };

      prisma.borrowRequest.findUnique.mockResolvedValue(request);

      tx.borrowing.findFirst.mockResolvedValue({
        id: 1,
        userId: 6,
        bookId: 1,
        status: 'ACTIVE',
      });

      tx.borrowing.update.mockResolvedValue({
        id: 1,
        status: 'RETURNED',
      });

      tx.borrowRequest.update.mockImplementation(({ data }) =>
        Promise.resolve({
          ...request,
          ...data,
        }),
      );

      const result = await service.updateStatus(1, {
        status: 'RETURNED',
      });

      expect(tx.borrowing.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          status: 'RETURNED',
          returnedAt: returnDate,
        },
      });

      expect(tx.borrowRequest.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          status: 'RETURNED',
          returnDate,
          fineAmount: 20,
        },
      });

      expect(result).toMatchObject({
        status: 'RETURNED',
        fineAmount: 20,
      });

      vi.useRealTimers();
    });

    it('should reject returning a book without an active borrowing record', async () => {
      const request = {
        id: 1,
        userId: 6,
        bookId: 1,
        status: 'BORROWED',
        dueDate: new Date('2026-12-15T10:00:00.000Z'),
      };

      prisma.borrowRequest.findUnique.mockResolvedValue(request);
      tx.borrowing.findFirst.mockResolvedValue(null);

      await expect(
        service.updateStatus(1, { status: 'RETURNED' }),
      ).rejects.toThrow('Active borrowing record not found');

      expect(tx.borrowing.update).not.toHaveBeenCalled();
      expect(tx.borrowRequest.update).not.toHaveBeenCalled();
    });
  });
});
