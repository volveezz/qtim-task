import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateArticleDto {
    @ApiProperty({ maxLength: 255, example: 'Test' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    title!: string;

    @ApiProperty({ example: 'Test' })
    @IsString()
    @IsNotEmpty()
    description!: string;

    @ApiPropertyOptional({ example: new Date().toISOString() })
    @IsDateString()
    @IsOptional()
    publicationDate?: string;
}
