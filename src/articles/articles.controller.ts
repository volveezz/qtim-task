import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseIntPipe,
    ParseUUIDPipe,
    Patch,
    Post,
    Query,
    Request,
    UseGuards,
    ValidationPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../users/entities/user.entity';
import { ArticlesService } from './articles.service';
import { CreateArticleDto, QueryArticlesDto, UpdateArticleDto } from './dto';

interface RequestWithUser extends Request {
    user: User;
}

@Controller('articles')
export class ArticlesController {
    constructor(private readonly articlesService: ArticlesService) {}

    @Post()
    @UseGuards(JwtAuthGuard)
    async create(@Body(ValidationPipe) createArticleDto: CreateArticleDto, @Request() req: RequestWithUser) {
        return this.articlesService.create(createArticleDto, req.user.id);
    }

    @Get()
    @UseGuards(JwtAuthGuard)
    async findAll(@Query(ValidationPipe) query: QueryArticlesDto, @Request() req: RequestWithUser) {
        return this.articlesService.findAll(query, req.user.id);
    }

    @Get(':articleId')
    @UseGuards(JwtAuthGuard)
    async findOne(@Param('articleId', ParseIntPipe) articleId: number, @Request() req: RequestWithUser) {
        return this.articlesService.findOne(req.user.id, articleId);
    }

    @Patch(':articleId')
    @UseGuards(JwtAuthGuard)
    async update(
        @Param('articleId', ParseIntPipe) articleId: number,
        @Body(ValidationPipe) updateArticleDto: UpdateArticleDto,
        @Request() req: RequestWithUser
    ) {
        return this.articlesService.update(req.user.id, articleId, updateArticleDto);
    }

    @Delete(':articleId')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('articleId', ParseIntPipe) articleId: number, @Request() req: RequestWithUser) {
        await this.articlesService.remove(req.user.id, articleId);
    }

    @Get('author/:authorId')
    async findByAuthor(@Param('authorId', ParseUUIDPipe) authorId: string) {
        return this.articlesService.findByAuthor(authorId);
    }
}
