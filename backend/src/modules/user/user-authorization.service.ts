import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Role } from '../role/entities/role.entity';
import { Permission } from '../permission/entities/permission.entity';
import { Menu } from '../menu/entities/menu.entity';

export interface UserAuthorizationData {
    userId: string;
    tenantId: string;
    branchId: string | null;
    email: string;
    roles: {
        roleId: string;
        roleName: string;
    }[];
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

@Injectable()
export class UserAuthorizationService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        @InjectRepository(Role)
        private roleRepository: Repository<Role>,
        @InjectRepository(Permission)
        private permissionRepository: Repository<Permission>,
        @InjectRepository(Menu)
        private menuRepository: Repository<Menu>,
    ) { }

    /**
     * Fetch complete authorization data for a user to include in JWT token
     */
    async getUserAuthorizationData(
        tenantId: string,
        userId: string,
    ): Promise<UserAuthorizationData> {
        // Fetch user basic info
        const user = await this.userRepository.findOne({
            where: { tenantId, userId },
        });

        if (!user) {
            throw new Error('User not found');
        }

        // Fetch active roles
        const roles = await this.getActiveRoles(tenantId, userId);

        // Fetch permissions based on roles
        const permissions = await this.getPermissions(
            tenantId,
            roles.map((r) => r.roleId),
        );

        // Fetch menu permissions
        const menuPermissions = await this.getMenuPermissions(
            tenantId,
            permissions,
        );

        return {
            userId: user.userId,
            tenantId: user.tenantId,
            branchId: user.branchId,
            email: user.email,
            roles,
            permissions,
            menuPermissions,
        };
    }

    /**
     * Get active roles for a user
     * Query: SELECT r.role_id, r.role_name FROM user_roles ur JOIN roles r ON r.role_id = ur.role_id
     * WHERE ur.user_id = :userId AND (ur.valid_to IS NULL OR ur.valid_to >= CURRENT_DATE);
     */
    private async getActiveRoles(
        tenantId: string,
        userId: string,
    ): Promise<{ roleId: string; roleName: string }[]> {
        const query = `
            SELECT r.role_id as "roleId", r.role_name as "roleName"
            FROM user_roles ur
            JOIN roles r ON r.role_id = ur.role_id AND r.tenant_id = ur.tenant_id
            WHERE ur.user_id = $1
              AND ur.tenant_id = $2
              AND ur.deleted_at IS NULL
              AND r.deleted_at IS NULL
              AND (ur.valid_to IS NULL OR ur.valid_to >= CURRENT_DATE)
        `;

        const result = await this.roleRepository.query(query, [userId, tenantId]);
        return result;
    }

    /**
     * Get distinct permission codes for given role IDs
     * Query: SELECT DISTINCT p.permission_code FROM role_permissions rp
     * JOIN permissions p ON p.permission_id = rp.permission_id WHERE rp.role_id IN (:roleIds);
     */
    private async getPermissions(
        tenantId: string,
        roleIds: string[],
    ): Promise<string[]> {
        if (roleIds.length === 0) {
            return [];
        }

        const query = `
            SELECT DISTINCT p.permission_code as "permissionCode"
            FROM role_permissions rp
            JOIN permissions p ON p.permission_id = rp.permission_id AND p.tenant_id = rp.tenant_id
            WHERE rp.role_id = ANY($1::uuid[])
              AND rp.tenant_id = $2
              AND rp.deleted_at IS NULL
              AND p.deleted_at IS NULL
        `;

        const result = await this.permissionRepository.query(query, [
            roleIds,
            tenantId,
        ]);
        return result.map((row: any) => row.permissionCode);
    }

    /**
     * Get hierarchical authorized menu tree for the user
     */
    async getAuthorizedMenuTree(
        tenantId: string,
        userId: string,
    ): Promise<any[]> {
        // Fetch permissions for the user
        const roles = await this.getActiveRoles(tenantId, userId);
        const permissionCodes = await this.getPermissions(
            tenantId,
            roles.map((r) => r.roleId),
        );

        if (permissionCodes.length === 0) {
            return [];
        }

        // Fetch all authorized menus with full details
        const authorizedMenus = await this.getAuthorizedMenuDetails(
            tenantId,
            permissionCodes,
        );

        // Build the tree
        return this.buildMenuTree(authorizedMenus);
    }

    /**
     * Get authorized menu details including all metadata
     */
    private async getAuthorizedMenuDetails(
        tenantId: string,
        permissionCodes: string[],
    ): Promise<any[]> {
        const query = `
            SELECT 
                m.menu_id as "menuId",
                m.menu_code as "menuCode",
                m.menu_name as "menuName",
                m.route_path as "routePath",
                m.icon as "icon",
                m.display_order as "displayOrder",
                m.parent_menu_id as "parentMenuId",
                m.is_section as "isSection",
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
            GROUP BY m.menu_id, m.menu_code, m.menu_name, m.route_path, m.icon, m.display_order, m.parent_menu_id, m.is_section
            ORDER BY m.display_order
        `;

        const result = await this.menuRepository.query(query, [
            permissionCodes,
            tenantId,
        ]);

        return result.map((row: any) => {
            const permissions = row.permissions || [];
            const menuCodeUpper = row.menuCode.toUpperCase();

            const hasPermission = (action: string) => {
                return permissions.some((p: string) => {
                    const pUpper = p.toUpperCase();
                    return (
                        pUpper.includes(`_${menuCodeUpper}_${action}`) ||
                        pUpper.endsWith(`_${menuCodeUpper}_${action}`) ||
                        pUpper === `${menuCodeUpper}_${action}` ||
                        (pUpper.includes(`_${action}`) && pUpper.includes(menuCodeUpper))
                    );
                });
            };

            return {
                id: row.menuId,
                menuId: row.menuId,
                parentMenuId: row.parentMenuId,
                menuCode: row.menuCode,
                label: row.menuName,
                icon: row.icon,
                href: row.routePath,
                isSection: row.isSection,
                displayOrder: row.displayOrder,
                permissions: {
                    canView: true, // If it's in this list, they have at least one permission
                    canCreate: hasPermission('CREATE'),
                    canEdit: hasPermission('EDIT') || hasPermission('UPDATE'),
                    canDelete: hasPermission('DELETE'),
                },
            };
        });
    }

    /**
     * Helper to build recursive tree from flat menu list
     */
    private buildMenuTree(menus: any[], parentId: string | null = null): any[] {
        return menus
            .filter((m) => m.parentMenuId === parentId)
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((m) => {
                const item: any = {
                    label: m.label,
                    icon: m.icon,
                };

                if (m.isSection) {
                    item.isSection = true;
                }

                if (m.href) {
                    item.href = m.href;
                }

                // Metadata for frontend processing
                item.meta = {
                    menuId: m.menuId,
                    menuCode: m.menuCode,
                    permissions: m.permissions,
                };

                const children = this.buildMenuTree(menus, m.menuId);
                if (children.length > 0) {
                    item.children = children;
                }

                return item;
            });
    }

    /**
     * Get menu permissions based on user's permission codes
     * Backward compatibility or for internal use
     */
    async getMenuPermissions(
        tenantId: string,
        permissionCodes: string[],
    ): Promise<any[]> {
        return this.getAuthorizedMenuDetails(tenantId, permissionCodes);
    }
}
