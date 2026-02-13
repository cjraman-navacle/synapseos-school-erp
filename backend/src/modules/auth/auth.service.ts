import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UserService } from '../user/user.service';
import { UserAuthorizationService } from '../user/user-authorization.service';
import { PermissionHashService } from '../../common/services/permission-hash.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { User } from '../user/entities/user.entity';

@Injectable()
export class AuthService {
    constructor(
        private userService: UserService,
        private userAuthorizationService: UserAuthorizationService,
        private jwtService: JwtService,
        private configService: ConfigService,
        private permissionHashService: PermissionHashService,
    ) { }

    async register(registerDto: RegisterDto) {
        // For registration, we need a tenantId. 
        // In a SaaS, this might come from a domain or be a default one for trials.
        // For now, let's assume it's in the DTO or use a default.
        const user = await this.userService.create({
            ...registerDto,
            tenantId: registerDto.tenantId, // Assuming it's there
            password: registerDto.password,
        } as any);

        // Fetch authorization data for JWT
        const authData = await this.userAuthorizationService.getUserAuthorizationData(
            user.tenantId,
            user.userId,
        );

        // Generate permission hash
        const permissionHash = this.permissionHashService.generateHash(
            authData.permissions,
            authData.roles,
            authData.menuPermissions,
        );

        const tokens = await this.getTokens({ ...authData, permissionHash });
        await this.userService.updateRefreshToken(user.tenantId, user.userId, tokens.refreshToken);

        return {
            user,
            ...tokens,
        };
    }

    async login(loginDto: LoginDto) {
        // Login needs tenant context in our new schema
        const user = await this.validateUser(loginDto.tenantId, loginDto.email, loginDto.password);

        // Fetch authorization data for JWT
        const authData = await this.userAuthorizationService.getUserAuthorizationData(
            user.tenantId,
            user.userId,
        );

        // Generate permission hash
        const permissionHash = this.permissionHashService.generateHash(
            authData.permissions,
            authData.roles,
            authData.menuPermissions,
        );

        const tokens = await this.getTokens({ ...authData, permissionHash });
        await this.userService.updateRefreshToken(user.tenantId, user.userId, tokens.refreshToken);

        return {
            user,
            ...tokens,
        };
    }

    async logout(tenantId: string, userId: string) {
        await this.userService.removeRefreshToken(tenantId, userId);
        return { message: 'Logged out successfully' };
    }

    async refreshTokens(tenantId: string, userId: string, refreshToken: string) {
        const user = await this.userService.findOne(tenantId, userId);

        if (!user || !user.refreshToken) {
            throw new UnauthorizedException('Access Denied');
        }

        const refreshTokenMatches = await bcrypt.compare(
            refreshToken,
            user.refreshToken,
        );

        if (!refreshTokenMatches) {
            throw new UnauthorizedException('Access Denied');
        }

        // Fetch fresh authorization data for JWT
        const authData = await this.userAuthorizationService.getUserAuthorizationData(
            user.tenantId,
            user.userId,
        );

        // Generate permission hash
        const permissionHash = this.permissionHashService.generateHash(
            authData.permissions,
            authData.roles,
            authData.menuPermissions,
        );

        const tokens = await this.getTokens({ ...authData, permissionHash });
        await this.userService.updateRefreshToken(user.tenantId, user.userId, tokens.refreshToken);

        return tokens;
    }

    async validateUser(tenantId: string | undefined, email: string, password: string) {
        let user: User | null = null;

        if (tenantId) {
            user = await this.userService.findByEmail(tenantId, email);
        } else {
            const users = await this.userService.findByEmailGlobal(email);
            if (users.length === 0) {
                user = null;
            } else if (users.length === 1) {
                user = users[0];
            } else {
                throw new UnauthorizedException(
                    'Email exists in multiple school instances. Please provide a School Code.',
                );
            }
        }

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        return user;
    }

    async getTokens(authData: {
        userId: string;
        tenantId: string;
        branchId: string | null;
        email: string;
        roles: { roleId: string; roleName: string }[];
        permissions: string[];
        menuPermissions: {
            menuId: string;
            menuCode: string;
            canView: boolean;
            canCreate: boolean;
            canEdit: boolean;
            canDelete: boolean;
        }[];
        permissionHash: string; // Add hash parameter
    }) {
        // Optimized JWT payload - only role names and hash
        const payload = {
            sub: authData.userId,
            userId: authData.userId,
            tenantId: authData.tenantId,
            branchId: authData.branchId,
            email: authData.email,
            roles: authData.roles.map((r) => r.roleName), // Only role names, not full objects
            permissionHash: authData.permissionHash, // Hash instead of full permissions
        };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: this.configService.get<string>('JWT_SECRET'),
                expiresIn: this.configService.get<string>('JWT_EXPIRATION'),
            }),
            this.jwtService.signAsync(
                { tenantId: authData.tenantId, sub: authData.userId, email: authData.email },
                {
                    secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
                    expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRATION'),
                },
            ),
        ]);

        return {
            accessToken,
            refreshToken,
        };
    }

    async getAuthorizedMenu(tenantId: string, userId: string) {
        return this.userAuthorizationService.getAuthorizedMenuTree(tenantId, userId);
    }
}
