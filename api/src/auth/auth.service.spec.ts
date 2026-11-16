import * as bcrypt from 'bcrypt';
import {
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('AuthService', () => {
  let service: AuthService;

  const prisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };

  const jwtService = {
    signAsync: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    service = new AuthService(
      prisma as unknown as PrismaService,
      jwtService as unknown as JwtService,
    );
  });

  describe('register', () => {
    it('should register a new user', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      prisma.user.create.mockResolvedValue({
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        role: 'PATRON',
        createdAt: new Date(),
      });

      const result = await service.register({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result.email).toBe('test@example.com');
      expect(prisma.user.create).toHaveBeenCalled();

      const createCall = prisma.user.create.mock.calls[0][0];

      expect(createCall.data.passwordHash).not.toBe('password123');
      expect(createCall.data.passwordHash).toBeTruthy();
    });

    it('should reject an already registered email', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: 'test@example.com',
      });

      await expect(
        service.register({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
        }),
      ).rejects.toThrow(ConflictException);

      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
 it('should login successfully and return an access token', async () => {
  const passwordHash = await bcrypt.hash('password123', 10);

  prisma.user.findUnique.mockResolvedValue({
    id: 1,
    name: 'Test User',
    email: 'test@example.com',
    role: 'PATRON',
    passwordHash,
  });

  jwtService.signAsync.mockResolvedValue('test-jwt-token');

  const result = await service.login(
    'test@example.com',
    'password123',
  );

  expect(result.access_token).toBe('test-jwt-token');
  expect(result.user.email).toBe('test@example.com');
  expect(jwtService.signAsync).toHaveBeenCalled();
});

    it('should reject an unknown email', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login('unknown@example.com', 'password123'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject an incorrect password', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        role: 'PATRON',
        passwordHash: '$2b$10$invalidhash',
      });

      await expect(
        service.login('test@example.com', 'wrongpassword'),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
