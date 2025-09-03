import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Article } from '../entities/article.entity.js';

export interface ArticleFilters {
    authorId?: string;
    fromDate?: Date;
    toDate?: Date;
    search?: string;
}

export interface PaginationOptions {
    page: number;
    limit: number;
}

export interface PaginatedResult<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

@Injectable()
export class ArticleRepository {
    constructor(
        @InjectRepository(Article)
        private readonly repository: Repository<Article>
    ) {}

    async create(articleData: Partial<Article>): Promise<Article> {
        const article = this.repository.create(articleData);
        return this.repository.save(article);
    }

    async findById(authorId: string, id: string): Promise<Article | null> {
        return this.repository.findOne({ where: { id, authorId }, relations: ['author'] });
    }

    async findByIdWithoutRelations(authorId: string, id: string): Promise<Article | null> {
        return this.repository.findOne({ where: { id, authorId } });
    }

    async findAll(
        filters: ArticleFilters = {},
        pagination: PaginationOptions = { page: 1, limit: 10 }
    ): Promise<PaginatedResult<Article>> {
        const queryBuilder = this.createFilteredQuery(filters);

        const offset = (pagination.page - 1) * pagination.limit;
        queryBuilder.skip(offset).take(pagination.limit);

        queryBuilder.orderBy('article.publicationDate', 'DESC');

        const [data, total] = await queryBuilder.getManyAndCount();

        return {
            data,
            total,
            page: pagination.page,
            limit: pagination.limit,
            totalPages: Math.ceil(total / pagination.limit),
        };
    }

    async findByAuthorId(authorId: string): Promise<Article[]> {
        return this.repository.find({ where: { authorId }, relations: ['author'], order: { publicationDate: 'DESC' } });
    }

    async update(authorId: string, id: string, updateData: Partial<Article>): Promise<Article | null> {
        await this.repository.update({ id, authorId }, updateData);
        return this.findById(authorId, id);
    }

    async delete(authorId: string, id: string): Promise<boolean> {
        const result = await this.repository.delete({ id, authorId });
        return result.affected && result.affected > 0 ? true : false;
    }

    async count(filters: ArticleFilters = {}): Promise<number> {
        const queryBuilder = this.createFilteredQuery(filters);
        return queryBuilder.getCount();
    }

    private createFilteredQuery(filters: ArticleFilters): SelectQueryBuilder<Article> {
        const queryBuilder = this.repository
            .createQueryBuilder('article')
            .leftJoinAndSelect('article.author', 'author');

        if (filters.authorId) {
            queryBuilder.andWhere('article.authorId = :authorId', { authorId: filters.authorId });
        }

        if (filters.fromDate) {
            queryBuilder.andWhere('article.publicationDate >= :fromDate', { fromDate: filters.fromDate });
        }

        if (filters.toDate) {
            queryBuilder.andWhere('article.publicationDate <= :toDate', { toDate: filters.toDate });
        }

        if (filters.search) {
            queryBuilder.andWhere('(article.title ILIKE :search OR article.description ILIKE :search)', {
                search: `%${filters.search}%`,
            });
        }

        return queryBuilder;
    }
}
