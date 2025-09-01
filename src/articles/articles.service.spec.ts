import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ArticlesService } from './articles.service';
import { CreateArticleDto, QueryArticlesDto, UpdateArticleDto } from './dto';
import { Article } from './entities/article.entity';
import { ArticleRepository, PaginatedResult } from './repositories/article.repository';

describe('ArticlesService', () => {
    let service: ArticlesService;
    let repository: ArticleRepository;

    const mockArticle: Article = {
        id: 'id',
        title: 'test',
        description: 'test',
        publicationDate: new Date('2025-01-15T10:00:00Z'),
        authorId: 'id',
        author: {
            id: 'id',
            email: 'test@test.ru',
            firstName: 'Test',
            lastName: 'Test',
            password: '$2b$12$fCamMOgJnuRn3RCK.JflG.qNE8jZqELW9fVZOwYRs/ydMVDA14usm',
            articles: [],
            createdAt: new Date('2025-01-10T10:00:00Z'),
            updatedAt: new Date('2025-01-10T10:00:00Z'),
        },
        createdAt: new Date('2025-01-15T10:00:00Z'),
        updatedAt: new Date('2025-01-15T10:00:00Z'),
    };

    const mockRepository = {
        create: jest.fn(),
        findById: jest.fn(),
        findByIdWithoutRelations: jest.fn(),
        findAll: jest.fn(),
        findByAuthorId: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [ArticlesService, { provide: ArticleRepository, useValue: mockRepository }],
        }).compile();

        service = module.get<ArticlesService>(ArticlesService);
        repository = module.get<ArticleRepository>(ArticleRepository);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a new article', async () => {
            const createDto: CreateArticleDto = { title: 'test', description: 'test', publicationDate: '2025-01-15' };
            const authorId = 'id';

            mockRepository.create.mockResolvedValue(mockArticle);

            const result = await service.create(createDto, authorId);

            expect(repository.create).toHaveBeenCalledWith({
                ...createDto,
                publicationDate: new Date('2025-01-15'),
                authorId,
            });
            expect(result).toEqual(mockArticle);
        });
    });

    describe('findAll', () => {
        it('should return filtered articles', async () => {
            const query: QueryArticlesDto = {
                page: 1,
                limit: 10,
                authorId: 'id',
                fromDate: '2025-01-01',
                toDate: '2025-12-31',
                search: 'test',
            };

            const paginatedResult: PaginatedResult<Article> = {
                data: [mockArticle],
                total: 1,
                page: 1,
                limit: 10,
                totalPages: 1,
            };

            mockRepository.findAll.mockResolvedValue(paginatedResult);

            const result = await service.findAll(query);

            expect(repository.findAll).toHaveBeenCalledWith(
                { authorId: 'id', fromDate: new Date('2025-01-01'), toDate: new Date('2025-12-31'), search: 'test' },
                { page: 1, limit: 10 }
            );
            expect(result).toEqual(paginatedResult);
        });
    });

    describe('findOne', () => {
        it('should return an article by id', async () => {
            const articleId = 'id';
            mockRepository.findById.mockResolvedValue(mockArticle);

            const result = await service.findOne(articleId);

            expect(repository.findById).toHaveBeenCalledWith(articleId);
            expect(result).toEqual(mockArticle);
        });

        it('should throw when article not found', async () => {
            const articleId = 'non-existent-id';
            mockRepository.findById.mockResolvedValue(null);

            await expect(service.findOne(articleId)).rejects.toThrow(
                new NotFoundException(`Article with ID ${articleId} not found`)
            );
        });
    });

    describe('update', () => {
        it('should update an article', async () => {
            const articleId = 'id';
            const updateDto: UpdateArticleDto = { title: 'updated', description: 'updated' };
            const userId = 'id';

            mockRepository.findByIdWithoutRelations.mockResolvedValue(mockArticle);
            mockRepository.update.mockResolvedValue({ ...mockArticle, ...updateDto });

            const result = await service.update(articleId, updateDto, userId);

            expect(repository.findByIdWithoutRelations).toHaveBeenCalledWith(articleId);
            expect(repository.update).toHaveBeenCalledWith(articleId, { ...updateDto, publicationDate: undefined });
            expect(result).toEqual({ ...mockArticle, ...updateDto });
        });

        it('should throw when article not found', async () => {
            const articleId = 'non-existent-id';
            const updateDto: UpdateArticleDto = { title: 'updated' };
            const userId = 'id';

            mockRepository.findByIdWithoutRelations.mockResolvedValue(null);

            await expect(service.update(articleId, updateDto, userId)).rejects.toThrow(
                new NotFoundException(`Article with ID ${articleId} not found`)
            );
        });
    });

    describe('remove', () => {
        it('should delete an article', async () => {
            const articleId = 'id';
            const userId = 'id';

            mockRepository.findByIdWithoutRelations.mockResolvedValue(mockArticle);
            mockRepository.delete.mockResolvedValue(true);

            await service.remove(articleId, userId);

            expect(repository.findByIdWithoutRelations).toHaveBeenCalledWith(articleId);
            expect(repository.delete).toHaveBeenCalledWith(articleId);
        });

        it('should throw when article not found', async () => {
            const articleId = 'non-existent-id';
            const userId = 'id';

            mockRepository.findByIdWithoutRelations.mockResolvedValue(null);

            await expect(service.remove(articleId, userId)).rejects.toThrow(
                new NotFoundException(`Article with ID ${articleId} not found`)
            );
        });
    });

    describe('findByAuthor', () => {
        it('should return articles by author id', async () => {
            const authorId = 'id';
            const articles = [mockArticle];

            mockRepository.findByAuthorId.mockResolvedValue(articles);

            const result = await service.findByAuthor(authorId);

            expect(repository.findByAuthorId).toHaveBeenCalledWith(authorId);
            expect(result).toEqual(articles);
        });
    });
});
