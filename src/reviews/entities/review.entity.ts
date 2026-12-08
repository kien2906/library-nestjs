import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

import { Book } from '../../books/entities/book.entity.js';
import type { Relation } from 'typeorm';
import { User } from "../../users/entities/user.entity.js";

@Entity("reviews")
export class Review {

    @PrimaryGeneratedColumn('uuid')
    id: string;


    @Column({ type: "int" })
    rating: number;

    @Column()
    comment: string;

    @CreateDateColumn()
    createAt: Date;

    @ManyToOne(() => User, (user) => user.reviews)
    user: Relation<User>;

    @ManyToOne(() => Book, (book) => book.reviews)
    book: Relation<Book>;

}
