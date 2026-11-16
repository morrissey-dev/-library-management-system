
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy.js';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  const configService = {
    getOrThrow: vi.fn().mockReturnValue(
      'test-secret-key-with-at-least-32-characters',
    ),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    configService.getOrThrow.mockReturnValue(
      'test-secret-key-with-at-least-32-characters',
    );

    strategy = new JwtStrategy(
      configService as unknown as ConfigService,
    );
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  it('should validate a JWT payload and return user details', () => {
    const result = strategy.validate({
      sub: 1,
      email: 'test@example.com',
      role: 'PATRON',
    });

    expect(result).toEqual({
      userId: 1,
      email: 'test@example.com',
      role: 'PATRON',
    });
  });

  it('should preserve the librarian role', () => {
    const result = strategy.validate({
      sub: 2,
      email: 'librarian@example.com',
      role: 'LIBRARIAN',
    });

    expect(result.role).toBe('LIBRARIAN');
  });
});
