/**
 * Common Decorators Export
 * Centralized export for all custom decorators
 */

// Context Extraction Decorators
export {
    CurrentUser,
    TenantId,
    BranchId,
    UserId,
    UserPermissions,
    UserMenuPermissions,
    UserRoles,
    UserEmail,
    AuthenticatedUser,
} from './context.decorators';

// Authorization Decorators
export {
    RequirePermissions,
    RequireAnyPermission,
    RequireRole,
    RequireMenuAccess,
    Public,
    REQUIRE_PERMISSIONS_KEY,
    REQUIRE_ANY_PERMISSION_KEY,
    REQUIRE_ROLE_KEY,
    REQUIRE_MENU_ACCESS_KEY,
    IS_PUBLIC_KEY,
} from './auth.decorators';
