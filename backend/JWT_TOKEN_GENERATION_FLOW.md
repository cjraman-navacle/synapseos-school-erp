# JWT Token Generation with Authorization Data

## Overview

This document explains how the login and token generation service queries user roles, flattens permissions, and includes all authorization claims in the JWT payload.

## Architecture Flow

```
┌─────────────┐
│   Login     │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────┐
│  AuthService.login()                │
│  - Validate credentials             │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│  UserAuthorizationService           │
│  .getUserAuthorizationData()        │
└──────┬──────────────────────────────┘
       │
       ├──▶ Query Active Roles
       │    └─▶ user_roles + roles tables
       │
       ├──▶ Query & Flatten Permissions
       │    └─▶ role_permissions + permissions tables
       │
       └──▶ Query Menu Permissions
            └─▶ menus + menu_permissions + permissions tables
            └─▶ Map to CRUD flags (canView, canCreate, canEdit, canDelete)
       │
       ▼
┌─────────────────────────────────────┐
│  AuthService.getTokens()            │
│  - Create JWT payload with all data │
│  - Sign access token                │
│  - Sign refresh token               │
└──────┬──────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────┐
│  Return tokens to client            │
└─────────────────────────────────────┘
```

## Implementation Details

### 1. Login Flow

**File:** `src/modules/auth/auth.service.ts`

```typescript
async login(loginDto: LoginDto) {
    // Step 1: Validate user credentials
    const user = await this.validateUser(
        loginDto.tenantId, 
        loginDto.email, 
        loginDto.password
    );

    // Step 2: Fetch complete authorization data
    const authData = await this.userAuthorizationService.getUserAuthorizationData(
        user.tenantId,
        user.userId,
    );

    // Step 3: Generate tokens with authorization data
    const tokens = await this.getTokens(authData);
    
    // Step 4: Store refresh token
    await this.userService.updateRefreshToken(
        user.tenantId, 
        user.userId, 
        tokens.refreshToken
    );

    return {
        user,
        ...tokens,
    };
}
```

### 2. Query Active Roles

**File:** `src/modules/user/user-authorization.service.ts`

**SQL Query:**
```sql
SELECT r.role_id as "roleId", r.role_name as "roleName"
FROM user_roles ur
JOIN roles r ON r.role_id = ur.role_id AND r.tenant_id = ur.tenant_id
WHERE ur.user_id = $1
  AND ur.tenant_id = $2
  AND ur.deleted_at IS NULL
  AND r.deleted_at IS NULL
  AND (ur.valid_to IS NULL OR ur.valid_to >= CURRENT_DATE)
```

**Features:**
- ✅ Joins `user_roles` with `roles` table
- ✅ Filters by tenant for multi-tenancy
- ✅ Excludes soft-deleted records
- ✅ Checks role validity period (`valid_to`)
- ✅ Returns only active roles

**Example Result:**
```json
[
  { "roleId": "uuid-1", "roleName": "COUNSELLOR" },
  { "roleId": "uuid-2", "roleName": "TEACHER" }
]
```

### 3. Flatten Permissions

**SQL Query:**
```sql
SELECT DISTINCT p.permission_code as "permissionCode"
FROM role_permissions rp
JOIN permissions p ON p.permission_id = rp.permission_id AND p.tenant_id = rp.tenant_id
WHERE rp.role_id = ANY($1::uuid[])
  AND rp.tenant_id = $2
  AND rp.deleted_at IS NULL
  AND p.deleted_at IS NULL
```

**Features:**
- ✅ Joins `role_permissions` with `permissions` table
- ✅ Uses `ANY()` to query multiple role IDs efficiently
- ✅ Returns **DISTINCT** permissions (flattened, no duplicates)
- ✅ Filters by tenant
- ✅ Excludes soft-deleted records

**Example Result:**
```json
[
  "ADMISSION_ENQUIRY_CREATE",
  "ADMISSION_ENQUIRY_READ",
  "ADMISSION_ENQUIRY_UPDATE",
  "ADMISSION_FOLLOWUP_CREATE",
  "ADMISSION_FOLLOWUP_READ",
  "MENU_DASHBOARD_VIEW",
  "MENU_ENQUIRIES_VIEW"
]
```

### 4. Query Menu Permissions

**SQL Query:**
```sql
SELECT DISTINCT 
    m.menu_id as "menuId",
    m.menu_code as "menuCode",
    m.menu_name as "menuName",
    m.route_path as "routePath",
    m.icon as "icon",
    m.display_order as "displayOrder",
    array_agg(DISTINCT p.permission_code) as "permissions"
FROM menus m
JOIN menu_permissions mp ON mp.menu_id = m.menu_id AND mp.tenant_id = m.tenant_id
JOIN permissions p ON p.permission_id = mp.permission_id AND p.tenant_id = mp.tenant_id
WHERE p.permission_code = ANY($1::text[])
  AND m.tenant_id = $2
  AND m.is_active = TRUE
  AND m.deleted_at IS NULL
  AND mp.deleted_at IS NULL
  AND p.deleted_at IS NULL
GROUP BY m.menu_id, m.menu_code, m.menu_name, m.route_path, m.icon, m.display_order
ORDER BY m.display_order
```

**Features:**
- ✅ Joins `menus` → `menu_permissions` → `permissions`
- ✅ Filters by user's permission codes
- ✅ Aggregates all permissions per menu
- ✅ Only includes active menus
- ✅ Orders by display order for UI rendering

**CRUD Flag Mapping:**

The service maps permission codes to CRUD flags:

```typescript
const hasPermission = (action: string) => {
    return permissions.some((p: string) => {
        const pUpper = p.toUpperCase();
        const menuCodeUpper = menuCode.toUpperCase();
        
        return (
            pUpper.includes(`_${menuCodeUpper}_${action}`) ||
            pUpper.endsWith(`_${menuCodeUpper}_${action}`) ||
            pUpper === `${menuCodeUpper}_${action}` ||
            pUpper.includes(`_${action}`) && pUpper.includes(menuCodeUpper)
        );
    });
};

return {
    menuId: row.menuId,
    menuCode: row.menuCode,
    canView: hasPermission('VIEW') || hasPermission('READ'),
    canCreate: hasPermission('CREATE'),
    canEdit: hasPermission('EDIT') || hasPermission('UPDATE'),
    canDelete: hasPermission('DELETE'),
};
```

**Example Result:**
```json
[
  {
    "menuId": "uuid-1",
    "menuCode": "DASHBOARD",
    "canView": true,
    "canCreate": false,
    "canEdit": false,
    "canDelete": false
  },
  {
    "menuId": "uuid-2",
    "menuCode": "ENQUIRIES",
    "canView": true,
    "canCreate": true,
    "canEdit": true,
    "canDelete": false
  }
]
```

### 5. JWT Payload Structure

**File:** `src/modules/auth/auth.service.ts`

```typescript
async getTokens(authData: {
    userId: string;
    tenantId: string;
    branchId: string | null;
    email: string;
    roles: { roleId: string; roleName: string }[];
    permissions: string[];
    menuPermissions: {
        menuId: string;
        menuCode: string;
        canView: boolean;
        canCreate: boolean;
        canEdit: boolean;
        canDelete: boolean;
    }[];
}) {
    const payload = {
        sub: authData.userId,              // Standard JWT claim
        userId: authData.userId,           // User ID
        tenantId: authData.tenantId,       // Tenant ID (multi-tenancy)
        branchId: authData.branchId,       // Branch ID (nullable)
        email: authData.email,             // User email
        roles: authData.roles,             // User roles array
        permissions: authData.permissions, // Flattened permissions array
        menuPermissions: authData.menuPermissions, // Menu CRUD flags
    };

    const [accessToken, refreshToken] = await Promise.all([
        this.jwtService.signAsync(payload, {
            secret: this.configService.get<string>('JWT_SECRET'),
            expiresIn: this.configService.get<string>('JWT_EXPIRATION'),
        }),
        this.jwtService.signAsync(
            { tenantId: authData.tenantId, sub: authData.userId, email: authData.email },
            {
                secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
                expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRATION'),
            },
        ),
    ]);

    return {
        accessToken,
        refreshToken,
    };
}
```

**Access Token Payload:**
```json
{
  "sub": "user-uuid",
  "userId": "user-uuid",
  "tenantId": "tenant-uuid",
  "branchId": "branch-uuid",
  "email": "user@example.com",
  "roles": [
    { "roleId": "role-uuid-1", "roleName": "COUNSELLOR" },
    { "roleId": "role-uuid-2", "roleName": "TEACHER" }
  ],
  "permissions": [
    "ADMISSION_ENQUIRY_CREATE",
    "ADMISSION_ENQUIRY_READ",
    "ADMISSION_ENQUIRY_UPDATE",
    "ADMISSION_FOLLOWUP_CREATE"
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
  ],
  "iat": 1234567890,
  "exp": 1234571490
}
```

**Refresh Token Payload (Minimal):**
```json
{
  "sub": "user-uuid",
  "tenantId": "tenant-uuid",
  "email": "user@example.com",
  "iat": 1234567890,
  "exp": 1234657890
}
```

### 6. Token Refresh Flow

**File:** `src/modules/auth/auth.service.ts`

```typescript
async refreshTokens(tenantId: string, userId: string, refreshToken: string) {
    // Step 1: Validate refresh token
    const user = await this.userService.findOne(tenantId, userId);

    if (!user || !user.refreshToken) {
        throw new UnauthorizedException('Access Denied');
    }

    const refreshTokenMatches = await bcrypt.compare(
        refreshToken,
        user.refreshToken,
    );

    if (!refreshTokenMatches) {
        throw new UnauthorizedException('Access Denied');
    }

    // Step 2: Fetch FRESH authorization data
    // This ensures permissions are up-to-date
    const authData = await this.userAuthorizationService.getUserAuthorizationData(
        user.tenantId,
        user.userId,
    );

    // Step 3: Generate new tokens with updated permissions
    const tokens = await this.getTokens(authData);
    
    // Step 4: Store new refresh token
    await this.userService.updateRefreshToken(
        user.tenantId, 
        user.userId, 
        tokens.refreshToken
    );

    return tokens;
}
```

**Key Features:**
- ✅ Validates existing refresh token
- ✅ **Re-queries authorization data** (ensures fresh permissions)
- ✅ Generates new access token with updated permissions
- ✅ Generates new refresh token
- ✅ Stores new refresh token securely (hashed)

### 7. Registration Flow

**File:** `src/modules/auth/auth.service.ts`

```typescript
async register(registerDto: RegisterDto) {
    // Step 1: Create user
    const user = await this.userService.create({
        ...registerDto,
        tenantId: registerDto.tenantId,
        password: registerDto.password,
    } as any);

    // Step 2: Fetch authorization data
    const authData = await this.userAuthorizationService.getUserAuthorizationData(
        user.tenantId,
        user.userId,
    );

    // Step 3: Generate tokens
    const tokens = await this.getTokens(authData);
    
    // Step 4: Store refresh token
    await this.userService.updateRefreshToken(
        user.tenantId, 
        user.userId, 
        tokens.refreshToken
    );

    return {
        user,
        ...tokens,
    };
}
```

## Database Schema

### Tables Involved

1. **users** - User basic information
2. **user_roles** - User-role assignments with validity period
3. **roles** - Role definitions
4. **role_permissions** - Role-permission mappings
5. **permissions** - Permission definitions
6. **menus** - Menu definitions
7. **menu_permissions** - Menu-permission mappings

### Relationships

```
users
  └─▶ user_roles
        └─▶ roles
              └─▶ role_permissions
                    └─▶ permissions
                          └─▶ menu_permissions
                                └─▶ menus
```

## Performance Optimizations

### 1. Raw SQL Queries
- Uses raw SQL instead of ORM for complex joins
- Reduces query overhead
- Better control over query execution

### 2. Single Query Per Resource
- One query for roles
- One query for permissions
- One query for menu permissions
- No N+1 query problems

### 3. DISTINCT Keyword
- Prevents duplicate permissions
- Flattens permissions from multiple roles

### 4. Array Aggregation
- Uses PostgreSQL `array_agg()` for efficient grouping
- Reduces number of rows returned

### 5. Parallel Token Generation
- Uses `Promise.all()` to generate access and refresh tokens in parallel
- Reduces total time

## Security Features

### 1. Multi-Tenancy
- All queries filter by `tenantId`
- Prevents cross-tenant data access

### 2. Soft Deletes
- Checks `deleted_at IS NULL`
- Excludes deleted roles, permissions, and menus

### 3. Role Validity
- Checks `valid_to` date for time-bound roles
- Automatically excludes expired roles

### 4. Refresh Token Security
- Refresh tokens are hashed before storage
- Uses bcrypt for comparison
- Invalidated on logout

### 5. Fresh Permissions on Refresh
- Re-queries permissions on token refresh
- Ensures users get updated permissions immediately

## Usage Examples

### Frontend - Decode JWT

```typescript
import jwt_decode from 'jwt-decode';

interface JWTPayload {
  userId: string;
  tenantId: string;
  branchId: string | null;
  email: string;
  roles: { roleId: string; roleName: string }[];
  permissions: string[];
  menuPermissions: {
    menuId: string;
    menuCode: string;
    canView: boolean;
    canCreate: boolean;
    canEdit: boolean;
    canDelete: boolean;
  }[];
}

const token = localStorage.getItem('accessToken');
const decoded = jwt_decode<JWTPayload>(token);

// Check permission
const canCreate = decoded.permissions.includes('ADMISSION_ENQUIRY_CREATE');

// Check role
const isCounsellor = decoded.roles.some(r => r.roleName === 'COUNSELLOR');

// Check menu access
const dashboardMenu = decoded.menuPermissions.find(m => m.menuCode === 'DASHBOARD');
const canViewDashboard = dashboardMenu?.canView;

// Filter accessible menus
const accessibleMenus = decoded.menuPermissions.filter(m => m.canView);
```

### Backend - Access from Request

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser, AuthenticatedUser } from '@common/decorators';

@Controller('data')
@UseGuards(JwtAuthGuard)
export class DataController {
  @Get()
  getData(@CurrentUser() user: AuthenticatedUser) {
    // Access all JWT claims
    console.log(user.tenantId);
    console.log(user.permissions);
    console.log(user.roles);
    console.log(user.menuPermissions);
  }
}
```

## Testing

### Test Authorization Data Fetching

```typescript
describe('UserAuthorizationService', () => {
  it('should fetch complete authorization data', async () => {
    const authData = await service.getUserAuthorizationData(
      'tenant-123',
      'user-123'
    );

    expect(authData).toHaveProperty('userId');
    expect(authData).toHaveProperty('tenantId');
    expect(authData).toHaveProperty('roles');
    expect(authData).toHaveProperty('permissions');
    expect(authData).toHaveProperty('menuPermissions');
    
    expect(Array.isArray(authData.roles)).toBe(true);
    expect(Array.isArray(authData.permissions)).toBe(true);
    expect(Array.isArray(authData.menuPermissions)).toBe(true);
  });

  it('should flatten permissions from multiple roles', async () => {
    // User has 2 roles with overlapping permissions
    const authData = await service.getUserAuthorizationData(
      'tenant-123',
      'user-123'
    );

    // Should have distinct permissions (no duplicates)
    const uniquePermissions = new Set(authData.permissions);
    expect(uniquePermissions.size).toBe(authData.permissions.length);
  });
});
```

## Summary

✅ **Login Flow** - Validates credentials and fetches authorization data  
✅ **Query Active Roles** - Joins user_roles with roles, checks validity  
✅ **Flatten Permissions** - Uses DISTINCT to get unique permissions from all roles  
✅ **Query Menu Permissions** - Joins menus with permissions, maps to CRUD flags  
✅ **JWT Payload** - Includes all authorization data (roles, permissions, menus)  
✅ **Token Refresh** - Re-queries authorization data for fresh permissions  
✅ **Security** - Multi-tenancy, soft deletes, role validity, hashed refresh tokens  
✅ **Performance** - Raw SQL, single queries, parallel token generation  

The implementation is production-ready and follows best practices for JWT-based authorization! 🚀
