import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Tenant } from '../../tenant/entities/tenant.entity';

@Entity('branches')
export class Branch extends BaseEntity {
    @PrimaryGeneratedColumn('uuid', { name: 'branch_id' })
    branchId: string;

    @Column({ name: 'branch_code', type: 'varchar', length: 50 })
    branchCode: string;

    @Column({ name: 'branch_name', type: 'varchar', length: 150 })
    branchName: string;

    @ManyToOne(() => Tenant)
    @JoinColumn({ name: 'tenant_id' })
    tenant: Tenant;
}
