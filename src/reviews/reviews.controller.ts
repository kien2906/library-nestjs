import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseUUIDPipe } from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';

import { RolesGuard } from '../auth/guards/role.guard.js';
import { Roles } from '../common/enum/role.enum.js';
import { Role } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guard.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Role(Roles.USER)
  create(@Body() createReviewDto: CreateReviewDto, @Req() req: any) {
    const userId = req.user.id
    return this.reviewsService.create(createReviewDto, userId);
  }
   
  @Get("topRatedBooks")
  topRates(){
      return this.reviewsService.getTopRatedBooks()
  }
  

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Role(Roles.ADMIN, Roles.LIBRARIAN)
  findAll() {
    return this.reviewsService.findAll();
  }

  @Get('book/:bookId')
  findAllOfBooks(@Param('bookId', ParseUUIDPipe) bookId: string) {
    return this.reviewsService.findAllOfBooks(bookId);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Role(Roles.USER)
  update(@Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
    @Body() updateReviewDto: UpdateReviewDto) {
    const userId = req.user.id
    const role = req.user.role
    return this.reviewsService.update(id, userId, role, updateReviewDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Role(Roles.ADMIN, Roles.LIBRARIAN, Roles.USER)
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    const userId = req.user.id
    const role = req.user.role
    return this.reviewsService.remove(id, userId, role);
  }
}
