import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.startTime >= dto.endTime) {
      throw new BadRequestException(
        'End time must be after the start time',
      );
    }

    const bookingDate = new Date(`${dto.date}T00:00:00.000Z`);

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const space = await tx.space.findFirst({
            where: {
              id: dto.spaceId,
              isActive: true,
            },
          });

          if (!space) {
            throw new NotFoundException('Active space not found');
          }

          const conflictingBooking = await tx.booking.findFirst({
            where: {
              spaceId: dto.spaceId,
              date: bookingDate,
              status: 'CONFIRMED',
              startTime: { lt: dto.endTime },
              endTime: { gt: dto.startTime },
            },
          });

          if (conflictingBooking) {
            throw new ConflictException(
              'This space is already booked during the selected time',
            );
          }

          return tx.booking.create({
            data: {
              userId,
              spaceId: dto.spaceId,
              date: bookingDate,
              startTime: dto.startTime,
              endTime: dto.endTime,
            },
            include: {
              space: true,
            },
          });
        },
        { isolationLevel: 'Serializable' },
      );
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2034'
      ) {
        throw new ConflictException(
          'This space was booked by another user. Please choose another time.',
        );
      }

      throw error;
    }
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        space: true,
      },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });
  }

  async cancel(userId: number, bookingId: number) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.userId !== userId) {
      throw new ForbiddenException(
        'You can only cancel your own bookings',
      );
    }

    if (booking.status === 'CANCELLED') {
      throw new BadRequestException(
        'This booking has already been cancelled',
      );
    }

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
      include: { space: true },
    });
  }

  findActiveSpaces() {
    return this.prisma.space.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }
}
