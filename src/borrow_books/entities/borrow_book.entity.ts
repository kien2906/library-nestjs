import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { BorrowBookDetail } from '../../borrow-book-details/entities/borrow-book-detail.entity.js';
import type { Relation } from 'typeorm';
@Entity('borrow_books')
export class BorrowBook {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  borrow_date: Date;

  @Column({ nullable: false })
  expectReturnDate: Date;

  @Column()
  penalty_money: number;

  @Column()
  status: string;

  @Column({ nullable: true })
  returnDate: Date;

  @ManyToOne(() => User, (user) => user.borrowBooks)
  user: any;


  @OneToMany(
    () => BorrowBookDetail,
    (detail) => detail.borrowBook,
  )
  details: Relation<BorrowBookDetail[]>;
}
