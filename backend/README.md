# SynapseOS Backend - Production-Ready NestJS Application

## 📋 Overview

Enterprise-grade NestJS backend application with PostgreSQL, Redis, JWT authentication, RBAC, and comprehensive logging.

## 🏗️ Architecture

```
backend/
├── src/
│   ├── main.ts                     # Application entry point
│   ├── app.module.ts               # Root module
│   ├── config/                     # Configuration files
│   │   ├── typeorm.config.ts       # Database configuration
│   │   └── redis.config.ts         # Redis configuration
│   ├── common/                     # Shared utilities
│   │   ├── decorators/             # Custom decorators
│   │   │   ├── roles.decorator.ts
│   │   │   └── current-user.decorator.ts
│   │   ├── filters/                # Exception filters
│   │   │   └── http-exception.filter.ts
│   │   ├── guards/                 # Auth guards
│   │   │   └── throttler-behind-proxy.guard.ts
│   │   ├── interceptors/           # Request/Response interceptors
│   │   │   ├── logging.interceptor.ts
│   │   │   └── transform.interceptor.ts
│   │   └── logger/                 # Winston logger
│   │       ├── logger.service.ts
│   │       └── logger.module.ts
│   └── modules/                    # Feature modules
│       ├── auth/                   # Authentication module
│       │   ├── auth.controller.ts
│       │   ├── auth.service.ts
│       │   ├── auth.module.ts
│       │   ├── dto/
│       │   │   ├── login.dto.ts
│       │   │   └── register.dto.ts
│       │   ├── guards/
│       │   │   ├── jwt-auth.guard.ts
│       │   │   ├── jwt-refresh.guard.ts
│       │   │   └── roles.guard.ts
│       │   └── strategies/
│       │       ├── jwt.strategy.ts
│       │       └── jwt-refresh.strategy.ts
│       ├── user/                   # User management
│       │   ├── user.controller.ts
│       │   ├── user.service.ts
│       │   ├── user.module.ts
│       │   ├── entities/
│       │   │   └── user.entity.ts
│       │   └── dto/
│       │       ├── create-user.dto.ts
│       │       ├── update-user.dto.ts
│       │       └── pagination.dto.ts
│       ├── role/                   # Role management
│       │   ├── role.controller.ts
│       │   ├── role.service.ts
│       │   ├── role.module.ts
│       │   ├── entities/
│       │   │   └── role.entity.ts
│       │   └── dto/
│       │       └── create-role.dto.ts
│       ├── permission/             # Permission management
│       │   ├── permission.controller.ts
│       │   ├── permission.service.ts
│       │   ├── permission.module.ts
│       │   ├── entities/
│       │   │   └── permission.entity.ts
│       │   └── dto/
│       │       └── create-permission.dto.ts
│       └── redis/                  # Redis cache module
│           ├── redis.service.ts
│           ├── redis.module.ts
│           └── interfaces/
│               └── redis-options.interface.ts
├── database/
│   └── migrations/                 # TypeORM migrations
├── logs/                           # Application logs
├── test/                           # E2E tests
├── .env                            # Environment variables
├── .env.example                    # Environment template
├── package.json
├── tsconfig.json
├── nest-cli.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.x
- PostgreSQL >= 14.x
- Redis >= 6.x
- npm or yarn

### Installation

1. **Clone and navigate to backend:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Setup database:**
   ```bash
   # Create PostgreSQL database
   createdb synapseos_school

   # Run migrations
   npm run migration:run
   ```

5. **Start Redis:**
   ```bash
   redis-server
   ```

6. **Run the application:**
   ```bash
   # Development
   npm run start:dev

   # Production
   npm run build
   npm run start:prod
   ```

## 📚 API Documentation

Once running, access Swagger documentation at:
```
http://localhost:3001/api/docs
```

## 🔐 Authentication Flow

### 1. Register
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "Password123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

### 2. Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 3. Access Protected Route
```http
GET /api/v1/users
Authorization: Bearer <accessToken>
```

### 4. Refresh Token
```http
POST /api/v1/auth/refresh
Authorization: Bearer <refreshToken>
```

## 🛡️ Role-Based Access Control (RBAC)

### Default Roles
- **ADMIN**: Full system access
- **STAFF**: Limited administrative access
- **USER**: Basic user access

### Using RBAC in Controllers

```typescript
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UserController {
  @Get()
  @Roles('ADMIN', 'STAFF')  // Only ADMIN and STAFF can access
  findAll() {
    return this.userService.findAll();
  }

  @Delete(':id')
  @Roles('ADMIN')  // Only ADMIN can delete
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
```

### Permission System

Permissions are fine-grained and follow the pattern: `RESOURCE_ACTION`

Examples:
- `USER_READ`
- `USER_CREATE`
- `USER_UPDATE`
- `USER_DELETE`
- `ROLE_MANAGE`

## 📊 Database Migrations

```bash
# Generate migration
npm run migration:generate -- src/database/migrations/MigrationName

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## 🗄️ Redis Caching

### Using Redis in Services

```typescript
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UserService {
  constructor(private redisService: RedisService) {}

  async findOne(id: string) {
    // Try cache first
    const cached = await this.redisService.get(`user:${id}`);
    if (cached) return JSON.parse(cached);

    // Fetch from database
    const user = await this.userRepository.findOne({ where: { id } });

    // Cache for 1 hour
    await this.redisService.set(
      `user:${id}`,
      JSON.stringify(user),
      3600
    );

    return user;
  }
}
```

## 📝 Logging

Logs are automatically written to:
- **Console**: Colored, formatted output
- **Files**: 
  - `logs/error-YYYY-MM-DD.log` (errors only)
  - `logs/combined-YYYY-MM-DD.log` (all logs)

### Log Levels
- `error`: Error messages
- `warn`: Warning messages
- `info`: Informational messages
- `debug`: Debug messages
- `verbose`: Verbose output

### Correlation IDs
Every request gets a unique correlation ID for tracking across logs.

## 🔒 Security Features

1. **Helmet**: Security headers
2. **CORS**: Configurable cross-origin requests
3. **Rate Limiting**: Throttle requests (configurable)
4. **Password Hashing**: bcrypt with salt rounds
5. **JWT**: Secure token-based authentication
6. **Refresh Tokens**: Secure token rotation
7. **Input Validation**: class-validator on all DTOs
8. **SQL Injection Protection**: TypeORM parameterized queries

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📦 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `APP_PORT` | Application port | `3001` |
| `APP_PREFIX` | API prefix | `api/v1` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USERNAME` | Database user | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `DB_DATABASE` | Database name | `synapseos_school` |
| `JWT_SECRET` | JWT secret key | - |
| `JWT_EXPIRATION` | Access token expiry | `15m` |
| `JWT_REFRESH_SECRET` | Refresh token secret | - |
| `JWT_REFRESH_EXPIRATION` | Refresh token expiry | `7d` |
| `REDIS_HOST` | Redis host | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `REDIS_TTL` | Default cache TTL | `3600` |
| `LOG_LEVEL` | Logging level | `debug` |
| `THROTTLE_TTL` | Rate limit window (seconds) | `60` |
| `THROTTLE_LIMIT` | Max requests per window | `10` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |

## 🚢 Production Deployment

### Build for Production
```bash
npm run build
```

### Run in Production
```bash
NODE_ENV=production npm run start:prod
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
CMD ["node", "dist/main"]
```

## 📈 Performance Optimization

1. **Database Connection Pooling**: Configured in TypeORM
2. **Redis Caching**: Reduce database queries
3. **Compression**: Enable gzip compression
4. **Query Optimization**: Indexed columns, efficient queries
5. **Lazy Loading**: Relations loaded on demand

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Write tests
4. Submit pull request

## 📄 License

MIT

## 🆘 Support

For issues and questions, please open a GitHub issue.

---

**Built with ❤️ using NestJS**
