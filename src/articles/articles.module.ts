import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticlesController } from './articles.controller';
import { ArticlesService } from './articles.service';
import { Article } from './entities/article.entity';
import { ArticleRepository } from './repositories/article.repository';

@Module({
    imports: [TypeOrmModule.forFeature([Article])],
    controllers: [ArticlesController],
    providers: [ArticlesService, ArticleRepository],
    exports: [ArticlesService, ArticleRepository, TypeOrmModule],
})
export class ArticlesModule {}
