-- TEMPLATES: reuse the existing "resources" table (templates & checklists)
ALTER TABLE public.resources
  ADD COLUMN IF NOT EXISTS file_path TEXT,
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER POLICY "Authenticated users can view resources" ON public.resources
  USING (is_published AND public.is_approved_member(auth.uid()));
CREATE TRIGGER update_resources_updated_at BEFORE UPDATE ON public.resources
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('templates', 'templates', false, 20971520) ON CONFLICT (id) DO NOTHING;
CREATE POLICY "Templates: approved members read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'templates' AND public.is_approved_member(auth.uid()));
CREATE POLICY "Templates: admin insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'templates' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Templates: admin update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'templates' AND public.has_role(auth.uid(), 'admin'))
  WITH CHECK (bucket_id = 'templates' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Templates: admin delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'templates' AND public.has_role(auth.uid(), 'admin'));

-- TIPS
CREATE TABLE public.tips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.tips ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tips FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tips TO authenticated;
GRANT ALL ON public.tips TO service_role;
CREATE POLICY "Approved members view published tips" ON public.tips FOR SELECT TO authenticated
  USING (is_published AND public.is_approved_member(auth.uid()));
CREATE POLICY "Admins manage tips" ON public.tips FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_tips_updated_at BEFORE UPDATE ON public.tips
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PARTNER ENQUIRIES: written only by the partner-enquiry function
CREATE TABLE public.partner_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  professional_type TEXT NOT NULL,
  professional_other TEXT,
  stage TEXT NOT NULL,
  timeline TEXT NOT NULL,
  notes TEXT,
  email_sent BOOLEAN NOT NULL DEFAULT false,
  handled BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX partner_enquiries_user_created_idx ON public.partner_enquiries(user_id, created_at DESC);
ALTER TABLE public.partner_enquiries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.partner_enquiries FROM anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.partner_enquiries TO authenticated;
GRANT ALL ON public.partner_enquiries TO service_role;
CREATE POLICY "Users view own enquiries" ON public.partner_enquiries FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Admins manage enquiries" ON public.partner_enquiries FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
