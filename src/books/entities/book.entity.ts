import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Category } from '../../categories/entities/category.entity.js';
import { BorrowBook } from '../../borrow_books/entities/borrow_book.entity.js';
import { Review } from '../../reviews/entities/review.entity.js';
import type { Relation } from 'typeorm';
import { BorrowBookDetail } from '../../borrow-book-details/entities/borrow-book-detail.entity.js';
@Entity('books')
export class Book {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  name: string;

  @Column()
  author: string;

  @Column()
  price: number;


  @Column({
    type: 'varchar',
    nullable: true
  })
  avatar: string | null;
  @OneToMany(() => Review, (review) => review.book)
  reviews: Relation<Review[]>;


  @Column({ nullable: true })
  description: string

  @ManyToOne(() => Category, { onDelete: 'SET NULL', nullable: true })
  category: any;

  @Column()
  createAt: Date;

  @Column()
  updateAt: Date;


  @Column()
  availableNumber: number;

  @OneToMany(
    () => BorrowBookDetail,
    (detail) => detail.book,
  )
  borrowBookDetails: Relation<BorrowBookDetail[]>;
}
