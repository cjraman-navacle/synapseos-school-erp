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
import { RoleService } from './role.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Role } from './entities/role.entity';

@ApiTags('Roles')
@Controller('roles')
export class RoleController {
    constructor(private readonly roleService: RoleService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new role' })
    @ApiResponse({ status: 201, type: Role })
    create(@Body() createRoleDto: CreateRoleDto) {
        return this.roleService.create(createRoleDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all roles' })
    @ApiQuery({ name: 'tenantId', required: false })
    @ApiResponse({ status: 200, type: [Role] })
    findAll(@Query('tenantId') tenantId?: string) {
        return this.roleService.findAll(tenantId);
    }

    @Get(':tenantId/:id')
    @ApiOperation({ summary: 'Get role by tenant and ID' })
    findOne(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.roleService.findOne(tenantId, id);
    }

    @Patch(':tenantId/:id')
    @ApiOperation({ summary: 'Update a role' })
    update(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateRoleDto: UpdateRoleDto,
    ) {
        return this.roleService.update(tenantId, id, updateRoleDto);
    }

    @Delete(':tenantId/:id')
    @ApiOperation({ summary: 'Delete a role' })
    remove(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.roleService.remove(tenantId, id);
    }
}
