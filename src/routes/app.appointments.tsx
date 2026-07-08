import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Calendar,
  Clock,
  UserRound,
  Ticket,
  Bell,
  CheckCircle2,
  Stethoscope,
  Building2,
  Loader2,
  Plus,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/app/appointments")({
  head: () => ({
    meta: [
      { title: "Appointment Management — SmartHealth" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AppointmentsPage,
});

function AppointmentsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"book" | "queue" | "history">("book");
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);
  const [selectedCentre, setSelectedCentre] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(5);

  const slots = [
    "09:00 AM",
    "09:30 AM",
    "10:00 AM",
    "10:30 AM",
    "11:00 AM",
    "11:30 AM",
    "12:00 PM",
  ];

  const centresQuery = useQuery({
    queryKey: ["health_centres"],
    queryFn: async () => {
      const { data, error } = await supabase.from("health_centres").select("id, name");
      if (error) throw error;
      return data || [];
    },
  });

  const profilesQuery = useQuery({
    queryKey: ["profiles"],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("id, full_name, designation");
      if (error) throw error;
      return data || [];
    },
  });

  const appointmentsQuery = useQuery({
    queryKey: ["appointments_active"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("appointments")
        .select("*, doctor:profiles!doctor_id(full_name), centre:health_centres!centre_id(name)")
        .in("status", ["scheduled", "in_progress"])
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 5000,
  });

  const historyQuery = useQuery({
    queryKey: ["appointments_history", historyPage, historyPageSize],
    queryFn: async () => {
      const from = (historyPage - 1) * historyPageSize;
      const to = from + historyPageSize - 1;
      const { data, error, count } = await supabase
        .from("appointments")
        .select("*, doctor:profiles!doctor_id(full_name), centre:health_centres!centre_id(name)", {
          count: "exact",
        })
        .in("status", ["completed", "cancelled"])
        .order("created_at", { ascending: false })
        .range(from, to);
      if (error) throw error;
      return {
        data: data || [],
        count: count || 0,
      };
    },
    enabled: tab === "history",
  });

  const bookMutation = useMutation({
    mutationFn: async () => {
      if (!selectedCentre || !selectedSlot) throw new Error("Missing selections");
      const today = new Date();
      const timeParts = selectedSlot.split(" ");
      const timeNums = timeParts[0].split(":");
      let hours = parseInt(timeNums[0]);
      if (timeParts[1] === "PM" && hours < 12) hours += 12;
      today.setHours(hours, parseInt(timeNums[1]), 0, 0);

      const {
        data: { session },
      } = await supabase.auth.getSession();
      let pName = "Walk-in Patient";
      if (session?.user?.id) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", session.user.id)
          .single();
        if (profile?.full_name) pName = profile.full_name;
      }

      const queueNo = Math.floor(1 + Math.random() * 20);

      const { error } = await supabase.from("appointments").insert({
        centre_id: selectedCentre,
        doctor_id: selectedDoc,
        patient_name: pName,
        scheduled_at: today.toISOString(),
        status: "scheduled",
        queue_number: queueNo,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      toast.success(t("Appointment Booked Successfully"), {
        description: t("Your token has been generated."),
      });
      setTab("queue");
      setSelectedDoc(null);
      setSelectedSlot(null);
    },
    onError: (err: any) => {
      toast.error(err.message || t("Failed to book appointment"));
    },
  });

  const handleBook = () => {
    if (!selectedCentre || !selectedSlot) {
      toast.error(t("Please select a centre and time slot."));
      return;
    }
    bookMutation.mutate();
  };

  const activeAppointments = appointmentsQuery.data || [];
  const historyAppointments = historyQuery.data?.data || [];
  const currentToken = activeAppointments.length > 0 ? activeAppointments[0] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-elevated">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Stethoscope className="h-3.5 w-3.5 text-teal-500" /> {t("Patient Services")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Appointment & Queue")}</h1>
            <p className="text-sm text-muted-foreground">
              {t("Book consultations, track queue tokens, and estimate waiting times.")}
            </p>
          </div>
        </div>
      </div>

      <div className="flex border-b border-secondary overflow-x-auto">
        {[
          { id: "book", label: t("Book Appointment"), icon: Plus },
          { id: "queue", label: t("Live Token & Queue"), icon: Ticket },
          { id: "history", label: t("History & Notifications"), icon: Clock },
        ].map((tItem) => {
          const Icon = tItem.icon;
          return (
            <button
              key={tItem.id}
              onClick={() => setTab(tItem.id as any)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
                tab === tItem.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" /> {tItem.label}
              {tItem.id === "queue" && currentToken && (
                <div className="ml-1 h-2 w-2 rounded-full bg-success animate-pulse" />
              )}
            </button>
          );
        })}
      </div>

      {tab === "book" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-panel p-6 shadow-sm space-y-6">
            <div>
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" /> {t("Select Centre")}
              </h3>
              {centresQuery.isLoading ? (
                <Loader2 className="animate-spin h-5 w-5 text-muted-foreground" />
              ) : (
                <select
                  className="input w-full py-2 border rounded-xl"
                  value={selectedCentre || ""}
                  onChange={(e) => setSelectedCentre(e.target.value)}
                >
                  <option value="" disabled>
                    {t("Select a health centre")}
                  </option>
                  {(centresQuery.data || []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                <UserRound className="h-4 w-4 text-primary" /> {t("Select Doctor (Optional)")}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto">
                {(profilesQuery.data || []).map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedDoc(doc.id)}
                    className={`p-4 border rounded-xl text-left transition-all ${selectedDoc === doc.id ? "border-primary bg-primary/5 shadow-sm" : "hover:border-primary/50"}`}
                  >
                    <p className="font-bold text-sm">{doc.full_name || "Unknown Staff"}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {doc.designation || "Doctor"}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" /> {t("Select Time Slot")}
              </h3>
              <div className="flex flex-wrap gap-2">
                {slots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`px-4 py-2 border rounded-lg text-xs font-bold transition-all ${selectedSlot === slot ? "border-primary bg-primary text-white shadow-sm" : "hover:border-primary/50 bg-secondary/30"}`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleBook}
              disabled={!selectedCentre || !selectedSlot || bookMutation.isPending}
              className="w-full h-12 rounded-xl gradient-brand text-white font-bold shadow-elevated disabled:opacity-50 transition hover:scale-[1.02]"
            >
              {bookMutation.isPending ? (
                <Loader2 className="animate-spin h-5 w-5 mx-auto" />
              ) : (
                t("Generate Token")
              )}
            </button>
          </div>

          <div className="rounded-2xl border bg-panel p-6 shadow-sm hidden lg:block">
            <h3 className="font-bold text-lg mb-2">{t("Booking Guidelines")}</h3>
            <ul className="text-sm text-muted-foreground space-y-4 mt-6">
              <li className="flex gap-3">
                <CheckCircle2 className="h-5 w-5 text-success shrink-0" />{" "}
                {t("Tokens are valid only for the selected date and time slot.")}
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="h-5 w-5 text-success shrink-0" />{" "}
                {t("Please arrive at least 15 minutes prior to your estimated turn.")}
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="h-5 w-5 text-success shrink-0" />{" "}
                {t("Emergency cases may bypass the standard queue.")}
              </li>
            </ul>
          </div>
        </div>
      )}

      {tab === "queue" && (
        <div className="flex flex-col items-center justify-center py-10">
          {appointmentsQuery.isLoading ? (
            <Loader2 className="animate-spin h-8 w-8 text-muted-foreground" />
          ) : !currentToken ? (
            <div className="text-center">
              <Ticket className="h-16 w-16 text-muted-foreground opacity-20 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-muted-foreground">{t("No Active Token")}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {t("Book an appointment to generate a queue token.")}
              </p>
              <button
                onClick={() => setTab("book")}
                className="mt-4 px-4 py-2 bg-primary/10 text-primary rounded-lg font-bold text-sm hover:bg-primary hover:text-white transition"
              >
                {t("Book Now")}
              </button>
            </div>
          ) : (
            <div className="max-w-md w-full">
              <div className="bg-panel border-2 border-primary/20 rounded-3xl p-8 text-center shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-blue-500" />
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
                  {t("Your Token Number")}
                </p>
                <div className="text-5xl font-black mt-2 mb-6 text-primary tracking-tight">
                  TKN-{currentToken.id.substring(0, 4).toUpperCase()}
                </div>
                <div className="grid grid-cols-2 gap-4 text-left border-y py-6 my-6">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">
                      {t("Doctor")}
                    </p>
                    <p className="font-bold">
                      {(currentToken as any).doctor?.full_name || "General Staff"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">
                      {t("Time Slot")}
                    </p>
                    <p className="font-bold">
                      {new Date(currentToken.scheduled_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">
                      {t("Centre")}
                    </p>
                    <p className="font-bold">{(currentToken as any).centre?.name || "Unknown"}</p>
                  </div>
                </div>
                <div className="bg-secondary/30 rounded-2xl p-4 flex justify-between items-center text-left">
                  <div>
                    <p className="text-xs font-bold text-muted-foreground">{t("Current Queue")}</p>
                    <p className="text-2xl font-black">
                      {currentToken.queue_number}{" "}
                      <span className="text-sm font-medium text-muted-foreground">
                        {t("people ahead")}
                      </span>
                    </p>
                  </div>
                  <div className="h-12 w-px bg-border" />
                  <div>
                    <p className="text-xs font-bold text-muted-foreground">{t("Est. Wait")}</p>
                    <p className="text-2xl font-black text-warning-foreground">
                      {(currentToken.queue_number || 1) * 10}
                      <span className="text-sm font-medium text-muted-foreground">m</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "history" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border bg-panel overflow-hidden shadow-sm flex flex-col justify-between">
            <div>
              <div className="p-4 border-b bg-secondary/20">
                <h3 className="font-bold text-sm">{t("Past Appointments")}</h3>
              </div>
              <div className="divide-y">
                {historyQuery.isLoading && (
                  <div className="p-8 text-center text-muted-foreground">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin" />
                  </div>
                )}
                {historyAppointments.length === 0 && !historyQuery.isLoading && (
                  <div className="p-8 text-center text-muted-foreground">
                    {t("No past appointments found.")}
                  </div>
                )}
                {historyAppointments.map((a, i) => (
                  <div
                    key={i}
                    className="p-4 flex items-center justify-between hover:bg-secondary/20 transition"
                  >
                    <div>
                      <div className="font-bold text-sm">
                        {(a as any).doctor?.full_name || "General Checkup"}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {(a as any).centre?.name}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        {new Date(a.scheduled_at).toLocaleDateString()}
                      </div>
                      <div className="text-[10px] uppercase font-bold text-success mt-0.5">
                        {a.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pagination Controls */}
            {historyQuery.data && historyQuery.data.count > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-t p-4 bg-secondary/5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Show</span>
                  <select
                    value={historyPageSize}
                    onChange={(e) => {
                      setHistoryPageSize(Number(e.target.value));
                      setHistoryPage(1);
                    }}
                    className="rounded-lg border bg-secondary/50 px-2 py-1 focus:outline-none"
                  >
                    {[5, 10, 25, 50].map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                  <span>entries</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    disabled={historyPage <= 1}
                    onClick={() => setHistoryPage(historyPage - 1)}
                    className="rounded-xl border px-2.5 py-1 text-xs hover:bg-secondary disabled:opacity-50 transition"
                  >
                    Prev
                  </button>
                  <span className="text-xs font-semibold px-2">
                    Page {historyPage} of{" "}
                    {Math.ceil(historyQuery.data.count / historyPageSize) || 1}
                  </span>
                  <button
                    disabled={
                      historyPage >= (Math.ceil(historyQuery.data.count / historyPageSize) || 1)
                    }
                    onClick={() => setHistoryPage(historyPage + 1)}
                    className="rounded-xl border px-2.5 py-1 text-xs hover:bg-secondary disabled:opacity-50 transition"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-panel p-5 shadow-sm">
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" /> {t("Notifications")}
              </h3>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="mt-0.5">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{t("Feedback Submitted")}</p>
                    <p className="text-xs text-muted-foreground">
                      {t("Thank you for rating your last visit.")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
