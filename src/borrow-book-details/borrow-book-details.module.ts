import { Module } from '@nestjs/common';
import { BorrowBookDetailsService } from './borrow-book-details.service.js';
import { BorrowBookDetailsController } from './borrow-book-details.controller.js';
import { BorrowBookDetail } from './entities/borrow-book-detail.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BorrowBook } from '../borrow_books/entities/borrow_book.entity.js';
import { Book } from '../books/entities/book.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BorrowBookDetail,
      BorrowBook,
      Book,
    ]),
  ],
  controllers: [BorrowBookDetailsController],
  providers: [BorrowBookDetailsService],
})
export class BorrowBookDetailsModule { }
