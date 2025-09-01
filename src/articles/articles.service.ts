import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateArticleDto, QueryArticlesDto, UpdateArticleDto } from './dto';
import { Article } from './entities/article.entity';
import { ArticleRepository, PaginatedResult } from './repositories/article.repository';

@Injectable()
export class ArticlesService {
    constructor(private readonly articleRepository: ArticleRepository) {}

    async create(createArticleDto: CreateArticleDto, authorId: string): Promise<Article> {
        const articleData = {
            ...createArticleDto,
            publicationDate: createArticleDto.publicationDate ? new Date(createArticleDto.publicationDate) : new Date(),
            authorId,
        };

        return this.articleRepository.create(articleData);
    }

    async findAll(query: QueryArticlesDto): Promise<PaginatedResult<Article>> {
        const filters = {
            authorId: query.authorId,
            fromDate: query.fromDate ? new Date(query.fromDate) : undefined,
            toDate: query.toDate ? new Date(query.toDate) : undefined,
            search: query.search,
        };

        const pagination = { page: query.page || 1, limit: query.limit || 10 };

        return this.articleRepository.findAll(filters, pagination);
    }

    async findOne(id: string): Promise<Article> {
        const article = await this.articleRepository.findById(id);
        if (!article) {
            throw new NotFoundException(`Article with ID ${id} not found`);
        }
        return article;
    }

    async update(id: string, updateArticleDto: UpdateArticleDto, userId: string) {
        const article = await this.articleRepository.findByIdWithoutRelations(id);
        if (!article) {
            throw new NotFoundException(`Article with ID ${id} not found`);
        }

        if (article.authorId !== userId) {
            throw new ForbiddenException('You can only update your own articles');
        }

        const updateData = {
            ...updateArticleDto,
            publicationDate: updateArticleDto.publicationDate ? new Date(updateArticleDto.publicationDate) : undefined,
        };

        const updatedArticle = await this.articleRepository.update(id, updateData);
        if (!updatedArticle) {
            throw new NotFoundException(`Article with ID ${id} not found`);
        }

        return updatedArticle;
    }

    async remove(id: string, userId: string) {
        const article = await this.articleRepository.findByIdWithoutRelations(id);
        if (!article) {
            throw new NotFoundException(`Article with ID ${id} not found`);
        }

        if (article.authorId !== userId) {
            throw new ForbiddenException('You can only delete your own articles');
        }

        const deleted = await this.articleRepository.delete(id);
        if (!deleted) {
            throw new NotFoundException(`Article with ID ${id} not found`);
        }
    }

    async findByAuthor(authorId: string): Promise<Article[]> {
        return this.articleRepository.findByAuthorId(authorId);
    }
}
