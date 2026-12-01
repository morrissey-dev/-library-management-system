
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { createObserveModule } from '@nestjs/observe';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { BooksModule } from './books/books.module.js';
import { GenresModule } from './genres/genres.module.js';
import { AuthModule } from './auth/auth.module.js';
import { BorrowingsModule } from './borrowings/borrowings.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';

import { validateEnvironment } from './config/env.validation.js';
import { BorrowRequestsModule } from './borrow-requests/borrow-requests.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
export const { ObserveModule, ObserveInstrument } =
  createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnvironment,
    }),

    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'api',
    }),

    PrismaModule,
    BooksModule,
    GenresModule,
    AuthModule,
    BorrowingsModule,
    DashboardModule,
    BookingsModule,
    BorrowRequestsModule,
    
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
