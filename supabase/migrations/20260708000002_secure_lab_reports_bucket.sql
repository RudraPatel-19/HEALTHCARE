-- Drop the insecure public policies for lab-reports
DROP POLICY IF EXISTS "Allow public insert on lab-reports" ON storage.objects;
DROP POLICY IF EXISTS "Allow public delete on lab-reports" ON storage.objects;

-- Create secure policies for lab-reports
CREATE POLICY "Allow clinical staff insert on lab-reports"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'lab-reports' 
    AND auth.role() = 'authenticated' 
    AND public.is_clinical_staff(auth.uid())
  );

CREATE POLICY "Allow clinical staff update on lab-reports"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'lab-reports' 
    AND auth.role() = 'authenticated' 
    AND public.is_clinical_staff(auth.uid())
  );

CREATE POLICY "Allow clinical staff delete on lab-reports"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'lab-reports' 
    AND auth.role() = 'authenticated' 
    AND public.is_clinical_staff(auth.uid())
  );
