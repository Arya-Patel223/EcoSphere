
-- EcoSphere - Row Level Security

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE emission_factors ENABLE ROW LEVEL SECURITY;
ALTER TABLE environmental_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE esg_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE carbon_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE csr_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_participations ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_participations ENABLE ROW LEVEL SECURITY;
ALTER TABLE policy_acknowledgements ENABLE ROW LEVEL SECURITY;
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE department_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE reward_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE diversity_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_esg_profiles ENABLE ROW LEVEL SECURITY;

-- Helper function to get user's org_id
CREATE OR REPLACE FUNCTION get_user_org_id()
RETURNS uuid
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT organization_id FROM profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- Helper: get user role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT role FROM profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- ORGANIZATIONS
CREATE POLICY "org_select" ON organizations FOR SELECT TO authenticated USING (id = get_user_org_id());
CREATE POLICY "org_update" ON organizations FOR UPDATE TO authenticated USING (get_user_role() = 'admin') WITH CHECK (get_user_role() = 'admin');
CREATE POLICY "org_insert" ON organizations FOR INSERT TO anon, authenticated WITH CHECK (true);

-- PROFILES
CREATE POLICY "profiles_select" ON profiles FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "profiles_insert" ON profiles FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE TO authenticated USING (id = auth.uid() OR get_user_role() IN ('admin','manager')) WITH CHECK (id = auth.uid() OR get_user_role() IN ('admin','manager'));

-- DEPARTMENTS
CREATE POLICY "dept_select" ON departments FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "dept_insert" ON departments FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin'));
CREATE POLICY "dept_update" ON departments FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin')) WITH CHECK (organization_id = get_user_org_id());
CREATE POLICY "dept_delete" ON departments FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- Generic org-scoped read-all + admin-modify pattern for reference tables
CREATE POLICY "categories_select" ON categories FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "categories_insert" ON categories FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');
CREATE POLICY "categories_update" ON categories FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin') WITH CHECK (true);
CREATE POLICY "categories_delete" ON categories FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

CREATE POLICY "ef_select" ON emission_factors FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "ef_insert" ON emission_factors FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');
CREATE POLICY "ef_update" ON emission_factors FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin') WITH CHECK (true);
CREATE POLICY "ef_delete" ON emission_factors FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

CREATE POLICY "eg_select" ON environmental_goals FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "eg_insert" ON environmental_goals FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));
CREATE POLICY "eg_update" ON environmental_goals FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager')) WITH CHECK (true);
CREATE POLICY "eg_delete" ON environmental_goals FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

CREATE POLICY "policies_select" ON esg_policies FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "policies_insert" ON esg_policies FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');
CREATE POLICY "policies_update" ON esg_policies FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin') WITH CHECK (true);
CREATE POLICY "policies_delete" ON esg_policies FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

CREATE POLICY "badges_select" ON badges FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "badges_insert" ON badges FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');
CREATE POLICY "badges_update" ON badges FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin') WITH CHECK (true);
CREATE POLICY "badges_delete" ON badges FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

CREATE POLICY "rewards_select" ON rewards FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "rewards_insert" ON rewards FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');
CREATE POLICY "rewards_update" ON rewards FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin') WITH CHECK (true);
CREATE POLICY "rewards_delete" ON rewards FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- CARBON TRANSACTIONS
CREATE POLICY "ct_select" ON carbon_transactions FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "ct_insert" ON carbon_transactions FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));
CREATE POLICY "ct_update" ON carbon_transactions FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager')) WITH CHECK (true);
CREATE POLICY "ct_delete" ON carbon_transactions FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- CSR ACTIVITIES
CREATE POLICY "csr_select" ON csr_activities FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "csr_insert" ON csr_activities FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));
CREATE POLICY "csr_update" ON csr_activities FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager')) WITH CHECK (true);
CREATE POLICY "csr_delete" ON csr_activities FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- EMPLOYEE PARTICIPATIONS
CREATE POLICY "ep_select" ON employee_participations FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "ep_insert" ON employee_participations FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id());
CREATE POLICY "ep_update" ON employee_participations FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager'))) WITH CHECK (true);
CREATE POLICY "ep_delete" ON employee_participations FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- CHALLENGES
CREATE POLICY "ch_select" ON challenges FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "ch_insert" ON challenges FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));
CREATE POLICY "ch_update" ON challenges FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager')) WITH CHECK (true);
CREATE POLICY "ch_delete" ON challenges FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- CHALLENGE PARTICIPATIONS
CREATE POLICY "chp_select" ON challenge_participations FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "chp_insert" ON challenge_participations FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id());
CREATE POLICY "chp_update" ON challenge_participations FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager'))) WITH CHECK (true);
CREATE POLICY "chp_delete" ON challenge_participations FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- POLICY ACKNOWLEDGEMENTS
CREATE POLICY "pa_select" ON policy_acknowledgements FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "pa_insert" ON policy_acknowledgements FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');
CREATE POLICY "pa_update" ON policy_acknowledgements FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager'))) WITH CHECK (true);

-- AUDITS
CREATE POLICY "aud_select" ON audits FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "aud_insert" ON audits FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin'));
CREATE POLICY "aud_update" ON audits FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager')) WITH CHECK (true);
CREATE POLICY "aud_delete" ON audits FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- COMPLIANCE ISSUES
CREATE POLICY "ci_select" ON compliance_issues FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "ci_insert" ON compliance_issues FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));
CREATE POLICY "ci_update" ON compliance_issues FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND (owner_id = auth.uid() OR get_user_role() IN ('admin','manager'))) WITH CHECK (true);
CREATE POLICY "ci_delete" ON compliance_issues FOR DELETE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- DEPARTMENT SCORES
CREATE POLICY "ds_select" ON department_scores FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "ds_insert" ON department_scores FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');

-- REWARD REDEMPTIONS
CREATE POLICY "rr_select" ON reward_redemptions FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "rr_insert" ON reward_redemptions FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id());

-- EMPLOYEE BADGES
CREATE POLICY "eb_select" ON employee_badges FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "eb_insert" ON employee_badges FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin'));

-- TRAINING RECORDS
CREATE POLICY "tr_select" ON training_records FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "tr_insert" ON training_records FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));
CREATE POLICY "tr_update" ON training_records FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND (employee_id = auth.uid() OR get_user_role() IN ('admin','manager'))) WITH CHECK (true);

-- DIVERSITY METRICS
CREATE POLICY "dm_select" ON diversity_metrics FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "dm_insert" ON diversity_metrics FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() IN ('admin','manager'));

-- NOTIFICATIONS
CREATE POLICY "notif_select" ON notifications FOR SELECT TO authenticated USING (recipient_id = auth.uid());
CREATE POLICY "notif_update" ON notifications FOR UPDATE TO authenticated USING (recipient_id = auth.uid()) WITH CHECK (true);
CREATE POLICY "notif_insert" ON notifications FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id());

-- NOTIFICATION SETTINGS
CREATE POLICY "ns_select" ON notification_settings FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "ns_insert" ON notification_settings FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');
CREATE POLICY "ns_update" ON notification_settings FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin') WITH CHECK (true);

-- PRODUCT ESG PROFILES
CREATE POLICY "pep_select" ON product_esg_profiles FOR SELECT TO authenticated USING (organization_id = get_user_org_id());
CREATE POLICY "pep_insert" ON product_esg_profiles FOR INSERT TO authenticated WITH CHECK (organization_id = get_user_org_id() AND get_user_role() = 'admin');
CREATE POLICY "pep_update" ON product_esg_profiles FOR UPDATE TO authenticated USING (organization_id = get_user_org_id() AND get_user_role() = 'admin') WITH CHECK (true);
