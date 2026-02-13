-- =============================================================================
-- Permission Seeding Script
-- Naming Convention: MODULE_ENTITY_ACTION (e.g., ADMISSION_ENQUIRY_CREATE)
-- =============================================================================

DO $$
DECLARE
    v_tenant_id UUID := '2a3b840f-4887-4b6e-88d1-c89576db4a46';
    v_created_by UUID := '34a87bc7-f91f-4e04-b35f-38fe33fcd114';
BEGIN
    -- =============================================================================
    -- USER MANAGEMENT MODULE PERMISSIONS
    -- =============================================================================
    INSERT INTO permissions (tenant_id, permission_code, description, created_by, created_at)
    VALUES
        (v_tenant_id, 'USER_MANAGEMENT_CREATE', 'Create new users', v_created_by, NOW()),
        (v_tenant_id, 'USER_MANAGEMENT_READ', 'View user details', v_created_by, NOW()),
        (v_tenant_id, 'USER_MANAGEMENT_UPDATE', 'Update user information', v_created_by, NOW()),
        (v_tenant_id, 'USER_MANAGEMENT_DELETE', 'Delete users', v_created_by, NOW()),
        (v_tenant_id, 'USER_MANAGEMENT_EXPORT', 'Export user data', v_created_by, NOW())
    ON CONFLICT (tenant_id, permission_code) DO UPDATE
    SET description = EXCLUDED.description,
        updated_by = EXCLUDED.created_by,
        updated_at = NOW();

    -- =============================================================================
    -- ADMISSION MODULE PERMISSIONS
    -- =============================================================================
    
    -- Enquiry Permissions
    INSERT INTO permissions (tenant_id, permission_code, description, created_by, created_at)
    VALUES
        (v_tenant_id, 'ADMISSION_ENQUIRY_CREATE', 'Create new enquiries', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_ENQUIRY_READ', 'View enquiry details', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_ENQUIRY_UPDATE', 'Update enquiry information', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_ENQUIRY_DELETE', 'Delete enquiries', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_ENQUIRY_EXPORT', 'Export enquiry data', v_created_by, NOW())
    ON CONFLICT (tenant_id, permission_code) DO UPDATE
    SET description = EXCLUDED.description,
        updated_by = EXCLUDED.created_by,
        updated_at = NOW();

    -- Follow-up Permissions
    INSERT INTO permissions (tenant_id, permission_code, description, created_by, created_at)
    VALUES
        (v_tenant_id, 'ADMISSION_FOLLOWUP_CREATE', 'Create follow-up records', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_FOLLOWUP_READ', 'View follow-up records', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_FOLLOWUP_UPDATE', 'Update follow-up records', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_FOLLOWUP_DELETE', 'Delete follow-up records', v_created_by, NOW())
    ON CONFLICT (tenant_id, permission_code) DO UPDATE
    SET description = EXCLUDED.description,
        updated_by = EXCLUDED.created_by,
        updated_at = NOW();

    -- Assessment Permissions
    INSERT INTO permissions (tenant_id, permission_code, description, created_by, created_at)
    VALUES
        (v_tenant_id, 'ADMISSION_ASSESSMENT_CREATE', 'Create assessments', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_ASSESSMENT_READ', 'View assessment details', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_ASSESSMENT_UPDATE', 'Update assessment information', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_ASSESSMENT_DELETE', 'Delete assessments', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_ASSESSMENT_APPROVE', 'Approve assessments', v_created_by, NOW())
    ON CONFLICT (tenant_id, permission_code) DO UPDATE
    SET description = EXCLUDED.description,
        updated_by = EXCLUDED.created_by,
        updated_at = NOW();

    -- Campus Tour Permissions
    INSERT INTO permissions (tenant_id, permission_code, description, created_by, created_at)
    VALUES
        (v_tenant_id, 'ADMISSION_CAMPUSTOUR_CREATE', 'Schedule campus tours', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_CAMPUSTOUR_READ', 'View campus tour schedules', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_CAMPUSTOUR_UPDATE', 'Update campus tour details', v_created_by, NOW()),
        (v_tenant_id, 'ADMISSION_CAMPUSTOUR_DELETE', 'Cancel campus tours', v_created_by, NOW())
    ON CONFLICT (tenant_id, permission_code) DO UPDATE
    SET description = EXCLUDED.description,
        updated_by = EXCLUDED.created_by,
        updated_at = NOW();

    -- =============================================================================
    -- STUDENT MODULE PERMISSIONS
    -- =============================================================================
    INSERT INTO permissions (tenant_id, permission_code, description, created_by, created_at)
    VALUES
        (v_tenant_id, 'STUDENT_PROFILE_CREATE', 'Create student profiles', v_created_by, NOW()),
        (v_tenant_id, 'STUDENT_PROFILE_READ', 'View student profiles', v_created_by, NOW()),
        (v_tenant_id, 'STUDENT_PROFILE_UPDATE', 'Update student information', v_created_by, NOW()),
        (v_tenant_id, 'STUDENT_PROFILE_DELETE', 'Delete student profiles', v_created_by, NOW()),
        (v_tenant_id, 'STUDENT_PROFILE_EXPORT', 'Export student data', v_created_by, NOW())
    ON CONFLICT (tenant_id, permission_code) DO UPDATE
    SET description = EXCLUDED.description,
        updated_by = EXCLUDED.created_by,
        updated_at = NOW();

    -- Student Assessment Permissions
    INSERT INTO permissions (tenant_id, permission_code, description, created_by, created_at)
    VALUES
        (v_tenant_id, 'STUDENT_ASSESSMENT_CREATE', 'Create student assessments', v_created_by, NOW()),
        (v_tenant_id, 'STUDENT_ASSESSMENT_READ', 'View student assessment results', v_created_by, NOW()),
        (v_tenant_id, 'STUDENT_ASSESSMENT_UPDATE', 'Update student assessments', v_created_by, NOW()),
        (v_tenant_id, 'STUDENT_ASSESSMENT_DELETE', 'Delete student assessments', v_created_by, NOW())
    ON CONFLICT (tenant_id, permission_code) DO UPDATE
    SET description = EXCLUDED.description,
        updated_by = EXCLUDED.created_by,
        updated_at = NOW();

    -- =============================================================================
    -- REPORT MODULE PERMISSIONS
    -- =============================================================================
    INSERT INTO permissions (tenant_id, permission_code, description, created_by, created_at)
    VALUES
        (v_tenant_id, 'REPORT_COUNSELLOR_PERFORMANCE_READ', 'View counsellor performance reports', v_created_by, NOW()),
        (v_tenant_id, 'REPORT_ADMISSION_STATISTICS_READ', 'View admission statistics', v_created_by, NOW()),
        (v_tenant_id, 'REPORT_STUDENT_ANALYTICS_READ', 'View student analytics', v_created_by, NOW()),
        (v_tenant_id, 'REPORT_EXPORT', 'Export reports', v_created_by, NOW())
    ON CONFLICT (tenant_id, permission_code) DO UPDATE
    SET description = EXCLUDED.description,
        updated_by = EXCLUDED.created_by,
        updated_at = NOW();

    -- =============================================================================
    -- MENU PERMISSIONS (for menu visibility)
    -- =============================================================================
    INSERT INTO permissions (tenant_id, permission_code, description, created_by, created_at)
    VALUES
        (v_tenant_id, 'MENU_DASHBOARD_VIEW', 'View dashboard menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_ADMISSIONS_VIEW', 'View admissions menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_ENQUIRIES_VIEW', 'View enquiries menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_FOLLOWUPS_VIEW', 'View follow-ups menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_ASSESSMENTS_VIEW', 'View assessments menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_CAMPUSTOURS_VIEW', 'View campus tours menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_REPORTS_VIEW', 'View reports menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_STUDENTS_VIEW', 'View students menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_USERS_VIEW', 'View users menu', v_created_by, NOW())
    ON CONFLICT (tenant_id, permission_code) DO UPDATE
    SET description = EXCLUDED.description,
        updated_by = EXCLUDED.created_by,
        updated_at = NOW();

    -- =============================================================================
    -- ADMIN PERMISSIONS
    -- =============================================================================
    INSERT INTO permissions (tenant_id, permission_code, description, created_by, created_at)
    VALUES
        (v_tenant_id, 'ADMIN_ALL', 'Full administrative access', v_created_by, NOW()),
        (v_tenant_id, 'ADMIN_ROLE_MANAGEMENT', 'Manage roles and permissions', v_created_by, NOW()),
        (v_tenant_id, 'ADMIN_TENANT_SETTINGS', 'Manage tenant settings', v_created_by, NOW()),
        (v_tenant_id, 'ADMIN_BRANCH_MANAGEMENT', 'Manage branches', v_created_by, NOW())
    ON CONFLICT (tenant_id, permission_code) DO UPDATE
    SET description = EXCLUDED.description,
        updated_by = EXCLUDED.created_by,
        updated_at = NOW();

    RAISE NOTICE 'Permissions seeded successfully for tenant: %', v_tenant_id;

END $$;
