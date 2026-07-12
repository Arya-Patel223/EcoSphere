/*
# Fix SECURITY DEFINER Function Permissions

## Summary
Revoke EXECUTE permissions from `anon` and `public` on three SECURITY DEFINER
functions that were previously callable by any role via the REST API
(`/rest/v1/rpc/<function_name>`).

## Functions Affected

### `public.get_user_org_id()`
- **Purpose:** Returns the calling user's `organization_id` from `profiles`.
  Used in RLS policies across ~20 tables to scope data to the user's org.
- **Why SECURITY DEFINER:** Avoids RLS recursion — the function reads from
  `profiles` which itself has RLS policies that call this function.
- **Change:** Revoke EXECUTE from `anon` and `public`. Keep EXECUTE on
  `authenticated` (required for RLS policy evaluation). For `anon`,
  `auth.uid()` returns NULL so the function returns NULL — no data leak —
  but the endpoint should not be exposed.

### `public.get_user_role()`
- **Purpose:** Returns the calling user's role (`admin`, `manager`, `employee`)
  from `profiles`. Used in RLS policies for role-based access control.
- **Why SECURITY DEFINER:** Same recursion avoidance as `get_user_org_id`.
- **Change:** Revoke EXECUTE from `anon` and `public`. Keep EXECUTE on
  `authenticated` (required for RLS policy evaluation).

### `public.handle_new_user()`
- **Purpose:** Trigger function (`on_auth_user_created`) that inserts a row
  into `public.profiles` when a new auth user is created.
- **Why SECURITY DEFINER:** The trigger runs with elevated privileges to
  insert into `profiles` which has RLS.
- **Change:** Revoke EXECUTE from `anon`, `authenticated`, and `public`.
  This function is ONLY called by the database trigger, never via REST.
  The `service_role` retains EXECUTE as the trigger owner.

## Security Changes
1. `REVOKE EXECUTE ON FUNCTION get_user_org_id() FROM anon, public;`
2. `REVOKE EXECUTE ON FUNCTION get_user_role() FROM anon, public;`
3. `REVOKE EXECUTE ON FUNCTION handle_new_user() FROM anon, authenticated, public;`

## Important Notes
- `authenticated` retains EXECUTE on `get_user_org_id` and `get_user_role`
  because RLS policies call these functions during query evaluation. Revoking
  from `authenticated` would break ALL RLS policies in the application.
- `handle_new_user` has NO role grants after this migration — it is exclusively
  invoked by the `on_auth_user_created` trigger on `auth.users`.
- The `service_role` always retains EXECUTE (granted at the database level).
- Leaked password protection (HaveIBeenPwned) is a GoTrue service-level setting,
  NOT a database setting — it must be enabled via the Bolt Dashboard:
  Database → Authentication → Email → Prevent Leaked Passwords.
*/

-- Revoke EXECUTE from anon and public on get_user_org_id
REVOKE EXECUTE ON FUNCTION public.get_user_org_id() FROM anon;
REVOKE EXECUTE ON FUNCTION public.get_user_org_id() FROM public;

-- Revoke EXECUTE from anon and public on get_user_role
REVOKE EXECUTE ON FUNCTION public.get_user_role() FROM anon;
REVOKE EXECUTE ON FUNCTION public.get_user_role() FROM public;

-- Revoke EXECUTE from anon, authenticated, and public on handle_new_user
-- (trigger function — only called by the on_auth_user_created trigger)
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public;
