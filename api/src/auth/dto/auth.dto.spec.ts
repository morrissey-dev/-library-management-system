
import { validate } from 'class-validator';
import { RegisterDto } from './register.dto.js';
import { LoginDto } from './login.dto.js';

describe('Authentication DTO validation', () => {
  describe('RegisterDto', () => {
    it('should accept valid registration details', async () => {
      const dto = Object.assign(new RegisterDto(), {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

      expect(await validate(dto)).toHaveLength(0);
    });

    it('should reject an invalid email', async () => {
      const dto = Object.assign(new RegisterDto(), {
        name: 'Test User',
        email: 'invalid-email',
        password: 'password123',
      });

      expect(await validate(dto)).not.toHaveLength(0);
    });

    it('should reject a short password', async () => {
      const dto = Object.assign(new RegisterDto(), {
        name: 'Test User',
        email: 'test@example.com',
        password: '123',
      });

      expect(await validate(dto)).not.toHaveLength(0);
    });
  });

  describe('LoginDto', () => {
    it('should accept valid login details', async () => {
      const dto = Object.assign(new LoginDto(), {
        email: 'test@example.com',
        password: 'password123',
      });

      expect(await validate(dto)).toHaveLength(0);
    });

    it('should reject an invalid email', async () => {
      const dto = Object.assign(new LoginDto(), {
        email: 'wrong-email',
        password: 'password123',
      });

      expect(await validate(dto)).not.toHaveLength(0);
    });

    it('should reject a short password', async () => {
      const dto = Object.assign(new LoginDto(), {
        email: 'test@example.com',
        password: '123',
      });

      expect(await validate(dto)).not.toHaveLength(0);
    });
  });
});
