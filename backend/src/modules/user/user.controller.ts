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
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from './dto/pagination.dto';
import { User } from './entities/user.entity';

@ApiTags('Users')
@Controller('users')
export class UserController {
    constructor(private readonly userService: UserService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new user' })
    @ApiResponse({ status: 201, type: User })
    create(@Body() createUserDto: CreateUserDto) {
        return this.userService.create(createUserDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all users' })
    @ApiQuery({ name: 'tenantId', required: false })
    findAll(@Query() paginationDto: PaginationDto, @Query('tenantId') tenantId?: string) {
        return this.userService.findAll(paginationDto, tenantId);
    }

    @Get(':tenantId/:id')
    @ApiOperation({ summary: 'Get user by tenant and ID' })
    findOne(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.userService.findOne(tenantId, id);
    }

    @Patch(':tenantId/:id')
    @ApiOperation({ summary: 'Update a user' })
    update(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateUserDto: UpdateUserDto,
    ) {
        return this.userService.update(tenantId, id, updateUserDto);
    }

    @Delete(':tenantId/:id')
    @ApiOperation({ summary: 'Delete a user' })
    remove(
        @Param('tenantId', ParseUUIDPipe) tenantId: string,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.userService.remove(tenantId, id);
    }
}
