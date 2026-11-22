import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import { BorrowingsService } from './borrowings.service.js';
import { CreateBorrowingDto } from './dto/create-borrowing.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@Controller('borrowings')
@UseGuards(JwtAuthGuard)
export class BorrowingsController {
  constructor(
    private readonly borrowingsService: BorrowingsService,
  ) {}

  @Get('book/:bookId/availability')
  getAvailability(
    @Param('bookId', ParseIntPipe) bookId: number,
  ) {
    return this.borrowingsService.getAvailability(bookId);
  }

  @Get('my')
  findMyBorrowings(@Req() request: AuthenticatedRequest) {
    return this.borrowingsService.findMyBorrowings(
      request.user.userId,
    );
  }

  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  @Get()
  findAll() {
    return this.borrowingsService.findAll();
  }

  @Post(':bookId')
  borrow(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Body() dto: CreateBorrowingDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.borrowingsService.borrow(
      request.user.userId,
      bookId,
      dto,
    );
  }

  @Patch(':id/return')
  returnBook(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.borrowingsService.returnBook(
      id,
      request.user.userId,
      request.user.role,
    );
  }
}
