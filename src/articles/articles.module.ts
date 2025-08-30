import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Article } from './entities/article.entity';
import { ArticleRepository } from './repositories/article.repository';

@Module({
    imports: [TypeOrmModule.forFeature([Article])],
    providers: [ArticleRepository],
    exports: [ArticleRepository, TypeOrmModule],
})
export class ArticlesModule {}
