import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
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
import { Roles } from '../common/enum/role.enum.js';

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
        details :{
           book: { id: createReviewDto.bookId },
        },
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

  async getTopRatedBooks() {

    const reviews = await this.reviewRepository.find({
      relations: {
        book: true
      }
    })
  //  console.log(reviews)

    const result: any = {}

    for (const review of reviews) {
      const bookId = review.book.id
      if (!result[bookId]) {
        result[bookId] = {
          book: review.book,
          total: 0,
          count: 0
        }
      }

      result[bookId].total += review.rating;
      result[bookId].count++;


    }


    const TopReview = Object.values(result).map((item: any) => ({
      ...item.book,
      averageRating: item.total / item.count,
      totalReviews: item.count
    })).filter((b:any) => b.averageRating >= 4 && b.averageRating <= 5).slice(0,4)
  console.log(TopReview)

    return TopReview;
  }


  async findAll() {
    return await this.reviewRepository.find({
      relations: {
        user: true
      },
      select: {
        user: {
          fullName: true
        }
      }
    });
  }

  async findAllOfBooks(id: string) {
    const reviewBook = await this.reviewRepository.find({
      where: {
        book: { id: id }
      },
      relations :{
        user:true
      },
      select:{
        user: {
          fullName: true,
          avatar: true
        }
      }
    })

    return reviewBook
  }




  async update(id: string, userId: any, role: any, updateReview: UpdateReviewDto) {

    const exist = await this.reviewRepository.findOne({
      where: { id: id },
      relations: { user: true }
    })

    if (!exist) {
      throw new NotFoundException('Review not found');
    }

    if (role === Roles.USER && exist.user.id !== userId) {
      throw new ForbiddenException(
        'You cannot update another user review'
      );
    }

    exist.comment = updateReview.comment ?? exist.comment
    exist.rating = updateReview.rating ?? exist.rating


    await this.reviewRepository.save(exist);
    return "Update Review Successfully"



  }



  async remove(id: string, userId: any, role: any) {
    const exist = await this.reviewRepository.findOne({
      where: {
        id: id,
      },
      relations: {
        user: true
      }
    })

    if (!exist) {
      throw new NotFoundException('Review not found');
    }


    if (role === Roles.USER && exist.user.id !== userId) {
      throw new ForbiddenException('You cannot delete another user review');
    }
    await this.reviewRepository.remove(exist);
    return "Delete Review Successfully"
  }
}
