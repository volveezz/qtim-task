import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
import { RegisterDto } from './dto/register.dto';

describe('AuthService', () => {
    let service: AuthService;

    const mockUser: User = {
        id: 'id',
        email: 'test@test.ru',
        password: '$2b$12$fCamMOgJnuRn3RCK.JflG.qNE8jZqELW9fVZOwYRs/ydMVDA14usm',
        firstName: 'Test',
        lastName: 'Test',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockUserRepository = { findOne: jest.fn(), save: jest.fn() };

    const mockJwtService = { sign: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                { provide: getRepositoryToken(User), useValue: mockUserRepository },
                { provide: JwtService, useValue: mockJwtService },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
    });

    afterEach(() => {
        jest.clearAllMocks();
        jest.restoreAllMocks();
    });

    describe('register', () => {
        const registerDto: RegisterDto = {
            email: 'test@test.ru',
            password: 'test',
            firstName: 'Test',
            lastName: 'Test',
        };

        it('registers new user', async () => {
            mockUserRepository.findOne.mockResolvedValue(null);
            mockUserRepository.save.mockResolvedValue(mockUser);
            mockJwtService.sign.mockReturnValue('jwt');

            const result = await service.register(registerDto);

            expect(mockUserRepository.findOne).toHaveBeenCalledWith({ where: { email: registerDto.email } });

            expect(mockUserRepository.save).toHaveBeenCalledWith({
                email: registerDto.email,
                firstName: registerDto.firstName,
                lastName: registerDto.lastName,
                password: expect.any(String) as string,
            });

            expect(mockUserRepository.save).toHaveBeenCalled();
            const [[savedArg]] = mockUserRepository.save.mock.calls as [[{ password: string }]];
            expect(savedArg.password).not.toBe(registerDto.password);
            await expect(bcrypt.compare(registerDto.password, savedArg.password)).resolves.toBe(true);

            expect(result).toEqual({
                accessToken: 'jwt',
                user: {
                    id: 'id',
                    email: 'test@test.ru',
                    firstName: 'Test',
                    lastName: 'Test',
                    createdAt: mockUser.createdAt,
                    updatedAt: mockUser.updatedAt,
                },
            });
        }, 10000);

        it('throws for existing user', async () => {
            mockUserRepository.findOne.mockResolvedValue(mockUser);

            await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
            expect(mockUserRepository.findOne).toHaveBeenCalledWith({ where: { email: registerDto.email } });
        });
    });

    describe('login', () => {
        const authDto: AuthDto = { email: 'test@test.ru', password: 'test' };

        it('logs in user', async () => {
            const hashedPassword = await bcrypt.hash('test', 12);
            const userWithHashedPassword = { ...mockUser, password: hashedPassword };

            mockUserRepository.findOne.mockResolvedValue(userWithHashedPassword);
            mockJwtService.sign.mockReturnValue('jwt');

            const result = await service.login(authDto);

            expect(mockUserRepository.findOne).toHaveBeenCalledWith({ where: { email: authDto.email } });
            expect(result).toEqual({
                accessToken: 'jwt',
                user: {
                    id: 'id',
                    email: 'test@test.ru',
                    firstName: 'Test',
                    lastName: 'Test',
                    createdAt: mockUser.createdAt,
                    updatedAt: mockUser.updatedAt,
                },
            });
        });

        it('throws for user not found', async () => {
            mockUserRepository.findOne.mockResolvedValue(null);

            await expect(service.login(authDto)).rejects.toThrow(UnauthorizedException);
            expect(mockUserRepository.findOne).toHaveBeenCalledWith({ where: { email: authDto.email } });
        });

        it('throws for invalid password', async () => {
            const hashedPassword = await bcrypt.hash('bad_test', 12);
            const userWithWrongPassword = { ...mockUser, password: hashedPassword };

            mockUserRepository.findOne.mockResolvedValue(userWithWrongPassword);

            await expect(service.login(authDto)).rejects.toThrow(UnauthorizedException);
        });
    });

    describe('validateUser', () => {
        it('returns user when found', async () => {
            const payload = { sub: 'id', email: 'test@test.ru', firstName: 'Test', lastName: 'Test' };

            mockUserRepository.findOne.mockResolvedValue(mockUser);

            const result = await service.validateUser(payload);

            expect(mockUserRepository.findOne).toHaveBeenCalledWith({ where: { id: payload.sub } });
            expect(result).toEqual(mockUser);
        });

        it('returns null for user not found', async () => {
            const payload = { sub: 'bad_id', email: 'test@test.ru', firstName: 'Test', lastName: 'Test' };

            mockUserRepository.findOne.mockResolvedValue(null);

            const result = await service.validateUser(payload);

            expect(mockUserRepository.findOne).toHaveBeenCalledWith({ where: { id: payload.sub } });
            expect(result).toBeNull();
        });
    });
});
