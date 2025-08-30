import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { AuthDto } from './auth.dto';

export class RegisterDto extends AuthDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    declare password: string;

    @IsString()
    @IsNotEmpty()
    firstName!: string;

    @IsString()
    @IsNotEmpty()
    lastName!: string;
}
