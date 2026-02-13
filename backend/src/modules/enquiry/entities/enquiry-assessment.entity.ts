import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToOne,
    JoinColumn,
    ManyToOne,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Enquiry } from './enquiry.entity';
import { Tenant } from '../../tenant/entities/tenant.entity';

@Entity('enquiry_assessments')
export class EnquiryAssessment extends BaseEntity {
    @PrimaryGeneratedColumn('uuid', { name: 'assessment_id' })
    assessmentId: string;

    @Column({ name: 'enquiry_id', type: 'uuid' })
    enquiryId: string;

    @OneToOne(() => Enquiry)
    @JoinColumn({ name: 'enquiry_id' })
    enquiry: Enquiry;

    @Column({ name: 'potential_rating', type: 'int', nullable: true })
    potentialRating: number;

    @Column({ name: 'age_eligibility', type: 'varchar', length: 50, nullable: true })
    ageEligibility: string;

    @Column({ name: 'academic_eligibility', type: 'varchar', length: 50, nullable: true })
    academicEligibility: string;

    @Column({ name: 'assessment_summary', type: 'text', nullable: true })
    assessmentSummary: string;

    @Column({ name: 'financial_fit', type: 'varchar', length: 100, nullable: true })
    financialFit: string;

    @Column({ name: 'negotiation_notes', type: 'text', nullable: true })
    negotiationNotes: string;

    @Column({ name: 'perception_fee_affordability', type: 'int', nullable: true })
    perceptionFeeAffordability: number;

    @Column({ name: 'perception_curriculum_methodology', type: 'int', nullable: true })
    perceptionCurriculumMethodology: number;

    @Column({ name: 'perception_infrastructure_facilities', type: 'int', nullable: true })
    perceptionInfrastructureFacilities: number;

    @Column({ name: 'parent_supportiveness_rating', type: 'int', nullable: true })
    parentSupportivenessRating: number;

    @Column({ name: 'student_academic_potential_rating', type: 'int', nullable: true })
    studentAcademicPotentialRating: number;

    @Column({ name: 'student_social_emotional_fit_rating', type: 'int', nullable: true })
    studentSocialEmotionalFitRating: number;

    @Column({ name: 'strategic_value_for_school', type: 'text', nullable: true })
    strategicValueForSchool: string;

    @Column({ name: 'strategic_brand_ambassador_potential', type: 'varchar', length: 100, nullable: true })
    strategicBrandAmbassadorPotential: string;

    @Column({ name: 'strategic_alumnus_sibling', type: 'varchar', length: 100, nullable: true })
    strategicAlumnusSibling: string;

    @Column({ name: 'overall_summary_notes', type: 'text', nullable: true })
    overallSummaryNotes: string;

    @Column({ name: 'admission_status', type: 'varchar', length: 50, default: 'PENDING' })
    admissionStatus: string;

    @Column({ name: 'rejection_reason', type: 'text', nullable: true })
    rejectionReason: string;

    @Column({ name: 'offer_made_date', type: 'date', nullable: true })
    offerMadeDate: Date;

    @Column({ name: 'enrollment_date', type: 'date', nullable: true })
    enrollmentDate: Date;

    @Column({ name: 'admission_number', type: 'varchar', length: 50, nullable: true })
    admissionNumber: string;

    @Column({ name: 'final_counsellor_name', type: 'varchar', length: 150, nullable: true })
    finalCounsellorName: string;

    @Column({ name: 'final_date', type: 'date', nullable: true })
    finalDate: Date;

    @ManyToOne(() => Tenant)
    @JoinColumn({ name: 'tenant_id' })
    tenant: Tenant;
}
