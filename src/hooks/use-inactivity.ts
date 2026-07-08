import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const INACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 minutes

export function useInactivityTimeout() {
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(async () => {
      console.warn("[Session Timeout] User inactive for 15 minutes. Logging out.");
      toast.warning("You have been signed out due to inactivity.", {
        duration: 5000,
      });
      await supabase.auth.signOut();
      window.location.href = "/";
    }, INACTIVITY_TIMEOUT);
  };

  useEffect(() => {
    // Event listeners to detect activity
    const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];

    // Initialize timer
    resetTimer();

    // Attach listeners
    const handleActivity = () => resetTimer();
    events.forEach((event) => {
      window.addEventListener(event, handleActivity);
    });

    // Cleanup
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      events.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, []);
}
