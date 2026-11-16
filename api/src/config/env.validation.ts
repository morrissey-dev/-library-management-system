
export function validateEnvironment(
  config: Record<string, unknown>,
) {
  const databaseUrl = config.DATABASE_URL;
  const jwtSecret = config.JWT_SECRET;
  const port = config.PORT;

  if (
    typeof databaseUrl !== 'string' ||
    !databaseUrl.startsWith('postgresql://')
  ) {
    throw new Error(
      'A valid PostgreSQL DATABASE_URL is required.',
    );
  }

  if (
    typeof jwtSecret !== 'string' ||
    jwtSecret.length < 32
  ) {
    throw new Error(
      'JWT_SECRET must contain at least 32 characters.',
    );
  }

  if (
    port !== undefined &&
    (!Number.isInteger(Number(port)) ||
      Number(port) < 1 ||
      Number(port) > 65535)
  ) {
    throw new Error(
      'PORT must be between 1 and 65535.',
    );
  }

  return config;
}
