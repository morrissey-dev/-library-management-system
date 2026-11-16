
import { validate } from 'class-validator';
import { CreateGenreDto } from './dto/create-genre.dto.js';
import { UpdateGenreDto } from './dto/update-genre.dto.js';

describe('Genre DTOs', () => {
  it('should accept a valid genre', async () => {
    const dto = Object.assign(new CreateGenreDto(), {
      name: 'Science',
    });

    expect(await validate(dto)).toHaveLength(0);
  });

  it('should reject an empty genre name', async () => {
    const dto = Object.assign(new CreateGenreDto(), {
      name: '',
    });

    expect(await validate(dto)).not.toHaveLength(0);
  });

  it('should reject a non-string genre name', async () => {
    const dto = Object.assign(new CreateGenreDto(), {
      name: 123,
    });

    expect(await validate(dto)).not.toHaveLength(0);
  });

  it('should allow an empty update DTO', async () => {
    expect(await validate(new UpdateGenreDto())).toHaveLength(0);
  });
});
