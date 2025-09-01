import { IsDateString, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateArticleDto {
    @IsString()
    @IsNotEmpty()
    @IsOptional()
    @MaxLength(255)
    title?: string;

    @IsString()
    @IsNotEmpty()
    @IsOptional()
    description?: string;

    @IsDateString()
    @IsOptional()
    publicationDate?: string;
}
