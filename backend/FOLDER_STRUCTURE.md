# 📁 Backend Folder Structure

## Complete File Tree

```
backend/
│
├── src/
│   ├── main.ts                                    # Application entry point
│   ├── app.module.ts                              # Root application module
│   │
│   ├── config/                                    # Configuration files
│   │   ├── typeorm.config.ts                      # TypeORM/PostgreSQL configuration
│   │   └── redis.config.ts                        # Redis configuration factory
│   │
│   ├── common/                                    # Shared utilities and components
│   │   ├── decorators/                            # Custom decorators
│   │   │   ├── roles.decorator.ts                 # @Roles() decorator for RBAC
│   │   │   └── current-user.decorator.ts          # @CurrentUser() decorator
│   │   │
│   │   ├── filters/                               # Exception filters
│   │   │   └── http-exception.filter.ts           # Global HTTP exception filter
│   │   │
│   │   ├── guards/                                # Guards
│   │   │   └── throttler-behind-proxy.guard.ts    # Rate limiting guard for proxies
│   │   │
│   │   ├── interceptors/                          # Interceptors
│   │   │   ├── logging.interceptor.ts             # Request/response logging with correlation IDs
│   │   │   └── transform.interceptor.ts           # Response transformation
│   │   │
│   │   └── logger/                                # Winston logger
│   │       ├── logger.service.ts                  # Logger service implementation
│   │       └── logger.module.ts                   # Logger module (global)
│   │
│   └── modules/                                   # Feature modules
│       │
│       ├── auth/                                  # Authentication module
│       │   ├── auth.controller.ts                 # Auth endpoints (register, login, logout, refresh)
│       │   ├── auth.service.ts                    # Auth business logic
│       │   ├── auth.module.ts                     # Auth module configuration
│       │   │
│       │   ├── dto/                               # Data Transfer Objects
│       │   │   ├── login.dto.ts                   # Login request DTO
│       │   │   └── register.dto.ts                # Registration request DTO
│       │   │
│       │   ├── guards/                            # Auth guards
│       │   │   ├── jwt-auth.guard.ts              # JWT authentication guard
│       │   │   ├── jwt-refresh.guard.ts           # JWT refresh token guard
│       │   │   └── roles.guard.ts                 # RBAC roles guard
│       │   │
│       │   └── strategies/                        # Passport strategies
│       │       ├── jwt.strategy.ts                # JWT access token strategy
│       │       └── jwt-refresh.strategy.ts        # JWT refresh token strategy
│       │
│       ├── user/                                  # User management module
│       │   ├── user.controller.ts                 # User CRUD endpoints
│       │   ├── user.service.ts                    # User business logic
│       │   ├── user.module.ts                     # User module configuration
│       │   │
│       │   ├── entities/                          # Database entities
│       │   │   └── user.entity.ts                 # User entity with roles relation
│       │   │
│       │   └── dto/                               # Data Transfer Objects
│       │       ├── create-user.dto.ts             # Create user DTO
│       │       ├── update-user.dto.ts             # Update user DTO
│       │       └── pagination.dto.ts              # Pagination query DTO
│       │
│       ├── role/                                  # Role management module
│       │   ├── role.controller.ts                 # Role CRUD endpoints
│       │   ├── role.service.ts                    # Role business logic
│       │   ├── role.module.ts                     # Role module configuration
│       │   │
│       │   └── entities/                          # Database entities
│       │       └── role.entity.ts                 # Role entity with permissions relation
│       │
│       ├── permission/                            # Permission management module
│       │   ├── permission.controller.ts           # Permission CRUD endpoints
│       │   ├── permission.service.ts              # Permission business logic
│       │   ├── permission.module.ts               # Permission module configuration
│       │   │
│       │   └── entities/                          # Database entities
│       │       └── permission.entity.ts           # Permission entity
│       │
│       └── redis/                                 # Redis caching module
│           ├── redis.service.ts                   # Redis operations (get, set, del, etc.)
│           ├── redis.module.ts                    # Redis module with dynamic config
│           │
│           └── interfaces/                        # Interfaces
│               └── redis-options.interface.ts     # Redis configuration interface
│
├── database/                                      # Database related files
│   └── migrations/                                # TypeORM migrations
│       └── (auto-generated migration files)
│
├── logs/                                          # Application logs (auto-created)
│   ├── error-YYYY-MM-DD.log                       # Error logs
│   └── combined-YYYY-MM-DD.log                    # All logs
│
├── test/                                          # Test files
│   ├── app.e2e-spec.ts                            # E2E tests
│   └── jest-e2e.json                              # Jest E2E configuration
│
├── .env                                           # Environment variables (development)
├── .env.example                                   # Environment template
├── .gitignore                                     # Git ignore rules
├── nest-cli.json                                  # NestJS CLI configuration
├── package.json                                   # Dependencies and scripts
├── tsconfig.json                                  # TypeScript configuration
├── tsconfig.build.json                            # TypeScript build configuration
├── README.md                                      # Project documentation
└── FOLDER_STRUCTURE.md                            # This file
```

## 📋 Module Breakdown

### 1. **Auth Module** (`src/modules/auth/`)
Handles all authentication-related functionality:
- User registration
- User login
- JWT token generation (access + refresh)
- Token refresh
- Logout
- Password hashing with bcrypt

**Key Files:**
- `auth.service.ts`: Core authentication logic
- `jwt.strategy.ts`: Validates JWT access tokens
- `jwt-refresh.strategy.ts`: Validates JWT refresh tokens
- `roles.guard.ts`: Enforces role-based access control

### 2. **User Module** (`src/modules/user/`)
Manages user data and operations:
- CRUD operations for users
- Pagination and filtering
- User-role associations
- Password management
- Soft delete support

**Key Files:**
- `user.entity.ts`: User database schema
- `user.service.ts`: Business logic for user operations
- `pagination.dto.ts`: Reusable pagination DTO

### 3. **Role Module** (`src/modules/role/`)
Manages roles in the RBAC system:
- Create, read, delete roles
- Role-permission associations
- Role-user associations

**Key Files:**
- `role.entity.ts`: Role database schema with many-to-many relations
- `role.service.ts`: Role management logic

### 4. **Permission Module** (`src/modules/permission/`)
Manages fine-grained permissions:
- Create, read, delete permissions
- Permission-role associations
- Resource-action based permissions

**Key Files:**
- `permission.entity.ts`: Permission database schema
- `permission.service.ts`: Permission management logic

### 5. **Redis Module** (`src/modules/redis/`)
Provides caching capabilities:
- Get/Set/Delete cache entries
- TTL management
- Connection pooling
- Error handling

**Key Files:**
- `redis.service.ts`: Redis operations wrapper
- `redis.module.ts`: Dynamic module configuration

### 6. **Common** (`src/common/`)
Shared utilities used across the application:

**Decorators:**
- `@Roles()`: Specify required roles for endpoints
- `@CurrentUser()`: Extract current user from request

**Filters:**
- `HttpExceptionFilter`: Standardized error responses

**Interceptors:**
- `LoggingInterceptor`: Logs all requests/responses with correlation IDs
- `TransformInterceptor`: Wraps responses in standard format

**Guards:**
- `ThrottlerBehindProxyGuard`: Rate limiting that works behind proxies

**Logger:**
- `LoggerService`: Winston-based logging with file rotation

## 🗄️ Database Schema

### Entity Relationships

```
User ←→ Role ←→ Permission

User:
- id (UUID, PK)
- username (unique)
- email (unique)
- password (hashed)
- status (enum)
- firstName
- lastName
- refreshToken (hashed)
- roles (many-to-many)
- createdAt
- updatedAt
- deletedAt (soft delete)

Role:
- id (UUID, PK)
- name (unique)
- description
- users (many-to-many)
- permissions (many-to-many)
- createdAt
- updatedAt

Permission:
- id (UUID, PK)
- name (unique)
- description
- resource
- action
- roles (many-to-many)
- createdAt
- updatedAt
```

### Junction Tables (Auto-created by TypeORM)
- `user_roles`: Links users to roles
- `role_permissions`: Links roles to permissions

## 🔧 Configuration Files

### `tsconfig.json`
TypeScript compiler configuration with path aliases:
- `@/*` → `src/*`
- `@modules/*` → `src/modules/*`
- `@common/*` → `src/common/*`
- `@config/*` → `src/config/*`

### `nest-cli.json`
NestJS CLI configuration for code generation and build

### `.env`
Environment-specific configuration (see `.env.example` for all variables)

## 📝 Naming Conventions

### Files
- **Entities**: `*.entity.ts` (e.g., `user.entity.ts`)
- **DTOs**: `*.dto.ts` (e.g., `create-user.dto.ts`)
- **Services**: `*.service.ts` (e.g., `user.service.ts`)
- **Controllers**: `*.controller.ts` (e.g., `user.controller.ts`)
- **Modules**: `*.module.ts` (e.g., `user.module.ts`)
- **Guards**: `*.guard.ts` (e.g., `jwt-auth.guard.ts`)
- **Strategies**: `*.strategy.ts` (e.g., `jwt.strategy.ts`)
- **Interceptors**: `*.interceptor.ts` (e.g., `logging.interceptor.ts`)
- **Filters**: `*.filter.ts` (e.g., `http-exception.filter.ts`)
- **Decorators**: `*.decorator.ts` (e.g., `roles.decorator.ts`)

### Classes
- **PascalCase** for all classes
- **Suffix with type**: `UserService`, `UserController`, `JwtAuthGuard`

### Variables/Functions
- **camelCase** for variables and functions
- **Descriptive names**: `findUserById`, `hashPassword`

## 🚀 Development Workflow

1. **Create a new module:**
   ```bash
   nest g module modules/feature-name
   nest g service modules/feature-name
   nest g controller modules/feature-name
   ```

2. **Create an entity:**
   - Add to `modules/feature-name/entities/`
   - Register in module's `TypeOrmModule.forFeature([])`

3. **Create DTOs:**
   - Add to `modules/feature-name/dto/`
   - Use `class-validator` decorators
   - Add Swagger `@ApiProperty()` decorators

4. **Add authentication:**
   - Use `@UseGuards(JwtAuthGuard)` on controller/method
   - Use `@Roles('ADMIN')` for RBAC
   - Use `@CurrentUser()` to access user data

5. **Add caching:**
   - Inject `RedisService`
   - Use `get()` before database query
   - Use `set()` after fetching from database

## 📊 Logging Strategy

All logs include:
- **Timestamp**: ISO 8601 format
- **Level**: error, warn, info, debug, verbose
- **Context**: Module/service name
- **Correlation ID**: Unique per request
- **Message**: Descriptive log message

Logs are written to:
- **Console**: Colored, formatted (development)
- **Files**: JSON format (production)
  - `logs/error-*.log`: Errors only
  - `logs/combined-*.log`: All logs

## 🔐 Security Layers

1. **Helmet**: HTTP security headers
2. **CORS**: Configurable origins
3. **Rate Limiting**: Throttle requests
4. **JWT**: Secure authentication
5. **bcrypt**: Password hashing (10 rounds)
6. **Validation**: Input validation on all DTOs
7. **RBAC**: Role-based access control
8. **SQL Injection**: TypeORM parameterized queries

## 📦 Build Output

After running `npm run build`, the `dist/` folder contains:
```
dist/
├── main.js
├── app.module.js
├── config/
├── common/
├── modules/
└── (all compiled .js files)
```

---

**This structure is designed for:**
- ✅ Scalability
- ✅ Maintainability
- ✅ Testability
- ✅ Enterprise production use
