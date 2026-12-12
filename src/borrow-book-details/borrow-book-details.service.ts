import { Injectable } from '@nestjs/common';
import { CreateBorrowBookDetailDto } from './dto/create-borrow-book-detail.dto.js';
import { UpdateBorrowBookDetailDto } from './dto/update-borrow-book-detail.dto.js';

@Injectable()
export class BorrowBookDetailsService {
  create(createBorrowBookDetailDto: CreateBorrowBookDetailDto) {
    return 'This action adds a new borrowBookDetail';
  }

  findAll() {
    return `This action returns all borrowBookDetails`;
  }

  findOne(id: number) {
    return `This action returns a #${id} borrowBookDetail`;
  }

  update(id: number, updateBorrowBookDetailDto: UpdateBorrowBookDetailDto) {
    return `This action updates a #${id} borrowBookDetail`;
  }

  remove(id: number) {
    return `This action removes a #${id} borrowBookDetail`;
  }
}
