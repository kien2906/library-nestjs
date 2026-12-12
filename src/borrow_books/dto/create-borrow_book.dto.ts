import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, IsInt, IsNotEmpty, IsUUID, Min, ValidateNested } from "class-validator";

export class CreateBorrowBookDto {

    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => BorrowBookDetailDto)
    details: BorrowBookDetailDto[];

}
 class BorrowBookDetailDto {
    @IsUUID()
    @IsNotEmpty()
    bookId: string;

    @IsInt()
    @Min(1)
    quantity: number;
}
