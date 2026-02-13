# Custom Decorators and Guards Documentation

## Overview
This document describes the custom decorators and guards implemented for context extraction and authorization in the SynapseOS School backend.

## Table of Contents
- [Context Extraction Decorators](#context-extraction-decorators)
- [Authorization Decorators](#authorization-decorators)
- [Guards](#guards)
- [Usage Examples](#usage-examples)
- [Best Practices](#best-practices)

---

## Context Extraction Decorators

Located in: `src/common/decorators/context.decorators.ts`

These decorators extract data from the JWT token/request context.

### @CurrentUser()
Extracts the entire authenticated user object from the request.

```typescript
@Get('profile')
@UseGuards(JwtAuthGuard)
getProfile(@CurrentUser() user: AuthenticatedUser) {
    return { userId: user.userId, email: user.email };
}
```

**Returns:** `AuthenticatedUser` object with all user data

### @TenantId()
Extracts the tenant ID from the authenticated user.

```typescript
@Get('data')
@UseGuards(JwtAuthGuard)
getData(@TenantId() tenantId: string) {
    return this.service.findByTenant(tenantId);
}
```

**Returns:** `string` - Tenant ID

### @BranchId()
Extracts the branch ID from the authenticated user.

```typescript
@Get('branch-data')
@UseGuards(JwtAuthGuard)
getBranchData(@BranchId() branchId: string | null) {
    if (!branchId) throw new BadRequestException('No branch assigned');
    return this.service.findByBranch(branchId);
}
```

**Returns:** `string | null` - Branch ID (nullable)

### @UserId()
Extracts the user ID from the authenticated user.

```typescript
@Get('my-data')
@UseGuards(JwtAuthGuard)
getMyData(@UserId() userId: string) {
    return this.service.findByUserId(userId);
}
```

**Returns:** `string` - User ID

### @UserPermissions()
Extracts the permissions array from the authenticated user.

```typescript
@Get('check-access')
@UseGuards(JwtAuthGuard)
checkAccess(@UserPermissions() permissions: string[]) {
    return { canCreate: permissions.includes('USER_MANAGEMENT_CREATE') };
}
```

**Returns:** `string[]` - Array of permission codes

### @UserMenuPermissions()
Extracts the menu permissions array from the authenticated user.

```typescript
@Get('accessible-menus')
@UseGuards(JwtAuthGuard)
getAccessibleMenus(@UserMenuPermissions() menuPermissions: any[]) {
    return menuPermissions.filter(m => m.canView);
}
```

**Returns:** Array of menu permission objects with CRUD flags

### @UserRoles()
Extracts the roles array from the authenticated user.

```typescript
@Get('role-check')
@UseGuards(JwtAuthGuard)
checkRoles(@UserRoles() roles: { roleId: string; roleName: string }[]) {
    const isAdmin = roles.some(r => r.roleName === 'Admin');
    return { isAdmin };
}
```

**Returns:** Array of role objects

### @UserEmail()
Extracts the email from the authenticated user.

```typescript
@Post('action')
@UseGuards(JwtAuthGuard)
performAction(@UserEmail() email: string) {
    this.auditService.log('Action performed by: ' + email);
}
```

**Returns:** `string` - User email

---

## Authorization Decorators

Located in: `src/common/decorators/auth.decorators.ts`

These decorators define authorization requirements for routes.

### @RequirePermissions(...permissions)
Requires user to have **ALL** specified permissions (AND logic).

```typescript
@Post()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('ADMISSION_ENQUIRY_CREATE', 'ADMISSION_ENQUIRY_UPDATE')
create(@Body() dto: CreateDto) {
    // User must have BOTH permissions
}
```

**Use with:** `PermissionsGuard`

### @RequireAnyPermission(...permissions)
Requires user to have **AT LEAST ONE** of the specified permissions (OR logic).

```typescript
@Patch(':id')
@UseGuards(JwtAuthGuard, AnyPermissionGuard)
@RequireAnyPermission('ADMISSION_FOLLOWUP_UPDATE', 'ADMISSION_FOLLOWUP_CLOSE')
update(@Param('id') id: string) {
    // User needs either UPDATE or CLOSE permission
}
```

**Use with:** `AnyPermissionGuard`

### @RequireRole(...roles)
Requires user to have at least one of the specified roles.

```typescript
@Get('admin-data')
@UseGuards(JwtAuthGuard, RoleGuard)
@RequireRole('ADMIN', 'SUPER_ADMIN')
getAdminData() {
    // Only Admin or Super Admin can access
}
```

**Use with:** `RoleGuard`

### @RequireMenuAccess(...menuCodes)
Requires user to have view access to specified menu codes.

```typescript
@Get('dashboard')
@UseGuards(JwtAuthGuard, MenuPermissionsGuard)
@RequireMenuAccess('DASHBOARD')
getDashboard() {
    // User must have view access to DASHBOARD menu
}
```

**Use with:** `MenuPermissionsGuard`

### @Public()
Marks a route as public (bypasses authentication).

```typescript
@Get('health')
@Public()
healthCheck() {
    return { status: 'ok' };
}
```

---

## Guards

Located in: `src/common/guards/`

### PermissionsGuard
Validates that the user has **ALL** required permissions (AND logic).

**File:** `permissions.guard.ts`

**Usage:**
```typescript
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('PERMISSION_1', 'PERMISSION_2')
```

**Error Message:**
```
Missing required permissions: PERMISSION_1, PERMISSION_2
```

### AnyPermissionGuard
Validates that the user has **AT LEAST ONE** required permission (OR logic).

**File:** `any-permission.guard.ts`

**Usage:**
```typescript
@UseGuards(JwtAuthGuard, AnyPermissionGuard)
@RequireAnyPermission('PERMISSION_1', 'PERMISSION_2')
```

**Error Message:**
```
Missing required permissions. Need at least one of: PERMISSION_1, PERMISSION_2
```

### RoleGuard
Validates that the user has at least one of the required roles.

**File:** `role.guard.ts`

**Usage:**
```typescript
@UseGuards(JwtAuthGuard, RoleGuard)
@RequireRole('ADMIN', 'COUNSELLOR')
```

**Error Message:**
```
Access denied. Required roles: ADMIN, COUNSELLOR. User roles: TEACHER
```

### MenuPermissionsGuard
Validates that the user has view access to specified menu codes.

**File:** `menu-permissions.guard.ts`

**Usage:**
```typescript
@UseGuards(JwtAuthGuard, MenuPermissionsGuard)
@RequireMenuAccess('DASHBOARD', 'REPORTS')
```

**Error Message:**
```
Access denied. Missing view access to menus: DASHBOARD, REPORTS
```

### MenuActionGuard
Advanced guard for specific CRUD actions on menus.

**File:** `menu-permissions.guard.ts`

**Usage:**
```typescript
@SetMetadata('menuAction', { menuCode: 'ENQUIRIES', action: 'create' })
@UseGuards(JwtAuthGuard, MenuActionGuard)
```

---

## Usage Examples

### Example 1: Simple Permission Check
```typescript
@Post('enquiry')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('ADMISSION_ENQUIRY_CREATE')
createEnquiry(@Body() dto: CreateEnquiryDto, @UserId() userId: string) {
    return this.enquiryService.create(dto, userId);
}
```

### Example 2: Multiple Permissions (AND)
```typescript
@Put('enquiry/:id/approve')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('ADMISSION_ENQUIRY_UPDATE', 'ADMISSION_ENQUIRY_APPROVE')
approveEnquiry(@Param('id') id: string) {
    // User must have BOTH update AND approve permissions
    return this.enquiryService.approve(id);
}
```

### Example 3: Any Permission (OR)
```typescript
@Patch('followup/:id')
@UseGuards(JwtAuthGuard, AnyPermissionGuard)
@RequireAnyPermission('ADMISSION_FOLLOWUP_UPDATE', 'ADMISSION_FOLLOWUP_CLOSE')
updateFollowup(@Param('id') id: string, @Body() dto: UpdateDto) {
    // User needs either UPDATE or CLOSE permission
    return this.followupService.update(id, dto);
}
```

### Example 4: Role-Based Access
```typescript
@Get('counsellor-dashboard')
@UseGuards(JwtAuthGuard, RoleGuard)
@RequireRole('COUNSELLOR', 'TEACHER')
getCounsellorDashboard(@UserRoles() roles: any[]) {
    return this.dashboardService.getCounsellorData(roles);
}
```

### Example 5: Menu Access
```typescript
@Get('dashboard')
@UseGuards(JwtAuthGuard, MenuPermissionsGuard)
@RequireMenuAccess('DASHBOARD')
getDashboard(@TenantId() tenantId: string) {
    return this.dashboardService.getData(tenantId);
}
```

### Example 6: Combined Guards
```typescript
@Post('assessment')
@UseGuards(JwtAuthGuard, RoleGuard, PermissionsGuard, MenuPermissionsGuard)
@RequireRole('COUNSELLOR')
@RequirePermissions('ADMISSION_ASSESSMENT_CREATE')
@RequireMenuAccess('ASSESSMENTS')
createAssessment(
    @Body() dto: CreateAssessmentDto,
    @CurrentUser() user: AuthenticatedUser,
) {
    // Must be a Counsellor
    // Must have create permission
    // Must have menu access
    return this.assessmentService.create(dto, user.userId);
}
```

### Example 7: Context Extraction
```typescript
@Get('my-enquiries')
@UseGuards(JwtAuthGuard)
getMyEnquiries(
    @UserId() userId: string,
    @TenantId() tenantId: string,
    @BranchId() branchId: string | null,
    @UserPermissions() permissions: string[],
) {
    return this.enquiryService.findByUser(userId, tenantId, branchId, permissions);
}
```

### Example 8: Manual Permission Check
```typescript
@Get('sensitive-data')
@UseGuards(JwtAuthGuard)
getSensitiveData(@UserPermissions() permissions: string[]) {
    if (!permissions.includes('DATA_SENSITIVE_VIEW')) {
        throw new ForbiddenException('Insufficient permissions');
    }
    return this.dataService.getSensitiveData();
}
```

### Example 9: Public Endpoint
```typescript
@Get('public/info')
@Public()
getPublicInfo() {
    return { message: 'This is public information' };
}
```

### Example 10: Audit Logging
```typescript
@Post('important-action')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('ADMIN_ALL')
performImportantAction(
    @Body() dto: ActionDto,
    @UserEmail() email: string,
    @UserId() userId: string,
) {
    this.auditService.log({
        action: 'IMPORTANT_ACTION',
        performedBy: email,
        userId,
        timestamp: new Date(),
    });
    return this.service.performAction(dto);
}
```

---

## Best Practices

### 1. Always Use JwtAuthGuard First
```typescript
// ✅ Correct
@UseGuards(JwtAuthGuard, PermissionsGuard)

// ❌ Wrong - PermissionsGuard needs authenticated user
@UseGuards(PermissionsGuard)
```

### 2. Order Guards Properly
```typescript
// ✅ Correct order: Auth → Role → Permission → Menu
@UseGuards(JwtAuthGuard, RoleGuard, PermissionsGuard, MenuPermissionsGuard)

// ❌ Wrong - may fail before authentication
@UseGuards(PermissionsGuard, JwtAuthGuard)
```

### 3. Use Specific Decorators
```typescript
// ✅ Correct - more readable
@Get('data')
getData(@UserId() userId: string, @TenantId() tenantId: string) { }

// ❌ Less readable
@Get('data')
getData(@CurrentUser() user: AuthenticatedUser) {
    const userId = user.userId;
    const tenantId = user.tenantId;
}
```

### 4. Combine Guards for Complex Logic
```typescript
// ✅ Correct - layered security
@Post('critical-action')
@UseGuards(JwtAuthGuard, RoleGuard, PermissionsGuard)
@RequireRole('ADMIN')
@RequirePermissions('ADMIN_ALL', 'CRITICAL_ACTION_EXECUTE')
performCriticalAction() { }
```

### 5. Use @Public() for Public Routes
```typescript
// ✅ Correct
@Get('health')
@Public()
healthCheck() { }

// ❌ Don't mix public and auth guards
@Get('health')
@UseGuards(JwtAuthGuard)
@Public()
healthCheck() { }
```

### 6. Handle Nullable Values
```typescript
// ✅ Correct
@Get('branch-data')
getBranchData(@BranchId() branchId: string | null) {
    if (!branchId) {
        throw new BadRequestException('No branch assigned');
    }
    return this.service.findByBranch(branchId);
}
```

### 7. Use Descriptive Permission Names
```typescript
// ✅ Correct - follows MODULE_ENTITY_ACTION convention
@RequirePermissions('ADMISSION_ENQUIRY_CREATE')

// ❌ Wrong - unclear
@RequirePermissions('CREATE_ENQUIRY')
```

---

## Import Statements

```typescript
// Context Decorators
import {
    CurrentUser,
    TenantId,
    BranchId,
    UserId,
    UserPermissions,
    UserMenuPermissions,
    UserRoles,
    UserEmail,
    AuthenticatedUser,
} from '@common/decorators';

// Authorization Decorators
import {
    RequirePermissions,
    RequireAnyPermission,
    RequireRole,
    RequireMenuAccess,
    Public,
} from '@common/decorators';

// Guards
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

---

## Files Structure

```
src/
├── common/
│   ├── decorators/
│   │   ├── context.decorators.ts      # Context extraction decorators
│   │   ├── auth.decorators.ts         # Authorization decorators
│   │   └── index.ts                   # Exports
│   ├── guards/
│   │   ├── permissions.guard.ts       # ALL permissions guard
│   │   ├── any-permission.guard.ts    # ANY permission guard
│   │   ├── role.guard.ts              # Role guard
│   │   ├── menu-permissions.guard.ts  # Menu access guards
│   │   └── index.ts                   # Exports
│   └── examples/
│       └── decorators-example.controller.ts  # Usage examples
```

---

## Testing

### Unit Test Example
```typescript
describe('PermissionsGuard', () => {
    let guard: PermissionsGuard;
    let reflector: Reflector;

    beforeEach(() => {
        reflector = new Reflector();
        guard = new PermissionsGuard(reflector);
    });

    it('should allow access if user has all required permissions', () => {
        const context = createMockExecutionContext({
            user: {
                permissions: ['PERMISSION_1', 'PERMISSION_2'],
            },
        });

        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['PERMISSION_1']);

        expect(guard.canActivate(context)).toBe(true);
    });

    it('should deny access if user missing permissions', () => {
        const context = createMockExecutionContext({
            user: {
                permissions: ['PERMISSION_1'],
            },
        });

        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['PERMISSION_2']);

        expect(() => guard.canActivate(context)).toThrow(ForbiddenException);
    });
});
```

---

## Error Handling

All guards throw `ForbiddenException` with descriptive messages:

```typescript
// PermissionsGuard
throw new ForbiddenException('Missing required permissions: PERMISSION_1, PERMISSION_2');

// AnyPermissionGuard
throw new ForbiddenException('Missing required permissions. Need at least one of: PERMISSION_1, PERMISSION_2');

// RoleGuard
throw new ForbiddenException('Access denied. Required roles: ADMIN. User roles: USER');

// MenuPermissionsGuard
throw new ForbiddenException('Access denied. Missing view access to menus: DASHBOARD');
```

---

## Next Steps

1. ✅ Implement decorators and guards
2. ✅ Create example controller
3. ✅ Write documentation
4. ⏳ Add unit tests for guards
5. ⏳ Update existing controllers to use new decorators
6. ⏳ Add global guard configuration (optional)
7. ⏳ Create migration guide for existing code
