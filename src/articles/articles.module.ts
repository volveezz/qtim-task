import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticlesController } from './articles.controller.js';
import { ArticlesService } from './articles.service.js';
import { Article } from './entities/article.entity.js';
import { ArticleRepository } from './repositories/article.repository.js';

@Module({
    imports: [TypeOrmModule.forFeature([Article])],
    controllers: [ArticlesController],
    providers: [ArticlesService, ArticleRepository],
    exports: [ArticlesService, ArticleRepository, TypeOrmModule],
})
export class ArticlesModule {}
