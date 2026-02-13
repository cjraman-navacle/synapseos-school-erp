# Permission Service Documentation

## Overview

The `PermissionService` provides programmatic permission checking for authorization logic throughout your application. It works seamlessly with `RequestContextService` to access user permissions from the JWT token.

## Features

✅ **Permission Checking** - Single, any, or all permissions  
✅ **Menu Access Checking** - CRUD actions on menus  
✅ **Resource Access Checking** - Dynamic resource-based permissions  
✅ **Role Checking** - Single or multiple roles  
✅ **Require Methods** - Throw exceptions for failed checks  
✅ **Utility Methods** - Get summaries and lists  
✅ **Type-Safe** - Full TypeScript support  

## Installation

The service is automatically available globally through `CommonModule`. No additional setup required!

## Basic Usage

### Inject the Service

```typescript
import { Injectable } from '@nestjs/common';
import { PermissionService } from '@common/services/permission.service';

@Injectable()
export class EnquiryService {
  constructor(private readonly permissionService: PermissionService) {}
}
```

## Permission Checking

### Check Single Permission

```typescript
async createEnquiry(data: CreateEnquiryDto) {
  if (!this.permissionService.hasPermission('ADMISSION_ENQUIRY_CREATE')) {
    throw new ForbiddenException('Insufficient permissions');
  }
  
  return this.repository.create(data);
}
```

### Require Permission (Throws Exception)

```typescript
async deleteUser(userId: string) {
  // Throws ForbiddenException if permission missing
  this.permissionService.requirePermission('USER_MANAGEMENT_DELETE');
  
  return this.repository.delete(userId);
}
```

### Check ANY Permission (OR Logic)

```typescript
async updateFollowup(id: string, data: any) {
  // User needs EITHER permission
  if (!this.permissionService.hasAnyPermission([
    'ADMISSION_FOLLOWUP_UPDATE',
    'ADMISSION_FOLLOWUP_CLOSE'
  ])) {
    throw new ForbiddenException('Need UPDATE or CLOSE permission');
  }
  
  return this.repository.update(id, data);
}
```

### Require ANY Permission (Throws Exception)

```typescript
async processFollowup(id: string) {
  this.permissionService.requireAnyPermission([
    'ADMISSION_FOLLOWUP_UPDATE',
    'ADMISSION_FOLLOWUP_CLOSE'
  ]);
  
  return this.service.process(id);
}
```

### Check ALL Permissions (AND Logic)

```typescript
async approveEnquiry(id: string) {
  // User needs BOTH permissions
  if (!this.permissionService.hasAllPermissions([
    'ADMISSION_ENQUIRY_UPDATE',
    'ADMISSION_ENQUIRY_APPROVE'
  ])) {
    throw new ForbiddenException('Need both UPDATE and APPROVE permissions');
  }
  
  return this.repository.update(id, { status: 'APPROVED' });
}
```

### Require ALL Permissions (Throws Exception)

```typescript
async finalizeEnquiry(id: string) {
  this.permissionService.requireAllPermissions([
    'ADMISSION_ENQUIRY_UPDATE',
    'ADMISSION_ENQUIRY_APPROVE'
  ]);
  
  return this.service.finalize(id);
}
```

## Menu Access Checking

### Check Menu Access

```typescript
async getDashboard() {
  if (!this.permissionService.hasMenuAccess('DASHBOARD', 'view')) {
    throw new ForbiddenException('No dashboard access');
  }
  
  return this.dashboardService.getData();
}
```

### Require Menu Access (Throws Exception)

```typescript
async createFromMenu(menuCode: string, data: any) {
  this.permissionService.requireMenuAccess(menuCode, 'create');
  
  return this.service.create(data);
}
```

### Check Specific Menu Actions

```typescript
async getMenuCapabilities(menuCode: string) {
  return {
    canView: this.permissionService.canViewMenu(menuCode),
    canCreate: this.permissionService.canCreateOnMenu(menuCode),
    canEdit: this.permissionService.canEditOnMenu(menuCode),
    canDelete: this.permissionService.canDeleteOnMenu(menuCode),
  };
}
```

### Get Accessible Menus

```typescript
async getNavigationMenus() {
  const menus = this.permissionService.getAccessibleMenus();
  // Returns: ['DASHBOARD', 'ENQUIRIES', 'FOLLOWUPS', ...]
  
  return menus;
}
```

### Get Menu Permissions

```typescript
async getMenuDetails(menuCode: string) {
  const menuPermissions = this.permissionService.getMenuPermissions(menuCode);
  
  if (!menuPermissions) {
    throw new NotFoundException('Menu not found or no access');
  }
  
  return {
    menuCode: menuPermissions.menuCode,
    canView: menuPermissions.canView,
    canCreate: menuPermissions.canCreate,
    canEdit: menuPermissions.canEdit,
    canDelete: menuPermissions.canDelete,
  };
}
```

## Resource Access Checking

### Check Resource Access

```typescript
async accessResource(resourceType: string, action: string) {
  // Checks permission: ADMISSION_ENQUIRY_CREATE
  if (!this.permissionService.canAccessResource('ADMISSION_ENQUIRY', 'CREATE')) {
    throw new ForbiddenException('Cannot create enquiries');
  }
  
  return this.service.create();
}
```

### Require Resource Access (Throws Exception)

```typescript
async performAction(resourceType: string, action: string, data: any) {
  // Throws if permission missing
  this.permissionService.requireResourceAccess(resourceType, action);
  
  return this.service.performAction(data);
}
```

### Get Resource CRUD Access

```typescript
async getResourceCapabilities(resourceType: string) {
  const access = this.permissionService.getResourceAccess('ADMISSION_ENQUIRY');
  
  return {
    canCreate: access.canCreate,  // Has ADMISSION_ENQUIRY_CREATE
    canRead: access.canRead,      // Has ADMISSION_ENQUIRY_READ
    canUpdate: access.canUpdate,  // Has ADMISSION_ENQUIRY_UPDATE
    canDelete: access.canDelete,  // Has ADMISSION_ENQUIRY_DELETE
  };
}
```

## Role Checking

### Check Single Role

```typescript
async getAdminData() {
  if (!this.permissionService.hasRole('ADMIN')) {
    throw new ForbiddenException('Admin role required');
  }
  
  return this.adminService.getData();
}
```

### Require Role (Throws Exception)

```typescript
async performAdminAction() {
  this.permissionService.requireRole('ADMIN');
  
  return this.service.performAction();
}
```

### Check ANY Role

```typescript
async getTeachingStaffData() {
  if (!this.permissionService.hasAnyRole(['TEACHER', 'COUNSELLOR'])) {
    throw new ForbiddenException('Teaching staff role required');
  }
  
  return this.staffService.getData();
}
```

### Require ANY Role (Throws Exception)

```typescript
async accessTeachingResources() {
  this.permissionService.requireAnyRole(['TEACHER', 'COUNSELLOR']);
  
  return this.resourceService.getTeachingMaterials();
}
```

## Conditional Logic

### Different Logic Based on Permissions

```typescript
async getEnquiries() {
  const hasViewAll = this.permissionService.hasPermission('ADMISSION_ENQUIRY_VIEW_ALL');
  const hasViewOwn = this.permissionService.hasPermission('ADMISSION_ENQUIRY_READ');
  
  if (hasViewAll) {
    // Return all enquiries
    return this.repository.find();
  } else if (hasViewOwn) {
    // Return only user's enquiries
    const userId = this.context.getUserId();
    return this.repository.find({ createdBy: userId });
  } else {
    throw new ForbiddenException('No access to enquiries');
  }
}
```

### Different Logic Based on Roles

```typescript
async getDashboardData() {
  if (this.permissionService.hasRole('ADMIN')) {
    return this.dashboardService.getAdminDashboard();
  } else if (this.permissionService.hasRole('COUNSELLOR')) {
    return this.dashboardService.getCounsellorDashboard();
  } else if (this.permissionService.hasRole('TEACHER')) {
    return this.dashboardService.getTeacherDashboard();
  } else {
    return this.dashboardService.getBasicDashboard();
  }
}
```

## Utility Methods

### Get All Permissions

```typescript
async getUserPermissions() {
  const permissions = this.permissionService.getAllPermissions();
  // Returns: ['ADMISSION_ENQUIRY_CREATE', 'ADMISSION_ENQUIRY_READ', ...]
  
  return permissions;
}
```

### Get All Roles

```typescript
async getUserRoles() {
  const roles = this.permissionService.getAllRoles();
  // Returns: [{ roleId: 'uuid', roleName: 'COUNSELLOR' }, ...]
  
  return roles.map(r => r.roleName);
}
```

### Get Permission Summary

```typescript
async getPermissionSummary() {
  const summary = this.permissionService.getPermissionSummary();
  
  return {
    permissionCount: summary.permissionCount,
    roleCount: summary.roleCount,
    accessibleMenuCount: summary.accessibleMenuCount,
    permissions: summary.permissions,
    roles: summary.roles,
    accessibleMenus: summary.accessibleMenus,
  };
}
```

### Check Authentication

```typescript
async checkAuth() {
  if (!this.permissionService.isAuthenticated()) {
    throw new UnauthorizedException('Not authenticated');
  }
  
  return { authenticated: true };
}
```

### Require Authentication (Throws Exception)

```typescript
async protectedAction() {
  this.permissionService.requireAuthentication();
  
  return this.service.performAction();
}
```

## Complex Scenarios

### Multi-Level Permission Check

```typescript
async complexAction(data: any) {
  // Check authentication
  this.permissionService.requireAuthentication();
  
  // Check role
  this.permissionService.requireAnyRole(['COUNSELLOR', 'ADMIN']);
  
  // Check permission
  this.permissionService.requirePermission('ADMISSION_ENQUIRY_CREATE');
  
  // Check menu access
  this.permissionService.requireMenuAccess('ENQUIRIES', 'create');
  
  return this.service.performComplexAction(data);
}
```

### Dynamic Permission Building

```typescript
async dynamicPermissionCheck(module: string, entity: string, action: string) {
  // Builds permission: ADMISSION_ENQUIRY_CREATE
  const resourceType = `${module}_${entity}`.toUpperCase();
  
  if (!this.permissionService.canAccessResource(resourceType, action)) {
    throw new ForbiddenException(`Cannot ${action} ${resourceType}`);
  }
  
  return this.service.performAction();
}
```

### Batch Permission Check

```typescript
async checkMultiplePermissions(permissions: string[]) {
  const results = permissions.map(permission => ({
    permission,
    hasAccess: this.permissionService.hasPermission(permission),
  }));
  
  return {
    totalChecked: permissions.length,
    granted: results.filter(r => r.hasAccess).length,
    denied: results.filter(r => !r.hasAccess).length,
    results,
  };
}
```

## API Reference

### Permission Methods

| Method | Parameters | Returns | Throws | Description |
|--------|------------|---------|--------|-------------|
| `hasPermission(permission)` | `string` | `boolean` | No | Check single permission |
| `hasAnyPermission(permissions)` | `string[]` | `boolean` | No | Check ANY permission (OR) |
| `hasAllPermissions(permissions)` | `string[]` | `boolean` | No | Check ALL permissions (AND) |
| `requirePermission(permission, message?)` | `string, string?` | `void` | Yes | Require single permission |
| `requireAnyPermission(permissions, message?)` | `string[], string?` | `void` | Yes | Require ANY permission |
| `requireAllPermissions(permissions, message?)` | `string[], string?` | `void` | Yes | Require ALL permissions |

### Menu Access Methods

| Method | Parameters | Returns | Throws | Description |
|--------|------------|---------|--------|-------------|
| `hasMenuAccess(menuCode, action)` | `string, 'view'\|'create'\|'edit'\|'delete'` | `boolean` | No | Check menu CRUD access |
| `canViewMenu(menuCode)` | `string` | `boolean` | No | Check menu view access |
| `canCreateOnMenu(menuCode)` | `string` | `boolean` | No | Check menu create access |
| `canEditOnMenu(menuCode)` | `string` | `boolean` | No | Check menu edit access |
| `canDeleteOnMenu(menuCode)` | `string` | `boolean` | No | Check menu delete access |
| `requireMenuAccess(menuCode, action, message?)` | `string, action, string?` | `void` | Yes | Require menu access |
| `getAccessibleMenus()` | - | `string[]` | No | Get all accessible menus |
| `getMenuPermissions(menuCode)` | `string` | `MenuPermission \| undefined` | No | Get menu permission details |

### Resource Access Methods

| Method | Parameters | Returns | Throws | Description |
|--------|------------|---------|--------|-------------|
| `canAccessResource(resourceType, action)` | `string, string` | `boolean` | No | Check resource access |
| `requireResourceAccess(resourceType, action, message?)` | `string, string, string?` | `void` | Yes | Require resource access |
| `getResourceAccess(resourceType)` | `string` | `CRUDAccess` | No | Get CRUD access for resource |

### Role Methods

| Method | Parameters | Returns | Throws | Description |
|--------|------------|---------|--------|-------------|
| `hasRole(roleName)` | `string` | `boolean` | No | Check single role |
| `hasAnyRole(roleNames)` | `string[]` | `boolean` | No | Check ANY role |
| `requireRole(roleName, message?)` | `string, string?` | `void` | Yes | Require single role |
| `requireAnyRole(roleNames, message?)` | `string[], string?` | `void` | Yes | Require ANY role |

### Utility Methods

| Method | Parameters | Returns | Description |
|--------|------------|---------|-------------|
| `getAllPermissions()` | - | `string[]` | Get all user permissions |
| `getAllRoles()` | - | `Role[]` | Get all user roles |
| `getPermissionSummary()` | - | `PermissionSummary` | Get permission summary |
| `isAuthenticated()` | - | `boolean` | Check if authenticated |
| `requireAuthentication()` | - | `void` | Require authentication |

## Error Messages

All `require*` methods throw `ForbiddenException` with descriptive messages:

```typescript
// Single permission
"Missing required permission: ADMISSION_ENQUIRY_CREATE"

// Any permission
"Missing required permissions. Need at least one of: PERMISSION_1, PERMISSION_2"

// All permissions
"Missing required permissions: PERMISSION_1, PERMISSION_2"

// Menu access
"Cannot create on menu: ENQUIRIES. Access denied."

// Role
"Required role: ADMIN. Access denied."

// Authentication
"Authentication required"
```

## Best Practices

### 1. Use `require*` Methods for Cleaner Code

```typescript
// ✅ Good - cleaner, throws automatically
async deleteUser(id: string) {
  this.permissionService.requirePermission('USER_MANAGEMENT_DELETE');
  return this.repository.delete(id);
}

// ❌ Less clean - manual throw
async deleteUser(id: string) {
  if (!this.permissionService.hasPermission('USER_MANAGEMENT_DELETE')) {
    throw new ForbiddenException('Missing permission');
  }
  return this.repository.delete(id);
}
```

### 2. Use `has*` Methods for Conditional Logic

```typescript
// ✅ Good - conditional logic
async getData() {
  if (this.permissionService.hasPermission('VIEW_ALL')) {
    return this.repository.findAll();
  } else {
    return this.repository.findOwn();
  }
}
```

### 3. Combine with Guards for Layered Security

```typescript
// Route-level protection with guard
@Post()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('ENQUIRY_CREATE')
async create(@Body() data: CreateDto) {
  // Additional business logic checks
  if (this.permissionService.hasRole('COUNSELLOR')) {
    // Counsellor-specific logic
  }
  
  return this.service.create(data);
}
```

### 4. Use Resource Methods for Dynamic Permissions

```typescript
// ✅ Good - dynamic resource-based permissions
async performAction(module: string, entity: string, action: string) {
  this.permissionService.requireResourceAccess(`${module}_${entity}`, action);
  return this.service.performAction();
}
```

## Testing

### Mock PermissionService

```typescript
describe('EnquiryService', () => {
  let service: EnquiryService;
  let permissionService: PermissionService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        EnquiryService,
        {
          provide: PermissionService,
          useValue: {
            hasPermission: jest.fn().mockReturnValue(true),
            requirePermission: jest.fn(),
            hasRole: jest.fn().mockReturnValue(false),
            hasMenuAccess: jest.fn().mockReturnValue(true),
          },
        },
      ],
    }).compile();

    service = module.get<EnquiryService>(EnquiryService);
    permissionService = module.get<PermissionService>(PermissionService);
  });

  it('should check permission before creating', async () => {
    await service.create({});
    
    expect(permissionService.hasPermission).toHaveBeenCalledWith(
      'ADMISSION_ENQUIRY_CREATE'
    );
  });
});
```

## Summary

✅ **Comprehensive** - Covers permissions, menus, resources, and roles  
✅ **Flexible** - Both check and require variants  
✅ **Type-Safe** - Full TypeScript support  
✅ **Clean API** - Intuitive method names  
✅ **Well-Documented** - Extensive examples  
✅ **Production-Ready** - Error handling included  

The `PermissionService` provides a clean, type-safe way to check permissions programmatically throughout your application! 🚀
