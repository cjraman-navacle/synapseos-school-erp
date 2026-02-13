# Request Context Service Documentation

## Overview

The `RequestContextService` provides request-scoped storage for user context using CLS (Continuation-Local Storage). This allows accessing user information across services, repositories, and interceptors without explicitly passing it through function parameters.

## Benefits

✅ **No Parameter Passing** - Access user context anywhere without passing through layers  
✅ **Type-Safe** - Full TypeScript support with interfaces  
✅ **Request-Scoped** - Each request has isolated context  
✅ **Automatic Population** - Context populated automatically from JWT  
✅ **Utility Methods** - Built-in permission, role, and menu checking  
✅ **Audit Ready** - Includes request metadata for logging  

## Architecture

```
┌─────────────────┐
│   HTTP Request  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  JWT Auth Guard │ ← Validates JWT
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Interceptor   │ ← Populates Context
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Controller    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│    Service      │ ← Access Context
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Repository    │ ← Access Context
└─────────────────┘
```

## Installation

The required package is already installed:
```bash
npm install nestjs-cls
```

## Setup

### 1. Import CommonModule in AppModule

```typescript
import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module';

@Module({
  imports: [
    CommonModule, // Import the global common module
    // ... other modules
  ],
})
export class AppModule {}
```

### 2. Apply Interceptor Globally (Optional)

In `main.ts`:
```typescript
import { RequestContextInterceptor } from './common/interceptors/request-context.interceptor';
import { RequestContextService } from './common/services/request-context.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Get context service from DI container
  const contextService = app.get(RequestContextService);
  
  // Apply interceptor globally
  app.useGlobalInterceptors(new RequestContextInterceptor(contextService));
  
  await app.listen(3000);
}
```

**OR** apply per-controller:
```typescript
@Controller('users')
@UseInterceptors(RequestContextInterceptor)
export class UserController { }
```

## Usage

### Basic Context Access

```typescript
import { Injectable } from '@nestjs/common';
import { RequestContextService } from '@common/services/request-context.service';

@Injectable()
export class EnquiryService {
  constructor(private readonly context: RequestContextService) {}

  async findAll() {
    // Get tenant ID from context
    const tenantId = this.context.getTenantId();
    const userId = this.context.getUserId();
    
    return this.repository.find({ tenantId, userId });
  }
}
```

### Available Getters

| Method | Returns | Throws Error | Description |
|--------|---------|--------------|-------------|
| `getTenantId()` | `string` | Yes | Get tenant ID |
| `getTenantIdOrNull()` | `string \| null` | No | Get tenant ID or null |
| `getBranchId()` | `string \| null` | No | Get branch ID (nullable) |
| `getUserId()` | `string` | Yes | Get user ID |
| `getUserIdOrNull()` | `string \| null` | No | Get user ID or null |
| `getEmail()` | `string \| undefined` | No | Get user email |
| `getPermissions()` | `string[]` | No | Get permissions array |
| `getRoles()` | `Role[]` | No | Get roles array |
| `getMenuPermissions()` | `MenuPermission[]` | No | Get menu permissions |
| `getRequestId()` | `string \| undefined` | No | Get request ID |
| `getTimestamp()` | `Date \| undefined` | No | Get request timestamp |
| `getPath()` | `string \| undefined` | No | Get request path |
| `getMethod()` | `string \| undefined` | No | Get request method |
| `getAll()` | `RequestContextStore` | No | Get entire context |

## Permission Checking

### Check Single Permission

```typescript
async createEnquiry(data: CreateEnquiryDto) {
  if (!this.context.hasPermission('ADMISSION_ENQUIRY_CREATE')) {
    throw new ForbiddenException('Missing permission');
  }
  
  const userId = this.context.getUserId();
  return this.repository.create({ ...data, createdBy: userId });
}
```

### Check Multiple Permissions (AND)

```typescript
async approveEnquiry(id: string) {
  // User must have BOTH permissions
  if (!this.context.hasAllPermissions(
    'ADMISSION_ENQUIRY_UPDATE',
    'ADMISSION_ENQUIRY_APPROVE'
  )) {
    throw new ForbiddenException('Missing required permissions');
  }
  
  return this.repository.update(id, { status: 'APPROVED' });
}
```

### Check Any Permission (OR)

```typescript
async updateFollowup(id: string, data: any) {
  // User needs EITHER permission
  if (!this.context.hasAnyPermission(
    'ADMISSION_FOLLOWUP_UPDATE',
    'ADMISSION_FOLLOWUP_CLOSE'
  )) {
    throw new ForbiddenException('Missing required permissions');
  }
  
  return this.repository.update(id, data);
}
```

## Role Checking

### Check Single Role

```typescript
async getCounsellorDashboard() {
  if (!this.context.hasRole('COUNSELLOR')) {
    throw new ForbiddenException('Counsellors only');
  }
  
  const userId = this.context.getUserId();
  return this.dashboardService.getCounsellorData(userId);
}
```

### Check Multiple Roles (OR)

```typescript
async getTeachingStaffData() {
  if (!this.context.hasAnyRole('TEACHER', 'COUNSELLOR')) {
    throw new ForbiddenException('Teaching staff only');
  }
  
  return this.staffService.getData();
}
```

## Menu Access Checking

### Check Menu View Access

```typescript
async getDashboard() {
  if (!this.context.hasMenuAccess('DASHBOARD')) {
    throw new ForbiddenException('No dashboard access');
  }
  
  return this.dashboardService.getData();
}
```

### Check Menu CRUD Action

```typescript
async createAssessment(data: any) {
  // Check if user can CREATE on ASSESSMENTS menu
  if (!this.context.hasMenuAccess('ASSESSMENTS', 'create')) {
    throw new ForbiddenException('Cannot create assessments');
  }
  
  const userId = this.context.getUserId();
  return this.repository.create({ ...data, createdBy: userId });
}
```

## Conditional Logic Based on Context

### Different Logic for Different Roles

```typescript
async getEnquiries() {
  const tenantId = this.context.getTenantId();
  const userId = this.context.getUserId();
  
  if (this.context.hasRole('ADMIN')) {
    // Admins see all enquiries
    return this.repository.find({ tenantId });
  } else if (this.context.hasRole('COUNSELLOR')) {
    // Counsellors see only their enquiries
    return this.repository.find({ tenantId, assignedTo: userId });
  } else {
    throw new ForbiddenException('No access');
  }
}
```

### Branch-Based Filtering

```typescript
async getStudents() {
  const tenantId = this.context.getTenantId();
  const branchId = this.context.getBranchId();
  
  if (this.context.hasPermission('STUDENT_ALL_BRANCHES_VIEW')) {
    // Can see all branches
    return this.repository.find({ tenantId });
  } else if (branchId) {
    // Can see only assigned branch
    return this.repository.find({ tenantId, branchId });
  } else {
    throw new ForbiddenException('No branch access');
  }
}
```

## Audit Logging

```typescript
async performCriticalAction(action: string, data: any) {
  const context = this.context.getAll();
  
  // Log with full context
  await this.auditService.log({
    action,
    performedBy: context.email,
    userId: context.userId,
    tenantId: context.tenantId,
    branchId: context.branchId,
    timestamp: context.timestamp,
    requestId: context.requestId,
    path: context.path,
    method: context.method,
    data,
  });
  
  return this.service.performAction(data);
}
```

## Repository Usage

### TypeORM Repository with Context

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RequestContextService } from '@common/services/request-context.service';
import { Enquiry } from './entities/enquiry.entity';

@Injectable()
export class EnquiryRepository {
  constructor(
    @InjectRepository(Enquiry)
    private readonly repository: Repository<Enquiry>,
    private readonly context: RequestContextService,
  ) {}

  async findAll() {
    const tenantId = this.context.getTenantId();
    
    return this.repository.find({
      where: { tenantId },
    });
  }

  async findByUser() {
    const tenantId = this.context.getTenantId();
    const userId = this.context.getUserId();
    
    return this.repository.find({
      where: { tenantId, createdBy: userId },
    });
  }

  async create(data: Partial<Enquiry>) {
    const tenantId = this.context.getTenantId();
    const userId = this.context.getUserId();
    const branchId = this.context.getBranchId();
    
    const enquiry = this.repository.create({
      ...data,
      tenantId,
      branchId,
      createdBy: userId,
    });
    
    return this.repository.save(enquiry);
  }
}
```

## Controller Usage

### No Decorators Needed!

```typescript
import { Controller, Get, Post, Body, UseInterceptors } from '@nestjs/common';
import { RequestContextInterceptor } from '@common/interceptors/request-context.interceptor';
import { EnquiryService } from './enquiry.service';

@Controller('enquiries')
@UseInterceptors(RequestContextInterceptor)
export class EnquiryController {
  constructor(private readonly service: EnquiryService) {}

  @Get()
  async findAll() {
    // No @TenantId() or @UserId() needed!
    // Service has access to context automatically
    return this.service.findAll();
  }

  @Post()
  async create(@Body() data: CreateEnquiryDto) {
    // No @CurrentUser() needed!
    return this.service.create(data);
  }
}
```

## Utility Methods

### Check Authentication

```typescript
async checkAuth() {
  if (!this.context.isAuthenticated()) {
    throw new UnauthorizedException('Not authenticated');
  }
  
  return { authenticated: true };
}
```

### Get User Capabilities

```typescript
async getCapabilities() {
  return {
    userId: this.context.getUserId(),
    email: this.context.getEmail(),
    roles: this.context.getRoles().map(r => r.roleName),
    permissionsCount: this.context.getPermissions().length,
    accessibleMenus: this.context
      .getMenuPermissions()
      .filter(m => m.canView)
      .map(m => m.menuCode),
  };
}
```

## Best Practices

### 1. Always Use Try-Catch for Required Fields

```typescript
// ✅ Good - handles missing context gracefully
async getData() {
  try {
    const tenantId = this.context.getTenantId();
    return this.repository.find({ tenantId });
  } catch (error) {
    throw new UnauthorizedException('User not authenticated');
  }
}

// ❌ Bad - may throw unclear errors
async getData() {
  const tenantId = this.context.getTenantId(); // Throws if not set
  return this.repository.find({ tenantId });
}
```

### 2. Use OrNull Methods for Optional Fields

```typescript
// ✅ Good - handles nullable branch ID
async getData() {
  const tenantId = this.context.getTenantId();
  const branchId = this.context.getBranchId(); // Returns null if not set
  
  const where: any = { tenantId };
  if (branchId) {
    where.branchId = branchId;
  }
  
  return this.repository.find({ where });
}
```

### 3. Use Utility Methods for Checks

```typescript
// ✅ Good - use built-in utility
if (!this.context.hasPermission('PERMISSION_CODE')) {
  throw new ForbiddenException();
}

// ❌ Bad - manual check
const permissions = this.context.getPermissions();
if (!permissions.includes('PERMISSION_CODE')) {
  throw new ForbiddenException();
}
```

### 4. Combine with Guards for Layered Security

```typescript
// Use guards for route-level protection
@Post()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('ENQUIRY_CREATE')
async create(@Body() data: CreateEnquiryDto) {
  // Use context for business logic
  if (this.context.hasRole('COUNSELLOR')) {
    // Additional counsellor-specific logic
  }
  
  return this.service.create(data);
}
```

## Error Handling

### Context Not Available

```typescript
// Throws: "Tenant ID not found in request context"
const tenantId = this.context.getTenantId();

// Returns null instead of throwing
const tenantId = this.context.getTenantIdOrNull();
```

### Unauthenticated Requests

```typescript
async getData() {
  if (!this.context.isAuthenticated()) {
    throw new UnauthorizedException('Authentication required');
  }
  
  const userId = this.context.getUserId();
  return this.repository.find({ userId });
}
```

## Testing

### Mock RequestContextService

```typescript
describe('EnquiryService', () => {
  let service: EnquiryService;
  let contextService: RequestContextService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        EnquiryService,
        {
          provide: RequestContextService,
          useValue: {
            getTenantId: jest.fn().mockReturnValue('tenant-123'),
            getUserId: jest.fn().mockReturnValue('user-123'),
            getBranchId: jest.fn().mockReturnValue(null),
            hasPermission: jest.fn().mockReturnValue(true),
            hasRole: jest.fn().mockReturnValue(false),
          },
        },
      ],
    }).compile();

    service = module.get<EnquiryService>(EnquiryService);
    contextService = module.get<RequestContextService>(RequestContextService);
  });

  it('should use context to filter by tenant', async () => {
    await service.findAll();
    
    expect(contextService.getTenantId).toHaveBeenCalled();
  });
});
```

## Migration from Decorators

### Before (Using Decorators)

```typescript
@Get()
async findAll(
  @TenantId() tenantId: string,
  @UserId() userId: string,
  @UserPermissions() permissions: string[],
) {
  return this.service.findAll(tenantId, userId, permissions);
}
```

### After (Using Context)

```typescript
@Get()
@UseInterceptors(RequestContextInterceptor)
async findAll() {
  // Service accesses context internally
  return this.service.findAll();
}
```

## Files Structure

```
src/common/
├── services/
│   └── request-context.service.ts    # Main context service
├── interceptors/
│   └── request-context.interceptor.ts # Populates context
├── examples/
│   ├── context-example.service.ts    # Usage examples
│   └── context-example.controller.ts # Controller examples
└── common.module.ts                  # Global module
```

## Request ID Tracking

The context automatically generates and tracks request IDs:

```typescript
async logRequest() {
  const requestId = this.context.getRequestId();
  const timestamp = this.context.getTimestamp();
  const path = this.context.getPath();
  const method = this.context.getMethod();
  
  this.logger.log(`[${requestId}] ${method} ${path} at ${timestamp}`);
}
```

Request ID is also added to response headers:
```
X-Request-ID: 550e8400-e29b-41d4-a716-446655440000
```

## Summary

The `RequestContextService` provides a clean, type-safe way to access user context throughout your application without parameter drilling. It's perfect for:

- Multi-tenant applications
- Audit logging
- Permission checking in services
- Branch-based filtering
- User-specific queries

Use it alongside guards for comprehensive, layered security! 🚀
