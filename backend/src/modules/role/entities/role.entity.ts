import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    JoinColumn,
    Index,
    ManyToMany,
} from 'typeorm';

import { BaseEntity } from '../../../common/entities/base.entity';
import { Tenant } from '../../tenant/entities/tenant.entity';
import { RolePermission } from '../../role-permission/entities/role-permission.entity';
import { UserRole } from '../../user-role/entities/user-role.entity';
import { User } from '../../user/entities/user.entity';


@Entity('roles')
@Index('idx_roles_tenant_code', ['tenantId', 'roleCode'], { where: 'deleted_at IS NULL' })
export class Role extends BaseEntity {
    @PrimaryGeneratedColumn('uuid', { name: 'role_id' })
    roleId: string;

    @Column({ name: 'role_code', type: 'varchar', length: 50 })
    roleCode: string;

    @Column({ name: 'role_name', type: 'varchar', length: 100 })
    roleName: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @ManyToOne(() => Tenant)
    @JoinColumn({ name: 'tenant_id' })
    tenant: Tenant;

    @OneToMany(() => RolePermission, (rolePermission) => rolePermission.role)
    rolePermissions: RolePermission[];

    @OneToMany(() => UserRole, (userRole) => userRole.role)
    userRoles: UserRole[];

    @ManyToMany(() => User, (user) => user.roles)
    users: User[];
}

