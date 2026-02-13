-- =============================================================================
-- Menu Permissions Mapping Script
-- This script ensures menu visibility permissions exist and maps them to actual menus
-- =============================================================================

DO $$
DECLARE
    v_tenant_id UUID := '2a3b840f-4887-4b6e-88d1-c89576db4a46';
    v_created_by UUID := '34a87bc7-f91f-4e04-b35f-38fe33fcd114';
BEGIN
    -- 1. Ensure Permissions Exist
    INSERT INTO permissions (tenant_id, permission_code, description, created_by, created_at)
    VALUES
        (v_tenant_id, 'MENU_DASHBOARD_VIEW', 'View dashboard menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_ADMISSIONS_VIEW', 'View admissions menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_ENQUIRIES_VIEW', 'View enquiries menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_FOLLOWUPS_VIEW', 'View follow-ups menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_ASSESSMENTS_VIEW', 'View assessments menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_CAMPUSTOURS_VIEW', 'View campus tours menu', v_created_by, NOW()),
        (v_tenant_id, 'MENU_REPORTS_VIEW', 'View reports menu', v_created_by, NOW())
    ON CONFLICT (tenant_id, permission_code) DO NOTHING;

    -- 2. Map Permissions to Menus in menu_permissions table
    -- DASHBOARD
    INSERT INTO menu_permissions (tenant_id, menu_id, permission_id, created_by, created_at)
    SELECT v_tenant_id, '45738b42-f99a-4ca7-b649-7f71a8eb2453', permission_id, v_created_by, NOW()
    FROM permissions WHERE tenant_id = v_tenant_id AND permission_code = 'MENU_DASHBOARD_VIEW'
    ON CONFLICT (tenant_id, menu_id, permission_id) DO NOTHING;

    -- ADMISSIONS (Parent Section)
    INSERT INTO menu_permissions (tenant_id, menu_id, permission_id, created_by, created_at)
    SELECT v_tenant_id, '6ffc6607-138e-4721-9ae1-94eaed687376', permission_id, v_created_by, NOW()
    FROM permissions WHERE tenant_id = v_tenant_id AND permission_code = 'MENU_ADMISSIONS_VIEW'
    ON CONFLICT (tenant_id, menu_id, permission_id) DO NOTHING;

    -- ENQUIRIES
    INSERT INTO menu_permissions (tenant_id, menu_id, permission_id, created_by, created_at)
    SELECT v_tenant_id, '719ebcf0-56d4-443d-a7c4-a3e284132174', permission_id, v_created_by, NOW()
    FROM permissions WHERE tenant_id = v_tenant_id AND permission_code = 'MENU_ENQUIRIES_VIEW'
    ON CONFLICT (tenant_id, menu_id, permission_id) DO NOTHING;

    -- FOLLOW-UPS
    INSERT INTO menu_permissions (tenant_id, menu_id, permission_id, created_by, created_at)
    SELECT v_tenant_id, '45ca572a-7386-4186-9889-107a33ae327f', permission_id, v_created_by, NOW()
    FROM permissions WHERE tenant_id = v_tenant_id AND permission_code = 'MENU_FOLLOWUPS_VIEW'
    ON CONFLICT (tenant_id, menu_id, permission_id) DO NOTHING;

    -- ASSESSMENTS (Mapped to Enquiry Assessments)
    INSERT INTO menu_permissions (tenant_id, menu_id, permission_id, created_by, created_at)
    SELECT v_tenant_id, 'cbe056b4-a526-4dec-8df5-acdd0e9a7d46', permission_id, v_created_by, NOW()
    FROM permissions WHERE tenant_id = v_tenant_id AND permission_code = 'MENU_ASSESSMENTS_VIEW'
    ON CONFLICT (tenant_id, menu_id, permission_id) DO NOTHING;

    -- CAMPUS TOURS
    INSERT INTO menu_permissions (tenant_id, menu_id, permission_id, created_by, created_at)
    SELECT v_tenant_id, 'bf985d08-4a52-47bd-87a1-4750d2ab9bbe', permission_id, v_created_by, NOW()
    FROM permissions WHERE tenant_id = v_tenant_id AND permission_code = 'MENU_CAMPUSTOURS_VIEW'
    ON CONFLICT (tenant_id, menu_id, permission_id) DO NOTHING;

    -- REPORTS
    INSERT INTO menu_permissions (tenant_id, menu_id, permission_id, created_by, created_at)
    SELECT v_tenant_id, 'e320fc4b-b0e6-45b3-9acb-f09ff04ecdf9', permission_id, v_created_by, NOW()
    FROM permissions WHERE tenant_id = v_tenant_id AND permission_code = 'MENU_REPORTS_VIEW'
    ON CONFLICT (tenant_id, menu_id, permission_id) DO NOTHING;

    RAISE NOTICE 'Menu permissions successfully mapped.';
END $$;
