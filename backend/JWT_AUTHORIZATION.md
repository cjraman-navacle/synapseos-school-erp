# JWT Authorization Implementation

## Overview
This document describes the JWT token structure and authorization system implemented in the SynapseOS School backend.

## JWT Token Structure

### Access Token Payload
```typescript
{
  sub: string,              // User ID (JWT standard)
  userId: string,           // User ID (duplicate for convenience)
  tenantId: string,         // Tenant ID
  branchId: string | null,  // Branch ID (nullable)
  email: string,            // User email
  roles: [
    {
      roleId: string,
      roleName: string
    }
  ],
  permissions: string[],    // Flattened array like ['ADMISSION_ENQUIRY_CREATE', 'STUDENT_PROFILE_READ', 'USER_MANAGEMENT_UPDATE']
  menuPermissions: [
    {
      menuId: string,
      menuCode: string,
      canView: boolean,
      canCreate: boolean,
      canEdit: boolean,
      canDelete: boolean
    }
  ]
}
```

### Refresh Token Payload
```typescript
{
  sub: string,      // User ID
  tenantId: string, // Tenant ID
  email: string     // User email
}
```

## Database Queries

### 1. Get Active Roles
```sql
SELECT r.role_id, r.role_name
FROM user_roles ur
JOIN roles r ON r.role_id = ur.role_id AND r.tenant_id = ur.tenant_id
WHERE ur.user_id = :userId
  AND ur.tenant_id = :tenantId
  AND ur.deleted_at IS NULL
  AND r.deleted_at IS NULL
  AND (ur.valid_to IS NULL OR ur.valid_to >= CURRENT_DATE);
```

### 2. Get Permissions
```sql
SELECT DISTINCT p.permission_code
FROM role_permissions rp
JOIN permissions p ON p.permission_id = rp.permission_id AND p.tenant_id = rp.tenant_id
WHERE rp.role_id = ANY(:roleIds)
  AND rp.tenant_id = :tenantId
  AND rp.deleted_at IS NULL
  AND p.deleted_at IS NULL;
```

### 3. Get Menu Permissions
```sql
SELECT DISTINCT 
    m.menu_id,
    m.menu_code,
    m.menu_name,
    m.route_path,
    m.icon,
    m.display_order,
    array_agg(DISTINCT p.permission_code) as permissions
FROM menus m
JOIN menu_permissions mp ON mp.menu_id = m.menu_id AND mp.tenant_id = m.tenant_id
JOIN permissions p ON p.permission_id = mp.permission_id AND p.tenant_id = mp.tenant_id
WHERE p.permission_code = ANY(:permissionCodes)
  AND m.tenant_id = :tenantId
  AND m.is_active = TRUE
  AND m.deleted_at IS NULL
  AND mp.deleted_at IS NULL
  AND p.deleted_at IS NULL
GROUP BY m.menu_id, m.menu_code, m.menu_name, m.route_path, m.icon, m.display_order
ORDER BY m.display_order;
```

## Implementation Details

### Services

#### UserAuthorizationService
Located at: `src/modules/user/user-authorization.service.ts`

Responsible for fetching complete authorization data for a user:
- Active roles
- Permissions based on roles
- Menu permissions with CRUD flags

**Key Method:**
```typescript
async getUserAuthorizationData(tenantId: string, userId: string): Promise<UserAuthorizationData>
```

### AuthService Updates
Located at: `src/modules/auth/auth.service.ts`

Updated to fetch authorization data and include it in JWT tokens:
- `login()` - Fetches auth data after successful login
- `register()` - Fetches auth data after user creation
- `refreshTokens()` - Fetches fresh auth data when refreshing tokens
- `getTokens()` - Creates JWT with full authorization payload

### JWT Strategy
Located at: `src/modules/auth/strategies/jwt.strategy.ts`

Updated to validate and return the full JWT payload, making it available in `request.user`.

## Usage Examples

### 1. Using @CurrentUser Decorator
```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UserController {
    @Get('profile')
    getProfile(@CurrentUser() user: AuthenticatedUser) {
        console.log('User ID:', user.userId);
        console.log('Tenant ID:', user.tenantId);
        console.log('Roles:', user.roles);
        console.log('Permissions:', user.permissions);
        console.log('Menu Permissions:', user.menuPermissions);
        
        return {
            userId: user.userId,
            email: user.email,
            roles: user.roles,
        };
    }
}
```

### 2. Using @Permissions Guard
```typescript
import { Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionGuard, Permissions } from '../auth/guards/permission.guard';

@Controller('users')
@UseGuards(JwtAuthGuard, PermissionGuard)
export class UserController {
    @Post()
    @Permissions('USER_MANAGEMENT_CREATE')
    create(@Body() createUserDto: CreateUserDto) {
        // Only users with 'USER_MANAGEMENT_CREATE' permission can access this
        return this.userService.create(createUserDto);
    }
    
    @Delete(':id')
    @Permissions('USER_MANAGEMENT_DELETE', 'ADMIN_ALL')
    remove(@Param('id') id: string) {
        // Users with either 'USER_MANAGEMENT_DELETE' OR 'ADMIN_ALL' can access this
        return this.userService.remove(id);
    }
}
```

### 3. Manual Permission Check
```typescript
@Get('sensitive-data')
getSensitiveData(@CurrentUser() user: AuthenticatedUser) {
    if (!user.permissions.includes('DATA_SENSITIVE_VIEW')) {
        throw new ForbiddenException('Insufficient permissions');
    }
    
    return this.dataService.getSensitiveData();
}
```

### 4. Role-Based Check
```typescript
@Get('admin-only')
getAdminData(@CurrentUser() user: AuthenticatedUser) {
    const isAdmin = user.roles.some(role => role.roleName === 'Admin');
    
    if (!isAdmin) {
        throw new ForbiddenException('Admin access required');
    }
    
    return this.adminService.getData();
}
```

### 5. Menu Permission Check
```typescript
@Get('menu-access')
checkMenuAccess(
    @CurrentUser() user: AuthenticatedUser,
    @Query('menuCode') menuCode: string,
) {
    const menuPermission = user.menuPermissions.find(
        mp => mp.menuCode === menuCode
    );
    
    if (!menuPermission || !menuPermission.canView) {
        throw new ForbiddenException('No access to this menu');
    }
    
    return {
        canView: menuPermission.canView,
        canCreate: menuPermission.canCreate,
        canEdit: menuPermission.canEdit,
        canDelete: menuPermission.canDelete,
    };
}
```

## Permission Naming Convention

Permissions follow the **`MODULE_ENTITY_ACTION`** pattern (uppercase with underscores):

### Format
```
{MODULE}_{ENTITY}_{ACTION}
```

### Examples
- `ADMISSION_ENQUIRY_CREATE` - Create enquiry in admission module
- `ADMISSION_ENQUIRY_READ` - View enquiry details
- `ADMISSION_ENQUIRY_UPDATE` - Update enquiry information
- `ADMISSION_ENQUIRY_DELETE` - Delete enquiry
- `STUDENT_PROFILE_READ` - View student profile
- `STUDENT_ASSESSMENT_CREATE` - Create student assessment
- `REPORT_COUNSELLOR_PERFORMANCE_READ` - View counsellor performance report
- `USER_MANAGEMENT_CREATE` - Create users
- `MENU_DASHBOARD_VIEW` - View dashboard menu

### Common Actions
- `CREATE` - Create new records
- `READ` / `VIEW` - View/read access
- `UPDATE` / `EDIT` - Modify existing records
- `DELETE` - Delete records
- `APPROVE` - Approve records (workflow actions)
- `REJECT` - Reject records (workflow actions)
- `EXPORT` - Export data
- `IMPORT` - Import data
- `ALL` - Full access to resource

### Module Examples
- `ADMISSION_*` - Admission module permissions
- `STUDENT_*` - Student module permissions
- `ACADEMIC_*` - Academic module permissions
- `FINANCE_*` - Finance module permissions
- `USER_*` - User management permissions
- `REPORT_*` - Reporting permissions

## CRUD Flag Mapping

The `UserAuthorizationService` automatically maps permission codes to CRUD flags:

```typescript
canView: permissions includes 'MENU_{MENUCODE}_VIEW' OR 'MODULE_{ENTITY}_READ'
canCreate: permissions includes 'MENU_{MENUCODE}_CREATE' OR 'MODULE_{ENTITY}_CREATE'
canEdit: permissions includes 'MENU_{MENUCODE}_EDIT' OR 'MODULE_{ENTITY}_UPDATE'
canDelete: permissions includes 'MENU_{MENUCODE}_DELETE' OR 'MODULE_{ENTITY}_DELETE'
```

### Examples
For a menu with `menuCode = 'ENQUIRIES'`:
- `MENU_ENQUIRIES_VIEW` → `canView: true`
- `ADMISSION_ENQUIRY_CREATE` → `canCreate: true`
- `ADMISSION_ENQUIRY_UPDATE` → `canEdit: true`
- `ADMISSION_ENQUIRY_DELETE` → `canDelete: true`

## Security Considerations

1. **Token Size**: The JWT token includes significant data. Monitor token size to avoid HTTP header limits.
2. **Token Refresh**: Permissions are refreshed when the access token is refreshed.
3. **Real-time Updates**: Permission changes require a new login or token refresh to take effect.
4. **Sensitive Data**: Avoid storing sensitive data in JWT tokens as they can be decoded.

## Frontend Integration

### Decoding JWT
```typescript
import jwt_decode from 'jwt-decode';

const token = localStorage.getItem('accessToken');
const decoded = jwt_decode(token);

console.log('User Permissions:', decoded.permissions);
console.log('User Roles:', decoded.roles);
console.log('Menu Permissions:', decoded.menuPermissions);
```

### Checking Permissions
```typescript
function hasPermission(permission: string): boolean {
    const token = localStorage.getItem('accessToken');
    const decoded = jwt_decode(token);
    return decoded.permissions.includes(permission);
}

// Usage
if (hasPermission('USER_MANAGEMENT_CREATE')) {
    // Show create user button
}
```

### Building Dynamic Menu
```typescript
function buildMenu() {
    const token = localStorage.getItem('accessToken');
    const decoded = jwt_decode(token);
    
    return decoded.menuPermissions
        .filter(menu => menu.canView)
        .map(menu => ({
            code: menu.menuCode,
            id: menu.menuId,
            canCreate: menu.canCreate,
            canEdit: menu.canEdit,
            canDelete: menu.canDelete,
        }));
}
```

## Testing

### Sample JWT Payload (for testing)
```json
{
  "sub": "123e4567-e89b-12d3-a456-426614174000",
  "userId": "123e4567-e89b-12d3-a456-426614174000",
  "tenantId": "2a3b840f-4887-4b6e-88d1-c89576db4a46",
  "branchId": "9e52d3bb-5f26-40d5-a62d-ffd35d88f657",
  "email": "john.doe@example.com",
  "roles": [
    {
      "roleId": "role-uuid-1",
      "roleName": "Counsellor"
    }
  ],
  "permissions": [
    "ADMISSION_ENQUIRY_VIEW",
    "ADMISSION_ENQUIRY_CREATE",
    "ADMISSION_ENQUIRY_UPDATE",
    "STUDENT_PROFILE_VIEW",
    "STUDENT_ASSESSMENT_VIEW"
  ],
  "menuPermissions": [
    {
      "menuId": "menu-uuid-1",
      "menuCode": "DASHBOARD",
      "canView": true,
      "canCreate": false,
      "canEdit": false,
      "canDelete": false
    },
    {
      "menuId": "menu-uuid-2",
      "menuCode": "ENQUIRIES",
      "canView": true,
      "canCreate": true,
      "canEdit": true,
      "canDelete": false
    }
  ]
}
```

## Files Modified/Created

### Created Files:
- `src/modules/user/user-authorization.service.ts` - Authorization data fetching service
- `src/modules/auth/interfaces/jwt-payload.interface.ts` - JWT payload TypeScript interfaces
- `src/modules/auth/decorators/current-user.decorator.ts` - CurrentUser decorator
- `src/modules/auth/guards/permission.guard.ts` - Permission guard
- `JWT_AUTHORIZATION.md` - This documentation file

### Modified Files:
- `src/modules/user/user.module.ts` - Added authorization service and dependencies
- `src/modules/auth/auth.service.ts` - Updated to fetch and include auth data in JWT
- `src/modules/auth/auth.module.ts` - Added PermissionGuard
- `src/modules/auth/strategies/jwt.strategy.ts` - Updated to return full payload

## Next Steps

1. **Create Permission Seeds**: Add SQL scripts to seed common permissions
2. **Create Role Seeds**: Add SQL scripts to seed default roles with permissions
3. **Add Menu-Permission Mappings**: Link menus to appropriate permissions
4. **Frontend Integration**: Update frontend to use JWT data for UI rendering
5. **Add Permission Caching**: Consider caching permission lookups for performance
