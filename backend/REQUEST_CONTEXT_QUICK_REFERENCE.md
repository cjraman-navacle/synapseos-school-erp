# Request Context Service - Quick Reference

## Setup

### 1. Install Package
```bash
npm install nestjs-cls
```

### 2. Import CommonModule
```typescript
// app.module.ts
import { CommonModule } from './common/common.module';

@Module({
  imports: [CommonModule, /* other modules */],
})
export class AppModule {}
```

### 3. Apply Interceptor (Optional - Global)
```typescript
// main.ts
import { RequestContextInterceptor } from './common/interceptors/request-context.interceptor';
import { RequestContextService } from './common/services/request-context.service';

const contextService = app.get(RequestContextService);
app.useGlobalInterceptors(new RequestContextInterceptor(contextService));
```

## Basic Usage

### Inject Service
```typescript
import { RequestContextService } from '@common/services/request-context.service';

@Injectable()
export class MyService {
  constructor(private readonly context: RequestContextService) {}
}
```

## Getters

| Method | Returns | Throws | Description |
|--------|---------|--------|-------------|
| `getTenantId()` | `string` | ✅ | Get tenant ID |
| `getTenantIdOrNull()` | `string \| null` | ❌ | Get tenant ID or null |
| `getBranchId()` | `string \| null` | ❌ | Get branch ID |
| `getUserId()` | `string` | ✅ | Get user ID |
| `getUserIdOrNull()` | `string \| null` | ❌ | Get user ID or null |
| `getEmail()` | `string \| undefined` | ❌ | Get email |
| `getPermissions()` | `string[]` | ❌ | Get permissions |
| `getRoles()` | `Role[]` | ❌ | Get roles |
| `getMenuPermissions()` | `MenuPermission[]` | ❌ | Get menu permissions |
| `getAll()` | `RequestContextStore` | ❌ | Get all context |

## Utility Methods

| Method | Description |
|--------|-------------|
| `hasPermission(permission)` | Check single permission |
| `hasAnyPermission(...permissions)` | Check ANY permission (OR) |
| `hasAllPermissions(...permissions)` | Check ALL permissions (AND) |
| `hasRole(roleName)` | Check single role |
| `hasAnyRole(...roleNames)` | Check ANY role (OR) |
| `hasMenuAccess(menuCode, action?)` | Check menu access |
| `isAuthenticated()` | Check if user is authenticated |

## Common Patterns

### Pattern 1: Basic Context Access
```typescript
async findAll() {
  const tenantId = this.context.getTenantId();
  const userId = this.context.getUserId();
  return this.repository.find({ tenantId, userId });
}
```

### Pattern 2: Permission Check
```typescript
async create(data: any) {
  if (!this.context.hasPermission('ENTITY_CREATE')) {
    throw new ForbiddenException();
  }
  const userId = this.context.getUserId();
  return this.repository.create({ ...data, createdBy: userId });
}
```

### Pattern 3: Multiple Permissions (AND)
```typescript
async approve(id: string) {
  if (!this.context.hasAllPermissions('ENTITY_UPDATE', 'ENTITY_APPROVE')) {
    throw new ForbiddenException();
  }
  return this.repository.update(id, { status: 'APPROVED' });
}
```

### Pattern 4: Any Permission (OR)
```typescript
async update(id: string, data: any) {
  if (!this.context.hasAnyPermission('ENTITY_UPDATE', 'ENTITY_CLOSE')) {
    throw new ForbiddenException();
  }
  return this.repository.update(id, data);
}
```

### Pattern 5: Role Check
```typescript
async getAdminData() {
  if (!this.context.hasRole('ADMIN')) {
    throw new ForbiddenException();
  }
  return this.adminService.getData();
}
```

### Pattern 6: Menu Access
```typescript
async getDashboard() {
  if (!this.context.hasMenuAccess('DASHBOARD', 'view')) {
    throw new ForbiddenException();
  }
  return this.dashboardService.getData();
}
```

### Pattern 7: Conditional Logic
```typescript
async getEnquiries() {
  const tenantId = this.context.getTenantId();
  const userId = this.context.getUserId();
  
  if (this.context.hasRole('ADMIN')) {
    return this.repository.find({ tenantId });
  } else {
    return this.repository.find({ tenantId, assignedTo: userId });
  }
}
```

### Pattern 8: Branch Filtering
```typescript
async getStudents() {
  const tenantId = this.context.getTenantId();
  const branchId = this.context.getBranchId();
  
  const where: any = { tenantId };
  if (branchId) {
    where.branchId = branchId;
  }
  
  return this.repository.find({ where });
}
```

### Pattern 9: Audit Logging
```typescript
async performAction(data: any) {
  const context = this.context.getAll();
  
  await this.auditService.log({
    action: 'ACTION',
    performedBy: context.email,
    userId: context.userId,
    tenantId: context.tenantId,
    requestId: context.requestId,
    timestamp: context.timestamp,
  });
  
  return this.service.performAction(data);
}
```

### Pattern 10: Repository with Context
```typescript
@Injectable()
export class EnquiryRepository {
  constructor(
    @InjectRepository(Enquiry)
    private readonly repository: Repository<Enquiry>,
    private readonly context: RequestContextService,
  ) {}

  async findAll() {
    const tenantId = this.context.getTenantId();
    return this.repository.find({ where: { tenantId } });
  }

  async create(data: Partial<Enquiry>) {
    const tenantId = this.context.getTenantId();
    const userId = this.context.getUserId();
    const branchId = this.context.getBranchId();
    
    return this.repository.save({
      ...data,
      tenantId,
      branchId,
      createdBy: userId,
    });
  }
}
```

## Controller Usage

### No Decorators Needed!
```typescript
@Controller('enquiries')
@UseInterceptors(RequestContextInterceptor)
export class EnquiryController {
  constructor(private readonly service: EnquiryService) {}

  @Get()
  async findAll() {
    // Service has access to context automatically!
    return this.service.findAll();
  }

  @Post()
  async create(@Body() data: CreateDto) {
    // No @CurrentUser() or @TenantId() needed!
    return this.service.create(data);
  }
}
```

## Error Handling

```typescript
// Throws error if not set
const tenantId = this.context.getTenantId();

// Returns null if not set
const tenantId = this.context.getTenantIdOrNull();

// Check authentication
if (!this.context.isAuthenticated()) {
  throw new UnauthorizedException();
}
```

## Testing

```typescript
const mockContext = {
  getTenantId: jest.fn().mockReturnValue('tenant-123'),
  getUserId: jest.fn().mockReturnValue('user-123'),
  getBranchId: jest.fn().mockReturnValue(null),
  hasPermission: jest.fn().mockReturnValue(true),
  hasRole: jest.fn().mockReturnValue(false),
};

{
  provide: RequestContextService,
  useValue: mockContext,
}
```

## Files

```
src/common/
├── services/
│   └── request-context.service.ts
├── interceptors/
│   └── request-context.interceptor.ts
└── common.module.ts
```

## Benefits

✅ No parameter passing through layers  
✅ Automatic context population  
✅ Type-safe access  
✅ Request-scoped isolation  
✅ Built-in utility methods  
✅ Audit logging ready  

## When to Use

- ✅ Multi-tenant applications
- ✅ User-specific queries
- ✅ Permission checking in services
- ✅ Branch-based filtering
- ✅ Audit logging
- ✅ Avoiding parameter drilling

## When NOT to Use

- ❌ Public endpoints (no user context)
- ❌ Background jobs (no request scope)
- ❌ Scheduled tasks (no request scope)
