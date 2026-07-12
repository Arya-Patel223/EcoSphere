
-- EcoSphere - Transactional Tables

-- Carbon Transactions
CREATE TABLE IF NOT EXISTS carbon_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  department_id uuid REFERENCES departments(id) NOT NULL,
  source_type text NOT NULL CHECK (source_type IN ('purchase','manufacturing','expense','fleet','manual')),
  source_record_id uuid,
  emission_factor_id uuid REFERENCES emission_factors(id) NOT NULL,
  quantity numeric(14,3) NOT NULL,
  co2e_kg numeric(14,3) NOT NULL,
  transaction_date date NOT NULL,
  calculation_mode text NOT NULL CHECK (calculation_mode IN ('auto','manual')),
  notes text,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- CSR Activities
CREATE TABLE IF NOT EXISTS csr_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  category_id uuid REFERENCES categories(id) NOT NULL,
  title text NOT NULL,
  description text,
  department_id uuid REFERENCES departments(id),
  start_date date NOT NULL,
  end_date date,
  evidence_required boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'planned' CHECK (status IN ('planned','active','completed','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Employee Participations (CSR)
CREATE TABLE IF NOT EXISTS employee_participations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  employee_id uuid REFERENCES profiles(id) NOT NULL,
  activity_id uuid REFERENCES csr_activities(id) NOT NULL,
  proof_url text,
  approval_status text NOT NULL DEFAULT 'pending' CHECK (approval_status IN ('pending','approved','rejected')),
  points_earned integer NOT NULL DEFAULT 0,
  completion_date date,
  approved_by uuid REFERENCES profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (employee_id, activity_id)
);

-- Challenges
CREATE TABLE IF NOT EXISTS challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  category_id uuid REFERENCES categories(id) NOT NULL,
  title text NOT NULL,
  description text,
  xp integer NOT NULL DEFAULT 0 CHECK (xp >= 0),
  difficulty text NOT NULL CHECK (difficulty IN ('easy','medium','hard')),
  evidence_required boolean NOT NULL DEFAULT true,
  deadline date,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','under_review','completed','archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Challenge Participations
CREATE TABLE IF NOT EXISTS challenge_participations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  challenge_id uuid REFERENCES challenges(id) NOT NULL,
  employee_id uuid REFERENCES profiles(id) NOT NULL,
  progress numeric(5,2) NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  proof_url text,
  approval text NOT NULL DEFAULT 'pending' CHECK (approval IN ('pending','approved','rejected')),
  xp_awarded integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (challenge_id, employee_id)
);

-- Policy Acknowledgements
CREATE TABLE IF NOT EXISTS policy_acknowledgements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  policy_id uuid REFERENCES esg_policies(id) NOT NULL,
  employee_id uuid REFERENCES profiles(id) NOT NULL,
  acknowledged_at timestamptz,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','acknowledged','overdue')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (policy_id, employee_id)
);

-- Audits
CREATE TABLE IF NOT EXISTS audits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  department_id uuid REFERENCES departments(id),
  title text NOT NULL,
  audit_type text CHECK (audit_type IN ('internal','external','regulatory')),
  scheduled_date date NOT NULL,
  completed_date date,
  auditor text,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','in_progress','completed','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Compliance Issues
CREATE TABLE IF NOT EXISTS compliance_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  audit_id uuid REFERENCES audits(id) NOT NULL,
  severity text NOT NULL CHECK (severity IN ('low','medium','high','critical')),
  description text NOT NULL,
  owner_id uuid REFERENCES profiles(id) NOT NULL,
  due_date date NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','resolved','overdue')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Department Scores (aggregated/materialized)
CREATE TABLE IF NOT EXISTS department_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  department_id uuid REFERENCES departments(id) NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  environmental_score numeric(5,2) NOT NULL DEFAULT 0,
  social_score numeric(5,2) NOT NULL DEFAULT 0,
  governance_score numeric(5,2) NOT NULL DEFAULT 0,
  total_score numeric(5,2) NOT NULL DEFAULT 0,
  calculated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (department_id, period_start, period_end)
);

-- Reward Redemptions
CREATE TABLE IF NOT EXISTS reward_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  employee_id uuid REFERENCES profiles(id) NOT NULL,
  reward_id uuid REFERENCES rewards(id) NOT NULL,
  points_deducted integer NOT NULL,
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed','cancelled')),
  redeemed_at timestamptz NOT NULL DEFAULT now()
);

-- Employee Badges
CREATE TABLE IF NOT EXISTS employee_badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  employee_id uuid REFERENCES profiles(id) NOT NULL,
  badge_id uuid REFERENCES badges(id) NOT NULL,
  awarded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (employee_id, badge_id)
);

-- Training Records
CREATE TABLE IF NOT EXISTS training_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  employee_id uuid REFERENCES profiles(id) NOT NULL,
  training_name text NOT NULL,
  completed_at date,
  status text NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned','in_progress','completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Diversity Metrics
CREATE TABLE IF NOT EXISTS diversity_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  department_id uuid REFERENCES departments(id),
  period date NOT NULL,
  gender_diversity_ratio numeric(5,2),
  headcount integer,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  recipient_id uuid REFERENCES profiles(id) NOT NULL,
  event_type text NOT NULL,
  message text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_carbon_transactions_org ON carbon_transactions(organization_id);
CREATE INDEX IF NOT EXISTS idx_carbon_transactions_dept ON carbon_transactions(department_id);
CREATE INDEX IF NOT EXISTS idx_carbon_transactions_date ON carbon_transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_profiles_org ON profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_profiles_dept ON profiles(department_id);
CREATE INDEX IF NOT EXISTS idx_compliance_issues_status ON compliance_issues(status);
CREATE INDEX IF NOT EXISTS idx_compliance_issues_due ON compliance_issues(due_date);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read_at);
CREATE INDEX IF NOT EXISTS idx_department_scores_dept ON department_scores(department_id);
CREATE INDEX IF NOT EXISTS idx_challenges_org ON challenges(organization_id);
CREATE INDEX IF NOT EXISTS idx_challenges_status ON challenges(status);
CREATE INDEX IF NOT EXISTS idx_employee_participations_emp ON employee_participations(employee_id);
CREATE INDEX IF NOT EXISTS idx_challenge_participations_emp ON challenge_participations(employee_id);
