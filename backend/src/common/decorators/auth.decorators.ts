import { SetMetadata } from '@nestjs/common';

/**
 * Metadata keys for authorization decorators
 */
export const REQUIRE_PERMISSIONS_KEY = 'requirePermissions';
export const REQUIRE_ANY_PERMISSION_KEY = 'requireAnyPermission';
export const REQUIRE_ROLE_KEY = 'requireRole';
export const REQUIRE_MENU_ACCESS_KEY = 'requireMenuAccess';

/**
 * @RequirePermissions() Decorator
 * Requires user to have ALL specified permissions
 * Use with PermissionsGuard
 * 
 * @param permissions - Array of permission codes that user must have (AND logic)
 * 
 * @example
 * ```typescript
 * @Post()
 * @UseGuards(JwtAuthGuard, PermissionsGuard)
 * @RequirePermissions('ADMISSION_ENQUIRY_CREATE', 'ADMISSION_ENQUIRY_UPDATE')
 * createEnquiry(@Body() dto: CreateEnquiryDto) {
 *   // User must have BOTH permissions to access this endpoint
 *   return this.service.create(dto);
 * }
 * ```
 */
export const RequirePermissions = (...permissions: string[]) =>
    SetMetadata(REQUIRE_PERMISSIONS_KEY, permissions);

/**
 * @RequireAnyPermission() Decorator
 * Requires user to have AT LEAST ONE of the specified permissions
 * Use with AnyPermissionGuard
 * 
 * @param permissions - Array of permission codes (OR logic)
 * 
 * @example
 * ```typescript
 * @Patch(':id')
 * @UseGuards(JwtAuthGuard, AnyPermissionGuard)
 * @RequireAnyPermission('ADMISSION_FOLLOWUP_UPDATE', 'ADMISSION_FOLLOWUP_CLOSE')
 * updateFollowup(@Param('id') id: string, @Body() dto: UpdateFollowupDto) {
 *   // User needs either UPDATE or CLOSE permission
 *   return this.service.update(id, dto);
 * }
 * ```
 */
export const RequireAnyPermission = (...permissions: string[]) =>
    SetMetadata(REQUIRE_ANY_PERMISSION_KEY, permissions);

/**
 * @RequireRole() Decorator
 * Requires user to have at least one of the specified roles
 * Use with RoleGuard
 * 
 * @param roles - Array of role names
 * 
 * @example
 * ```typescript
 * @Get('admin-data')
 * @UseGuards(JwtAuthGuard, RoleGuard)
 * @RequireRole('ADMIN', 'SUPER_ADMIN')
 * getAdminData() {
 *   // Only users with Admin or Super Admin role can access
 *   return this.service.getAdminData();
 * }
 * ```
 */
export const RequireRole = (...roles: string[]) =>
    SetMetadata(REQUIRE_ROLE_KEY, roles);

/**
 * @RequireMenuAccess() Decorator
 * Requires user to have view access to specified menu codes
 * Use with MenuPermissionsGuard
 * 
 * @param menuCodes - Array of menu codes
 * 
 * @example
 * ```typescript
 * @Get('dashboard')
 * @UseGuards(JwtAuthGuard, MenuPermissionsGuard)
 * @RequireMenuAccess('DASHBOARD')
 * getDashboard() {
 *   // User must have view access to DASHBOARD menu
 *   return this.service.getDashboardData();
 * }
 * ```
 */
export const RequireMenuAccess = (...menuCodes: string[]) =>
    SetMetadata(REQUIRE_MENU_ACCESS_KEY, menuCodes);

/**
 * @Public() Decorator
 * Marks a route as public (bypasses authentication)
 * 
 * @example
 * ```typescript
 * @Get('health')
 * @Public()
 * healthCheck() {
 *   return { status: 'ok' };
 * }
 * ```
 */
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
