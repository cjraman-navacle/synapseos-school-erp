import { Controller, Get, Post, Body, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../modules/auth/guards/jwt-auth.guard';
import { RequestContextInterceptor } from '../interceptors/request-context.interceptor';
import { ContextExampleService } from './context-example.service';

/**
 * Example Controller demonstrating RequestContextService usage
 * 
 * Notice: No need to inject user data via decorators!
 * The context service automatically has access to user data.
 */
@ApiTags('Examples - Request Context')
@Controller('examples/context')
@UseGuards(JwtAuthGuard)
@UseInterceptors(RequestContextInterceptor)
@ApiBearerAuth()
export class ContextExampleController {
    constructor(private readonly service: ContextExampleService) { }

    /**
     * Example 1: Basic context access
     * No @CurrentUser() or @TenantId() decorators needed!
     */
    @Get('user-data')
    @ApiOperation({ summary: 'Get user data from context - no decorators needed!' })
    async getUserData() {
        return this.service.getUserTenantData();
    }

    /**
     * Example 2: Branch-specific data
     */
    @Get('branch-data')
    @ApiOperation({ summary: 'Get branch-specific data from context' })
    async getBranchData() {
        return this.service.getBranchSpecificData();
    }

    /**
     * Example 3: Get full context
     */
    @Get('context')
    @ApiOperation({ summary: 'Get complete request context' })
    async getContext() {
        return this.service.getCurrentContext();
    }

    /**
     * Example 4: Permission check in service
     */
    @Post('enquiry')
    @ApiOperation({ summary: 'Create enquiry - permission checked in service' })
    async createEnquiry(@Body() data: any) {
        return this.service.createEnquiry(data);
    }

    /**
     * Example 5: Multiple permission check
     */
    @Post('enquiry/:id/approve')
    @ApiOperation({ summary: 'Approve enquiry - multiple permissions checked' })
    async approveEnquiry() {
        return this.service.approveEnquiry('enquiry-123');
    }

    /**
     * Example 6: Role-based access
     */
    @Get('counsellor-dashboard')
    @ApiOperation({ summary: 'Counsellor dashboard - role checked in service' })
    async getCounsellorDashboard() {
        return this.service.getCounsellorDashboard();
    }

    /**
     * Example 7: Menu access check
     */
    @Get('dashboard')
    @ApiOperation({ summary: 'Dashboard - menu access checked in service' })
    async getDashboard() {
        return this.service.getDashboardData();
    }

    /**
     * Example 8: Audit logging
     */
    @Post('critical-action')
    @ApiOperation({ summary: 'Critical action with audit logging' })
    async performCriticalAction(@Body() data: any) {
        return this.service.performCriticalAction('CRITICAL_ACTION', data);
    }

    /**
     * Example 9: Conditional logic based on role
     */
    @Get('enquiries')
    @ApiOperation({ summary: 'Get enquiries - different data based on role' })
    async getEnquiries() {
        return this.service.getEnquiries();
    }

    /**
     * Example 10: User capabilities
     */
    @Get('capabilities')
    @ApiOperation({ summary: 'Get current user capabilities' })
    async getCapabilities() {
        return this.service.getUserCapabilities();
    }
}
