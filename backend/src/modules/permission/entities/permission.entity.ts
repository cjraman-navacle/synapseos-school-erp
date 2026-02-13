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
import { RolePermission } from '../../role-permission/entities/role-permission.entity';
import { MenuPermission } from '../../menu-permission/entities/menu-permission.entity';

@Entity('permissions')
@Index('idx_permissions_tenant_code_active', ['tenantId', 'permissionCode'], {
    where: 'deleted_at IS NULL',
    unique: true,
})
export class Permission extends BaseEntity {
    @PrimaryGeneratedColumn('uuid', { name: 'permission_id' })
    permissionId: string;

    @Column({ name: 'permission_code', type: 'varchar', length: 100 })
    permissionCode: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @ManyToOne(() => Tenant)
    @JoinColumn({ name: 'tenant_id' })
    tenant: Tenant;

    @OneToMany(() => RolePermission, (rolePermission) => rolePermission.permission)
    rolePermissions: RolePermission[];

    @OneToMany(() => MenuPermission, (menuPermission) => menuPermission.permission)
    menuPermissions: MenuPermission[];
}
