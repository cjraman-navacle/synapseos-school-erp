import { Injectable, ForbiddenException } from '@nestjs/common';
import { RequestContextService } from '../services/request-context.service';

/**
 * Example Service demonstrating RequestContextService usage
 * 
 * This service shows how to access user context across the application
 * without explicitly passing user data through function parameters.
 */
@Injectable()
export class ContextExampleService {
    constructor(private readonly context: RequestContextService) { }

    // =========================================================================
    // BASIC CONTEXT ACCESS
    // =========================================================================

    /**
     * Example 1: Get current user's tenant ID
     */
    async getUserTenantData() {
        const tenantId = this.context.getTenantId();
        const userId = this.context.getUserId();

        // Use context in database queries
        return {
            message: 'Fetching data for current user',
            tenantId,
            userId,
            // In real service: await this.repository.find({ tenantId, userId })
        };
    }

    /**
     * Example 2: Get user with branch filtering
     */
    async getBranchSpecificData() {
        const tenantId = this.context.getTenantId();
        const branchId = this.context.getBranchId();

        if (!branchId) {
            return { message: 'User not assigned to any branch' };
        }

        return {
            message: 'Fetching branch-specific data',
            tenantId,
            branchId,
            // In real service: await this.repository.find({ tenantId, branchId })
        };
    }

    /**
     * Example 3: Get all context data
     */
    async getCurrentContext() {
        return {
            message: 'Current request context',
            context: this.context.getAll(),
        };
    }

    // =========================================================================
    // PERMISSION CHECKING
    // =========================================================================

    /**
     * Example 4: Check permission before action
     */
    async createEnquiry(data: any) {
        // Check permission using context
        if (!this.context.hasPermission('ADMISSION_ENQUIRY_CREATE')) {
            throw new ForbiddenException('Missing ADMISSION_ENQUIRY_CREATE permission');
        }

        const userId = this.context.getUserId();
        const tenantId = this.context.getTenantId();

        return {
            message: 'Enquiry created',
            createdBy: userId,
            tenantId,
            data,
        };
    }

    /**
     * Example 5: Check multiple permissions
     */
    async approveEnquiry(enquiryId: string) {
        // Check if user has all required permissions
        if (!this.context.hasAllPermissions('ADMISSION_ENQUIRY_UPDATE', 'ADMISSION_ENQUIRY_APPROVE')) {
            throw new ForbiddenException('Missing required permissions for approval');
        }

        const userId = this.context.getUserId();

        return {
            message: 'Enquiry approved',
            enquiryId,
            approvedBy: userId,
        };
    }

    /**
     * Example 6: Check any permission (OR logic)
     */
    async updateFollowup(followupId: string, data: any) {
        // User needs either UPDATE or CLOSE permission
        if (!this.context.hasAnyPermission('ADMISSION_FOLLOWUP_UPDATE', 'ADMISSION_FOLLOWUP_CLOSE')) {
            throw new ForbiddenException('Missing required permissions');
        }

        const userId = this.context.getUserId();

        return {
            message: 'Followup updated',
            followupId,
            updatedBy: userId,
            data,
        };
    }

    // =========================================================================
    // ROLE CHECKING
    // =========================================================================

    /**
     * Example 7: Role-based logic
     */
    async getCounsellorDashboard() {
        if (!this.context.hasRole('COUNSELLOR')) {
            throw new ForbiddenException('Only counsellors can access this dashboard');
        }

        const userId = this.context.getUserId();
        const roles = this.context.getRoles();

        return {
            message: 'Counsellor dashboard data',
            userId,
            roles: roles.map((r) => r.roleName),
        };
    }

    /**
     * Example 8: Multiple role check
     */
    async getTeachingStaffData() {
        if (!this.context.hasAnyRole('TEACHER', 'COUNSELLOR')) {
            throw new ForbiddenException('Access restricted to teaching staff');
        }

        return {
            message: 'Teaching staff data',
            userRoles: this.context.getRoles(),
        };
    }

    // =========================================================================
    // MENU ACCESS CHECKING
    // =========================================================================

    /**
     * Example 9: Check menu access
     */
    async getDashboardData() {
        if (!this.context.hasMenuAccess('DASHBOARD', 'view')) {
            throw new ForbiddenException('No access to dashboard');
        }

        return {
            message: 'Dashboard data',
            userId: this.context.getUserId(),
        };
    }

    /**
     * Example 10: Check menu CRUD action
     */
    async createAssessment(data: any) {
        if (!this.context.hasMenuAccess('ASSESSMENTS', 'create')) {
            throw new ForbiddenException('Cannot create assessments');
        }

        const userId = this.context.getUserId();
        const tenantId = this.context.getTenantId();

        return {
            message: 'Assessment created',
            createdBy: userId,
            tenantId,
            data,
        };
    }

    // =========================================================================
    // AUDIT LOGGING
    // =========================================================================

    /**
     * Example 11: Audit logging with context
     */
    async performCriticalAction(action: string, data: any) {
        const context = this.context.getAll();

        // Log action with full context
        const auditLog = {
            action,
            performedBy: context.email,
            userId: context.userId,
            tenantId: context.tenantId,
            branchId: context.branchId,
            timestamp: context.timestamp,
            requestId: context.requestId,
            path: context.path,
            method: context.method,
            data,
        };

        console.log('Audit Log:', auditLog);

        return {
            message: 'Action performed and logged',
            auditLog,
        };
    }

    // =========================================================================
    // CONDITIONAL LOGIC BASED ON CONTEXT
    // =========================================================================

    /**
     * Example 12: Different logic based on role
     */
    async getEnquiries() {
        const tenantId = this.context.getTenantId();
        const userId = this.context.getUserId();
        const isAdmin = this.context.hasRole('ADMIN');
        const isCounsellor = this.context.hasRole('COUNSELLOR');

        if (isAdmin) {
            // Admins see all enquiries
            return {
                message: 'All enquiries (admin view)',
                tenantId,
                filter: 'all',
            };
        } else if (isCounsellor) {
            // Counsellors see only their enquiries
            return {
                message: 'My enquiries (counsellor view)',
                tenantId,
                userId,
                filter: 'assigned_to_me',
            };
        } else {
            throw new ForbiddenException('No access to enquiries');
        }
    }

    /**
     * Example 13: Branch-specific filtering
     */
    async getStudents() {
        const tenantId = this.context.getTenantId();
        const branchId = this.context.getBranchId();
        const hasAllBranchesAccess = this.context.hasPermission('STUDENT_ALL_BRANCHES_VIEW');

        if (hasAllBranchesAccess) {
            // Can see students from all branches
            return {
                message: 'Students from all branches',
                tenantId,
                filter: 'all_branches',
            };
        } else if (branchId) {
            // Can see only students from assigned branch
            return {
                message: 'Students from my branch',
                tenantId,
                branchId,
                filter: 'my_branch',
            };
        } else {
            throw new ForbiddenException('No branch access');
        }
    }

    // =========================================================================
    // UTILITY METHODS
    // =========================================================================

    /**
     * Example 14: Check authentication status
     */
    async checkAuth() {
        return {
            isAuthenticated: this.context.isAuthenticated(),
            userId: this.context.getUserIdOrNull(),
            tenantId: this.context.getTenantIdOrNull(),
        };
    }

    /**
     * Example 15: Get user capabilities
     */
    async getUserCapabilities() {
        return {
            userId: this.context.getUserId(),
            email: this.context.getEmail(),
            roles: this.context.getRoles().map((r) => r.roleName),
            permissionsCount: this.context.getPermissions().length,
            accessibleMenus: this.context
                .getMenuPermissions()
                .filter((m) => m.canView)
                .map((m) => m.menuCode),
        };
    }
}
