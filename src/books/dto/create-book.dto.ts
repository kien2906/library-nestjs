import { IsNotEmpty } from "class-validator";
import { Column } from "typeorm";

export class CreateBookDto {

    @IsNotEmpty()
    name: string

    @IsNotEmpty()
    author: string

    description: string

    price: number
    categoryId: string



}
