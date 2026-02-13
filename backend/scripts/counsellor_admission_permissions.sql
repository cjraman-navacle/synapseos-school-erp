-- =============================================================================
-- Counsellor Role Permissions Script (Admissions Content)
-- Role: Counsellor (394b1b2c-a891-4e48-8c82-946ad4cd0fd5)
-- =============================================================================

DO $$
DECLARE
    v_tenant_id UUID := '2a3b840f-4887-4b6e-88d1-c89576db4a46'; -- Based on seed_permissions.sql
    v_role_id UUID := '394b1b2c-a891-4e48-8c82-946ad4cd0fd5';
    v_created_by UUID := '34a87bc7-f91f-4e04-b35f-38fe33fcd114';
BEGIN
    -- Insert mapping for ADMISSION related permissions
    INSERT INTO role_permissions (tenant_id, role_id, permission_id, created_by, created_at)
    SELECT 
        v_tenant_id, 
        v_role_id, 
        p.permission_id, 
        v_created_by, 
        NOW()
    FROM permissions p
    WHERE p.tenant_id = v_tenant_id
      AND (
          p.permission_code LIKE 'ADMISSION_%'  -- All Admission related actions
          OR p.permission_code LIKE 'MENU_%'    -- Menu visibility
          OR p.permission_code LIKE 'REPORT_ADMISSION%' -- Admission reports
      )
      -- Optional: Exclude DELETE permissions if counsellors shouldn't have them
      -- AND p.permission_code NOT LIKE '%_DELETE'
    ON CONFLICT (tenant_id, role_id, permission_id) DO NOTHING;

    RAISE NOTICE 'Admission permissions assigned to Counsellor role successfully.';
END $$;
