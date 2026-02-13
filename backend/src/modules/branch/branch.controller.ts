import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { BranchService } from './branch.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';
import { Branch } from './entities/branch.entity';

@ApiTags('Branches')
@Controller('branches')
export class BranchController {
    constructor(private readonly branchService: BranchService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new branch' })
    @ApiResponse({ status: 201, type: Branch })
    create(@Body() createBranchDto: CreateBranchDto) {
        return this.branchService.create(createBranchDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all branches (optional filter by tenant)' })
    @ApiQuery({ name: 'tenantId', required: false, type: String })
    @ApiResponse({ status: 200, type: [Branch] })
    findAll(@Query('tenantId') tenantId?: string) {
        return this.branchService.findAll(tenantId);
    }

    @Get(':tenantId/:branchId')
    @ApiOperation({ summary: 'Get branch by tenant and branch ID' })
    @ApiResponse({ status: 200, type: Branch })
    findOne(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('branchId', ParseUUIDPipe) branchId: string,
    ) {
        return this.branchService.findOne(tenantId, branchId);
    }

    @Patch(':tenantId/:branchId')
    @ApiOperation({ summary: 'Update a branch' })
    @ApiResponse({ status: 200, type: Branch })
    update(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('branchId', ParseUUIDPipe) branchId: string,
        @Body() updateBranchDto: UpdateBranchDto,
    ) {
        return this.branchService.update(tenantId, branchId, updateBranchDto);
    }

    @Delete(':tenantId/:branchId')
    @ApiOperation({ summary: 'Delete a branch' })
    @ApiResponse({ status: 204 })
    remove(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('branchId', ParseUUIDPipe) branchId: string,
    ) {
        return this.branchService.remove(tenantId, branchId);
    }
}
