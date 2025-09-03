import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { AuthDto } from './dto/auth.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { JwtPayload } from './interfaces/jwt-payload.interface.js';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private readonly jwtService: JwtService
    ) {}

    register = async ({ email, password, firstName, lastName }: RegisterDto) => {
        const existingUser = await this.userRepository.findOne({ where: { email } });
        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const user = await this.userRepository.save({ email, password: hashedPassword, firstName, lastName });

        const payload = {
            sub: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
        } as JwtPayload;
        const accessToken = this.jwtService.sign(payload);

        const { password: _, ...userWithoutPassword } = user;
        return { accessToken, user: userWithoutPassword };
    };

    login = async ({ email, password }: AuthDto) => {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payload = {
            sub: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
        } as JwtPayload;
        const accessToken = this.jwtService.sign(payload);

        const { password: _, ...userWithoutPassword } = user;
        return { accessToken, user: userWithoutPassword };
    };

    validateUser = async (payload: JwtPayload) => {
        return this.userRepository.findOne({ where: { id: payload.sub } });
    };
}
