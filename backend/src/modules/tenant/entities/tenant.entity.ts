import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity('tenants')
export class Tenant {
    @PrimaryGeneratedColumn('uuid')
    tenantId: string;

    @Column({ type: 'varchar', length: 50, unique: true })
    tenantCode: string;

    @Column({ type: 'varchar', length: 150 })
    tenantName: string;

    @Column({ type: 'varchar', length: 50, nullable: true })
    domain: string;

    @Column({ type: 'text', nullable: true })
    logoUrl: string;

    @Column({ type: 'timestamp with time zone', default: () => 'CURRENT_TIMESTAMP' })
    createdAt: Date;

    @Column({ type: 'timestamp with time zone', nullable: true })
    updatedAt: Date;

    @Column({ type: 'timestamp with time zone', nullable: true })
    deletedAt: Date;

    @Column({ type: 'uuid', nullable: true })
    createdBy: string;

    @Column({ type: 'uuid', nullable: true })
    updatedBy: string;

    @Column({ type: 'int', default: 0 })
    version: number;
}
