# Custom Decorators & Guards - Quick Reference

## Context Extraction Decorators

| Decorator | Returns | Usage |
|-----------|---------|-------|
| `@CurrentUser()` | `AuthenticatedUser` | Full user object |
| `@TenantId()` | `string` | Tenant ID |
| `@BranchId()` | `string \| null` | Branch ID |
| `@UserId()` | `string` | User ID |
| `@UserEmail()` | `string` | User email |
| `@UserPermissions()` | `string[]` | Permission codes |
| `@UserRoles()` | `Role[]` | User roles |
| `@UserMenuPermissions()` | `MenuPermission[]` | Menu permissions |

## Authorization Decorators

| Decorator | Logic | Guard Required | Usage |
|-----------|-------|----------------|-------|
| `@RequirePermissions('P1', 'P2')` | AND | `PermissionsGuard` | User must have ALL permissions |
| `@RequireAnyPermission('P1', 'P2')` | OR | `AnyPermissionGuard` | User must have ANY permission |
| `@RequireRole('R1', 'R2')` | OR | `RoleGuard` | User must have ANY role |
| `@RequireMenuAccess('M1', 'M2')` | AND | `MenuPermissionsGuard` | User must have view access to ALL menus |
| `@Public()` | - | - | Bypass authentication |

## Guards

| Guard | Purpose | Error Message |
|-------|---------|---------------|
| `PermissionsGuard` | Check ALL permissions | `Missing required permissions: P1, P2` |
| `AnyPermissionGuard` | Check ANY permission | `Need at least one of: P1, P2` |
| `RoleGuard` | Check role membership | `Required roles: R1. User roles: R2` |
| `MenuPermissionsGuard` | Check menu view access | `Missing view access to menus: M1` |
| `MenuActionGuard` | Check menu CRUD action | `Cannot create on menu: M1` |

## Common Patterns

### Pattern 1: Simple Permission Check
```typescript
@Post()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('ADMISSION_ENQUIRY_CREATE')
create(@Body() dto: CreateDto, @UserId() userId: string) { }
```

### Pattern 2: Multiple Permissions (AND)
```typescript
@Put(':id/approve')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('ENTITY_UPDATE', 'ENTITY_APPROVE')
approve(@Param('id') id: string) { }
```

### Pattern 3: Any Permission (OR)
```typescript
@Patch(':id')
@UseGuards(JwtAuthGuard, AnyPermissionGuard)
@RequireAnyPermission('ENTITY_UPDATE', 'ENTITY_CLOSE')
update(@Param('id') id: string) { }
```

### Pattern 4: Role-Based
```typescript
@Get('admin')
@UseGuards(JwtAuthGuard, RoleGuard)
@RequireRole('ADMIN', 'SUPER_ADMIN')
getAdminData() { }
```

### Pattern 5: Menu Access
```typescript
@Get('dashboard')
@UseGuards(JwtAuthGuard, MenuPermissionsGuard)
@RequireMenuAccess('DASHBOARD')
getDashboard() { }
```

### Pattern 6: Combined Guards
```typescript
@Post('critical')
@UseGuards(JwtAuthGuard, RoleGuard, PermissionsGuard, MenuPermissionsGuard)
@RequireRole('ADMIN')
@RequirePermissions('CRITICAL_ACTION')
@RequireMenuAccess('ADMIN_PANEL')
performCritical(@CurrentUser() user: AuthenticatedUser) { }
```

### Pattern 7: Context Extraction
```typescript
@Get('my-data')
@UseGuards(JwtAuthGuard)
getMyData(
    @UserId() userId: string,
    @TenantId() tenantId: string,
    @BranchId() branchId: string | null,
) { }
```

### Pattern 8: Manual Check
```typescript
@Get('data')
@UseGuards(JwtAuthGuard)
getData(@UserPermissions() permissions: string[]) {
    if (!permissions.includes('SPECIAL_PERMISSION')) {
        throw new ForbiddenException();
    }
}
```

### Pattern 9: Public Endpoint
```typescript
@Get('health')
@Public()
healthCheck() { }
```

### Pattern 10: Audit Logging
```typescript
@Post('action')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('ACTION_EXECUTE')
performAction(
    @Body() dto: ActionDto,
    @UserEmail() email: string,
    @UserId() userId: string,
) {
    this.auditService.log({ action: 'ACTION', user: email, userId });
}
```

## Import Statements

```typescript
// All decorators
import {
    CurrentUser,
    TenantId,
    BranchId,
    UserId,
    UserEmail,
    UserPermissions,
    UserRoles,
    UserMenuPermissions,
    RequirePermissions,
    RequireAnyPermission,
    RequireRole,
    RequireMenuAccess,
    Public,
    AuthenticatedUser,
} from '@common/decorators';

// All guards
import {
    PermissionsGuard,
    AnyPermissionGuard,
    RoleGuard,
    MenuPermissionsGuard,
    MenuActionGuard,
} from '@common/guards';

// JWT Auth Guard
import { JwtAuthGuard } from '@modules/auth/guards/jwt-auth.guard';
```

## Guard Order (Important!)

Always use guards in this order:
1. `JwtAuthGuard` (authentication)
2. `RoleGuard` (role check)
3. `PermissionsGuard` or `AnyPermissionGuard` (permission check)
4. `MenuPermissionsGuard` (menu access check)

```typescript
// ✅ Correct order
@UseGuards(JwtAuthGuard, RoleGuard, PermissionsGuard, MenuPermissionsGuard)

// ❌ Wrong order
@UseGuards(PermissionsGuard, JwtAuthGuard)
```

## Permission Naming Convention

Follow `MODULE_ENTITY_ACTION` format:
- `ADMISSION_ENQUIRY_CREATE`
- `STUDENT_PROFILE_READ`
- `USER_MANAGEMENT_UPDATE`
- `REPORT_COUNSELLOR_PERFORMANCE_READ`

## Files Location

```
src/common/
├── decorators/
│   ├── context.decorators.ts
│   ├── auth.decorators.ts
│   └── index.ts
├── guards/
│   ├── permissions.guard.ts
│   ├── any-permission.guard.ts
│   ├── role.guard.ts
│   ├── menu-permissions.guard.ts
│   └── index.ts
└── examples/
    └── decorators-example.controller.ts
```

## Testing Checklist

- [ ] User has required permissions
- [ ] User has required role
- [ ] User has menu access
- [ ] Handle missing permissions gracefully
- [ ] Handle null branchId
- [ ] Test public endpoints
- [ ] Test combined guards
- [ ] Verify error messages
