
import { validate } from 'class-validator';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

describe('Book DTOs', () => {
  it('should accept valid book data', async () => {
    const dto = Object.assign(new CreateBookDto(), {
      title: 'Things Fall Apart',
      author: 'Chinua Achebe',
      isbn: '1234567890123',
      totalCopies: 5,
      genreId: 1,
    });

    expect(await validate(dto)).toHaveLength(0);
  });

  it('should reject an empty title', async () => {
    const dto = Object.assign(new CreateBookDto(), {
      title: '',
      author: 'Author',
      isbn: '1234567890123',
      totalCopies: 1,
      genreId: 1,
    });

    expect(await validate(dto)).not.toHaveLength(0);
  });

  it('should reject negative copies', async () => {
    const dto = Object.assign(new CreateBookDto(), {
      title: 'Test',
      author: 'Author',
      isbn: '1234567890123',
      totalCopies: -1,
      genreId: 1,
    });

    expect(await validate(dto)).not.toHaveLength(0);
  });

  it('should reject an invalid genre ID', async () => {
    const dto = Object.assign(new CreateBookDto(), {
      title: 'Test',
      author: 'Author',
      isbn: '1234567890123',
      totalCopies: 1,
      genreId: 0,
    });

    expect(await validate(dto)).not.toHaveLength(0);
  });

  it('should allow an empty update DTO', async () => {
    expect(await validate(new UpdateBookDto())).toHaveLength(0);
  });
});
