import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getStatistics() {
    const now = new Date();

    const [
      totalBooks,
      copies,
      activeBorrowings,
      overdueBorrowings,
      returnedBorrowings,
      totalUsers,
    ] = await Promise.all([
      this.prisma.book.count(),
      this.prisma.book.aggregate({
        _sum: { totalCopies: true },
      }),
      this.prisma.borrowing.count({
        where: { status: 'ACTIVE' },
      }),
      this.prisma.borrowing.count({
        where: {
          status: 'ACTIVE',
          dueDate: { lt: now },
        },
      }),
      this.prisma.borrowing.count({
        where: { status: 'RETURNED' },
      }),
      this.prisma.user.count({
        where: { role: 'PATRON' },
      }),
    ]);

    const totalCopies = copies._sum.totalCopies ?? 0;

    return {
      totalBooks,
      totalCopies,
      availableCopies: Math.max(0, totalCopies - activeBorrowings),
      activeBorrowings,
      overdueBorrowings,
      returnedBorrowings,
      totalUsers,
    };
  }
}
