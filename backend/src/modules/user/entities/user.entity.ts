import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    JoinColumn,
    Index,
    ManyToMany,
    JoinTable,
} from 'typeorm';

import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../../common/entities/base.entity';
import { RecordStatus } from '../../../common/enums/record-status.enum';
import { Tenant } from '../../tenant/entities/tenant.entity';
import { Branch } from '../../branch/entities/branch.entity';
import { UserRole } from '../../user-role/entities/user-role.entity';
import { Role } from '../../role/entities/role.entity';

@Entity('users')
@Index('idx_users_tenant_active', ['tenantId', 'status'], { where: 'deleted_at IS NULL' })
@Index('idx_users_tenant_email', ['tenantId', 'email'], { where: 'deleted_at IS NULL' })
export class User extends BaseEntity {
    @PrimaryGeneratedColumn('uuid', { name: 'user_id' })
    userId: string;

    @Column({ name: 'username', type: 'varchar', length: 100 })
    username: string;

    @Column({ name: 'email', type: 'varchar', length: 150 })
    email: string;

    @Column({ name: 'password_hash', type: 'text' })
    @Exclude()
    passwordHash: string;

    @Column({
        name: 'status',
        type: 'enum',
        enum: RecordStatus,
        default: RecordStatus.ACTIVE,
    })
    status: RecordStatus;

    @Column({ name: 'first_name', type: 'varchar', length: 100, nullable: true })
    firstName: string;

    @Column({ name: 'last_name', type: 'varchar', length: 100, nullable: true })
    lastName: string;

    @Column({ name: 'phone', type: 'varchar', length: 20, nullable: true })
    phone: string;

    @Column({ name: 'profile_photo_url', type: 'varchar', length: 500, nullable: true })
    profilePhotoUrl: string;

    @Column({ name: 'branch_id', type: 'uuid', nullable: true })
    branchId: string;

    @Column({ name: 'refresh_token', type: 'text', nullable: true })
    @Exclude()
    refreshToken: string;

    @ManyToOne(() => Tenant)
    @JoinColumn({ name: 'tenant_id' })
    tenant: Tenant;

    @ManyToOne(() => Branch, { nullable: true })
    @JoinColumn({ name: 'branch_id' })
    branch: Branch;

    @OneToMany(() => UserRole, (userRole) => userRole.user)
    userRoles: UserRole[];

    @ManyToMany(() => Role)
    @JoinTable({
        name: 'user_roles',
        joinColumn: { name: 'user_id', referencedColumnName: 'userId' },
        inverseJoinColumn: { name: 'role_id', referencedColumnName: 'roleId' },
    })
    roles: Role[];
}

