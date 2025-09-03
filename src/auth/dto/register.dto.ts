import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { AuthDto } from './auth.dto.js';

export class RegisterDto extends AuthDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    declare password: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    firstName!: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    lastName!: string;
}
