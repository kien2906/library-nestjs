import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseUUIDPipe, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guard.js';
import { RolesGuard } from '../auth/guards/role.guard.js';
import { Role } from '../auth/decorators/roles.decorator.js';
import { Roles } from '../common/enum/role.enum.js';
import { QueryDTO } from './dto/query-book.dto.js';
import { ApiBearerAuth } from '@nestjs/swagger';
import { diskStorage, Multer } from 'multer';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('access-token')
  @Role(Roles.ADMIN)
  @UseInterceptors(FileInterceptor("avatar", {
    storage: diskStorage({
      destination: "./uploads/avatar",
      filename: (req, file, cb) => {
        const ramdom = Array(32).fill(null).map(() => Math.round(Math.random() * 16).toString(16)).join('');

        return cb(null, `${ramdom}_${file.originalname}`)
      }
    }),
    fileFilter: (req, file, cb) => {
      if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/i)) {
        return cb(new Error("Invalid file type"), false)
      }
      return cb(null, true)
    }
  }))
  create(@Body() createBookDto: CreateBookDto, @UploadedFile() file: Express.Multer.File) {
    return this.booksService.create(createBookDto, file);
  }

  @Get()
  findAll(@Query() queryDTO: QueryDTO) {
    return this.booksService.findAll(queryDTO);
  }

  @Get(":id")
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.booksService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('access-token')
  @Role(Roles.ADMIN)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateBookDto: UpdateBookDto) {
    return this.booksService.update(id, updateBookDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('access-token')
  @Role(Roles.ADMIN)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.booksService.remove(id);
  }
}
