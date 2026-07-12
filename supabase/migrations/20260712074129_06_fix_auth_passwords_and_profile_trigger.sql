
-- ============================================================
-- EcoSphere Auth Fix: Demo passwords + auto-profile trigger
-- ============================================================

-- 1. Fix demo user passwords to match the UI (Demo1234!)
-- The original migration used admin1234/manager1234/emp1234
-- but the login page sends Demo1234! for all demo accounts.
UPDATE auth.users
SET encrypted_password = crypt('Demo1234!', gen_salt('bf')),
    updated_at = now()
WHERE id IN (
  'aaaaaaaa-0000-0000-0000-000000000001',
  'aaaaaaaa-0000-0000-0000-000000000002',
  'aaaaaaaa-0000-0000-0000-000000000003'
);

-- 2. Backfill missing profile for user 9b78dabd (signed up but no profile)
INSERT INTO profiles (id, organization_id, full_name, role, xp_total, points_balance, status)
SELECT
  u.id,
  '00000000-0000-0000-0000-000000000001',
  COALESCE(u.raw_user_meta_data->>'full_name', 'New User'),
  'employee',
  0,
  0,
  'active'
FROM auth.users u
LEFT JOIN profiles p ON p.id = u.id
WHERE p.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- 3. Create a trigger function that auto-creates a profile when a new auth.user is created
-- This eliminates the race condition where the client inserts a profile
-- before the auth user is fully committed.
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

-- 4. Attach the trigger to auth.users
-- Drop existing trigger if any to avoid errors on re-run
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 5. Add a DELETE policy on profiles (was missing)
CREATE POLICY "profiles_delete_own"
  ON profiles FOR DELETE
  TO authenticated
  USING (id = auth.uid() OR get_user_role() = 'admin');
