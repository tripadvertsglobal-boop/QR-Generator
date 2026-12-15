-- Close the direct-write paths found in the December 2026 security audit.
--
-- Supabase grants anon/authenticated full table privileges by default, and an
-- owner RLS policy only checks that a row is yours, not that the app's own
-- checks ran. Each write below was reachable straight through /rest/v1 (or
-- /rest/v1/rpc) with a signed-in user's JWT and the public anon key.

-- 1. user_profiles. 00017 revoked UPDATE, but the FOR ALL owner policy still
--    allowed DELETE + INSERT of your own row: delete it, then re-create it with
--    plan = 'business' (or another customer's stripe_customer_id). Rows are made
--    by the signup trigger (SECURITY DEFINER) and removed by the auth.users
--    cascade, so nothing legitimate needs either right.
REVOKE INSERT, DELETE ON public.user_profiles FROM anon, authenticated;

-- 2. record_scan. Callable by anyone, it let a caller inflate any code's scan
--    count and skip the redirect's IP limit and bot filter. Only the redirect
--    route calls it, and it now does so with the service role.
REVOKE EXECUTE ON FUNCTION public.record_scan(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_scan(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT)
  TO service_role;

-- 3. api_keys and webhooks. Direct INSERT/UPDATE let a Free account mint an API
--    key (API access is a paid feature) with any rate_limit, or register a
--    webhook URL that never passed the SSRF check. The routes now write with the
--    service role after their checks. Owners keep SELECT and DELETE.
REVOKE INSERT, UPDATE ON public.api_keys FROM anon, authenticated;
REVOKE INSERT, UPDATE ON public.webhooks FROM anon, authenticated;

-- 4. Plan quotas on qr_codes and folders. The routes check these first, with
--    friendly errors; this is the backstop for writes that skip the routes.
--    Mirrors PLAN_LIMITS in lib/plan.ts (Free: 3 live codes, 1 folder; paid
--    plans unlimited), so change both together. Archived codes don't count,
--    which makes restoring one (archived_at -> NULL) count like an insert. A
--    missing or unknown plan is treated as Free, the same as limitsFor().
CREATE OR REPLACE FUNCTION public.enforce_plan_quota()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_plan TEXT;
  used INT;
BEGIN
  SELECT plan INTO user_plan FROM public.user_profiles WHERE id = NEW.user_id;
  IF user_plan IN ('pro', 'business') THEN
    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'qr_codes' THEN
    SELECT count(*) INTO used FROM public.qr_codes
      WHERE user_id = NEW.user_id AND archived_at IS NULL;
    IF used >= 3 THEN
      RAISE EXCEPTION 'QR code limit reached for the Free plan (max 3)'
        USING ERRCODE = 'check_violation';
    END IF;
  ELSE
    SELECT count(*) INTO used FROM public.folders WHERE user_id = NEW.user_id;
    IF used >= 1 THEN
      RAISE EXCEPTION 'Folder limit reached for the Free plan (max 1)'
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger-only, like enforce_api_key_limit in 00016: not callable over RPC.
REVOKE EXECUTE ON FUNCTION public.enforce_plan_quota() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_qr_codes_plan_quota
  BEFORE INSERT ON public.qr_codes
  FOR EACH ROW
  WHEN (NEW.archived_at IS NULL)
  EXECUTE FUNCTION public.enforce_plan_quota();

CREATE TRIGGER trg_qr_codes_plan_quota_restore
  BEFORE UPDATE OF archived_at ON public.qr_codes
  FOR EACH ROW
  WHEN (OLD.archived_at IS NOT NULL AND NEW.archived_at IS NULL)
  EXECUTE FUNCTION public.enforce_plan_quota();

CREATE TRIGGER trg_folders_plan_quota
  BEFORE INSERT ON public.folders
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_plan_quota();

-- 5. Destinations must be http(s). The API validates this, but a direct write
--    could store a javascript: or data: URL; the redirect route now re-checks
--    as well. NOT VALID enforces it for new and changed rows without
--    rescanning the existing ones, which all came through the API's validator.
ALTER TABLE public.qr_codes
  ADD CONSTRAINT qr_codes_destination_http
  CHECK (destination_url ~* '^https?://') NOT VALID;
