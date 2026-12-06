-- Supabase Row Level Security (RLS) Lockdown Script
-- Run in Supabase SQL Editor after pushing Prisma schema.
-- Purpose: Prevent unauthorized direct PostgREST access via NEXT_PUBLIC_SUPABASE_ANON_KEY.
-- Prisma connects server-side with the privileged DB role and enforces application RBAC.

ALTER TABLE IF EXISTS "public"."Profile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."TeacherProfile" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."TeacherSubject" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."TeacherLanguage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."TeacherVerification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."Requirement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."SavedOpportunity" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."Interest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."Lead" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."LeadAssignment" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."LeadActivity" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."CreditPackage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."CreditWallet" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."CreditPurchase" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."CreditTransaction" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."ContactUnlock" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."Notification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."AuditLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."PlatformSetting" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."Post" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."WebhookEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."Subject" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "public"."Location" ENABLE ROW LEVEL SECURITY;

-- Deny-by-default for anon/authenticated PostgREST clients on private tables.
-- Example authenticated self-read policy (optional if using Supabase client directly):
-- CREATE POLICY "Users read own profile" ON "public"."Profile"
--   FOR SELECT TO authenticated USING (auth.uid() = id);
-- Note: Never allow anon/authenticated UPDATE on Profile.role or Profile.status.

-- Storage buckets recommended setup (create in Supabase Dashboard -> Storage):
-- 1) "pdfs" (private) -> accessed via signed URLs only
-- 2) "teacher-avatars" (public read or signed URL; write via server service role only)
-- 3) "teacher-docs" (private) -> admin-only signed URLs
