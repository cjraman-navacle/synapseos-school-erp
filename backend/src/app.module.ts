import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

// Modules
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { RoleModule } from './modules/role/role.module';
import { PermissionModule } from './modules/permission/permission.module';
import { RedisModule } from './modules/redis/redis.module';
import { TenantModule } from './modules/tenant/tenant.module';
import { BranchModule } from './modules/branch/branch.module';
import { MenuModule } from './modules/menu/menu.module';
import { EnquiryModule } from './modules/enquiry/enquiry.module';

// Common
import { LoggerModule } from './common/logger/logger.module';
import { CommonModule } from './common/common.module';
import { ThrottlerBehindProxyGuard } from './common/guards/throttler-behind-proxy.guard';

// Config
import { typeOrmConfig } from './config/typeorm.config';
import { redisConfig } from './config/redis.config';

@Module({
    imports: [
        // Configuration
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: [`.env.${process.env.NODE_ENV || 'development'}`, '.env'],
            cache: true,
        }),

        // Database
        TypeOrmModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: typeOrmConfig,
            inject: [ConfigService],
        }),

        // Rate Limiting
        ThrottlerModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => [
                {
                    ttl: config.get('THROTTLE_TTL', 60),
                    limit: config.get('THROTTLE_LIMIT', 10),
                },
            ],
        }),

        // Custom Modules
        LoggerModule,
        CommonModule,
        RedisModule.registerAsync({
            imports: [ConfigModule],
            useFactory: redisConfig,
            inject: [ConfigService],
        }),
        AuthModule,
        UserModule,
        RoleModule,
        PermissionModule,
        TenantModule,
        BranchModule,
        MenuModule,
        EnquiryModule,
    ],
    providers: [
        {
            provide: APP_GUARD,
            useClass: ThrottlerBehindProxyGuard,
        },
    ],
})
export class AppModule { }
