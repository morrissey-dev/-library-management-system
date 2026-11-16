
import {
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { GenresService } from './genres.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('GenresService', () => {
  let service: GenresService;

  const prisma = {
    genre: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new GenresService(prisma as unknown as PrismaService);
  });

  it('should return all genres with book counts', async () => {
    const genres = [{ id: 1, name: 'Fiction', _count: { books: 3 } }];

    prisma.genre.findMany.mockResolvedValue(genres);

    await expect(service.findAll()).resolves.toEqual(genres);

    expect(prisma.genre.findMany).toHaveBeenCalledWith({
      include: {
        _count: {
          select: { books: true },
        },
      },
    });
  });

  it('should return a genre with its books', async () => {
    const genre = { id: 1, name: 'Fiction', books: [] };

    prisma.genre.findUnique.mockResolvedValue(genre);

    await expect(service.findOne(1)).resolves.toEqual(genre);
  });

  it('should throw NotFoundException for a missing genre', async () => {
    prisma.genre.findUnique.mockResolvedValue(null);

    await expect(service.findOne(999)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('should create a genre when its name is available', async () => {
    const dto = { name: 'Biography' };
    const created = { id: 2, name: 'Biography' };

    prisma.genre.findUnique.mockResolvedValue(null);
    prisma.genre.create.mockResolvedValue(created);

    await expect(service.create(dto)).resolves.toEqual(created);

    expect(prisma.genre.create).toHaveBeenCalledWith({
      data: dto,
    });
  });

  it('should reject creation of a duplicate genre', async () => {
    prisma.genre.findUnique.mockResolvedValue({
      id: 1,
      name: 'Fiction',
    });

    await expect(
      service.create({ name: 'Fiction' }),
    ).rejects.toThrow(ConflictException);

    expect(prisma.genre.create).not.toHaveBeenCalled();
  });

  it('should update an existing genre', async () => {
    const existing = { id: 1, name: 'Fiction', books: [] };
    const updated = { id: 1, name: 'Literature' };

    prisma.genre.findUnique
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce(null);

    prisma.genre.update.mockResolvedValue(updated);

    await expect(
      service.update(1, { name: 'Literature' }),
    ).resolves.toEqual(updated);

    expect(prisma.genre.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { name: 'Literature' },
    });
  });

  it('should reject updating a genre to another genre name', async () => {
    prisma.genre.findUnique
      .mockResolvedValueOnce({
        id: 1,
        name: 'Fiction',
        books: [],
      })
      .mockResolvedValueOnce({
        id: 2,
        name: 'Science',
      });

    await expect(
      service.update(1, { name: 'Science' }),
    ).rejects.toThrow(ConflictException);

    expect(prisma.genre.update).not.toHaveBeenCalled();
  });

  it('should reject updating a genre that does not exist', async () => {
    prisma.genre.findUnique.mockResolvedValue(null);

    await expect(
      service.update(999, { name: 'Literature' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should reject deleting a genre that has books', async () => {
    prisma.genre.findUnique.mockResolvedValue({
      id: 1,
      name: 'Fiction',
      books: [{ id: 1, title: 'Things Fall Apart' }],
    });

    await expect(service.remove(1)).rejects.toThrow(
      ConflictException,
    );

    expect(prisma.genre.delete).not.toHaveBeenCalled();
  });

  it('should delete a genre that has no books', async () => {
    const genre = { id: 1, name: 'Fiction', books: [] };

    prisma.genre.findUnique.mockResolvedValue(genre);
    prisma.genre.delete.mockResolvedValue({
      id: 1,
      name: 'Fiction',
    });

    await expect(service.remove(1)).resolves.toEqual({
      id: 1,
      name: 'Fiction',
    });

    expect(prisma.genre.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });
});
