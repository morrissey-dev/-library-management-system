
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  let controller: AuthController;

  const authService = {
    register: vi.fn(),
    login: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    controller = new AuthController(
      authService as unknown as AuthService,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call the registration service', async () => {
    const dto = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    };

    authService.register.mockResolvedValue({ id: 1 });

    await expect(controller.register(dto)).resolves.toEqual({
      id: 1,
    });

    expect(authService.register).toHaveBeenCalledWith(dto);
  });

  it('should call the login service', async () => {
    authService.login.mockResolvedValue({
      access_token: 'test-token',
    });

    await expect(
      controller.login({
        email: 'test@example.com',
        password: 'password123',
      }),
    ).resolves.toEqual({
      access_token: 'test-token',
    });

    expect(authService.login).toHaveBeenCalledWith(
      'test@example.com',
      'password123',
    );
  });

  it('should return the authenticated user profile', () => {
    const request = {
      user: {
        userId: 1,
        email: 'test@example.com',
        role: 'PATRON',
      },
    };

    expect(controller.getProfile(request as any)).toEqual({
      userId: 1,
      email: 'test@example.com',
      role: 'PATRON',
    });
  });

  it('should return the librarian dashboard message', () => {
    expect(controller.getLibrarianData()).toEqual({
      message: 'Welcome to the Librarian Dashboard!',
    });
  });
});
