import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Languages,
  CheckCircle2,
  FileText,
  Activity,
  AlertTriangle,
  Sparkles,
  Command,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/app/voice")({
  head: () => ({
    meta: [{ title: "Voice AI Dictation — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: VoicePage,
});

// TypeScript interfaces for Speech Recognition
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}
interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionResult {
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  readonly isFinal: boolean;
}
interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  start(): void;
  stop(): void;
}
declare global {
  interface Window {
    SpeechRecognition: { new (): SpeechRecognition };
    webkitSpeechRecognition: { new (): SpeechRecognition };
  }
}

function VoicePage() {
  const [recognizing, setRecognizing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [language, setLanguage] = useState<"en-IN" | "hi-IN">("en-IN");

  const [parsedForm, setParsedForm] = useState({
    patient: "",
    med: "",
    dose: "",
    frequency: "",
    notes: "",
  });

  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = language;

      rec.onstart = () => setRecognizing(true);
      rec.onend = () => setRecognizing(false);

      rec.onresult = (event) => {
        let currentTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            currentTranscript += event.results[i][0].transcript;
          }
        }
        if (currentTranscript) {
          setTranscript((prev) => prev + " " + currentTranscript);
          parsePrescription(currentTranscript.trim());
        }
      };

      rec.onerror = (e) => {
        if (e.error !== "no-speech") {
          toast.error(`Voice dictation error: ${e.error}`);
        }
        setRecognizing(false);
      };

      recognitionRef.current = rec;
    }
  }, [language]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      toast.error(
        t("Speech Recognition API is not supported in this browser. Please use Chrome/Edge."),
      );
      return;
    }
    if (recognizing) {
      recognitionRef.current.stop();
    } else {
      setTranscript("");
      recognitionRef.current.start();
    }
  };

  const parsePrescription = (text: string) => {
    const lower = text.toLowerCase();

    // Very basic NLP matching simulation for clinical entities
    if (lower.includes("paracetamol") || lower.includes("dolo")) {
      setParsedForm((prev) => ({ ...prev, med: "Paracetamol" }));
    }
    if (lower.includes("amoxicillin")) {
      setParsedForm((prev) => ({ ...prev, med: "Amoxicillin" }));
    }
    if (lower.includes("500") && lower.includes("mg")) {
      setParsedForm((prev) => ({ ...prev, dose: "500mg" }));
    }
    if (lower.includes("twice a day") || lower.includes("bd")) {
      setParsedForm((prev) => ({ ...prev, frequency: "Twice a day (BD)" }));
    }
    if (lower.includes("once a day") || lower.includes("od")) {
      setParsedForm((prev) => ({ ...prev, frequency: "Once a day (OD)" }));
    }

    // Basic patient name extraction if "patient name is X" is said
    const nameMatch = text.match(/patient name is ([a-zA-Z\s]+)/i);
    if (nameMatch && nameMatch[1]) {
      setParsedForm((prev) => ({ ...prev, patient: nameMatch[1].trim() }));
    }

    setParsedForm((prev) => ({ ...prev, notes: text }));
  };

  const clearForm = () => {
    setTranscript("");
    setParsedForm({ patient: "", med: "", dose: "", frequency: "", notes: "" });
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-elevated">
            <Mic className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-cyan-500" /> {t("AI Interaction")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Voice AI Assistant")}</h1>
            <p className="text-sm text-muted-foreground">
              {t(
                "Hands-free clinical documentation, form auto-filling, and speech-to-text dictation.",
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-secondary/50 p-1 rounded-xl border">
            <button
              onClick={() => setLanguage("en-IN")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${language === "en-IN" ? "bg-panel shadow-sm text-primary" : "text-muted-foreground"}`}
            >
              English
            </button>
            <button
              onClick={() => setLanguage("hi-IN")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${language === "hi-IN" ? "bg-panel shadow-sm text-primary" : "text-muted-foreground"}`}
            >
              हिंदी (Hindi)
            </button>
          </div>
        </div>
      </div>

      {!window.SpeechRecognition && !window.webkitSpeechRecognition && (
        <div className="rounded-2xl border bg-destructive/5 p-5 shadow-sm border-destructive/20 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
          <div>
            <h3 className="font-bold text-sm text-destructive">{t("Browser Not Supported")}</h3>
            <p className="text-xs text-muted-foreground mt-1">
              {t(
                "The native Web Speech API is not supported in your current browser. Please use Google Chrome or Microsoft Edge for Voice AI capabilities.",
              )}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Dictation Box */}
        <div className="rounded-2xl border bg-panel overflow-hidden shadow-sm flex flex-col h-[550px]">
          <div className="p-4 border-b bg-secondary/20 flex justify-between items-center">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Command className="h-4 w-4 text-primary" /> {t("Dictation Capture")}
            </h3>
            <span className="text-[10px] text-muted-foreground uppercase font-bold">
              {t("Try saying: 'Patient name is Rahul, prescribe Paracetamol 500mg twice a day'")}
            </span>
          </div>

          <div className="flex-1 p-6 relative flex flex-col">
            <div
              className={`flex-1 rounded-2xl border-2 p-4 text-sm font-medium leading-relaxed overflow-y-auto transition-colors ${recognizing ? "border-primary/50 bg-primary/5 shadow-[0_0_20px_rgba(59,130,246,0.1)]" : "border-dashed border-secondary/50"}`}
            >
              {transcript ? (
                <p>{transcript}</p>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground text-center">
                  <Mic className="h-12 w-12 opacity-20 mb-4" />
                  <p>{t("Press the microphone button and start speaking.")}</p>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-center gap-4">
              <button
                onClick={toggleRecording}
                className={`h-16 w-16 rounded-full flex items-center justify-center shadow-elevated transition-transform hover:scale-110 ${recognizing ? "bg-destructive text-white animate-pulse" : "gradient-brand text-white"}`}
              >
                {recognizing ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
              </button>
            </div>

            {recognizing && (
              <div className="absolute top-8 right-8 flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-ping [animation-delay:0.4s]" />
              </div>
            )}
          </div>
        </div>

        {/* AI Form Filling Output */}
        <div className="rounded-2xl border bg-panel shadow-sm flex flex-col h-[550px]">
          <div className="p-4 border-b bg-secondary/20 flex justify-between items-center">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" /> {t("AI Clinical Parsing")}
            </h3>
            <button
              onClick={clearForm}
              className="text-[10px] font-bold text-destructive hover:underline"
            >
              {t("Clear Form")}
            </button>
          </div>

          <div className="p-6 space-y-5 flex-1 overflow-y-auto">
            <div className="p-4 border rounded-xl bg-cyan-50/50 dark:bg-cyan-950/20 border-cyan-100 dark:border-cyan-900 mb-6">
              <p className="text-xs font-semibold text-cyan-800 dark:text-cyan-400">
                {t(
                  "The Natural Language Processing engine listens to your dictation and automatically maps spoken entities into structured clinical fields below.",
                )}
              </p>
            </div>

            <div className="space-y-4">
              <label className="block">
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-2">
                  {t("Patient Name")}
                  {parsedForm.patient && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                </div>
                <input
                  readOnly
                  value={parsedForm.patient}
                  className="input font-semibold"
                  placeholder={t("Waiting for dictation...")}
                />
              </label>

              <label className="block">
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-2">
                  {t("Medicine")}
                  {parsedForm.med && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                </div>
                <input
                  readOnly
                  value={parsedForm.med}
                  className="input font-semibold"
                  placeholder={t("Waiting for dictation...")}
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block">
                  <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-2">
                    {t("Dosage")}
                    {parsedForm.dose && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                  </div>
                  <input
                    readOnly
                    value={parsedForm.dose}
                    className="input font-semibold"
                    placeholder={t("Waiting for dictation...")}
                  />
                </label>
                <label className="block">
                  <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-2">
                    {t("Frequency")}
                    {parsedForm.frequency && <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
                  </div>
                  <input
                    readOnly
                    value={parsedForm.frequency}
                    className="input font-semibold"
                    placeholder={t("Waiting for dictation...")}
                  />
                </label>
              </div>

              <label className="block">
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                  {t("Raw Doctor Notes")}
                </div>
                <textarea
                  readOnly
                  value={parsedForm.notes}
                  className="input h-24 font-medium"
                  placeholder={t("Raw transcript will appear here.")}
                />
              </label>
            </div>

            <button
              onClick={() => toast.success(t("Prescription Saved via Voice"))}
              className="w-full mt-4 rounded-xl gradient-brand py-3 text-sm font-bold text-white shadow-elevated"
            >
              {t("Save Prescription to EHR")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
