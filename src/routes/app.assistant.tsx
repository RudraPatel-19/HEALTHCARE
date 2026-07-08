import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import {
  Bot,
  User,
  Send,
  Sparkles,
  Stethoscope,
  Activity,
  AlertTriangle,
  Lightbulb,
  Search,
  Database,
  Building2,
  Package,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { toast } from "sonner";
import { useAuthUser } from "@/hooks/use-auth";

export const Route = createFileRoute("/app/assistant")({
  head: () => ({
    meta: [{ title: "AI Assistant — SmartHealth" }, { name: "robots", content: "noindex" }],
  }),
  component: AssistantPage,
});

function AssistantPage() {
  const { data: user } = useAuthUser();
  const [messages, setMessages] = useState<
    {
      id: string;
      role: "user" | "assistant";
      text: string;
      type?: "insight" | "risk" | "general";
    }[]
  >([
    {
      id: "1",
      role: "assistant",
      text: t(
        "Hello! I am your SmartHealth AI Assistant. I can analyze recent clinical data, explain stock-out predictions, or suggest diagnostic codes. How can I help you today?",
      ),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = (text = input) => {
    if (!text.trim()) return;

    // Add user msg
    const newMsgs = [...messages, { id: Date.now().toString(), role: "user" as const, text }];
    setMessages(newMsgs);
    setInput("");
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      let replyText = t(
        "I've processed your query against the district database. Everything appears stable, but I recommend monitoring the outpatient numbers next week.",
      );
      let type: "insight" | "risk" | "general" = "general";

      const lower = text.toLowerCase();

      if (lower.includes("risk") || lower.includes("outbreak") || lower.includes("malaria")) {
        replyText =
          "**Risk Analysis Detected!**\n\n- **Malaria**: 62 cases reported this week (Up 30%).\n- **Primary Cluster**: Ranchi District Hospital Zone A.\n- **Recommendation**: Deploy fogging resources immediately. Alert nearby CHCs to stock up on Artemisinin-based Combination Therapy (ACT).";
        type = "risk";
      } else if (
        lower.includes("medicine") ||
        lower.includes("stock") ||
        lower.includes("shortage")
      ) {
        replyText =
          "**Inventory Insight**\n\n- **Dengue NS1 Antigen Kits** are critically low (15 remaining).\n- **Alternative**: I have drafted an emergency indent for 100 kits from the State Depot. Would you like me to dispatch it?\n\n*Note: Our predictive model expects a 40% surge in Dengue tests next week due to the monsoon.*";
        type = "insight";
      } else if (lower.includes("dashboard") || lower.includes("insight")) {
        replyText =
          "**District Dashboard Summary**\n\n- **Occupancy**: 84% average across all beds.\n- **Staff Attendance**: 92% (On-Time).\n- **Footfall**: 24,150 patients this month.\n\nAll metrics are within the nominal operational thresholds.";
      }

      setMessages((m) => [
        ...m,
        { id: Date.now().toString(), role: "assistant", text: replyText, type },
      ]);
      setIsTyping(false);
    }, 1500);
  };

  const quickPrompts = [
    {
      label: t("Analyze Centre Risks"),
      icon: AlertTriangle,
      query: "Show me the current disease risk analysis for Ranchi district.",
    },
    {
      label: t("Check Stock Shortages"),
      icon: Package,
      query: "Are there any critical medicine or test kit shortages?",
    },
    {
      label: t("Dashboard Insights"),
      icon: Activity,
      query: "Give me a quick summary of the district dashboard metrics.",
    },
    {
      label: t("Diagnostic Assistant"),
      icon: Stethoscope,
      query: "Suggest alternative medicines for Amoxicillin.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-elevated">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-violet-500" /> {t("Artificial Intelligence")}
            </div>
            <h1 className="mt-1 text-2xl font-bold">{t("Healthcare Assistant")}</h1>
            <p className="text-sm text-muted-foreground">
              {t(
                "Ask questions in natural language to query databases, interpret predictions, and get clinical insights.",
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Chat Area */}
        <div className="lg:col-span-3 rounded-2xl border bg-panel shadow-sm flex flex-col h-[650px]">
          <div className="p-4 border-b bg-secondary/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
              <h3 className="font-bold text-sm">{t("SmartHealth Copilot")}</h3>
            </div>
            <button
              onClick={() => setMessages([messages[0]])}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              {t("Clear Chat")}
            </button>
          </div>

          {/* Message Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-4 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === "user" ? "bg-primary text-white" : "bg-violet-500/10 text-violet-600"}`}
                >
                  {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div
                  className={`max-w-[80%] rounded-2xl px-5 py-3 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-white shadow-sm"
                      : msg.type === "risk"
                        ? "bg-destructive/10 border border-destructive/20 text-destructive-foreground"
                        : msg.type === "insight"
                          ? "bg-blue-500/10 border border-blue-500/20"
                          : "bg-secondary/40 border"
                  }`}
                >
                  {/* Very basic markdown rendering simulation */}
                  {msg.text.split("\n").map((line, i) => {
                    if (line.startsWith("- **")) {
                      const parts = line.replace("- **", "").split("**:");
                      return (
                        <p key={i} className="mb-1">
                          <span className="font-bold text-foreground">● {parts[0]}:</span>
                          {parts[1]}
                        </p>
                      );
                    }
                    if (line.startsWith("**")) {
                      return (
                        <p key={i} className="font-bold text-base mb-2 text-foreground">
                          {line.replace(/\*\*/g, "")}
                        </p>
                      );
                    }
                    return (
                      <p key={i} className="mb-1 last:mb-0">
                        {line}
                      </p>
                    );
                  })}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-4">
                <div className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 bg-violet-500/10 text-violet-600">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="max-w-[80%] rounded-2xl px-5 py-4 text-sm bg-secondary/40 border flex gap-1 items-center h-[46px]">
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-ping" />
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-ping [animation-delay:0.2s]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-ping [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={endOfMessagesRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t bg-secondary/10">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="relative"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("Ask me anything about your facility data...")}
                className="input w-full pr-12 bg-panel shadow-sm h-12 rounded-xl"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="absolute right-2 top-2 h-8 w-8 flex items-center justify-center bg-primary text-white rounded-lg disabled:opacity-50 transition hover:bg-primary/90"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Quick Prompts Panel */}
        <div className="space-y-6">
          <div className="rounded-2xl border bg-panel p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-warning-foreground" /> {t("Quick Prompts")}
            </h3>
            <p className="text-xs text-muted-foreground">
              {t("Tap a chip below to instantly query the AI database.")}
            </p>

            <div className="flex flex-col gap-2">
              {quickPrompts.map((p, i) => {
                const Icon = p.icon;
                return (
                  <button
                    key={i}
                    onClick={() => handleSend(p.query)}
                    disabled={isTyping}
                    className="text-left text-xs font-semibold p-3 border rounded-xl hover:bg-secondary/50 transition flex items-center gap-3 disabled:opacity-50 group"
                  >
                    <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center group-hover:bg-panel transition shrink-0">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border bg-panel p-5 shadow-sm">
            <h3 className="font-bold text-sm mb-3">{t("Data Sources")}</h3>
            <ul className="text-[11px] text-muted-foreground space-y-2">
              <li className="flex items-center gap-2">
                <Database className="h-3.5 w-3.5" /> Supabase Clinical Data
              </li>
              <li className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5" /> Centre Bed & Staff Metrics
              </li>
              <li className="flex items-center gap-2">
                <Activity className="h-3.5 w-3.5" /> Footfall Telemetry
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
