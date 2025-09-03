import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    Query,
    Request,
    UseGuards,
    ValidationPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { User } from '../users/entities/user.entity.js';
import { ArticlesService } from './articles.service.js';
import { CreateArticleDto, QueryArticlesDto, UpdateArticleDto } from './dto/index.js';

interface RequestWithUser extends Request {
    user: User;
}

@ApiTags('Articles')
@ApiBearerAuth()
@Controller('articles')
export class ArticlesController {
    constructor(private readonly articlesService: ArticlesService) {}

    @ApiOperation({ summary: 'Create article' })
    @Post()
    @UseGuards(JwtAuthGuard)
    async create(@Body(ValidationPipe) createArticleDto: CreateArticleDto, @Request() req: RequestWithUser) {
        return this.articlesService.create(createArticleDto, req.user.id);
    }

    @ApiOperation({ summary: 'Get articles' })
    @Get()
    @UseGuards(JwtAuthGuard)
    async findAll(@Query(ValidationPipe) query: QueryArticlesDto, @Request() req: RequestWithUser) {
        return this.articlesService.findAll(query, req.user.id);
    }

    @ApiOperation({ summary: 'Get article' })
    @Get(':articleId')
    @UseGuards(JwtAuthGuard)
    async findOne(@Param('articleId', ParseUUIDPipe) articleId: string, @Request() req: RequestWithUser) {
        return this.articlesService.findOne(req.user.id, articleId);
    }

    @ApiOperation({ summary: 'Update article' })
    @Patch(':articleId')
    @UseGuards(JwtAuthGuard)
    async update(
        @Param('articleId', ParseUUIDPipe) articleId: string,
        @Body(ValidationPipe) updateArticleDto: UpdateArticleDto,
        @Request() req: RequestWithUser
    ) {
        return this.articlesService.update(req.user.id, articleId, updateArticleDto);
    }

    @ApiOperation({ summary: 'Delete article' })
    @Delete(':articleId')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('articleId', ParseUUIDPipe) articleId: string, @Request() req: RequestWithUser) {
        await this.articlesService.remove(req.user.id, articleId);
    }

    @ApiOperation({ summary: 'Get articles by author' })
    @Get('author/:authorId')
    async findByAuthor(@Param('authorId', ParseUUIDPipe) authorId: string) {
        return this.articlesService.findByAuthor(authorId);
    }
}
