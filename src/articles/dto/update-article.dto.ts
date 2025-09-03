import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateArticleDto {
    @ApiPropertyOptional({ maxLength: 255, example: 'Test' })
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    @MaxLength(255)
    title?: string;

    @ApiPropertyOptional({ example: 'Test' })
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    description?: string;

    @ApiPropertyOptional({ example: new Date().toISOString() })
    @IsDateString()
    @IsOptional()
    publicationDate?: string;
}
