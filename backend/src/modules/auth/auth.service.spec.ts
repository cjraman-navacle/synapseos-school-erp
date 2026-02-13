import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UserService } from '../user/user.service';
import { UserAuthorizationService } from '../user/user-authorization.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

describe('AuthService', () => {
    let service: AuthService;
    let userService: UserService;
    let userAuthorizationService: UserAuthorizationService;
    let jwtService: JwtService;
    let configService: ConfigService;

    const mockUser = {
        userId: 'user-123',
        tenantId: 'tenant-123',
        email: 'test@example.com',
        passwordHash: 'hashed-password',
        refreshToken: 'hashed-refresh-token',
    };

    const mockAuthData = {
        userId: 'user-123',
        tenantId: 'tenant-123',
        branchId: null,
        email: 'test@example.com',
        roles: [{ roleId: 'role-123', roleName: 'User' }],
        permissions: ['user.read'],
        menuPermissions: [],
    };

    const mockTokens = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
    };

    const mockUserService = {
        create: jest.fn().mockResolvedValue(mockUser),
        findByEmail: jest.fn().mockResolvedValue(mockUser),
        findOne: jest.fn().mockResolvedValue(mockUser),
        updateRefreshToken: jest.fn().mockResolvedValue(undefined),
        removeRefreshToken: jest.fn().mockResolvedValue(undefined),
    };

    const mockUserAuthorizationService = {
        getUserAuthorizationData: jest.fn().mockResolvedValue(mockAuthData),
    };

    const mockJwtService = {
        signAsync: jest.fn().mockResolvedValue('token'),
    };

    const mockConfigService = {
        get: jest.fn((key: string) => {
            if (key === 'JWT_SECRET') return 'secret';
            if (key === 'JWT_EXPIRATION') return '15m';
            if (key === 'JWT_REFRESH_SECRET') return 'refresh-secret';
            if (key === 'JWT_REFRESH_EXPIRATION') return '7d';
            return null;
        }),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                { provide: UserService, useValue: mockUserService },
                { provide: UserAuthorizationService, useValue: mockUserAuthorizationService },
                { provide: JwtService, useValue: mockJwtService },
                { provide: ConfigService, useValue: mockConfigService },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        userService = module.get<UserService>(UserService);
        userAuthorizationService = module.get<UserAuthorizationService>(UserAuthorizationService);
        jwtService = module.get<JwtService>(JwtService);
        configService = module.get<ConfigService>(ConfigService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('register', () => {
        it('should register a user and return tokens', async () => {
            const registerDto: RegisterDto = {
                tenantId: 'tenant-123',
                username: 'testuser',
                email: 'test@example.com',
                password: 'password123',
                roleIds: ['role-123'],
            };

            const result = await service.register(registerDto);

            expect(userService.create).toHaveBeenCalled();
            expect(userAuthorizationService.getUserAuthorizationData).toHaveBeenCalled();
            expect(userService.updateRefreshToken).toHaveBeenCalled();
            expect(result).toHaveProperty('accessToken');
            expect(result).toHaveProperty('refreshToken');
            expect(result.user).toEqual(mockUser);
        });
    });

    describe('login', () => {
        it('should login a user and return tokens if credentials are valid', async () => {
            const loginDto: LoginDto = {
                tenantId: 'tenant-123',
                email: 'test@example.com',
                password: 'password123',
            };

            jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(true));

            const result = await service.login(loginDto);

            expect(userService.findByEmail).toHaveBeenCalledWith(loginDto.tenantId, loginDto.email);
            expect(userService.updateRefreshToken).toHaveBeenCalled();
            expect(result).toHaveProperty('accessToken');
            expect(result).toHaveProperty('refreshToken');
        });

        it('should throw UnauthorizedException if password is invalid', async () => {
            const loginDto: LoginDto = {
                tenantId: 'tenant-123',
                email: 'test@example.com',
                password: 'wrongpassword',
            };

            jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(false));

            await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
        });

        it('should throw UnauthorizedException if user is not found', async () => {
            const loginDto: LoginDto = {
                tenantId: 'tenant-123',
                email: 'notfound@example.com',
                password: 'password123',
            };

            mockUserService.findByEmail.mockResolvedValueOnce(null);

            await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
        });
    });

    describe('refreshTokens', () => {
        it('should refresh tokens if refresh token is valid', async () => {
            const refreshToken = 'valid-refresh-token';

            jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(true));

            const result = await service.refreshTokens(mockUser.tenantId, mockUser.userId, refreshToken);

            expect(userService.findOne).toHaveBeenCalledWith(mockUser.tenantId, mockUser.userId);
            expect(result).toHaveProperty('accessToken');
            expect(result).toHaveProperty('refreshToken');
        });

        it('should throw UnauthorizedException if refresh token is invalid', async () => {
            const refreshToken = 'invalid-refresh-token';

            jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(false));

            await expect(service.refreshTokens(mockUser.tenantId, mockUser.userId, refreshToken)).rejects.toThrow(UnauthorizedException);
        });
    });
});
