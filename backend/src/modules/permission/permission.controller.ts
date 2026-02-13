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
import { PermissionService } from './permission.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { Permission } from './entities/permission.entity';

@ApiTags('Permissions')
@Controller('permissions')
export class PermissionController {
    constructor(private readonly permissionService: PermissionService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new permission' })
    @ApiResponse({ status: 201, type: Permission })
    create(@Body() createPermissionDto: CreatePermissionDto) {
        return this.permissionService.create(createPermissionDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all permissions' })
    @ApiQuery({ name: 'tenantId', required: false })
    @ApiResponse({ status: 200, type: [Permission] })
    findAll(@Query('tenantId') tenantId?: string) {
        return this.permissionService.findAll(tenantId);
    }

    @Get(':tenantId/:id')
    @ApiOperation({ summary: 'Get permission by tenant and ID' })
    findOne(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.permissionService.findOne(tenantId, id);
    }

    @Patch(':tenantId/:id')
    @ApiOperation({ summary: 'Update a permission' })
    update(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updatePermissionDto: UpdatePermissionDto,
    ) {
        return this.permissionService.update(tenantId, id, updatePermissionDto);
    }

    @Delete(':tenantId/:id')
    @ApiOperation({ summary: 'Delete a permission' })
    remove(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.permissionService.remove(tenantId, id);
    }
}
