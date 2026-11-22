import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowingDto } from './dto/create-borrowing.dto.js';

@Injectable()
export class BorrowingsService {
  constructor(private readonly prisma: PrismaService) {}

  async borrow(
    userId: number,
    bookId: number,
    dto: CreateBorrowingDto,
  ) {
    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    if (Number.isNaN(dueDate.getTime()) || dueDate <= new Date()) {
      throw new BadRequestException('Due date must be in the future.');
    }

    // Retry transactions that encounter serialization conflicts.
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        return await this.prisma.$transaction(
          async (tx) => {
            const book = await tx.book.findUnique({
              where: { id: bookId },
            });

            if (!book) {
              throw new NotFoundException('Book not found.');
            }

            const activeCount = await tx.borrowing.count({
              where: { bookId, status: 'ACTIVE' },
            });

            if (activeCount >= book.totalCopies) {
              throw new ConflictException(
                'No available copies of this book.',
              );
            }

            return tx.borrowing.create({
              data: { userId, bookId, dueDate },
              include: {
                book: { include: { genre: true } },
              },
            });
          },
          { isolationLevel: 'Serializable' },
        );
      } catch (error) {
        const code = (error as { code?: string }).code;

        if (code === 'P2034' && attempt < 3) {
          continue;
        }

        if (code === 'P2034') {
          throw new ConflictException(
            'The book availability changed. Please try again.',
          );
        }

        throw error;
      }
    }

    throw new ConflictException('Unable to complete borrowing.');
  }

  async findMyBorrowings(userId: number) {
    return this.prisma.borrowing.findMany({
      where: { userId },
      include: {
        book: { include: { genre: true } },
      },
      orderBy: { borrowedAt: 'desc' },
    });
  }

  async findAll() {
    return this.prisma.borrowing.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        book: { include: { genre: true } },
      },
      orderBy: { borrowedAt: 'desc' },
    });
  }

  async getAvailability(bookId: number) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found.');
    }

    const borrowedCopies = await this.prisma.borrowing.count({
      where: { bookId, status: 'ACTIVE' },
    });

    return {
      bookId,
      title: book.title,
      totalCopies: book.totalCopies,
      borrowedCopies,
      availableCopies: Math.max(0, book.totalCopies - borrowedCopies),
    };
  }

  async returnBook(
    borrowingId: number,
    userId: number,
    role: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const borrowing = await tx.borrowing.findUnique({
        where: { id: borrowingId },
      });

      if (!borrowing) {
        throw new NotFoundException('Borrowing record not found.');
      }

      if (role !== 'LIBRARIAN' && borrowing.userId !== userId) {
        throw new ForbiddenException(
          'You cannot return another user’s borrowing.',
        );
      }

      const result = await tx.borrowing.updateMany({
        where: {
          id: borrowingId,
          status: 'ACTIVE',
        },
        data: {
          status: 'RETURNED',
          returnedAt: new Date(),
        },
      });

      if (result.count === 0) {
        throw new ConflictException(
          'This book has already been returned.',
        );
      }

      return tx.borrowing.findUnique({
        where: { id: borrowingId },
        include: {
          book: true,
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      });
    });
  }
}
