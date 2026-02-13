import {
    Entity,
    Column,
    ManyToOne,
    JoinColumn,
    PrimaryColumn,
    Index,
    Check,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Tenant } from '../../tenant/entities/tenant.entity';
import { User } from '../../user/entities/user.entity';
import { Role } from '../../role/entities/role.entity';

@Entity('user_roles')
@Index('idx_user_roles_tenant_user_active', ['tenantId', 'userId'], {
    where: 'deleted_at IS NULL AND (valid_to IS NULL OR valid_to >= CURRENT_DATE)',
})
@Check('chk_valid_period', 'valid_to IS NULL OR valid_to > valid_from')
export class UserRole extends BaseEntity {
    @PrimaryColumn({ name: 'user_id', type: 'uuid' })
    userId: string;

    @PrimaryColumn({ name: 'role_id', type: 'uuid' })
    roleId: string;

    @PrimaryColumn({ name: 'valid_from', type: 'date' })
    validFrom: Date;

    @Column({ name: 'valid_to', type: 'date', nullable: true })
    validTo: Date;

    @ManyToOne(() => Tenant)
    @JoinColumn({ name: 'tenant_id' })
    tenant: Tenant;

    @ManyToOne(() => User, (user) => user.userRoles, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @ManyToOne(() => Role, (role) => role.userRoles, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'role_id' })
    role: Role;
}
