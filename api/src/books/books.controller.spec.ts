
import { Test, TestingModule } from '@nestjs/testing';
import { BooksController } from './books.controller.js';
import { BooksService } from './books.service.js';

describe('BooksController', () => {
  let controller: BooksController;
  let service: BooksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [
        {
          provide: BooksService,
          useValue: {
            findAll: vi.fn(),
            findOne: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            remove: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get(BooksController);
    service = module.get(BooksService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all books', async () => {
    vi.spyOn(service, 'findAll').mockResolvedValue({ data: [], pagination: { total: 0, page: 1, limit: 10, totalPages: 0 } });
    expect(await controller.findAll()).toBeDefined();
  });

  it('should return one book', async () => {
    vi.spyOn(service, 'findOne').mockResolvedValue({ id: 1 } as any);
    expect(await controller.findOne('1')).toEqual({ id: 1 });
  });

  it('should create a book', async () => {
    const dto = { title: 'Test Book', author: 'Test Author', isbn: '1234567890123', totalCopies: 2, genreId: 1 };
    vi.spyOn(service, 'create').mockResolvedValue({ id: 1, ...dto } as any);
    expect(await controller.create(dto)).toHaveProperty('id', 1);
  });

  it('should update a book', async () => {
    vi.spyOn(service, 'update').mockResolvedValue({ id: 1, title: 'Updated' } as any);
    expect(await controller.update('1', { title: 'Updated' })).toHaveProperty('title', 'Updated');
  });

  it('should delete a book', async () => {
    vi.spyOn(service, 'remove').mockResolvedValue({ id: 1 } as any);
    expect(await controller.remove('1')).toEqual({ id: 1 });
  });
});
