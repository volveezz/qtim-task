import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';

describe('App (e2e)', () => {
    let app: INestApplication;
    let testEmail: string;

    beforeAll(() => {
        testEmail = `test_user_${Date.now()}@test.ru`;
    });

    beforeEach(async () => {
        const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    afterEach(async () => {
        await app.close();
    });

    it('should register user', () => {
        return request(app.getHttpServer())
            .post('/auth/register')
            .send({ email: testEmail, password: 'test', firstName: 'Test', lastName: 'test' })
            .expect(201);
    });

    it('should login', () => {
        return request(app.getHttpServer())
            .post('/auth/login')
            .send({ email: testEmail, password: 'test' })
            .expect(201);
    });

    it('should create article', async () => {
        const loginRes = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email: testEmail, password: 'test' });

        return request(app.getHttpServer())
            .post('/articles')
            .set('Authorization', `Bearer ${loginRes.body.accessToken}`)
            .send({ title: 'Article Title', description: 'Article description', publicationDate: '2025-01-15' })
            .expect(201);
    });

    it('should get articles', async () => {
        const loginRes = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email: testEmail, password: 'test' });

        return request(app.getHttpServer())
            .get('/articles')
            .set('Authorization', `Bearer ${loginRes.body.accessToken}`)
            .expect(200);
    });
});
