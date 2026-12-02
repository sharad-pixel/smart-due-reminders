ALTER POLICY "Authenticated users can view field definitions"
ON public.data_center_field_definitions
TO authenticated
USING ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "Public documents are accessible to everyone" ON storage.objects;
