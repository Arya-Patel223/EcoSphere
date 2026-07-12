
-- ============================================================
-- EcoSphere Security Hardening
-- Fixes:
--   1. Mutable search_path on get_user_org_id / get_user_role
--   2. WITH CHECK (true) always-true RLS policies
--   3. Public EXECUTE access on SECURITY DEFINER functions
-- ============================================================

-- 1. Fix mutable search_path on helper functions
CREATE OR REPLACE FUNCTION public.get_user_org_id()
  RETURNS uuid
  LANGUAGE sql
  SECURITY DEFINER
  SET search_path = public
AS $$
  SELECT organization_id FROM profiles WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.get_user_role()
  RETURNS text
  LANGUAGE sql
  SECURITY DEFINER
  SET search_path = public
AS $$
  SELECT role FROM profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- handle_new_user already has SET search_path = public from migration 06,
-- but re-declare to ensure it's correct and revoke public execute below.
CREATE OR REPLACE FUNCTION public.handle_new_user()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, organization_id, full_name, role, xp_total, points_balance, status)
  VALUES (
    NEW.id,
    '00000000-0000-0000-0000-000000000001',
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'employee'),
    0,
    0,
    'active'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- 2. Revoke EXECUTE from anon on helper functions
--    (authenticated still needs it for RLS policy evaluation)
REVOKE EXECUTE ON FUNCTION public.get_user_org_id() FROM anon;
REVOKE EXECUTE ON FUNCTION public.get_user_role() FROM anon;

-- handle_new_user is a trigger — nobody should call it via REST
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated;

-- 3. Fix WITH CHECK (true) on UPDATE policies
--    Each policy's WITH CHECK must mirror its USING clause.

-- audits
DROP POLICY IF EXISTS "aud_update" ON audits;
CREATE POLICY "aud_update" ON audits FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'))
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));

-- badges
DROP POLICY IF EXISTS "badges_update" ON badges;
CREATE POLICY "badges_update" ON badges FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() = 'admin')
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- carbon_transactions
DROP POLICY IF EXISTS "ct_update" ON carbon_transactions;
CREATE POLICY "ct_update" ON carbon_transactions FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'))
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));

-- categories
DROP POLICY IF EXISTS "categories_update" ON categories;
CREATE POLICY "categories_update" ON categories FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() = 'admin')
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- challenge_participations
DROP POLICY IF EXISTS "chp_update" ON challenge_participations;
CREATE POLICY "chp_update" ON challenge_participations FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager')))
  WITH CHECK (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager')));

-- challenges
DROP POLICY IF EXISTS "ch_update" ON challenges;
CREATE POLICY "ch_update" ON challenges FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'))
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));

-- compliance_issues
DROP POLICY IF EXISTS "ci_update" ON compliance_issues;
CREATE POLICY "ci_update" ON compliance_issues FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND (owner_id = auth.uid() OR get_user_role() IN ('admin','manager')))
  WITH CHECK (organization_id = get_user_org_id() AND (owner_id = auth.uid() OR get_user_role() IN ('admin','manager')));

-- csr_activities
DROP POLICY IF EXISTS "csr_update" ON csr_activities;
CREATE POLICY "csr_update" ON csr_activities FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'))
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));

-- emission_factors
DROP POLICY IF EXISTS "ef_update" ON emission_factors;
CREATE POLICY "ef_update" ON emission_factors FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() = 'admin')
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- employee_participations
DROP POLICY IF EXISTS "ep_update" ON employee_participations;
CREATE POLICY "ep_update" ON employee_participations FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager')))
  WITH CHECK (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager')));

-- environmental_goals
DROP POLICY IF EXISTS "eg_update" ON environmental_goals;
CREATE POLICY "eg_update" ON environmental_goals FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'))
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));

-- esg_policies
DROP POLICY IF EXISTS "policies_update" ON esg_policies;
CREATE POLICY "policies_update" ON esg_policies FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() = 'admin')
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- notification_settings
DROP POLICY IF EXISTS "ns_update" ON notification_settings;
CREATE POLICY "ns_update" ON notification_settings FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() = 'admin')
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- notifications  (users may only update their own notification read state)
DROP POLICY IF EXISTS "notif_update" ON notifications;
CREATE POLICY "notif_update" ON notifications FOR UPDATE TO authenticated
  USING  (recipient_id = auth.uid())
  WITH CHECK (recipient_id = auth.uid());

-- policy_acknowledgements
DROP POLICY IF EXISTS "pa_update" ON policy_acknowledgements;
CREATE POLICY "pa_update" ON policy_acknowledgements FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager')))
  WITH CHECK (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager')));

-- product_esg_profiles
DROP POLICY IF EXISTS "pep_update" ON product_esg_profiles;
CREATE POLICY "pep_update" ON product_esg_profiles FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() = 'admin')
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- rewards
DROP POLICY IF EXISTS "rewards_update" ON rewards;
CREATE POLICY "rewards_update" ON rewards FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND get_user_role() = 'admin')
  WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- training_records
DROP POLICY IF EXISTS "tr_update" ON training_records;
CREATE POLICY "tr_update" ON training_records FOR UPDATE TO authenticated
  USING  (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager')))
  WITH CHECK (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager')));

-- 4. Fix always-true INSERT policies

-- organizations: was WITH CHECK (true) for anon+authenticated
--   Only admins of the org can insert (service-role seeding bypasses RLS).
DROP POLICY IF EXISTS "org_insert" ON organizations;
CREATE POLICY "org_insert" ON organizations FOR INSERT TO authenticated
  WITH CHECK (get_user_role() = 'admin');

-- profiles: was WITH CHECK (true) for anon+authenticated
--   The DB trigger (handle_new_user) creates profiles via SECURITY DEFINER and
--   bypasses RLS. For any remaining client-side upserts, users may only insert
--   their own row (id must equal the calling user's auth.uid()).
DROP POLICY IF EXISTS "profiles_insert" ON profiles;
CREATE POLICY "profiles_insert" ON profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());
