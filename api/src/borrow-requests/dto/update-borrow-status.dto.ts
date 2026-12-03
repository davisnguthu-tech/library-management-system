import {
  IsEnum,
  IsNotEmpty,
} from 'class-validator';
import { BorrowStatus } from '@prisma/client';

export class UpdateBorrowStatusDto {
  @IsEnum(BorrowStatus)
  @IsNotEmpty()
  status: BorrowStatus;
}