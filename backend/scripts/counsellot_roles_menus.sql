-- =============================================================================
-- FIXED VERSION: removed branch_id from roles (column does not exist)
-- =============================================================================
DO $$
DECLARE
    v_tenant_id     UUID := '2a3b840f-4887-4b6e-88d1-c89576db4a46';
    v_branch_id     UUID := '9e52d3bb-5f26-40d5-a62d-ffd35d88f657';
    v_created_by    UUID := '34a87bc7-f91f-4e04-b35f-38fe33fcd114';
    v_counsellor_role_id UUID;
    v_menu_dashboard UUID;
    v_menu_admissions UUID;
    v_menu_reports   UUID;
BEGIN
    -- 1. COUNSELLOR ROLE – NO branch_id
    INSERT INTO roles (
        tenant_id, 
        role_code, 
        role_name, 
        description, 
        created_by, 
        created_at
    )
    VALUES (
        v_tenant_id,
        'COUNSELLOR',
        'Admission Counsellor',
        'Handles: enquiries, notes, enquiry assessments, student assessment planning, campus tour coordination & feedback, result viewing, recommendations. No final approval.',
        v_created_by,
        NOW()
    )
    ON CONFLICT (tenant_id, role_code) DO UPDATE
    SET
        role_name   = EXCLUDED.role_name,
        description = EXCLUDED.description,
        updated_by  = EXCLUDED.created_by,
        updated_at  = NOW()
    RETURNING role_id INTO v_counsellor_role_id;

    -- 2. TOP-LEVEL MENUS – separate INSERTs to fix RETURNING
    INSERT INTO menus (
        tenant_id, menu_code, menu_name, route_path, icon, display_order, 
        branch_id, created_by, created_at
    )
    VALUES (
        v_tenant_id, 'DASHBOARD', 'Dashboard', '/counsellor/dashboard', 
        'tabler-dashboard', 10, v_branch_id, v_created_by, NOW()
    )
    ON CONFLICT (tenant_id, menu_code) DO UPDATE
    SET menu_name=EXCLUDED.menu_name, icon=EXCLUDED.icon, display_order=EXCLUDED.display_order,
        branch_id=EXCLUDED.branch_id, updated_by=EXCLUDED.created_by, updated_at=NOW()
    RETURNING menu_id INTO v_menu_dashboard;

    INSERT INTO menus (
        tenant_id, menu_code, menu_name, route_path, icon, display_order, 
        branch_id, created_by, created_at
    )
    VALUES (
        v_tenant_id, 'ADMISSIONS', 'Admissions', NULL, 
        'tabler-school', 20, v_branch_id, v_created_by, NOW()
    )
    ON CONFLICT (tenant_id, menu_code) DO UPDATE
    SET menu_name=EXCLUDED.menu_name, icon=EXCLUDED.icon, display_order=EXCLUDED.display_order,
        branch_id=EXCLUDED.branch_id, updated_by=EXCLUDED.created_by, updated_at=NOW()
    RETURNING menu_id INTO v_menu_admissions;

    INSERT INTO menus (
        tenant_id, menu_code, menu_name, route_path, icon, display_order, 
        branch_id, created_by, created_at
    )
    VALUES (
        v_tenant_id, 'REPORTS', 'Reports', NULL, 
        'tabler-chart-bar', 30, v_branch_id, v_created_by, NOW()
    )
    ON CONFLICT (tenant_id, menu_code) DO UPDATE
    SET menu_name=EXCLUDED.menu_name, icon=EXCLUDED.icon, display_order=EXCLUDED.display_order,
        branch_id=EXCLUDED.branch_id, updated_by=EXCLUDED.created_by, updated_at=NOW()
    RETURNING menu_id INTO v_menu_reports;

    -- 3. CHILD MENUS under Admissions (unchanged)
    INSERT INTO menus (
        tenant_id, parent_menu_id, menu_code, menu_name, route_path, icon, display_order, 
        branch_id, created_by, created_at
    )
    SELECT 
        v_tenant_id, v_menu_admissions, m.menu_code, m.menu_name, m.route_path, m.icon, m.display_order, 
        v_branch_id, v_created_by, NOW()
    FROM (VALUES
        ('ENQUIRIES',           'Enquiries',           '/counsellor/enquiries',           'tabler-question-mark',  10),
        ('FOLLOW_UPS',          'Follow-ups',          '/counsellor/follow-ups',          'tabler-phone',          20),
        ('ENQUIRY_ASSESSMENTS', 'Enquiry Assessments', '/counsellor/enquiry-assessments', 'tabler-clipboard-text', 30),
        ('STUDENT_ASSESSMENTS', 'Student Assessments', '/counsellor/student-assessments', 'tabler-test-tube',      35),
        ('CAMPUS_TOURS',        'Campus Tours',        '/counsellor/campus-tours',        'tabler-map',            40),
        ('ASSESSMENT_RESULTS',  'Assessment Results',  '/counsellor/assessment-results',  'tabler-chart-line',     50)
    ) m(menu_code, menu_name, route_path, icon, display_order)
    ON CONFLICT (tenant_id, menu_code) DO UPDATE
    SET parent_menu_id=EXCLUDED.parent_menu_id, menu_name=EXCLUDED.menu_name, route_path=EXCLUDED.route_path,
        icon=EXCLUDED.icon, display_order=EXCLUDED.display_order, branch_id=EXCLUDED.branch_id,
        updated_by=EXCLUDED.created_by, updated_at=NOW();

    -- Reports child (unchanged)
    INSERT INTO menus (
        tenant_id, parent_menu_id, menu_code, menu_name, route_path, icon, display_order, 
        branch_id, created_by, created_at
    )
    VALUES (
        v_tenant_id, v_menu_reports, 'PERFORMANCE', 'Counsellor Performance', 
        '/counsellor/reports/performance', 'tabler-activity', 10, v_branch_id, v_created_by, NOW()
    )
    ON CONFLICT (tenant_id, menu_code) DO UPDATE
    SET parent_menu_id=EXCLUDED.parent_menu_id, menu_name=EXCLUDED.menu_name, route_path=EXCLUDED.route_path,
        icon=EXCLUDED.icon, display_order=EXCLUDED.display_order, branch_id=EXCLUDED.branch_id,
        updated_by=EXCLUDED.created_by, updated_at=NOW();

    -- ────────────────────────────────────────────────────────────────
    -- From here: your existing permissions, role_permissions, menu_permissions blocks
    -- (they look correct – just paste them after this point)
    -- ────────────────────────────────────────────────────────────────

    RAISE NOTICE 'Counsellor module seeded. Role ID: % | Dashboard: % | Admissions: % | Reports: %',
                 v_counsellor_role_id, v_menu_dashboard, v_menu_admissions, v_menu_reports;

END $$;