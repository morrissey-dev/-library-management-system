
import { Test, TestingModule } from '@nestjs/testing';
import { GenresController } from './genres.controller.js';
import { GenresService } from './genres.service.js';

describe('GenresController', () => {
  let controller: GenresController;
  let service: GenresService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GenresController],
      providers: [
        {
          provide: GenresService,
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

    controller = module.get(GenresController);
    service = module.get(GenresService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return all genres', async () => {
    vi.spyOn(service, 'findAll').mockResolvedValue([]);
    expect(await controller.findAll()).toEqual([]);
  });

  it('should return one genre', async () => {
    vi.spyOn(service, 'findOne').mockResolvedValue({ id: 1 } as any);
    expect(await controller.findOne('1')).toEqual({ id: 1 });
  });

  it('should create a genre', async () => {
    vi.spyOn(service, 'create').mockResolvedValue({ id: 1, name: 'Science' } as any);
    expect(await controller.create({ name: 'Science' })).toHaveProperty('id', 1);
  });

  it('should update a genre', async () => {
    vi.spyOn(service, 'update').mockResolvedValue({ id: 1, name: 'Updated' } as any);
    expect(await controller.update('1', { name: 'Updated' })).toHaveProperty('name', 'Updated');
  });

  it('should delete a genre', async () => {
    vi.spyOn(service, 'remove').mockResolvedValue({ id: 1 } as any);
    expect(await controller.remove('1')).toEqual({ id: 1 });
  });
});
