import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../entities/article.entity';
import { ArticleFilters, ArticleRepository, PaginationOptions } from './article.repository';

describe('ArticleRepository', () => {
    let repository: ArticleRepository;
    let mockRepository: Partial<Repository<Article>>;

    const mockUser = {
        id: 'id',
        email: 'test@test.ru',
        password: '$2b$12$fCamMOgJnuRn3RCK.JflG.qNE8jZqELW9fVZOwYRs/ydMVDA14usm',
        firstName: 'Test',
        lastName: 'Test',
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
    } as Article;

    const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn(),
        getCount: jest.fn(),
    };

    const mockArticleRepository = {
        create: jest.fn(),
        save: jest.fn(),
        findOne: jest.fn(),
        find: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        createQueryBuilder: jest.fn(() => mockQueryBuilder),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [ArticleRepository, { provide: getRepositoryToken(Article), useValue: mockArticleRepository }],
        }).compile();

        repository = module.get<ArticleRepository>(ArticleRepository);
        mockRepository = module.get<Repository<Article>>(getRepositoryToken(Article));
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('creates new article', async () => {
            const articleData = {
                title: mockArticle.title,
                description: mockArticle.description,
                publicationDate: mockArticle.publicationDate,
                authorId: mockArticle.authorId,
            };

            mockArticleRepository.create.mockReturnValue(mockArticle);
            mockArticleRepository.save.mockResolvedValue(mockArticle);

            const result = await repository.create(articleData);

            expect(mockRepository.create).toHaveBeenCalledWith(articleData);
            expect(mockRepository.save).toHaveBeenCalledWith(mockArticle);
            expect(result).toEqual(mockArticle);
        });
    });

    describe('findById', () => {
        it('finds article by id with author relation', async () => {
            const articleId = mockArticle.id;

            mockArticleRepository.findOne.mockResolvedValue(mockArticle);

            const result = await repository.findById(articleId);

            expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: articleId }, relations: ['author'] });
            expect(result).toEqual(mockArticle);
        });
    });

    describe('findAll', () => {
        it('finds all articles with pagination', async () => {
            const filters: ArticleFilters = {};
            const pagination: PaginationOptions = { page: 1, limit: 10 };
            const articles = [mockArticle];

            mockQueryBuilder.getManyAndCount.mockResolvedValue([articles, 1]);

            const result = await repository.findAll(filters, pagination);

            expect(mockRepository.createQueryBuilder).toHaveBeenCalledWith('article');
            expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith('article.author', 'author');
            expect(mockQueryBuilder.skip).toHaveBeenCalledWith(0);
            expect(mockQueryBuilder.take).toHaveBeenCalledWith(10);
            expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith('article.publicationDate', 'DESC');
            expect(result).toEqual({ data: articles, total: 1, page: 1, limit: 10, totalPages: 1 });
        });

        it('applies filters correctly', async () => {
            const filters: ArticleFilters = {
                authorId: 'id',
                search: 'test',
                fromDate: new Date('2025-01-01'),
                toDate: new Date('2025-12-31'),
            };
            const pagination: PaginationOptions = { page: 1, limit: 5 };

            mockQueryBuilder.getManyAndCount.mockResolvedValue([[], 0]);

            await repository.findAll(filters, pagination);

            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('article.authorId = :authorId', {
                authorId: filters.authorId,
            });
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('article.publicationDate >= :fromDate', {
                fromDate: filters.fromDate,
            });
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('article.publicationDate <= :toDate', {
                toDate: filters.toDate,
            });
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
                '(article.title ILIKE :search OR article.description ILIKE :search)',
                { search: '%test%' }
            );
        });
    });

    describe('update', () => {
        it('updates article and returns updated article', async () => {
            const articleId = mockArticle.id;
            const updateData = { title: 'updated test' };
            const updatedArticle = { ...mockArticle, ...updateData };

            mockArticleRepository.update.mockResolvedValue({ affected: 1 });
            jest.spyOn(repository, 'findById').mockResolvedValue(updatedArticle);

            const result = await repository.update(articleId, updateData);

            expect(mockRepository.update).toHaveBeenCalledWith(articleId, updateData);
            expect(result).toEqual(updatedArticle);
        });
    });

    describe('delete', () => {
        it('deletes article and returns true when successful', async () => {
            const articleId = mockArticle.id;

            mockArticleRepository.delete.mockResolvedValue({ affected: 1 });

            const result = await repository.delete(articleId);

            expect(mockRepository.delete).toHaveBeenCalledWith(articleId);
            expect(result).toBe(true);
        });
    });

    describe('count', () => {
        it('counts articles with filters', async () => {
            const filters: ArticleFilters = { authorId: 'id' };

            mockQueryBuilder.getCount.mockResolvedValue(5);

            const result = await repository.count(filters);

            expect(mockRepository.createQueryBuilder).toHaveBeenCalledWith('article');
            expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith('article.authorId = :authorId', {
                authorId: filters.authorId,
            });
            expect(result).toBe(5);
        });
    });
});
