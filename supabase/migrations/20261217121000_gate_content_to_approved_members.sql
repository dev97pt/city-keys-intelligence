-- Pending accounts could read published content directly through the API.
-- Lesson attachments inherit this through the lessons policy.
ALTER POLICY "Published courses viewable by authenticated" ON public.courses
  USING (is_published = true AND public.is_approved_member(auth.uid()));
ALTER POLICY "Modules viewable by authenticated" ON public.modules
  USING (public.is_approved_member(auth.uid()) AND EXISTS (
    SELECT 1 FROM public.courses c WHERE c.id = modules.course_id AND c.is_published = true));
ALTER POLICY "Lessons viewable by authenticated" ON public.lessons
  USING (public.has_role(auth.uid(), 'admin') OR (
    public.is_approved_member(auth.uid())
    AND COALESCE(status, 'published') = 'published'
    AND EXISTS (SELECT 1 FROM public.modules m JOIN public.courses c ON c.id = m.course_id
                WHERE m.id = lessons.module_id AND c.is_published = true)));
ALTER POLICY "Published paths viewable" ON public.learning_paths
  USING (is_published = true AND public.is_approved_member(auth.uid()));
ALTER POLICY "Path courses viewable" ON public.path_courses
  USING (public.is_approved_member(auth.uid()) AND EXISTS (
    SELECT 1 FROM public.learning_paths p WHERE p.id = path_courses.path_id AND p.is_published = true));
ALTER POLICY "Authenticated users can view non-premium published papers" ON public.city_papers
  USING (is_published = true AND public.is_approved_member(auth.uid())
    AND (premium_only = false OR public.has_role(auth.uid(), 'admin')));
ALTER POLICY "Authenticated can view published neighborhoods" ON public.neighborhoods
  USING (is_published = true AND public.is_approved_member(auth.uid()));

-- Members could insert records already marked as paid.
ALTER POLICY "Users can create bookings" ON public.bookings
  WITH CHECK (auth.uid() = user_id AND payment_status = 'pending' AND booking_status = 'pending');
ALTER POLICY "Users can create purchases" ON public.course_purchases
  WITH CHECK (auth.uid() = user_id AND payment_status = 'pending');
