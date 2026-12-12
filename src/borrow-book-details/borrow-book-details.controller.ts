import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { BorrowBookDetailsService } from './borrow-book-details.service.js';
import { CreateBorrowBookDetailDto } from './dto/create-borrow-book-detail.dto.js';
import { UpdateBorrowBookDetailDto } from './dto/update-borrow-book-detail.dto.js';

@Controller('borrow-book-details')
export class BorrowBookDetailsController {
  constructor(private readonly borrowBookDetailsService: BorrowBookDetailsService) {}

  @Post()
  create(@Body() createBorrowBookDetailDto: CreateBorrowBookDetailDto) {
    return this.borrowBookDetailsService.create(createBorrowBookDetailDto);
  }

  @Get()
  findAll() {
    return this.borrowBookDetailsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.borrowBookDetailsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBorrowBookDetailDto: UpdateBorrowBookDetailDto) {
    return this.borrowBookDetailsService.update(+id, updateBorrowBookDetailDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.borrowBookDetailsService.remove(+id);
  }
}
