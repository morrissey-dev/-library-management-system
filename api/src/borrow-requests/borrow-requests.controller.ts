import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { BorrowRequestsService } from './borrow-requests.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

@Controller()
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(private readonly service: BorrowRequestsService) {}

  @Post('borrow-requests')
  create(@Request() req: any, @Body() dto: CreateBorrowRequestDto) {
    return this.service.create(req.user.userId, dto);
  }

  @Get('borrow-requests/my')
  findMine(@Request() req: any) {
    return this.service.findMine(req.user.userId);
  }

  @Get('admin/borrow-requests')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  findAll() {
    return this.service.findAll();
  }

  @Patch('admin/borrow-requests/:id')
  @UseGuards(RolesGuard)
  @Roles('LIBRARIAN')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.service.updateStatus(id, dto);
  }
}