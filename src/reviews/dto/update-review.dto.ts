import { PartialType } from '@nestjs/swagger';
import { CreateReviewDto } from './create-review.dto.js';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class UpdateReviewDto {

    @Min(1)
    @Max(5)
        @IsInt()
    rating: number


    @IsOptional()
    comment: string


}
