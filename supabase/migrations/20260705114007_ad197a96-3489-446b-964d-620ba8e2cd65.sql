
-- ============ ENUMS ============
CREATE TYPE public.app_role AS ENUM ('admin', 'doctor', 'nurse', 'pharmacist', 'lab_technician');
CREATE TYPE public.centre_type AS ENUM ('PHC', 'CHC', 'DH', 'SC');
CREATE TYPE public.bed_status AS ENUM ('available', 'occupied', 'maintenance', 'reserved');
CREATE TYPE public.alert_severity AS ENUM ('critical', 'warning', 'info');
CREATE TYPE public.appointment_status AS ENUM ('scheduled', 'in_progress', 'completed', 'cancelled', 'no_show');
CREATE TYPE public.lab_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled');
CREATE TYPE public.complaint_status AS ENUM ('open', 'investigating', 'resolved', 'rejected');

-- ============ TIMESTAMP HELPER ============
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- ============ HEALTH CENTRES ============
CREATE TABLE public.health_centres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE,
  type public.centre_type NOT NULL DEFAULT 'PHC',
  district TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'Unknown',
  address TEXT,
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  contact_phone TEXT,
  contact_email TEXT,
  incharge_name TEXT,
  bed_capacity INTEGER NOT NULL DEFAULT 0,
  risk_score INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.health_centres TO authenticated;
GRANT ALL ON public.health_centres TO service_role;
ALTER TABLE public.health_centres ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_centres_updated BEFORE UPDATE ON public.health_centres FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ PROFILES ============
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  language TEXT NOT NULL DEFAULT 'en',
  avatar_url TEXT,
  centre_id UUID REFERENCES public.health_centres(id) ON DELETE SET NULL,
  designation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ USER ROLES ============
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.is_clinical_staff(_user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
    AND role IN ('admin','doctor','nurse','pharmacist','lab_technician')
  );
$$;

-- ============ AUTO-CREATE PROFILE ON SIGNUP ============
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE first_user BOOLEAN;
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, language)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'phone',
    COALESCE(NEW.raw_user_meta_data->>'language', 'en')
  );
  SELECT NOT EXISTS (SELECT 1 FROM public.user_roles) INTO first_user;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, CASE WHEN first_user THEN 'admin'::public.app_role ELSE 'nurse'::public.app_role END);
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Profile policies
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Admins view all profiles" ON public.profiles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins update any profile" ON public.profiles FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Role policies
CREATE POLICY "Users view own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Centre policies
CREATE POLICY "Signed in read centres" ON public.health_centres FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage centres" ON public.health_centres FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ MEDICINES ============
CREATE TABLE public.medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  generic_name TEXT,
  category TEXT,
  form TEXT,
  strength TEXT,
  unit TEXT NOT NULL DEFAULT 'tablet',
  manufacturer TEXT,
  is_essential BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.medicines TO authenticated;
GRANT ALL ON public.medicines TO service_role;
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_medicines_updated BEFORE UPDATE ON public.medicines FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Signed in read medicines" ON public.medicines FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff manage medicines" ON public.medicines FOR ALL TO authenticated USING (public.is_clinical_staff(auth.uid())) WITH CHECK (public.is_clinical_staff(auth.uid()));

-- ============ MEDICINE BATCHES ============
CREATE TABLE public.medicine_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  medicine_id UUID NOT NULL REFERENCES public.medicines(id) ON DELETE CASCADE,
  centre_id UUID NOT NULL REFERENCES public.health_centres(id) ON DELETE CASCADE,
  batch_number TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  reorder_level INTEGER NOT NULL DEFAULT 100,
  expiry_date DATE NOT NULL,
  manufacture_date DATE,
  storage_temp TEXT,
  supplier TEXT,
  cost_per_unit NUMERIC(10,2),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.medicine_batches TO authenticated;
GRANT ALL ON public.medicine_batches TO service_role;
ALTER TABLE public.medicine_batches ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_batches_updated BEFORE UPDATE ON public.medicine_batches FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Signed in read batches" ON public.medicine_batches FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff manage batches" ON public.medicine_batches FOR ALL TO authenticated USING (public.is_clinical_staff(auth.uid())) WITH CHECK (public.is_clinical_staff(auth.uid()));

-- ============ PATIENTS ============
CREATE TABLE public.patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  age INTEGER,
  gender TEXT,
  phone TEXT,
  address TEXT,
  centre_id UUID REFERENCES public.health_centres(id) ON DELETE SET NULL,
  blood_group TEXT,
  aadhaar_last4 TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.patients TO authenticated;
GRANT ALL ON public.patients TO service_role;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_patients_updated BEFORE UPDATE ON public.patients FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Staff read patients" ON public.patients FOR SELECT TO authenticated USING (public.is_clinical_staff(auth.uid()));
CREATE POLICY "Staff manage patients" ON public.patients FOR ALL TO authenticated USING (public.is_clinical_staff(auth.uid())) WITH CHECK (public.is_clinical_staff(auth.uid()));

-- ============ BEDS ============
CREATE TABLE public.beds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  centre_id UUID NOT NULL REFERENCES public.health_centres(id) ON DELETE CASCADE,
  ward TEXT NOT NULL,
  bed_number TEXT NOT NULL,
  status public.bed_status NOT NULL DEFAULT 'available',
  patient_id UUID REFERENCES public.patients(id) ON DELETE SET NULL,
  admitted_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(centre_id, ward, bed_number)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.beds TO authenticated;
GRANT ALL ON public.beds TO service_role;
ALTER TABLE public.beds ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_beds_updated BEFORE UPDATE ON public.beds FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Signed in read beds" ON public.beds FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff manage beds" ON public.beds FOR ALL TO authenticated USING (public.is_clinical_staff(auth.uid())) WITH CHECK (public.is_clinical_staff(auth.uid()));

-- ============ APPOINTMENTS ============
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES public.patients(id) ON DELETE SET NULL,
  patient_name TEXT NOT NULL,
  doctor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  centre_id UUID NOT NULL REFERENCES public.health_centres(id) ON DELETE CASCADE,
  scheduled_at TIMESTAMPTZ NOT NULL,
  reason TEXT,
  status public.appointment_status NOT NULL DEFAULT 'scheduled',
  queue_number INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.appointments TO authenticated;
GRANT ALL ON public.appointments TO service_role;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_appt_updated BEFORE UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Staff read appt" ON public.appointments FOR SELECT TO authenticated USING (public.is_clinical_staff(auth.uid()));
CREATE POLICY "Staff manage appt" ON public.appointments FOR ALL TO authenticated USING (public.is_clinical_staff(auth.uid())) WITH CHECK (public.is_clinical_staff(auth.uid()));

-- ============ LAB TESTS ============
CREATE TABLE public.lab_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES public.patients(id) ON DELETE SET NULL,
  patient_name TEXT NOT NULL,
  centre_id UUID NOT NULL REFERENCES public.health_centres(id) ON DELETE CASCADE,
  test_name TEXT NOT NULL,
  status public.lab_status NOT NULL DEFAULT 'pending',
  result TEXT,
  technician_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lab_tests TO authenticated;
GRANT ALL ON public.lab_tests TO service_role;
ALTER TABLE public.lab_tests ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_lab_updated BEFORE UPDATE ON public.lab_tests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Staff read lab" ON public.lab_tests FOR SELECT TO authenticated USING (public.is_clinical_staff(auth.uid()));
CREATE POLICY "Staff manage lab" ON public.lab_tests FOR ALL TO authenticated USING (public.is_clinical_staff(auth.uid())) WITH CHECK (public.is_clinical_staff(auth.uid()));

-- ============ COMPLAINTS ============
CREATE TABLE public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submitter_name TEXT,
  submitter_phone TEXT,
  centre_id UUID REFERENCES public.health_centres(id) ON DELETE SET NULL,
  category TEXT NOT NULL DEFAULT 'general',
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status public.complaint_status NOT NULL DEFAULT 'open',
  priority TEXT NOT NULL DEFAULT 'medium',
  resolved_at TIMESTAMPTZ,
  submitted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.complaints TO authenticated;
GRANT ALL ON public.complaints TO service_role;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_comp_updated BEFORE UPDATE ON public.complaints FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Staff read complaints" ON public.complaints FOR SELECT TO authenticated USING (public.is_clinical_staff(auth.uid()));
CREATE POLICY "Anyone submit complaint" ON public.complaints FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff update complaints" ON public.complaints FOR UPDATE TO authenticated USING (public.is_clinical_staff(auth.uid()));
CREATE POLICY "Admins delete complaints" ON public.complaints FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

-- ============ DOCTOR ATTENDANCE ============
CREATE TABLE public.doctor_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  centre_id UUID NOT NULL REFERENCES public.health_centres(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL DEFAULT CURRENT_DATE,
  check_in TIMESTAMPTZ,
  check_out TIMESTAMPTZ,
  check_in_lat NUMERIC(9,6),
  check_in_lng NUMERIC(9,6),
  check_out_lat NUMERIC(9,6),
  check_out_lng NUMERIC(9,6),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(doctor_id, attendance_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.doctor_attendance TO authenticated;
GRANT ALL ON public.doctor_attendance TO service_role;
ALTER TABLE public.doctor_attendance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own attendance" ON public.doctor_attendance FOR SELECT TO authenticated USING (auth.uid() = doctor_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Users insert own attendance" ON public.doctor_attendance FOR INSERT TO authenticated WITH CHECK (auth.uid() = doctor_id);
CREATE POLICY "Users update own attendance" ON public.doctor_attendance FOR UPDATE TO authenticated USING (auth.uid() = doctor_id);

-- ============ PATIENT FOOTFALL ============
CREATE TABLE public.patient_footfall (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  centre_id UUID NOT NULL REFERENCES public.health_centres(id) ON DELETE CASCADE,
  footfall_date DATE NOT NULL DEFAULT CURRENT_DATE,
  hour INTEGER,
  patient_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.patient_footfall TO authenticated;
GRANT ALL ON public.patient_footfall TO service_role;
ALTER TABLE public.patient_footfall ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed in read footfall" ON public.patient_footfall FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff write footfall" ON public.patient_footfall FOR ALL TO authenticated USING (public.is_clinical_staff(auth.uid())) WITH CHECK (public.is_clinical_staff(auth.uid()));

-- ============ ALERTS ============
CREATE TABLE public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  centre_id UUID REFERENCES public.health_centres(id) ON DELETE CASCADE,
  severity public.alert_severity NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  source_module TEXT,
  resolved BOOLEAN NOT NULL DEFAULT false,
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.alerts TO authenticated;
GRANT ALL ON public.alerts TO service_role;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_alerts_updated BEFORE UPDATE ON public.alerts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE POLICY "Signed in read alerts" ON public.alerts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff manage alerts" ON public.alerts FOR ALL TO authenticated USING (public.is_clinical_staff(auth.uid())) WITH CHECK (public.is_clinical_staff(auth.uid()));

-- ============ SEED DATA ============
INSERT INTO public.health_centres (name, code, type, district, state, address, contact_phone, incharge_name, bed_capacity, risk_score) VALUES
  ('Ranchi PHC Central', 'PHC-RAN-01', 'PHC', 'Ranchi', 'Jharkhand', 'Main Road, Ranchi', '+91 651 2200001', 'Dr. Anita Verma', 20, 35),
  ('Bokaro CHC', 'CHC-BOK-01', 'CHC', 'Bokaro', 'Jharkhand', 'Sector 4, Bokaro Steel City', '+91 6542 200002', 'Dr. Sanjay Prasad', 60, 52),
  ('Dhanbad District Hospital', 'DH-DHN-01', 'DH', 'Dhanbad', 'Jharkhand', 'Hospital Road, Dhanbad', '+91 326 2300003', 'Dr. Meena Singh', 120, 68),
  ('Jamshedpur PHC East', 'PHC-JSR-02', 'PHC', 'East Singhbhum', 'Jharkhand', 'Sakchi, Jamshedpur', '+91 657 2200004', 'Dr. Rakesh Kumar', 15, 28);

INSERT INTO public.medicines (name, generic_name, category, form, strength, unit, manufacturer, is_essential) VALUES
  ('Paracetamol 500mg', 'Paracetamol', 'Analgesic', 'Tablet', '500mg', 'tablet', 'Cipla', true),
  ('Amoxicillin 500mg', 'Amoxicillin', 'Antibiotic', 'Capsule', '500mg', 'capsule', 'Sun Pharma', true),
  ('ORS Sachet', 'Oral Rehydration Salts', 'Electrolyte', 'Powder', '21g', 'sachet', 'FDC', true),
  ('Insulin Regular', 'Human Insulin', 'Antidiabetic', 'Injection', '100IU/ml', 'vial', 'Novo Nordisk', true),
  ('Metformin 500mg', 'Metformin HCl', 'Antidiabetic', 'Tablet', '500mg', 'tablet', 'USV', true),
  ('Iron & Folic Acid', 'Ferrous Sulphate + Folic Acid', 'Supplement', 'Tablet', '100mg+0.5mg', 'tablet', 'Emcure', true);
