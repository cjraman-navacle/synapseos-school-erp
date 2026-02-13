import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { UserAuthorizationService } from './user-authorization.service';
import { PermissionLoaderService } from '../../common/services/permission-loader.service';
import { UserRole } from '../user-role/entities/user-role.entity';
import { Role } from '../role/entities/role.entity';
import { Permission } from '../permission/entities/permission.entity';
import { Menu } from '../menu/entities/menu.entity';

@Module({
    imports: [TypeOrmModule.forFeature([User, UserRole, Role, Permission, Menu])],
    controllers: [UserController],
    providers: [UserService, UserAuthorizationService, PermissionLoaderService],
    exports: [UserService, UserAuthorizationService, PermissionLoaderService],
})
export class UserModule { }

