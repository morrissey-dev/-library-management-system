
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { BooksService } from './books.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('BooksService', () => {
  let service: BooksService;

  const prisma = {
    book: {
      findMany: vi.fn(),
      count: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new BooksService(prisma as unknown as PrismaService);
  });

  describe('findAll', () => {
    it('should return books with pagination information', async () => {
      const books = [{ id: 1, title: 'Things Fall Apart' }];

      prisma.book.findMany.mockResolvedValue(books);
      prisma.book.count.mockResolvedValue(1);

      const result = await service.findAll({ page: '1', limit: '10' });

      expect(result).toEqual({
        data: books,
        pagination: {
          total: 1,
          page: 1,
          limit: 10,
          totalPages: 1,
        },
      });

      expect(prisma.book.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 0,
          take: 10,
        }),
      );
    });

    it('should filter books by genre and search title or author', async () => {
      prisma.book.findMany.mockResolvedValue([]);
      prisma.book.count.mockResolvedValue(0);

      await service.findAll({
        genreId: '2',
        search: 'Achebe',
      });

      expect(prisma.book.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            genreId: 2,
            OR: [
              {
                title: {
                  contains: 'Achebe',
                  mode: 'insensitive',
                },
              },
              {
                author: {
                  contains: 'Achebe',
                  mode: 'insensitive',
                },
              },
            ],
          },
        }),
      );
    });

    it('should reject invalid page values', async () => {
      await expect(
        service.findAll({ page: '0' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject limits greater than 100', async () => {
      await expect(
        service.findAll({ limit: '101' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject invalid genre IDs', async () => {
      await expect(
        service.findAll({ genreId: 'abc' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findOne', () => {
    it('should return a book when it exists', async () => {
      const book = { id: 1, title: 'Things Fall Apart' };

      prisma.book.findUnique.mockResolvedValue(book);

      await expect(service.findOne(1)).resolves.toEqual(book);
    });

    it('should throw NotFoundException when a book does not exist', async () => {
      prisma.book.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
