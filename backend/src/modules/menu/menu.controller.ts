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
import { MenuService } from './menu.service';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { Menu } from './entities/menu.entity';

@ApiTags('Menus')
@Controller('menus')
export class MenuController {
    constructor(private readonly menuService: MenuService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new menu' })
    @ApiResponse({ status: 201, type: Menu })
    create(@Body() createMenuDto: CreateMenuDto) {
        return this.menuService.create(createMenuDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all menus' })
    @ApiQuery({ name: 'tenantId', required: false })
    @ApiResponse({ status: 200, type: [Menu] })
    findAll(@Query('tenantId') tenantId?: string) {
        return this.menuService.findAll(tenantId);
    }

    @Get('tree')
    @ApiOperation({ summary: 'Get hierarchical menu tree' })
    @ApiQuery({ name: 'tenantId', required: true })
    getTree(@Query('tenantId', ParseUUIDPipe) tenantId: string) {
        return this.menuService.getTree(tenantId);
    }

    @Get(':tenantId/:id')
    @ApiOperation({ summary: 'Get menu by tenant and ID' })
    findOne(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.menuService.findOne(tenantId, id);
    }

    @Patch(':tenantId/:id')
    @ApiOperation({ summary: 'Update a menu' })
    update(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateMenuDto: UpdateMenuDto,
    ) {
        return this.menuService.update(tenantId, id, updateMenuDto);
    }

    @Delete(':tenantId/:id')
    @ApiOperation({ summary: 'Delete a menu' })
    remove(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.menuService.remove(tenantId, id);
    }
}
