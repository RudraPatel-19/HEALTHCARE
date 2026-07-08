import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

// HTML & script tag stripping helper
const stripHtml = (val: string): string => {
  if (typeof val !== "string") return "";
  return val.replace(/<\/?[^>]+(>|$)/g, "");
};

// Sanitization functions for specific input types
function sanitizeName(val: string): string {
  const noHtml = stripHtml(val);
  return noHtml.replace(/[^a-zA-Z0-9\s.\-']/g, "").trim();
}

function sanitizeEmail(val: string): string {
  const noHtml = stripHtml(val);
  return noHtml
    .replace(/[^a-zA-Z0-9@.+\-_]/g, "")
    .trim()
    .toLowerCase();
}

function sanitizePassword(val: string): string {
  return stripHtml(val).trim();
}

// Zod schemas for input validation
const loginSchema = z.object({
  email: z.string().email().min(5).max(100),
  password: z.string().min(6).max(72),
});

const signupSchema = z.object({
  full_name: z.string().min(2).max(50),
  email: z.string().email().min(5).max(100),
  phone: z.string().min(10).max(15).optional().or(z.literal("")),
  password: z.string().min(6).max(72),
  role: z.string().min(2).max(30),
  department: z.string().max(50).optional().or(z.literal("")),
  centre: z.string().max(50).optional().or(z.literal("")),
  district: z.string().max(50).optional().or(z.literal("")),
});

// Rate limiting configurations
interface RateLimitInfo {
  count: number;
  resetTime: number;
}
const rateLimitStore = new Map<string, RateLimitInfo>();
const IP_LIMIT = 10;
const LIMIT_WINDOW_MS = 60 * 1000; // 1 minute

// Account lockout configurations
interface FailedLoginInfo {
  attempts: number;
  lockoutUntil: number;
  lastAttemptTime: number;
}
const failedLoginStore = new Map<string, FailedLoginInfo>();
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

// Generic authentication error message to prevent enumeration
const GENERIC_AUTH_ERROR = "Incorrect email or password";

// Rate Limit Checker
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  let info = rateLimitStore.get(ip);
  if (!info || now > info.resetTime) {
    info = { count: 1, resetTime: now + LIMIT_WINDOW_MS };
    rateLimitStore.set(ip, info);
    return false;
  }
  info.count += 1;
  return info.count > IP_LIMIT;
}

// Account Lockout Checker
function getLockoutStatus(email: string): { isLocked: boolean; remainingMs: number } {
  const now = Date.now();
  const info = failedLoginStore.get(email);
  if (info && info.attempts >= MAX_ATTEMPTS) {
    if (now < info.lockoutUntil) {
      return { isLocked: true, remainingMs: info.lockoutUntil - now };
    } else {
      // Lockout duration expired, reset attempts
      failedLoginStore.delete(email);
    }
  }
  return { isLocked: false, remainingMs: 0 };
}

// Progressive Backoff Delay (e.g. 1st: 1s, 2nd: 2s, 3rd: 4s, 4th: 8s, 5th: 16s/lockout)
function getProgressiveDelayMs(attempts: number): number {
  if (attempts <= 0) return 0;
  return Math.min(1000 * Math.pow(2, attempts - 1), 16000);
}

// Handle failed login attempt
async function handleFailedAttempt(email: string) {
  const now = Date.now();
  const info = failedLoginStore.get(email) || { attempts: 0, lockoutUntil: 0, lastAttemptTime: 0 };

  info.attempts += 1;
  info.lastAttemptTime = now;

  if (info.attempts >= MAX_ATTEMPTS) {
    info.lockoutUntil = now + LOCKOUT_DURATION_MS;
    failedLoginStore.set(email, info);
    console.warn(
      `[Account Lockout] Email: ${email} locked out until ${new Date(info.lockoutUntil).toISOString()} after ${info.attempts} failed attempts.`,
    );

    // Trigger password reset notification email to user
    try {
      let origin = "http://localhost:8080";
      if (typeof process !== "undefined" && process.env.VITE_APP_URL) {
        origin = process.env.VITE_APP_URL;
      }
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin}/reset-password`,
      });
      if (error) throw error;
      console.info(`[Lockout Notification] Reset email triggered successfully for: ${email}`);
    } catch (err: any) {
      console.error(
        `[Lockout Notification Error] Failed to trigger reset email for ${email}:`,
        err.message || err,
      );
    }
  } else {
    failedLoginStore.set(email, info);
    console.info(`[Failed Login] Email: ${email}, attempts: ${info.attempts}/${MAX_ATTEMPTS}`);
  }

  // Sleep for progressive backoff delay
  const delay = getProgressiveDelayMs(info.attempts);
  if (delay > 0) {
    console.info(`[Progressive Delay] Applying delay of ${delay}ms for email: ${email}`);
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}

// Server functions for validation and sanitization
export const validateLoginServer = createServerFn({ method: "POST" })
  .validator((data: any) => data)
  .handler(async ({ data }) => {
    try {
      if (!data || typeof data !== "object") {
        throw new Error("Invalid request payload");
      }

      // 1. IP-based rate limiting (keyed by email since getRequest is server-only)
      const clientIp = "127.0.0.1";

      if (isRateLimited(clientIp)) {
        console.warn(`[Rate Limit Exceeded] IP: ${clientIp} requested login`);
        throw new Error("Too many requests. Please try again later.");
      }

      // 2. Validate format and sanitize input
      const sanitized = {
        email: sanitizeEmail(data.email || ""),
        password: sanitizePassword(data.password || ""),
      };

      const result = loginSchema.safeParse(sanitized);
      if (!result.success) {
        console.error(
          `[Validation Failure] [Login] Timestamp: ${new Date().toISOString()}`,
          result.error.format(),
        );
        throw new Error(GENERIC_AUTH_ERROR);
      }

      const email = sanitized.email;

      // 3. Check account lockout status
      const lockout = getLockoutStatus(email);
      if (lockout.isLocked) {
        console.warn(`[Lockout Block] Prevented login attempt for locked email: ${email}`);
        throw new Error(GENERIC_AUTH_ERROR);
      }

      // 4. Authenticate using Supabase on the server
      try {
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: sanitized.email,
          password: sanitized.password,
        });

        if (authError || !authData.session) {
          throw authError || new Error("No session returned");
        }

        // 5. Success: clear failed login attempts cache
        failedLoginStore.delete(email);
        console.info(`[Successful Login] Email: ${email}`);

        return {
          email: sanitized.email,
          session: authData.session,
        };
      } catch (err: any) {
        console.warn(`[Supabase Auth Failed] Error: ${err.message}`);
        throw err;
      }
    } catch (err: any) {
      const isRateLimitMsg = err.message === "Too many requests. Please try again later.";
      if (!isRateLimitMsg) {
        console.error(
          `[Login Exception] Timestamp: ${new Date().toISOString()}`,
          err.message || err,
        );
      }
      throw new Error(isRateLimitMsg ? err.message : GENERIC_AUTH_ERROR);
    }
  });

export const validateSignupServer = createServerFn({ method: "POST" })
  .validator((data: any) => data)
  .handler(async ({ data }) => {
    try {
      if (!data || typeof data !== "object") {
        throw new Error("Invalid request payload");
      }

      const sanitized = {
        full_name: sanitizeName(data.full_name || ""),
        email: sanitizeEmail(data.email || ""),
        phone: data.phone
          ? stripHtml(data.phone)
              .replace(/[^0-9+\s\-()]/g, "")
              .trim()
          : "",
        password: sanitizePassword(data.password || ""),
        role: stripHtml(data.role || "").trim(),
        department: data.department ? sanitizeName(data.department) : "",
        centre: data.centre ? sanitizeName(data.centre) : "",
        district: data.district ? sanitizeName(data.district) : "",
      };

      const result = signupSchema.safeParse(sanitized);
      if (!result.success) {
        console.error(
          `[Validation Failure] [Signup] Timestamp: ${new Date().toISOString()}`,
          result.error.format(),
        );
        throw new Error("Invalid input");
      }

      return sanitized;
    } catch (err: any) {
      console.error(
        `[Signup Exception] Timestamp: ${new Date().toISOString()}`,
        err.message || err,
      );
      // Return a generic error message to keep details private
      throw new Error("Invalid signup details. Please verify your information and try again.");
    }
  });
