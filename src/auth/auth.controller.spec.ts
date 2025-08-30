import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
import { RegisterDto } from './dto/register.dto';

describe('AuthController', () => {
    let controller: AuthController;
    let authService: AuthService;

    const mockUser = {
        id: 'id',
        email: 'test@test.ru',
        firstName: 'Test',
        lastName: 'Test',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockAuthResponse = { accessToken: 'jwt', user: mockUser };
    const mockAuthService = { register: jest.fn(), login: jest.fn() };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [{ provide: AuthService, useValue: mockAuthService }],
        }).compile();

        controller = module.get<AuthController>(AuthController);
        authService = module.get<AuthService>(AuthService);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('register', () => {
        it('registers user', async () => {
            const registerDto: RegisterDto = {
                email: 'test@test.ru',
                password: 'test',
                firstName: 'Test',
                lastName: 'Test',
            };

            mockAuthService.register.mockResolvedValue(mockAuthResponse);

            const result = await controller.register(registerDto);

            expect(authService.register).toHaveBeenCalledWith(registerDto);
            expect(result).toEqual(mockAuthResponse);
        });
    });

    describe('login', () => {
        it('logs in user', async () => {
            const authDto: AuthDto = { email: 'test@test.ru', password: 'test' };

            mockAuthService.login.mockResolvedValue(mockAuthResponse);

            const result = await controller.login(authDto);

            expect(authService.login).toHaveBeenCalledWith(authDto);
            expect(result).toEqual(mockAuthResponse);
        });
    });
});
