import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { Tenant } from './entities/tenant.entity';

@ApiTags('Tenants')
@Controller('tenants')
export class TenantController {
    constructor(private readonly tenantService: TenantService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new tenant' })
    @ApiResponse({ status: 201, type: Tenant })
    create(@Body() createTenantDto: CreateTenantDto) {
        return this.tenantService.create(createTenantDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all tenants' })
    @ApiResponse({ status: 200, type: [Tenant] })
    findAll() {
        return this.tenantService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get tenant by ID' })
    @ApiResponse({ status: 200, type: Tenant })
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.tenantService.findOne(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update a tenant' })
    @ApiResponse({ status: 200, type: Tenant })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateTenantDto: UpdateTenantDto,
    ) {
        return this.tenantService.update(id, updateTenantDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete a tenant' })
    @ApiResponse({ status: 204 })
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.tenantService.remove(id);
    }
}
