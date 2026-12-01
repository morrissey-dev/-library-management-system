import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Param,
  ParseIntPipe,
  Request,
  UseGuards,
} from '@nestjs/common';

import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Param, ParseIntPipe, Patch } from '@nestjs/common';

@Controller()
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
  ) {}

  @Get('spaces')
  findActiveSpaces() {
    return this.bookingsService.findActiveSpaces();
  }

  @Post('bookings')
  create(@Request() req: any, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(
      req.user.userId,
      dto,
    );
  }

  @Get('bookings/my')
  findMine(@Request() req: any) {
    return this.bookingsService.findMine(req.user.userId);
  }

  @Patch('bookings/:id/cancel')
  cancel(
    @Request() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.bookingsService.cancel(
      req.user.userId,
      id,
    );
  }

  @Get('admin/bookings')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  findAll() {
    return this.bookingsService.findAll();
  }
}
