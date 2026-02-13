import {
    Entity,
    ManyToOne,
    JoinColumn,
    PrimaryColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Tenant } from '../../tenant/entities/tenant.entity';
import { Menu } from '../../menu/entities/menu.entity';
import { Permission } from '../../permission/entities/permission.entity';

@Entity('menu_permissions')
export class MenuPermission extends BaseEntity {
    @PrimaryColumn({ name: 'menu_id', type: 'uuid' })
    menuId: string;

    @PrimaryColumn({ name: 'permission_id', type: 'uuid' })
    permissionId: string;

    @ManyToOne(() => Tenant)
    @JoinColumn({ name: 'tenant_id' })
    tenant: Tenant;

    @ManyToOne(() => Menu, (menu) => menu.menuPermissions, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'menu_id' })
    menu: Menu;

    @ManyToOne(() => Permission, (permission) => permission.menuPermissions, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'permission_id' })
    permission: Permission;
}
