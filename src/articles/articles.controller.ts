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
    async findAll(@Query(ValidationPipe) query: QueryArticlesDto) {
        return this.articlesService.findAll(query);
    }

    @Get(':id')
    async findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.articlesService.findOne(id);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard)
    async update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body(ValidationPipe) updateArticleDto: UpdateArticleDto,
        @Request() req: RequestWithUser
    ) {
        return this.articlesService.update(id, updateArticleDto, req.user.id);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id', ParseUUIDPipe) id: string, @Request() req: RequestWithUser) {
        await this.articlesService.remove(id, req.user.id);
    }

    @Get('author/:authorId')
    async findByAuthor(@Param('authorId', ParseUUIDPipe) authorId: string) {
        return this.articlesService.findByAuthor(authorId);
    }
}
