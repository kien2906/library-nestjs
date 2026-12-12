import { IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, Max, Min } from "class-validator";

export class CreateReviewDto {

    @IsNotEmpty()
    @IsUUID()
    bookId: string


    @Min(1)
    @Max(5)
    @IsInt()
    rating: number

    @IsOptional()
    @IsString()
    comment?: string;

}
