import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';

/**
 * PermissionHashService
 * 
 * Generates hash of user permissions for change detection.
 * Used to detect when permissions have been updated and token needs refresh.
 */
@Injectable()
export class PermissionHashService {
    /**
     * Generate hash from permissions data
     * 
     * @param permissions - Array of permission codes
     * @param roles - Array of role objects
     * @param menuPermissions - Array of menu permission objects
     * @returns MD5 hash string
     */
    generateHash(
        permissions: string[],
        roles: { roleId: string; roleName: string }[],
        menuPermissions: any[],
    ): string {
        // Sort arrays for consistent hashing
        const sortedPermissions = [...permissions].sort();
        const sortedRoles = [...roles].sort((a, b) => a.roleId.localeCompare(b.roleId));
        const sortedMenus = [...menuPermissions].sort((a, b) =>
            a.menuCode.localeCompare(b.menuCode),
        );

        // Create deterministic string representation
        const dataString = JSON.stringify({
            permissions: sortedPermissions,
            roles: sortedRoles.map((r) => r.roleId),
            menus: sortedMenus.map((m) => ({
                code: m.menuCode,
                view: m.canView,
                create: m.canCreate,
                edit: m.canEdit,
                delete: m.canDelete,
            })),
        });

        // Generate MD5 hash (fast, sufficient for change detection)
        return createHash('md5').update(dataString).digest('hex').substring(0, 12);
    }

    /**
     * Verify if hash matches current permissions
     * 
     * @param hash - Hash to verify
     * @param permissions - Current permissions
     * @param roles - Current roles
     * @param menuPermissions - Current menu permissions
     * @returns true if hash matches
     */
    verifyHash(
        hash: string,
        permissions: string[],
        roles: { roleId: string; roleName: string }[],
        menuPermissions: any[],
    ): boolean {
        const currentHash = this.generateHash(permissions, roles, menuPermissions);
        return hash === currentHash;
    }

    /**
     * Generate hash from user ID and tenant ID
     * Used as cache key
     * 
     * @param userId - User ID
     * @param tenantId - Tenant ID
     * @returns Cache key
     */
    generateCacheKey(userId: string, tenantId: string): string {
        return `permissions:${tenantId}:${userId}`;
    }
}
