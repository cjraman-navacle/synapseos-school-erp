# 🗄️ Multi-Tenant Database Schema Documentation

## Overview
This document describes the complete multi-tenant database schema for the SynapseOS School application.

## Schema Design Principles

### 1. **Multi-Tenancy**
- All tables (except `tenants`) include `tenant_id` as part of the composite primary key
- Ensures complete data isolation between tenants
- Foreign keys always include `tenant_id` for referential integrity

### 2. **Audit Trail**
- All tables inherit from `BaseEntity` with standard audit fields:
  - `created_at`: Timestamp when record was created
  - `updated_at`: Timestamp when record was last updated
  - `deleted_at`: Soft delete timestamp (NULL = active)
  - `created_by`: UUID of user who created the record
  - `updated_by`: UUID of user who last updated the record
  - `version`: Optimistic locking version number

### 3. **Soft Delete**
- All tables support soft delete via `deleted_at` column
- Indexes include `WHERE deleted_at IS NULL` for performance
- Allows data recovery and audit history

## Entity Relationship Diagram

```
Tenants (1) ──┬── (N) Branches
              ├── (N) Users
              ├── (N) Roles
              ├── (N) Permissions
              └── (N) Menus

Users (N) ──── (N) Roles (via UserRoles)
Roles (N) ──── (N) Permissions (via RolePermissions)
Menus (N) ──── (N) Permissions (via MenuPermissions)
Menus (1) ──── (N) Menus (self-referencing hierarchy)
```

## Tables

### 1. **tenants**
Root table for multi-tenancy.

| Column | Type | Description |
|--------|------|-------------|
| tenant_id | UUID (PK) | Unique tenant identifier |
| tenant_code | VARCHAR(50) UNIQUE | Short code for tenant |
| tenant_name | VARCHAR(150) | Display name |
| domain | VARCHAR(50) | Custom domain (optional) |
| logo_url | TEXT | Logo URL |
| + audit fields | | Standard audit columns |

**Indexes:**
- Primary key on `tenant_id`
- Unique constraint on `tenant_code`

---

### 2. **branches**
Locations/campuses within a tenant.

| Column | Type | Description |
|--------|------|-------------|
| tenant_id | UUID (PK, FK) | Tenant reference |
| branch_id | UUID (PK) | Branch identifier |
| branch_code | VARCHAR(50) | Branch code |
| branch_name | VARCHAR(150) | Branch name |
| + audit fields | | Standard audit columns |

**Constraints:**
- Composite PK: `(tenant_id, branch_id)`
- FK: `tenant_id` → `tenants.tenant_id` (CASCADE)
- Unique: `(tenant_id, branch_code)`

---

### 3. **users**
User accounts with multi-tenant support.

| Column | Type | Description |
|--------|------|-------------|
| tenant_id | UUID (PK, FK) | Tenant reference |
| user_id | UUID (PK) | User identifier |
| username | VARCHAR(100) | Username |
| email | VARCHAR(150) | Email address |
| password_hash | TEXT | Hashed password |
| status | record_status | ACTIVE, INACTIVE, SUSPENDED, PENDING |
| first_name | VARCHAR(100) | First name |
| last_name | VARCHAR(100) | Last name |
| phone | VARCHAR(20) | Phone number (optional) |
| profile_photo_url | VARCHAR(500) | Profile photo URL |
| branch_id | UUID (FK) | Assigned branch (optional) |
| refresh_token | TEXT | JWT refresh token (hashed) |
| + audit fields | | Standard audit columns |

**Constraints:**
- Composite PK: `(tenant_id, user_id)`
- FK: `tenant_id` → `tenants.tenant_id` (RESTRICT)
- Unique: `(tenant_id, email)`

**Indexes:**
- `idx_users_tenant_active`: `(tenant_id, status)` WHERE `deleted_at IS NULL`
- `idx_users_tenant_email`: `(tenant_id, email)` WHERE `deleted_at IS NULL`
- `idx_users_tenant_branch`: `(tenant_id, branch_id)` WHERE `deleted_at IS NULL`

---

### 4. **roles**
Roles for RBAC.

| Column | Type | Description |
|--------|------|-------------|
| tenant_id | UUID (PK, FK) | Tenant reference |
| role_id | UUID (PK) | Role identifier |
| role_code | VARCHAR(50) | Role code (e.g., ADMIN, TEACHER) |
| role_name | VARCHAR(100) | Display name |
| description | TEXT | Role description |
| + audit fields | | Standard audit columns |

**Constraints:**
- Composite PK: `(tenant_id, role_id)`
- FK: `tenant_id` → `tenants.tenant_id` (RESTRICT)
- Unique: `(tenant_id, role_code)`

**Indexes:**
- `idx_roles_tenant_code`: `(tenant_id, role_code)` WHERE `deleted_at IS NULL`

---

### 5. **permissions**
Fine-grained permissions.

| Column | Type | Description |
|--------|------|-------------|
| tenant_id | UUID (PK, FK) | Tenant reference |
| permission_id | UUID (PK) | Permission identifier |
| permission_code | VARCHAR(100) | Permission code (e.g., USER_CREATE) |
| description | TEXT | Permission description |
| + audit fields | | Standard audit columns |

**Constraints:**
- Composite PK: `(tenant_id, permission_id)`
- FK: `tenant_id` → `tenants.tenant_id` (RESTRICT)
- Unique: `(tenant_id, permission_code)`

**Indexes:**
- `idx_permissions_tenant_code_active`: UNIQUE `(tenant_id, permission_code)` WHERE `deleted_at IS NULL`

---

### 6. **user_roles**
Junction table: Users ↔ Roles with temporal validity.

| Column | Type | Description |
|--------|------|-------------|
| tenant_id | UUID (PK, FK) | Tenant reference |
| user_id | UUID (PK, FK) | User reference |
| role_id | UUID (PK, FK) | Role reference |
| valid_from | DATE (PK) | Start date of role assignment |
| valid_to | DATE | End date (NULL = indefinite) |
| + audit fields | | Standard audit columns |

**Constraints:**
- Composite PK: `(tenant_id, user_id, role_id, valid_from)`
- FK: `(tenant_id, user_id)` → `users` (CASCADE)
- FK: `(tenant_id, role_id)` → `roles` (CASCADE)
- CHECK: `valid_to IS NULL OR valid_to > valid_from`

**Indexes:**
- `idx_user_roles_tenant_user_active`: `(tenant_id, user_id)` WHERE `deleted_at IS NULL AND (valid_to IS NULL OR valid_to >= CURRENT_DATE)`

---

### 7. **role_permissions**
Junction table: Roles ↔ Permissions.

| Column | Type | Description |
|--------|------|-------------|
| tenant_id | UUID (PK, FK) | Tenant reference |
| role_id | UUID (PK, FK) | Role reference |
| permission_id | UUID (PK, FK) | Permission reference |
| + audit fields | | Standard audit columns |

**Constraints:**
- Composite PK: `(tenant_id, role_id, permission_id)`
- FK: `(tenant_id, role_id)` → `roles` (CASCADE)
- FK: `(tenant_id, permission_id)` → `permissions` (CASCADE)

---

### 8. **menus**
Hierarchical menu structure.

| Column | Type | Description |
|--------|------|-------------|
| tenant_id | UUID (PK, FK) | Tenant reference |
| menu_id | UUID (PK) | Menu identifier |
| parent_menu_id | UUID (FK) | Parent menu (NULL = root) |
| menu_code | VARCHAR(100) | Menu code |
| menu_name | VARCHAR(150) | Display name |
| route_path | VARCHAR(200) | Frontend route |
| icon | VARCHAR(100) | Icon identifier |
| display_order | INT | Sort order |
| is_active | BOOLEAN | Active flag |
| branch_id | UUID (FK) | Branch-specific menu (optional) |
| + audit fields | | Standard audit columns |

**Constraints:**
- Composite PK: `(tenant_id, menu_id)`
- FK: `tenant_id` → `tenants.tenant_id` (RESTRICT)
- FK: `(tenant_id, parent_menu_id)` → `menus` (SET NULL)
- Unique: `(tenant_id, menu_code)`

**Indexes:**
- `idx_menus_tenant_parent_active`: `(tenant_id, parent_menu_id)` WHERE `is_active = true AND deleted_at IS NULL`

---

### 9. **menu_permissions**
Junction table: Menus ↔ Permissions.

| Column | Type | Description |
|--------|------|-------------|
| tenant_id | UUID (PK, FK) | Tenant reference |
| menu_id | UUID (PK, FK) | Menu reference |
| permission_id | UUID (PK, FK) | Permission reference |
| + audit fields | | Standard audit columns |

**Constraints:**
- Composite PK: `(tenant_id, menu_id, permission_id)`
- FK: `(tenant_id, menu_id)` → `menus` (CASCADE)
- FK: `(tenant_id, permission_id)` → `permissions` (CASCADE)

---

## Enums

### record_status
```sql
CREATE TYPE record_status AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING');
```

---

## Liquibase Migration Files

All schema changes are managed via Liquibase:

1. `001-create-enum-record-status.xml` - Create enum and enable UUID extension
2. `002-create-table-tenants.xml` - Create tenants table
3. `003-create-table-branches.xml` - Create branches table
4. `004-create-table-users.xml` - Create users table
5. `005-create-table-roles.xml` - Create roles table
6. `006-create-table-permissions.xml` - Create permissions table
7. `007-create-table-user-roles.xml` - Create user_roles junction table
8. `008-create-table-role-permissions.xml` - Create role_permissions junction table
9. `009-create-table-menus.xml` - Create menus table
10. `010-create-table-menu-permissions.xml` - Create menu_permissions junction table
11. `011-create-indexes.xml` - Create all performance indexes

---

## Running Migrations

### Using Liquibase CLI

```bash
# Update database to latest version
liquibase update

# Rollback last changeset
liquibase rollback-count 1

# Generate SQL without executing
liquibase update-sql

# Validate changelog
liquibase validate
```

### Using npm scripts

Add to `package.json`:
```json
{
  "scripts": {
    "db:migrate": "liquibase update",
    "db:rollback": "liquibase rollback-count 1",
    "db:status": "liquibase status"
  }
}
```

---

## TypeORM Entities

All entities extend `BaseEntity` which includes:
- `tenantId`
- `createdAt`
- `updatedAt`
- `deletedAt`
- `createdBy`
- `updatedBy`
- `version`

### Entity Files
- `src/common/entities/base.entity.ts` - Base entity with audit fields
- `src/modules/tenant/entities/tenant.entity.ts`
- `src/modules/branch/entities/branch.entity.ts`
- `src/modules/user/entities/user.entity.ts`
- `src/modules/role/entities/role.entity.ts`
- `src/modules/permission/entities/permission.entity.ts`
- `src/modules/user-role/entities/user-role.entity.ts`
- `src/modules/role-permission/entities/role-permission.entity.ts`
- `src/modules/menu/entities/menu.entity.ts`
- `src/modules/menu-permission/entities/menu-permission.entity.ts`

---

## Query Examples

### Get active users for a tenant
```sql
SELECT * FROM users 
WHERE tenant_id = '...' 
  AND deleted_at IS NULL 
  AND status = 'ACTIVE';
```

### Get user's active roles
```sql
SELECT r.* 
FROM roles r
JOIN user_roles ur ON ur.tenant_id = r.tenant_id AND ur.role_id = r.role_id
WHERE ur.tenant_id = '...'
  AND ur.user_id = '...'
  AND ur.deleted_at IS NULL
  AND (ur.valid_to IS NULL OR ur.valid_to >= CURRENT_DATE);
```

### Get user's permissions
```sql
SELECT DISTINCT p.*
FROM permissions p
JOIN role_permissions rp ON rp.tenant_id = p.tenant_id AND rp.permission_id = p.permission_id
JOIN user_roles ur ON ur.tenant_id = rp.tenant_id AND ur.role_id = rp.role_id
WHERE ur.tenant_id = '...'
  AND ur.user_id = '...'
  AND ur.deleted_at IS NULL
  AND (ur.valid_to IS NULL OR ur.valid_to >= CURRENT_DATE)
  AND p.deleted_at IS NULL;
```

### Get menu hierarchy for a tenant
```sql
WITH RECURSIVE menu_tree AS (
  SELECT *, 0 as level
  FROM menus
  WHERE tenant_id = '...' 
    AND parent_menu_id IS NULL 
    AND deleted_at IS NULL
    AND is_active = true
  
  UNION ALL
  
  SELECT m.*, mt.level + 1
  FROM menus m
  JOIN menu_tree mt ON m.tenant_id = mt.tenant_id AND m.parent_menu_id = mt.menu_id
  WHERE m.deleted_at IS NULL AND m.is_active = true
)
SELECT * FROM menu_tree ORDER BY level, display_order;
```

---

## Best Practices

1. **Always include `tenant_id` in queries** to ensure data isolation
2. **Use soft delete** - Set `deleted_at` instead of DELETE
3. **Check `deleted_at IS NULL`** in WHERE clauses
4. **Use optimistic locking** - Check `version` before updates
5. **Set audit fields** - Always populate `created_by`, `updated_by`
6. **Use indexes** - All provided indexes are optimized for common queries
7. **Validate temporal data** - Ensure `valid_to > valid_from` in user_roles

---

**Schema Version:** 1.0.0  
**Last Updated:** 2026-02-07
