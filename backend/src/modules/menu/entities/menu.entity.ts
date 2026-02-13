import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    JoinColumn,
    Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Tenant } from '../../tenant/entities/tenant.entity';
import { Branch } from '../../branch/entities/branch.entity';
import { MenuPermission } from '../../menu-permission/entities/menu-permission.entity';

@Entity('menus')
@Index('idx_menus_tenant_parent_active', ['tenantId', 'parentMenuId'], {
    where: 'is_active = true AND deleted_at IS NULL',
})
export class Menu extends BaseEntity {
    @PrimaryGeneratedColumn('uuid', { name: 'menu_id' })
    menuId: string;

    @Column({ name: 'parent_menu_id', type: 'uuid', nullable: true })
    parentMenuId: string;

    @Column({ name: 'menu_code', type: 'varchar', length: 100 })
    menuCode: string;

    @Column({ name: 'menu_name', type: 'varchar', length: 150 })
    menuName: string;

    @Column({ name: 'route_path', type: 'varchar', length: 200, nullable: true })
    routePath: string;

    @Column({ name: 'icon', type: 'varchar', length: 100, nullable: true })
    icon: string;

    @Column({ name: 'display_order', type: 'int', default: 0 })
    displayOrder: number;

    @Column({ name: 'is_section', type: 'boolean', default: false })
    isSection: boolean;

    @Column({ name: 'is_active', type: 'boolean', default: true })
    isActive: boolean;

    @Column({ name: 'branch_id', type: 'uuid', nullable: true })
    branchId: string;

    @ManyToOne(() => Tenant)
    @JoinColumn({ name: 'tenant_id' })
    tenant: Tenant;

    @ManyToOne(() => Menu, { nullable: true, onDelete: 'SET NULL' })
    @JoinColumn({ name: 'parent_menu_id' })
    parentMenu: Menu;

    @OneToMany(() => Menu, (menu) => menu.parentMenu)
    childMenus: Menu[];

    @ManyToOne(() => Branch, { nullable: true })
    @JoinColumn({ name: 'branch_id' })
    branch: Branch;

    @OneToMany(() => MenuPermission, (menuPermission) => menuPermission.menu)
    menuPermissions: MenuPermission[];
}
