import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
      },
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Borrow request not found');
    }

    const nextStatus = dto.status;

    if (nextStatus === 'APPROVED') {
      if (request.status !== 'REQUESTED') {
        throw new ConflictException('Only requested loans can be approved');
      }

      return this.prisma.borrowRequest.update({
        where: { id },
        data: { status: 'APPROVED' },
      });
    }

    if (nextStatus === 'BORROWED') {
      if (request.status !== 'APPROVED') {
        throw new ConflictException('Approve the request before issuing the book');
      }

      const dueDate = dto.dueDate
        ? new Date(dto.dueDate)
        : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

      if (Number.isNaN(dueDate.getTime()) || dueDate <= new Date()) {
        throw new BadRequestException('Due date must be in the future');
      }

      return this.prisma.$transaction(
        async (tx) => {
          const book = await tx.book.findUnique({
            where: { id: request.bookId },
          });

          if (!book) {
            throw new NotFoundException('Book not found');
          }

          const activeLoans = await tx.borrowing.count({
            where: { bookId: book.id, status: 'ACTIVE' },
          });

          if (activeLoans >= book.totalCopies) {
            throw new ConflictException('No copies are currently available');
          }

          await tx.borrowing.create({
            data: {
              userId: request.userId,
              bookId: request.bookId,
              dueDate,
            },
          });

          return tx.borrowRequest.update({
            where: { id },
            data: { status: 'BORROWED', dueDate },
          });
        },
        { isolationLevel: 'Serializable' },
      );
    }

    if (nextStatus === 'RETURNED') {
      if (!['BORROWED', 'OVERDUE'].includes(request.status) || !request.dueDate) {
        throw new ConflictException('Only borrowed books can be returned');
      }

      const returnDate = new Date();
      const fineAmount = calculateFine(request.dueDate, returnDate);

      return this.prisma.$transaction(async (tx) => {
        const borrowing = await tx.borrowing.findFirst({
          where: {
            userId: request.userId,
            bookId: request.bookId,
            status: 'ACTIVE',
          },
          orderBy: { borrowedAt: 'desc' },
        });

        if (!borrowing) {
          throw new NotFoundException('Active borrowing record not found');
        }

        await tx.borrowing.update({
          where: { id: borrowing.id },
          data: { status: 'RETURNED', returnedAt: returnDate },
        });

        return tx.borrowRequest.update({
          where: { id },
          data: {
            status: 'RETURNED',
            returnDate,
            fineAmount,
          },
        });
      });
    }

    if (nextStatus === 'OVERDUE') {
      if (!['BORROWED', 'OVERDUE'].includes(request.status) || !request.dueDate) {
        throw new ConflictException('Only borrowed books can become overdue');
      }

      if (request.dueDate >= new Date()) {
        throw new BadRequestException('This book is not yet overdue');
      }

      return this.prisma.borrowRequest.update({
        where: { id },
        data: { status: 'OVERDUE' },
      });
    }

    if (nextStatus === 'CANCELLED') {
      if (!['REQUESTED', 'APPROVED'].includes(request.status)) {
        throw new ConflictException('This request can no longer be cancelled');
      }

      return this.prisma.borrowRequest.update({
        where: { id },
        data: { status: 'CANCELLED' },
      });
    }

    throw new BadRequestException('Unsupported status transition');
  }
}