
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard.js';

describe('RolesGuard', () => {
  let guard: RolesGuard;

  const reflector = {
    getAllAndOverride: vi.fn(),
  };

  const createContext = (role: string): ExecutionContext =>
    ({
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: () => ({
        getRequest: () => ({
          user: { role },
        }),
      }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    vi.clearAllMocks();
    guard = new RolesGuard(reflector as unknown as Reflector);
  });

  it('should allow access when no role is required', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);

    expect(guard.canActivate(createContext('PATRON'))).toBe(true);
  });

  it('should allow a librarian to access librarian routes', () => {
    reflector.getAllAndOverride.mockReturnValue(['LIBRARIAN']);

    expect(guard.canActivate(createContext('LIBRARIAN'))).toBe(true);
  });

  it('should reject a patron accessing librarian routes', () => {
    reflector.getAllAndOverride.mockReturnValue(['LIBRARIAN']);

    expect(guard.canActivate(createContext('PATRON'))).toBe(false);
  });

  it('should reject users with an unrecognized role', () => {
    reflector.getAllAndOverride.mockReturnValue(['LIBRARIAN']);

    expect(guard.canActivate(createContext('GUEST'))).toBe(false);
  });
});
