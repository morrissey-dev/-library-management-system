import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { BookingsService } from './bookings.service.js';

describe('BookingsService', () => {
  const space = { id: 1, name: 'Study Room A', isActive: true };

  function createService(overrides: Record<string, unknown> = {}) {
    const tx = {
      space: {
        findFirst: vi.fn().mockResolvedValue(space),
      },
      booking: {
        findFirst: vi.fn().mockResolvedValue(null),
        create: vi.fn().mockResolvedValue({ id: 1, spaceId: 1 }),
      },
    };

    const prisma = {
      $transaction: vi.fn(async (callback: (client: typeof tx) => unknown) =>
        callback(tx),
      ),
      booking: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      space: {
        findMany: vi.fn(),
      },
      ...overrides,
    };

    return {
      service: new BookingsService(prisma as never),
      tx,
      prisma,
    };
  }

  const validDto = {
    spaceId: 1,
    date: '2026-12-05',
    startTime: '10:00',
    endTime: '11:00',
  };

  it('creates a booking when the space and time are available', async () => {
    const { service, tx } = createService();
    const result = await service.create(7, validDto);

    expect(result).toEqual({ id: 1, spaceId: 1 });
    expect(tx.booking.create).toHaveBeenCalled();
  });

  it('rejects a booking when the selected time overlaps', async () => {
    const { service, tx } = createService();

    tx.booking.findFirst.mockResolvedValue({
      id: 9,
      startTime: '10:30',
      endTime: '11:30',
    });

    await expect(service.create(7, validDto)).rejects.toBeInstanceOf(
      ConflictException,
    );

    expect(tx.booking.create).not.toHaveBeenCalled();
  });

  it('rejects a booking when the end time is not after the start time', async () => {
    const { service, prisma } = createService();

    await expect(
      service.create(7, {
        ...validDto,
        startTime: '11:00',
        endTime: '10:00',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('allows a patron to cancel their own booking', async () => {
    const { service, prisma } = createService();

    prisma.booking.findUnique.mockResolvedValue({
      id: 1,
      userId: 7,
      status: 'CONFIRMED',
    });

    prisma.booking.update.mockResolvedValue({
      id: 1,
      userId: 7,
      status: 'CANCELLED',
    });

    const result = await service.cancel(7, 1);

    expect(result.status).toBe('CANCELLED');
    expect(prisma.booking.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { status: 'CANCELLED' },
      include: { space: true },
    });
  });

  it('prevents a patron from cancelling another patron’s booking', async () => {
    const { service, prisma } = createService();

    prisma.booking.findUnique.mockResolvedValue({
      id: 1,
      userId: 8,
      status: 'CONFIRMED',
    });

    await expect(service.cancel(7, 1)).rejects.toBeInstanceOf(
      ForbiddenException,
    );

    expect(prisma.booking.update).not.toHaveBeenCalled();
  });

  it('rejects cancellation when the booking does not exist', async () => {
    const { service, prisma } = createService();

    prisma.booking.findUnique.mockResolvedValue(null);

    await expect(service.cancel(7, 99)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('rejects cancellation when the booking is already cancelled', async () => {
    const { service, prisma } = createService();

    prisma.booking.findUnique.mockResolvedValue({
      id: 1,
      userId: 7,
      status: 'CANCELLED',
    });

    await expect(service.cancel(7, 1)).rejects.toBeInstanceOf(
      BadRequestException,
    );

    expect(prisma.booking.update).not.toHaveBeenCalled();
  });
});
