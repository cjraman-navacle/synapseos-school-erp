import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    OneToMany,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    VersionColumn,
    BaseEntity as TypeOrmBaseEntity
} from 'typeorm';
import { Tenant } from '../../tenant/entities/tenant.entity';
import { Branch } from '../../branch/entities/branch.entity';
import { EnquiryStatus } from '../enums/enquiry-status.enum';
import { EnquiryStatusHistory } from './enquiry-status-history.entity';

@Entity('enquiries')
export class Enquiry extends TypeOrmBaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'tenant_id', type: 'uuid', nullable: true })
    tenantId: string;

    @ManyToOne(() => Tenant)
    @JoinColumn({ name: 'tenant_id' })
    tenant: Tenant;

    @Column({ name: 'branch_id', type: 'uuid', nullable: true })
    branchId: string;

    @ManyToOne(() => Branch)
    @JoinColumn({ name: 'branch_id' })
    branch: Branch;

    @Column({ name: 'enquiry_no', type: 'varchar', length: 255, nullable: true })
    enquiryNo: string;

    @Column({ name: 'parent_name', type: 'varchar', length: 255 })
    parentName: string;

    @Column({ name: 'parent_email', type: 'varchar', length: 255 })
    parentEmail: string;

    @Column({ name: 'parent_phone', type: 'varchar', length: 20 })
    parentPhone: string;

    @Column({ name: 'parent_alt_phone', type: 'varchar', length: 20, nullable: true })
    parentAltPhone: string;

    @Column({ name: 'parent_occupation', type: 'varchar', length: 255, nullable: true })
    parentOccupation: string;

    @Column({ name: 'parent_company', type: 'varchar', length: 255, nullable: true })
    parentCompany: string;

    @Column({ name: 'annual_income', type: 'varchar', length: 100, nullable: true })
    annualIncome: string;

    @Column({ name: 'has_sibling', type: 'boolean', default: false })
    hasSibling: boolean;

    @Column({ name: 'parent_address', type: 'text', nullable: true })
    parentAddress: string;

    @Column({ name: 'latitude', type: 'decimal', precision: 9, scale: 6, nullable: true })
    latitude: number;

    @Column({ name: 'longitude', type: 'decimal', precision: 9, scale: 6, nullable: true })
    longitude: number;

    @Column({ name: 'student_name', type: 'varchar', length: 255, nullable: true })
    studentName: string;

    @Column({ name: 'student_dob', type: 'date', nullable: true })
    studentDob: Date;

    @Column({ name: 'current_class', type: 'varchar', length: 50, nullable: true })
    currentClass: string;

    @Column({ name: 'applied_class', type: 'varchar', length: 50, nullable: true })
    appliedClass: string;

    @Column({ name: 'current_school', type: 'varchar', length: 255, nullable: true })
    currentSchool: string;

    @Column({ name: 'board_preference', type: 'varchar', length: 50, nullable: true })
    boardPreference: string;

    @Column({ name: 'decision_timeline', type: 'varchar', length: 100, nullable: true })
    decisionTimeline: string;

    @Column({ name: 'urgency_level', type: 'varchar', length: 50, nullable: true })
    urgencyLevel: string;

    @Column({ name: 'tour_requested', type: 'boolean', default: false })
    tourRequested: boolean;

    @Column({ name: 'enquiry_source', type: 'text', nullable: true })
    enquirySource: string;

    @Column({ name: 'interests', type: 'text', array: true, nullable: true })
    interests: string[];

    @Column({ name: 'transport_required', type: 'boolean', default: false })
    transportRequired: boolean;

    @Column({ name: 'nearest_stop', type: 'varchar', length: 255, nullable: true })
    nearestStop: string;

    @Column({ name: 'special_needs', type: 'text', nullable: true })
    specialNeeds: string;

    @Column({ name: 'medical_conditions', type: 'text', nullable: true })
    medicalConditions: string;

    @Column({ name: 'learning_difficulties', type: 'text', nullable: true })
    learningDifficulties: string;

    @Column({ name: 'previous_grades', type: 'text', nullable: true })
    previousGrades: string;

    @Column({ name: 'achievements', type: 'text', nullable: true })
    achievements: string;

    @Column({ name: 'awards', type: 'text', nullable: true })
    awards: string;

    @Column({ name: 'preferred_contact_time', type: 'varchar', length: 100, nullable: true })
    preferredContactTime: string;

    @Column({ name: 'preferred_language', type: 'varchar', length: 100, nullable: true })
    preferredLanguage: string;

    @Column({ name: 'whatsapp_updates', type: 'boolean', default: true })
    whatsappUpdates: boolean;

    @Column({ name: 'additional_info', type: 'text', nullable: true })
    additionalInfo: string;

    @Column({ name: 'how_did_you_hear', type: 'text', nullable: true })
    howDidYouHear: string;

    @Column({ name: 'referral_name', type: 'varchar', length: 255, nullable: true })
    referralName: string;

    @Column({ name: 'voice_language', type: 'varchar', length: 20, default: 'en-IN' })
    voiceLanguage: string;

    @Column({
        type: 'enum',
        enum: EnquiryStatus,
        default: EnquiryStatus.DRAFT,
    })
    status: EnquiryStatus;

    @Column({ name: 'assigned_to', type: 'uuid', nullable: true })
    assignedTo: string;

    @Column({ name: 'internal_notes', type: 'text', nullable: true })
    internalNotes: string;

    @OneToMany(() => EnquiryStatusHistory, (history) => history.enquiry)
    statusHistory: EnquiryStatusHistory[];

    // Audit columns manually added since we can't extend BaseEntity (which enforces tenant_id as PK)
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
