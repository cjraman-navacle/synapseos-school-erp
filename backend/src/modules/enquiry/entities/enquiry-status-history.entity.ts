import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    VersionColumn,
    BaseEntity as TypeOrmBaseEntity
} from 'typeorm';
import { Enquiry } from './enquiry.entity';
import { EnquiryStatus } from '../enums/enquiry-status.enum';

@Entity('enquiry_status_history')
export class EnquiryStatusHistory extends TypeOrmBaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'enquiry_id', type: 'uuid' })
    enquiryId: string;

    @ManyToOne(() => Enquiry, (enquiry) => enquiry.statusHistory, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'enquiry_id' })
    enquiry: Enquiry;

    @Column({
        name: 'from_status',
        type: 'enum',
        enum: EnquiryStatus,
        nullable: true,
    })
    fromStatus: EnquiryStatus;

    @Column({
        name: 'to_status',
        type: 'enum',
        enum: EnquiryStatus,
    })
    toStatus: EnquiryStatus;

    @Column({ name: 'remarks', type: 'text', nullable: true })
    remarks: string;

    @Column({ name: 'changed_by', type: 'varchar', length: 255, nullable: true })
    changedBy: string;

    // Audit columns manually added
    @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone', nullable: true })
    updatedAt: Date;

    @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp with time zone', nullable: true })
    deletedAt: Date;

    @Column({ name: 'created_by', type: 'uuid', nullable: true })
    createdBy: string;

    @Column({ name: 'updated_by', type: 'uuid', nullable: true })
    updatedBy: string;

    @VersionColumn({ default: 0 })
    version: number;
}
