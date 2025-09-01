import { Test, TestingModule } from '@nestjs/testing';
import { ArticlesController } from './articles.controller';
import { ArticlesService } from './articles.service';
import { CreateArticleDto, QueryArticlesDto, UpdateArticleDto } from './dto';
import { Article } from './entities/article.entity';
import { PaginatedResult } from './repositories/article.repository';

describe('ArticlesController', () => {
    let controller: ArticlesController;
    let service: ArticlesService;

    const mockUser = {
        id: 'id',
        email: 'test@test.ru',
        firstName: 'Test',
        lastName: 'Test',
        password: '$2b$12$fCamMOgJnuRn3RCK.JflG.qNE8jZqELW9fVZOwYRs/ydMVDA14usm',
        articles: [],
        createdAt: new Date('2025-01-10T10:00:00Z'),
        updatedAt: new Date('2025-01-10T10:00:00Z'),
    };

    const mockArticle: Article = {
        id: 'id',
        title: 'test',
        description: 'test',
        publicationDate: new Date('2025-01-15T10:00:00Z'),
        authorId: 'id',
        author: mockUser,
        createdAt: new Date('2025-01-15T10:00:00Z'),
        updatedAt: new Date('2025-01-15T10:00:00Z'),
    };

    const mockRequest = { user: mockUser } as any;

    const mockService = {
        create: jest.fn(),
        findAll: jest.fn(),
        findOne: jest.fn(),
        update: jest.fn(),
        remove: jest.fn(),
        findByAuthor: jest.fn(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [ArticlesController],
            providers: [{ provide: ArticlesService, useValue: mockService }],
        }).compile();

        controller = module.get<ArticlesController>(ArticlesController);
        service = module.get<ArticlesService>(ArticlesService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a new article', async () => {
            const createDto: CreateArticleDto = { title: 'test', description: 'test', publicationDate: '2025-01-15' };

            mockService.create.mockResolvedValue(mockArticle);

            const result = await controller.create(createDto, mockRequest);

            expect(service.create).toHaveBeenCalledWith(createDto, mockUser.id);
            expect(result).toEqual(mockArticle);
        });
    });

    describe('findAll', () => {
        it('should return filtered articles', async () => {
            const query: QueryArticlesDto = { page: 1, limit: 10, authorId: 'id' };

            const paginatedResult: PaginatedResult<Article> = {
                data: [mockArticle],
                total: 1,
                page: 1,
                limit: 10,
                totalPages: 1,
            };

            mockService.findAll.mockResolvedValue(paginatedResult);

            const result = await controller.findAll(query);

            expect(service.findAll).toHaveBeenCalledWith(query);
            expect(result).toEqual(paginatedResult);
        });
    });

    describe('update', () => {
        it('should update an article', async () => {
            const articleId = 'id';
            const updateDto: UpdateArticleDto = { title: 'updated', description: 'updated' };

            const updatedArticle = { ...mockArticle, ...updateDto };
            mockService.update.mockResolvedValue(updatedArticle);

            const result = await controller.update(articleId, updateDto, mockRequest);

            expect(service.update).toHaveBeenCalledWith(articleId, updateDto, mockUser.id);
            expect(result).toEqual(updatedArticle);
        });
    });

    describe('remove', () => {
        it('should delete an article', async () => {
            const articleId = 'id';

            mockService.remove.mockResolvedValue(undefined);

            const result = await controller.remove(articleId, mockRequest);

            expect(service.remove).toHaveBeenCalledWith(articleId, mockUser.id);
            expect(result).toBeUndefined();
        });
    });

    describe('findByAuthor', () => {
        it('should return articles by author', async () => {
            const authorId = 'id';
            const articles = [mockArticle];

            mockService.findByAuthor.mockResolvedValue(articles);

            const result = await controller.findByAuthor(authorId);

            expect(service.findByAuthor).toHaveBeenCalledWith(authorId);
            expect(result).toEqual(articles);
        });
    });
});
