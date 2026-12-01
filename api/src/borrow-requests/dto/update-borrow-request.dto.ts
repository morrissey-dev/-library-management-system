import { IsDateString, IsIn, IsOptional } from 'class-validator';

export class UpdateBorrowRequestDto {
  @IsIn([
    'APPROVED',
    'BORROWED',
    'RETURNED',
    'OVERDUE',
    'CANCELLED',
  ])
  status: 'APPROVED' | 'BORROWED' | 'RETURNED' | 'OVERDUE' | 'CANCELLED';

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}