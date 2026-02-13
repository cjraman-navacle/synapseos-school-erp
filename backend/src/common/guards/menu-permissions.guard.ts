import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRE_MENU_ACCESS_KEY } from '../decorators/auth.decorators';

/**
 * MenuPermissionsGuard
 * Validates that the authenticated user has view access to specified menu codes
 * 
 * Usage:
 * @UseGuards(JwtAuthGuard, MenuPermissionsGuard)
 * @RequireMenuAccess('DASHBOARD', 'ENQUIRIES')
 * 
 * This guard checks if the user has canView=true for ALL specified menu codes
 */
@Injectable()
export class MenuPermissionsGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredMenuCodes = this.reflector.getAllAndOverride<string[]>(
            REQUIRE_MENU_ACCESS_KEY,
            [context.getHandler(), context.getClass()],
        );

        // If no menu codes are required, allow access
        if (!requiredMenuCodes || requiredMenuCodes.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || !user.menuPermissions) {
            throw new ForbiddenException('User not authenticated or menu permissions not found');
        }

        // Check if user has view access to all required menus
        const missingMenuAccess: string[] = [];

        for (const requiredMenuCode of requiredMenuCodes) {
            const menuPermission = user.menuPermissions.find(
                (mp: any) => mp.menuCode.toUpperCase() === requiredMenuCode.toUpperCase(),
            );

            if (!menuPermission || !menuPermission.canView) {
                missingMenuAccess.push(requiredMenuCode);
            }
        }

        if (missingMenuAccess.length > 0) {
            throw new ForbiddenException(
                `Access denied. Missing view access to menus: ${missingMenuAccess.join(', ')}`,
            );
        }

        return true;
    }
}

/**
 * MenuActionGuard
 * Advanced guard that checks specific CRUD actions on menus
 * 
 * Usage with custom metadata:
 * @SetMetadata('menuAction', { menuCode: 'ENQUIRIES', action: 'create' })
 * @UseGuards(JwtAuthGuard, MenuActionGuard)
 */
@Injectable()
export class MenuActionGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const menuAction = this.reflector.getAllAndOverride<{
            menuCode: string;
            action: 'view' | 'create' | 'edit' | 'delete';
        }>('menuAction', [context.getHandler(), context.getClass()]);

        if (!menuAction) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        if (!user || !user.menuPermissions) {
            throw new ForbiddenException('User not authenticated or menu permissions not found');
        }

        const menuPermission = user.menuPermissions.find(
            (mp: any) => mp.menuCode.toUpperCase() === menuAction.menuCode.toUpperCase(),
        );

        if (!menuPermission) {
            throw new ForbiddenException(
                `Access denied. No permissions found for menu: ${menuAction.menuCode}`,
            );
        }

        // Check specific action
        const actionMap = {
            view: menuPermission.canView,
            create: menuPermission.canCreate,
            edit: menuPermission.canEdit,
            delete: menuPermission.canDelete,
        };

        if (!actionMap[menuAction.action]) {
            throw new ForbiddenException(
                `Access denied. Cannot ${menuAction.action} on menu: ${menuAction.menuCode}`,
            );
        }

        return true;
    }
}
