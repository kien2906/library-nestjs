import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import { CreateReviewDto } from './dto/create-review.dto.js';
import { UpdateReviewDto } from './dto/update-review.dto.js';
import { JwtStrategy } from '../auth/guards/jwt.strategy.js';
import { RolesGuard } from '../auth/guards/role.guard.js';
import { Roles } from '../common/enum/role.enum.js';
import { Role } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth-guard.js';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) { }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Role(Roles.USER)
  create(@Body() createReviewDto: CreateReviewDto, @Req() req: any) {
    const userId= req.user.id
    return this.reviewsService.create(createReviewDto,userId);
  }

  // @Get()
  // findAll() {
  //   return this.reviewsService.findAll();
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.reviewsService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateReviewDto: UpdateReviewDto) {
  //   return this.reviewsService.update(+id, updateReviewDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.reviewsService.remove(+id);
  // }
}
