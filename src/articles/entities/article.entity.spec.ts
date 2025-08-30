import { User } from '../../users/entities/user.entity';
import { Article } from './article.entity';

describe('Article Entity', () => {
    const mockUser: User = {
        id: 'id',
        email: 'test@test.ru',
        password: '$2b$12$fCamMOgJnuRn3RCK.JflG.qNE8jZqELW9fVZOwYRs/ydMVDA14usm',
        firstName: 'Test',
        lastName: 'Test',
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

    it('creates article entity', () => {
        const article = new Article();
        article.id = mockArticle.id;
        article.title = mockArticle.title;
        article.description = mockArticle.description;
        article.publicationDate = mockArticle.publicationDate;
        article.authorId = mockArticle.authorId;

        expect(article.id).toBe(mockArticle.id);
        expect(article.title).toBe(mockArticle.title);
        expect(article.description).toBe(mockArticle.description);
        expect(article.publicationDate).toEqual(mockArticle.publicationDate);
        expect(article.authorId).toBe(mockArticle.authorId);
    });
});
