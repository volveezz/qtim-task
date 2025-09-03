import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { Cache } from 'cache-manager';
import { CreateArticleDto, QueryArticlesDto, UpdateArticleDto } from './dto/index.js';
import { Article } from './entities/article.entity.js';
import { ArticleRepository, PaginatedResult } from './repositories/article.repository.js';

@Injectable()
export class ArticlesService {
    constructor(
        private readonly articleRepository: ArticleRepository,
        @Inject(CACHE_MANAGER) private cache: Cache
    ) {}

    async create(createArticleDto: CreateArticleDto, authorId: string): Promise<Article> {
        const articleData = {
            ...createArticleDto,
            publicationDate: createArticleDto.publicationDate ? new Date(createArticleDto.publicationDate) : new Date(),
            authorId,
        };

        const article = await this.articleRepository.create(articleData);
        void this.cache.set(`${authorId}_${article.id}`, article);
        void this.cache.del(`articles:${authorId}`);
        return article;
    }

    async findAll(query: QueryArticlesDto, accountId: string): Promise<PaginatedResult<Article>> {
        let articles = await this.cache.get<Article[]>(`articles:${accountId}`);

        if (!articles) {
            articles = await this.articleRepository.findByAuthorId(accountId);
            void this.cache.set(`articles:${accountId}`, articles);
        }

        const filtered = this.filterArticles(articles, query);
        return this.paginateArticles(filtered, query.page || 1, query.limit || 10);
    }

    async findOne(accountId: string, articleId: string): Promise<Article> {
        const cacheKey = `${accountId}_${articleId}`;
        const cached = await this.cache.get<Article>(cacheKey);
        if (cached) return cached;

        const article = await this.articleRepository.findById(accountId, articleId);
        if (!article) {
            throw new NotFoundException(`Article with ID ${articleId} not found`);
        }

        void this.cache.set(cacheKey, article);
        return article;
    }

    async update(accountId: string, articleId: string, updateArticleDto: UpdateArticleDto) {
        const updateData = {
            ...updateArticleDto,
            publicationDate: updateArticleDto.publicationDate ? new Date(updateArticleDto.publicationDate) : undefined,
        };

        const updatedArticle = await this.articleRepository.update(accountId, articleId, updateData);
        if (!updatedArticle) {
            throw new NotFoundException(`Article with ID ${articleId} not found`);
        }

        void this.cache.set(`${accountId}_${articleId}`, updatedArticle);
        void this.cache.del(`articles:${accountId}`);

        return updatedArticle;
    }

    async remove(accountId: string, articleId: string) {
        const deleted = await this.articleRepository.delete(accountId, articleId);
        if (!deleted) {
            throw new NotFoundException(`Article with Id ${articleId} not found`);
        }

        void this.cache.del(`${accountId}_${articleId}`);
        void this.cache.del(`articles:${accountId}`);
    }

    async findByAuthor(authorId: string) {
        let articles = await this.cache.get<Article[]>(`articles:${authorId}`);
        if (!articles) {
            articles = await this.articleRepository.findByAuthorId(authorId);
            void this.cache.set(`articles:${authorId}`, articles);
        }

        return articles;
    }

    private filterArticles(articles: Article[], query: QueryArticlesDto): Article[] {
        let filtered = articles;

        if (query.fromDate) {
            const fromDate = new Date(query.fromDate);
            filtered = filtered.filter((article) => article.publicationDate >= fromDate);
        }
        if (query.toDate) {
            const toDate = new Date(query.toDate);
            filtered = filtered.filter((article) => article.publicationDate <= toDate);
        }
        if (query.search) {
            const search = query.search.toLowerCase();
            filtered = filtered.filter(
                (article) =>
                    article.title.toLowerCase().includes(search) || article.description.toLowerCase().includes(search)
            );
        }

        return filtered;
    }

    private paginateArticles(articles: Article[], page: number, limit: number): PaginatedResult<Article> {
        const total = articles.length;
        const offset = (page - 1) * limit;
        const data = articles.slice(offset, offset + limit);

        return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
}
