# Permission Naming Convention Update

## Overview
Updated the permission naming convention from dot notation (`user.create`) to uppercase underscore format (`USER_MANAGEMENT_CREATE`) following the `MODULE_ENTITY_ACTION` pattern.

## New Naming Convention

### Format
```
{MODULE}_{ENTITY}_{ACTION}
```

### Examples
- `USER_MANAGEMENT_CREATE` - Create new users
- `ADMISSION_ENQUIRY_READ` - View enquiry details
- `STUDENT_PROFILE_UPDATE` - Update student information
- `REPORT_COUNSELLOR_PERFORMANCE_READ` - View counsellor performance report
- `MENU_DASHBOARD_VIEW` - View dashboard menu

## Changes Made

### 1. Documentation Updates
- **File**: `JWT_AUTHORIZATION.md`
- Updated permission naming convention section
- Updated all code examples to use new format
- Added comprehensive examples for different modules
- Updated CRUD flag mapping documentation

### 2. Service Logic Updates
- **File**: `user-authorization.service.ts`
- Updated `getMenuPermissions()` method to handle uppercase underscore format
- Improved permission matching logic to support:
  - `MENU_{MENUCODE}_{ACTION}` format
  - `MODULE_{ENTITY}_{ACTION}` format
  - Flexible matching for various permission patterns

### 3. Example Controller Updates
- **File**: `example-auth.controller.ts`
- Updated all permission checks to use new format
- Changed examples from `user.create` to `USER_MANAGEMENT_CREATE`
- Updated API documentation strings

### 4. Permission Seeding Script
- **File**: `scripts/seed_permissions.sql`
- Created comprehensive permission seeding script
- Includes permissions for:
  - User Management Module
  - Admission Module (Enquiry, Follow-up, Assessment, Campus Tour)
  - Student Module (Profile, Assessment)
  - Report Module
  - Menu Permissions
  - Admin Permissions

## Permission Categories

### User Management
```sql
USER_MANAGEMENT_CREATE
USER_MANAGEMENT_READ
USER_MANAGEMENT_UPDATE
USER_MANAGEMENT_DELETE
USER_MANAGEMENT_EXPORT
```

### Admission Module
```sql
-- Enquiries
ADMISSION_ENQUIRY_CREATE
ADMISSION_ENQUIRY_READ
ADMISSION_ENQUIRY_UPDATE
ADMISSION_ENQUIRY_DELETE
ADMISSION_ENQUIRY_EXPORT

-- Follow-ups
ADMISSION_FOLLOWUP_CREATE
ADMISSION_FOLLOWUP_READ
ADMISSION_FOLLOWUP_UPDATE
ADMISSION_FOLLOWUP_DELETE

-- Assessments
ADMISSION_ASSESSMENT_CREATE
ADMISSION_ASSESSMENT_READ
ADMISSION_ASSESSMENT_UPDATE
ADMISSION_ASSESSMENT_DELETE
ADMISSION_ASSESSMENT_APPROVE

-- Campus Tours
ADMISSION_CAMPUSTOUR_CREATE
ADMISSION_CAMPUSTOUR_READ
ADMISSION_CAMPUSTOUR_UPDATE
ADMISSION_CAMPUSTOUR_DELETE
```

### Student Module
```sql
-- Profiles
STUDENT_PROFILE_CREATE
STUDENT_PROFILE_READ
STUDENT_PROFILE_UPDATE
STUDENT_PROFILE_DELETE
STUDENT_PROFILE_EXPORT

-- Assessments
STUDENT_ASSESSMENT_CREATE
STUDENT_ASSESSMENT_READ
STUDENT_ASSESSMENT_UPDATE
STUDENT_ASSESSMENT_DELETE
```

### Report Module
```sql
REPORT_COUNSELLOR_PERFORMANCE_READ
REPORT_ADMISSION_STATISTICS_READ
REPORT_STUDENT_ANALYTICS_READ
REPORT_EXPORT
```

### Menu Permissions
```sql
MENU_DASHBOARD_VIEW
MENU_ADMISSIONS_VIEW
MENU_ENQUIRIES_VIEW
MENU_FOLLOWUPS_VIEW
MENU_ASSESSMENTS_VIEW
MENU_CAMPUSTOURS_VIEW
MENU_REPORTS_VIEW
MENU_STUDENTS_VIEW
MENU_USERS_VIEW
```

### Admin Permissions
```sql
ADMIN_ALL
ADMIN_ROLE_MANAGEMENT
ADMIN_TENANT_SETTINGS
ADMIN_BRANCH_MANAGEMENT
```

## CRUD Flag Mapping

The `UserAuthorizationService` maps permissions to CRUD flags as follows:

```typescript
canView: permissions includes 'MENU_{MENUCODE}_VIEW' OR 'MODULE_{ENTITY}_READ'
canCreate: permissions includes 'MENU_{MENUCODE}_CREATE' OR 'MODULE_{ENTITY}_CREATE'
canEdit: permissions includes 'MENU_{MENUCODE}_EDIT' OR 'MODULE_{ENTITY}_UPDATE'
canDelete: permissions includes 'MENU_{MENUCODE}_DELETE' OR 'MODULE_{ENTITY}_DELETE'
```

### Example
For a menu with `menuCode = 'ENQUIRIES'`:
- Permission `MENU_ENQUIRIES_VIEW` → `canView: true`
- Permission `ADMISSION_ENQUIRY_CREATE` → `canCreate: true`
- Permission `ADMISSION_ENQUIRY_UPDATE` → `canEdit: true`
- Permission `ADMISSION_ENQUIRY_DELETE` → `canDelete: true`

## Usage Examples

### Backend (NestJS)
```typescript
// Using Permission Guard
@Post()
@UseGuards(JwtAuthGuard, PermissionGuard)
@Permissions('USER_MANAGEMENT_CREATE')
create(@Body() dto: CreateUserDto) {
    return this.userService.create(dto);
}

// Manual Permission Check
@Get('sensitive')
getData(@CurrentUser() user: AuthenticatedUser) {
    if (!user.permissions.includes('ADMIN_ALL')) {
        throw new ForbiddenException();
    }
    return this.getData();
}
```

### Frontend (React/Next.js)
```typescript
// Check permission
const hasPermission = (permission: string) => {
    const token = localStorage.getItem('accessToken');
    const decoded = jwt_decode(token);
    return decoded.permissions.includes(permission);
};

// Usage in component
{hasPermission('USER_MANAGEMENT_CREATE') && (
    <Button onClick={handleCreateUser}>Create User</Button>
)}

// Check menu access
const canViewMenu = (menuCode: string) => {
    const token = localStorage.getItem('accessToken');
    const decoded = jwt_decode(token);
    return decoded.menuPermissions.some(
        m => m.menuCode === menuCode && m.canView
    );
};
```

## Migration Guide

### For Existing Permissions
If you have existing permissions in dot notation, run this SQL to update them:

```sql
-- Example migration script
UPDATE permissions 
SET permission_code = REPLACE(UPPER(permission_code), '.', '_')
WHERE permission_code LIKE '%.%';

-- Specific mappings
UPDATE permissions SET permission_code = 'USER_MANAGEMENT_CREATE' WHERE permission_code = 'user.create';
UPDATE permissions SET permission_code = 'USER_MANAGEMENT_READ' WHERE permission_code = 'user.read';
UPDATE permissions SET permission_code = 'USER_MANAGEMENT_UPDATE' WHERE permission_code = 'user.update';
UPDATE permissions SET permission_code = 'USER_MANAGEMENT_DELETE' WHERE permission_code = 'user.delete';
-- Add more mappings as needed
```

### For Frontend Code
Update all permission checks from:
```typescript
hasPermission('user.create')
```
to:
```typescript
hasPermission('USER_MANAGEMENT_CREATE')
```

## Benefits of New Convention

1. **Consistency**: Matches database naming conventions (uppercase with underscores)
2. **Clarity**: Module prefix makes it clear which module the permission belongs to
3. **Scalability**: Easy to organize and filter permissions by module
4. **SQL Friendly**: Works well with SQL queries and database constraints
5. **Readability**: Clear separation between module, entity, and action

## Next Steps

1. Run the permission seeding script: `scripts/seed_permissions.sql`
2. Update any existing permissions in the database
3. Update frontend code to use new permission format
4. Create role-permission mappings for default roles
5. Test permission checks in both backend and frontend

## Files Modified

1. `JWT_AUTHORIZATION.md` - Updated documentation
2. `user-authorization.service.ts` - Updated CRUD flag mapping logic
3. `example-auth.controller.ts` - Updated examples

## Files Created

1. `scripts/seed_permissions.sql` - Permission seeding script
2. `PERMISSION_NAMING_CONVENTION.md` - This document
