-- 1. Prevent duplicate bed allocations (ensure a patient is only in one bed at a time)
CREATE UNIQUE INDEX IF NOT EXISTS unique_active_patient_bed ON public.beds (patient_id) WHERE patient_id IS NOT NULL;

-- 2. Prevent negative medicine quantities
ALTER TABLE public.medicine_batches ADD CONSTRAINT check_positive_quantity CHECK (quantity >= 0);

-- 3. Stock rebalancing / redistribution trigger
CREATE OR REPLACE FUNCTION public.process_medicine_redistribution()
RETURNS TRIGGER AS $$
DECLARE
  source_batch record;
  target_batch_id uuid;
BEGIN
  -- Trigger action when status is updated to 'delivered'
  IF NEW.status = 'delivered' AND (OLD.status IS NULL OR OLD.status <> 'delivered') THEN
    -- Find source batch with earliest expiry date (FIFO) that contains sufficient stock
    SELECT * INTO source_batch
    FROM public.medicine_batches
    WHERE medicine_id = NEW.medicine_id
      AND centre_id = NEW.from_centre_id
      AND quantity >= NEW.quantity
    ORDER BY expiry_date ASC
    LIMIT 1;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Insufficient stock for medicine % at source centre %', NEW.medicine_id, NEW.from_centre_id;
    END IF;

    -- Deduct stock from source batch
    UPDATE public.medicine_batches
    SET quantity = quantity - NEW.quantity
    WHERE id = source_batch.id;

    -- Check if target batch with same batch number already exists at destination
    SELECT id INTO target_batch_id
    FROM public.medicine_batches
    WHERE medicine_id = NEW.medicine_id
      AND centre_id = NEW.to_centre_id
      AND batch_number = source_batch.batch_number
    LIMIT 1;

    IF FOUND THEN
      -- Add stock to target batch
      UPDATE public.medicine_batches
      SET quantity = quantity + NEW.quantity
      WHERE id = target_batch_id;
    ELSE
      -- Create a new batch at destination matching source batch metadata
      INSERT INTO public.medicine_batches (
        medicine_id,
        centre_id,
        batch_number,
        quantity,
        reorder_level,
        expiry_date,
        manufacture_date,
        storage_temp,
        supplier,
        cost_per_unit,
        created_by
      ) VALUES (
        NEW.medicine_id,
        NEW.to_centre_id,
        source_batch.batch_number,
        NEW.quantity,
        source_batch.reorder_level,
        source_batch.expiry_date,
        source_batch.manufacture_date,
        source_batch.storage_temp,
        source_batch.supplier,
        source_batch.cost_per_unit,
        NEW.requested_by
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create the trigger
DROP TRIGGER IF EXISTS trg_process_medicine_redistribution ON public.redistribution_requests;
CREATE TRIGGER trg_process_medicine_redistribution
  AFTER UPDATE OF status ON public.redistribution_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.process_medicine_redistribution();

-- 4. Enable pg_trgm and create GIN trigram indexes for optimized search performance
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_patients_full_name_trgm ON public.patients USING gin (full_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_medicine_batches_batch_num_trgm ON public.medicine_batches USING gin (batch_number gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_appointments_pat_name_trgm ON public.appointments USING gin (patient_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_lab_tests_pat_name_trgm ON public.lab_tests USING gin (patient_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_lab_samples_pat_name_trgm ON public.lab_samples USING gin (patient_name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_health_centres_name_trgm ON public.health_centres USING gin (name gin_trgm_ops);

-- 5. Storage setup for lab-reports
INSERT INTO storage.buckets (id, name, public)
VALUES ('lab-reports', 'lab-reports', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for lab-reports
DROP POLICY IF EXISTS "Allow public select on lab-reports" ON storage.objects;
CREATE POLICY "Allow public select on lab-reports"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'lab-reports');

DROP POLICY IF EXISTS "Allow public insert on lab-reports" ON storage.objects;
CREATE POLICY "Allow public insert on lab-reports"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'lab-reports');

DROP POLICY IF EXISTS "Allow public delete on lab-reports" ON storage.objects;
CREATE POLICY "Allow public delete on lab-reports"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'lab-reports');
