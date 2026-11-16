
import "dotenv/config";
import { Injectable, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
 constructor() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not configured.');
  }

  const connectionUrl = new URL(databaseUrl);

  if (connectionUrl.protocol !== 'postgresql:') {
    throw new Error('DATABASE_URL must use PostgreSQL.');
  }

  connectionUrl.searchParams.delete('sslmode');

  const certificatePath = join(
    process.cwd(),
    'certs',
    'supabase-ca.crt',
  );

  const adapter = new PrismaPg({
    connectionString: connectionUrl.toString(),
    ssl: {
      ca: readFileSync(certificatePath, 'utf8'),
      rejectUnauthorized: true,
    },
  });

  super({ adapter });
}

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
