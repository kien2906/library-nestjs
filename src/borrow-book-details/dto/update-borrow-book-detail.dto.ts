import { PartialType } from '@nestjs/swagger';
import { CreateBorrowBookDetailDto } from './create-borrow-book-detail.dto.js';

export class UpdateBorrowBookDetailDto extends PartialType(CreateBorrowBookDetailDto) {}
