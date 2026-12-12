import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBorrowBookDto } from './dto/create-borrow_book.dto.js';
import { UpdateBorrowBookDto } from './dto/update-borrow_book.dto.js';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { BorrowBook } from './entities/borrow_book.entity.js';
import { In, Repository } from 'typeorm';
import { Book } from '../books/entities/book.entity.js';
import { BorrowStatus } from '../common/borrow-status.js';
import { DataSource } from 'typeorm/browser';
import { ReturnBorrowDTO } from './dto/return-borrow_book.dto.js';
import { User } from '../users/entities/user.entity.js';
import { Roles } from '../common/enum/role.enum.js';
import { BorrowBookDetail } from '../borrow-book-details/entities/borrow-book-detail.entity.js';

@Injectable()
export class BorrowBooksService {

  constructor(
    @InjectRepository(BorrowBook)
    private readonly borrowBook: Repository<BorrowBook>,
    @InjectRepository(Book)
    private readonly bookRepository: Repository<Book>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(BorrowBookDetail)
    private readonly borrowBookDetailRepository: Repository<BorrowBookDetail>,
    @InjectDataSource()
    private readonly dataSoucre: DataSource
  ) { }

  async create(userId: any, createBorrowBookDto: CreateBorrowBookDto) {

    const queryRunner = this.dataSoucre.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();


    try {
      // Bước 1: Kiểm tra User
      const user = await queryRunner.manager.findOne(User, {
        where: {
          id: userId
        }
      })
      if (!user) {
        throw new NotFoundException('User not found');
      }

      const bookIds = createBorrowBookDto.details.map(b => b.bookId)

      // Bước 3: Kiểm tra trùng sách
      if (new Set(bookIds).size !== bookIds.length) {
        throw new BadRequestException('Duplicate book');
      }

      const book = await queryRunner.manager.find(Book, {
        where: {
          id: In(bookIds)
        }
      })


      if (book.length !== bookIds.length) {
        throw new NotFoundException('Some books not found');
      }

      for (const detail of createBorrowBookDto.details) {

        const existBook = book.find(
          (p) => p.id === detail.bookId
        );


        if (!existBook || existBook.availableNumber < detail.quantity) {
          throw new BadRequestException(
            `Book ${detail.bookId} is not available`
          );
        }

      }


      const borrowBook = queryRunner.manager.create(BorrowBook, {
        user: user,
        borrow_date: new Date(),
        expectReturnDate: new Date(
          Date.now() + 14 * 24 * 60 * 60 * 1000,
        ),
        penalty_money: 0,
        status: BorrowStatus.PENDING,
      });

      const savedBorrow = await queryRunner.manager.save(
        BorrowBook,
        borrowBook,
      );

      const borrowDetails = createBorrowBookDto.details.map((detail) => {
        const existBook = book.find(
          (item) => item.id === detail.bookId
        );


        return queryRunner.manager.create(BorrowBookDetail, {
          borrowBook: savedBorrow,
          book: existBook!,
          quantity: detail.quantity,
        });

      });


      await queryRunner.manager.save(
        BorrowBookDetail,
        borrowDetails,
      );



      await queryRunner.commitTransaction();

      return {
        message: 'Create Borrow Book successfully',
        data: {
          id: savedBorrow.id,
          borrow_date: savedBorrow.borrow_date,
          expectReturnDate: savedBorrow.expectReturnDate,
          penalty_money: savedBorrow.penalty_money,
          status: savedBorrow.status,
          details: borrowDetails.map((detail) => ({
            id: detail.id,
            quantity: detail.quantity,
            bookId: detail.book.id,
          })),
        },
      };


    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }

  }

  async getAllBorrowBooks(userId: any) {
    const checkuser = await this.userRepository.findOne({
      where: {
        id: userId
      }
    })

    if (!checkuser) {
      throw new BadRequestException("User not found")
    }

    if (checkuser.role === Roles.USER) {

      return await this.borrowBook.find({
        where: {
          user: {
            id: userId
          }
        }
      })
    }

    return await this.borrowBook.find({
      relations: {
        details: {
          book: true
        }

      }

    })
  }

  async getAllBorrowOfUser(userId: any) {

    const exist = await this.userRepository.findOne({
      where: {
        id: userId
      }
    })

    if (!exist) {
      throw new NotFoundException("User not found")
    }

    const getAll = await this.borrowBook.find({
      where: {
        status: BorrowStatus.APPROVED,
        user: {
          id: userId
        },

      },

      relations: {
        details: {
          book: true
        }
      }

    })

    return getAll;
  }
  async getMyBorrowHistory(userId: string) {
    const borrowBooks = await this.borrowBook.find({
      where: {
        user: {
          id: userId,
        },
      },
      relations: {
        details: {
          book: true,
        },
      },
      order: {
        borrow_date: 'DESC',
      },
    });

    return borrowBooks
  }

  async rejectBorrow(id: string) {

    const borrow = await this.borrowBook.findOne({
      where: {
        id: id
      }
    })

    if (!borrow) {
      throw new BadRequestException("Borrow not found")
    }

    if (borrow.status !== BorrowStatus.PENDING) {
      throw new BadRequestException("Borrow can not reject")
    }

    borrow.status = BorrowStatus.REJECTED;
    await this.borrowBook.save(borrow)
    return {
      message: "Reject Borrow Book"
    }

  }

  async returnBorrow(id: string, returnBorrowdto: ReturnBorrowDTO) {
    const queryRunner = this.dataSoucre.createQueryRunner()
    await queryRunner.connect()
    await queryRunner.startTransaction()

    try {
      const borrowBook = await queryRunner.manager.findOne(BorrowBook, {
        where: {
          id: id
        },
        relations: {
          user: true,
          details: {
            book: true,
          }
        }
      })


      if (!borrowBook) {
        throw new NotFoundException("Borrow not found");
      }

      if (borrowBook.status !== BorrowStatus.APPROVED) {
        throw new BadRequestException("Borrow not in APPROVED status");
      }


      for (const detail of borrowBook.details) {
        if (!detail.book) {
          throw new NotFoundException("Book not found");
        }
      }
      // trả sách
      if (returnBorrowdto.status === BorrowStatus.RETURNED) {

        for (const detail of borrowBook.details) {
          detail.book.availableNumber += detail.quantity;

          await queryRunner.manager.save(Book, detail.book);




        }

        borrowBook.status = BorrowStatus.RETURNED;
        borrowBook.returnDate = new Date()

        await queryRunner.manager.save(BorrowBook, borrowBook);
      }

      if (returnBorrowdto.status === BorrowStatus.MISSED) {
        //mat sach
        borrowBook.status = BorrowStatus.MISSED;
        await queryRunner.manager.save(borrowBook)
      }
      await queryRunner.commitTransaction()
      return {
        message: 'Return Borrow Book successfully',
        data: {
          id: borrowBook.id,
          borrow_date: borrowBook.borrow_date,
          expectReturnDate: borrowBook.expectReturnDate,
          returnDate: borrowBook.returnDate,
          status: borrowBook.status,
          details: borrowBook.details.map((detail) => ({
            id: detail.id,
            quantity: detail.quantity,
            bookId: detail.book.id,
          })),
        },
      };

    } catch (error) {
      await queryRunner.rollbackTransaction()
      throw error
    } finally {
      await queryRunner.release()
    }


  }

  async approveBorrow(id: string) {
    const queryRunner = this.dataSoucre.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction()


    try {
      // check id borrow book
      const borrowBook = await queryRunner.manager.findOne(BorrowBook, {
        where: { id },
        relations: {
          details: {
            book: true
          }
        }
      })

      if (!borrowBook) {
        throw new BadRequestException("Borrow not found")
      }

      // check status
      if (borrowBook.status !== BorrowStatus.PENDING) {
        throw new BadRequestException("Borrow is not in PEDING status")
      }

      for (const detail of borrowBook.details) {
        if (!detail.book) {
          throw new NotFoundException('Book not found');
        }

        if (detail.book.availableNumber < detail.quantity) {
          throw new BadRequestException(
            `Book ${detail.book.name} is not available in sufficient quantity`,
          );
        }
      }


      for (const detail of borrowBook.details) {
        detail.book.availableNumber -= detail.quantity;

        await queryRunner.manager.save(Book, detail.book);
      }


      borrowBook.status = BorrowStatus.APPROVED;
      await queryRunner.manager.save(borrowBook);

      // commit toàn bộ transaction
      await queryRunner.commitTransaction()
      return borrowBook
    } catch (error) {
      //rollback trả lại hết nếu lỗi
      await queryRunner.rollbackTransaction();
      throw error
    } finally {
      await queryRunner.release()
    }
  }

  remove(id: number) {
    return `This action removes a #${id} borrowBook`;
  }
}
