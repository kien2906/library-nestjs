import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Book } from '../books/entities/book.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Repository } from 'typeorm';
import { error } from 'console';
import { NotFoundError } from 'rxjs';
import { Review } from './entities/review.entity.js';
import { BorrowBook } from '../borrow_books/entities/borrow_book.entity.js';
import { BorrowStatus } from '../common/enum/borrow-status.js';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Book)
    private readonly bookRepository: Repository<Book>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,

    @InjectRepository(BorrowBook)
    private readonly borrowRepository: Repository<BorrowBook>,
  ) { }

  async create(createReviewDto: CreateReviewDto, userId: string) {

    const exsit = await this.bookRepository.findOne({
      where: {
        id: createReviewDto.bookId
      }
    })

    if (!exsit) {
      throw new NotFoundException("Book not found")
    }

    const borrow = await this.borrowRepository.findOne({
      where: {
        user: { id: userId },
        book: { id: createReviewDto.bookId },
        status: BorrowStatus.RETURNED
      }
    })
    if (!borrow) {
      throw new BadRequestException('You must borrow and return this book before reviewing',);
    }

    const existReview = await this.reviewRepository.findOne({
      where: {
        user: { id: userId },
        book: { id: createReviewDto.bookId },
      },
    })

    if (existReview) {
      throw new ConflictException('You have already reviewed this book',);
    }

    const createReview = {
      ...createReviewDto,
      createAt: new Date(),
      user: { id: userId },
      book: { id: createReviewDto.bookId },
    }

    const review = await this.reviewRepository.save(createReview);

    return review

  }



  // findAll() {
  //   return `This action returns all reviews`;
  // }

  // findOne(id: number) {
  //   return `This action returns a #${id} review`;
  // }

  // update(id: number, updateReviewDto: UpdateReviewDto) {
  //   return `This action updates a #${id} review`;
  // }

  // remove(id: number) {
  //   return `This action removes a #${id} review`;
  // }
}
