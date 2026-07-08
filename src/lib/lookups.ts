import { supabase } from "@/integrations/supabase/client";

export async function loadCentres() {
  const { data } = await supabase.from("health_centres").select("id, name, district").order("name");
  return (data ?? []).map((c) => ({ value: c.id, label: `${c.name} · ${c.district}` }));
}

export async function loadMedicines() {
  const { data } = await supabase.from("medicines").select("id, name, strength").order("name");
  return (data ?? []).map((m) => ({
    value: m.id,
    label: `${m.name}${m.strength ? " · " + m.strength : ""}`,
  }));
}

export async function loadPatients() {
  const { data } = await supabase
    .from("patients")
    .select("id, full_name")
    .order("created_at", { ascending: false })
    .limit(100);
  return (data ?? []).map((p) => ({ value: p.id, label: p.full_name }));
}

export async function loadPatientsForAdmission() {
  const { data: occupiedBeds } = await supabase
    .from("beds")
    .select("patient_id")
    .eq("status", "occupied")
    .not("patient_id", "is", null);

  const occupiedIds = new Set((occupiedBeds ?? []).map((b) => b.patient_id));

  const { data: patients } = await supabase
    .from("patients")
    .select("id, full_name")
    .order("created_at", { ascending: false })
    .limit(100);

  const availablePatients = (patients ?? []).filter((p) => !occupiedIds.has(p.id));
  return availablePatients.map((p) => ({ value: p.id, label: p.full_name }));
}
