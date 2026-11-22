import { IsDateString, IsOptional } from 'class-validator';

export class CreateBorrowingDto {
  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
