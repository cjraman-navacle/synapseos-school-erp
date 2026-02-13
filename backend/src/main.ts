import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, VersioningType, ClassSerializerInterceptor } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { LoggerService } from './common/logger/logger.service';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import helmet from 'helmet';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        bufferLogs: true,
    });

    // Get config service
    const configService = app.get(ConfigService);
    const logger = app.get(LoggerService);

    // Set global prefix
    const prefix = configService.get('APP_PREFIX', 'api/v1');
    app.setGlobalPrefix(prefix);

    // Enable versioning
    app.enableVersioning({
        type: VersioningType.URI,
    });

    // Security
    app.use(helmet());

    // CORS
    app.enableCors({
        origin: configService.get('CORS_ORIGIN', 'http://localhost:3000'),
        credentials: true,
    });

    // Global pipes
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            transformOptions: {
                enableImplicitConversion: true,
            },
        }),
    );

    // Global filters
    app.useGlobalFilters(new HttpExceptionFilter(logger));

    // Global interceptors
    app.useGlobalInterceptors(
        new ClassSerializerInterceptor(app.get(Reflector)),
        new LoggingInterceptor(logger),
        new TransformInterceptor(),
    );

    // Swagger documentation
    if (configService.get('SWAGGER_ENABLED') === 'true') {
        const config = new DocumentBuilder()
            .setTitle(configService.get('SWAGGER_TITLE', 'API Documentation'))
            .setDescription(
                configService.get(
                    'SWAGGER_DESCRIPTION',
                    'Enterprise NestJS Backend API',
                ),
            )
            .setVersion(configService.get('SWAGGER_VERSION', '1.0'))
            .addBearerAuth(
                {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    name: 'JWT',
                    description: 'Enter JWT token',
                    in: 'header',
                },
                'JWT-auth',
            )
            .build();

        const document = SwaggerModule.createDocument(app, config);
        const swaggerPath = configService.get('SWAGGER_PATH', 'api/docs');
        SwaggerModule.setup(swaggerPath, app, document);

        logger.log(`Swagger documentation available at: /${swaggerPath}`);
    }

    const port = configService.get('APP_PORT', 3001);
    await app.listen(port);

    logger.log(`Application is running on: http://localhost:${port}/${prefix}`);
}

bootstrap();
