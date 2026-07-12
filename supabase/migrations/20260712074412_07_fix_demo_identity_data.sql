
-- Fix the identity_data for demo users: GoTrue requires email_verified:true
-- and email_verified to be present for signInWithPassword to work on manually-inserted users.
UPDATE auth.identities
SET identity_data = jsonb_build_object(
  'sub', user_id::text,
  'email', identity_data->>'email',
  'email_verified', true,
  'phone_verified', false
)
WHERE user_id IN (
  'aaaaaaaa-0000-0000-0000-000000000001',
  'aaaaaaaa-0000-0000-0000-000000000002',
  'aaaaaaaa-0000-0000-0000-000000000003'
);
