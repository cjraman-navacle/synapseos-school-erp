/**
 * JWT Payload Interface
 * Defines the structure of data included in JWT access tokens
 */
export interface JwtPayload {
    /** User ID (also available as 'sub' for JWT standard compliance) */
    sub: string;
    userId: string;
    tenantId: string;
    branchId: string | null;
    email: string;
    roles: {
        roleId: string;
        roleName: string;
    }[];
    /** Flattened array of permission codes (e.g., ['user.create', 'user.read', 'student.update']) */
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

/**
 * JWT Refresh Token Payload Interface
 * Minimal payload for refresh tokens
 */
export interface JwtRefreshPayload {
    sub: string;
    tenantId: string;
    email: string;
}
