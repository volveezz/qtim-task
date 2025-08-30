import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('articles')
@Index(['publicationDate'])
@Index(['authorId'])
export class Article {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ type: 'varchar', length: 255 })
    title!: string;

    @Column({ type: 'text' })
    description!: string;

    @Column({ type: 'timestamp with time zone' })
    publicationDate!: Date;

    @Column({ type: 'uuid' })
    authorId!: string;

    @ManyToOne(() => User, { eager: false })
    @JoinColumn({ name: 'authorId' })
    author!: User;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
