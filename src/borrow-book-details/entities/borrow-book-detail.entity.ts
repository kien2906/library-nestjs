import { Column, Entity, ManyToOne, PrimaryGeneratedColumn,  } from "typeorm";
import { BorrowBook } from "../../borrow_books/entities/borrow_book.entity.js";
import { Book } from "../../books/entities/book.entity.js";
import type { Relation } from "typeorm";
@Entity('borrow_book_details')
export class BorrowBookDetail {

@PrimaryGeneratedColumn('uuid')
    id: string

    @Column({ default: 1 })
    quantity: number;


    @ManyToOne(
        () => BorrowBook,
        (borrowBook) => borrowBook.details,
    )
    borrowBook: Relation<BorrowBook>;


    @ManyToOne(
        () => Book,
        (book) => book.borrowBookDetails,
    )
   book: Relation<Book>;
}


