import { Module } from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import { ReviewsController } from './reviews.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from './entities/review.entity.js';
import { AuthModule } from '../auth/auth.module.js';
import { User } from '../users/entities/user.entity.js';
import { Book } from '../books/entities/book.entity.js';
import { BorrowBook } from '../borrow_books/entities/borrow_book.entity.js';

@Module({
  imports: [AuthModule,TypeOrmModule.forFeature([Review,User,Book,BorrowBook])],
  controllers: [ReviewsController],
  providers: [ReviewsService],
})
export class ReviewsModule {}
