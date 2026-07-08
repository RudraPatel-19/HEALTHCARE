# 🧠 SmartHealth – Brain.md

> **Single source of truth** — read this before touching any file.

---

## 1. Project Identity

| Key            | Value                                                                    |
| -------------- | ------------------------------------------------------------------------ |
| **App Name**   | SmartHealth                                                              |
| **Tagline**    | AI-Driven Health Centre & Supply Chain Management                        |
| **Stack**      | TanStack Start (React 19 + SSR) · Vite 8 · TypeScript 5 · TailwindCSS v4 |
| **Backend**    | Supabase (Postgres + Auth + Realtime)                                    |
| **UI Library** | shadcn/ui (Radix UI primitives) + Lucide icons + Recharts                |
| **Routing**    | TanStack Router (file-based, `/src/routes/`)                             |
| **State**      | TanStack Query (server state) + React `useState` (local)                 |
| **Forms**      | react-hook-form + zod                                                    |
| **Toasts**     | sonner                                                                   |

---

## 2. Real Project Path

```
/home/rudra/Downloads/HEALTH CARE/HEALTH CARE/   ← ACTUAL PROJECT ROOT
├── .env                        ← Supabase keys
├── brain.md                    ← THIS FILE
├── package.json
├── vite.config.ts
├── tsconfig.json
├── supabase/
│   ├── config.toml
│   └── migrations/
└── src/
    ├── assets/auth-hero.jpg
    ├── components/
    │   ├── brand.tsx           ← SmartHealthLogo, AuthShell, GovIndiaEmblem
    │   ├── logout-modal.tsx    ← Confirm-logout dialog
    │   ├── module-page.tsx
    │   └── ui/                 ← shadcn/ui (DO NOT edit)
    ├── hooks/use-auth.ts       ← useAuthUser(), useProfile(), useMyRoles(), initials()
    ├── integrations/
    │   ├── lovable/index.ts
    │   └── supabase/
    │       ├── client.ts       ← Supabase Proxy (lazy init, reads VITE_SUPABASE_* env vars)
    │       └── types.ts
    ├── lib/utils.ts            ← cn() class merger
    ├── routes/                 ← ALL ROUTES HERE
    ├── routeTree.gen.ts        ← AUTO-GENERATED — never edit
    ├── router.tsx
    ├── server.ts
    ├── start.ts
    └── styles.css              ← TailwindCSS v4 + CSS tokens
```

---

## 3. Authentication Flow (Complete)

```
/ (Login Page)
 ├─ Tab: Password → email+password → supabase.auth.signInWithPassword() → /app
 ├─ Tab: OTP/Phone → send OTP (phone/email) → verify 6-digit code → /app
 ├─ Google OAuth → lovable.auth.signInWithOAuth("google") → /app
 └─ Links:
     ├─ /auth/forgot-password  → supabase.auth.resetPasswordForEmail() → email link
     ├─ /reset-password        → supabase.auth.updateUser({ password }) → /app
     ├─ /auth/otp              → standalone OTP page (sends+verifies) → /auth/role
     ├─ /auth/language         → picks language → updates profile.language + localStorage
     ├─ /auth/role             → selects role → upserts user_roles table → /app
     └─ /auth/register         → supabase.auth.signUp() → /app or email confirm
```

### Auth Guard

- `app.tsx` `beforeLoad`: checks `supabase.auth.getUser()` → no user → redirect to `/`
- `index.tsx` `beforeLoad`: same check → user exists → redirect to `/app`
- `__root.tsx`: listens to `onAuthStateChange` (SIGNED_IN/SIGNED_OUT/USER_UPDATED) → invalidates router + query cache

### Session Storage

- JWT stored in `localStorage` (configured in `client.ts`)
- Auto-refresh via `autoRefreshToken: true`

---

## 4. Role-Based Access Control

| Role           | DB Value         | Permissions                                                |
| -------------- | ---------------- | ---------------------------------------------------------- |
| Admin          | `admin`          | District Mgmt, User Mgmt, Analytics, Supply Chain, Reports |
| Doctor         | `doctor`         | Patient Records, Diagnosis, AI Recs, Prescriptions         |
| Nurse          | `nurse`          | Patient Care, Vitals, Medicine Admin, Ward Mgmt            |
| Pharmacist     | `pharmacist`     | Medicine Inventory, Stock, Distribution, Expiry            |
| Lab Technician | `lab_technician` | Samples, Tests, Lab Dashboard, Equipment                   |

- Stored in `user_roles` table (`user_id UUID`, `role VARCHAR`)
- `useMyRoles()` fetches roles for current user
- Role is upserted on role-selection page (`/auth/role`)

---

## 5. Database Tables (Supabase)

| Table              | Key Columns                                                                |
| ------------------ | -------------------------------------------------------------------------- |
| `profiles`         | id, full_name, phone, language, designation, centre_id                     |
| `user_roles`       | user_id, role                                                              |
| `health_centres`   | id, name, district, type, risk_score, is_active                            |
| `medicines`        | id, name, generic_name, category, unit, barcode                            |
| `medicine_batches` | id, medicine_id, centre_id, quantity, reorder_level, expiry_date, batch_no |
| `patients`         | id, name, dob, gender, phone, centre_id                                    |
| `beds`             | id, ward, centre_id, status (available/occupied/maintenance)               |
| `alerts`           | id, title, message, severity, centre_id, resolved, created_at              |
| `appointments`     | id, patient_id, doctor_id, scheduled_at, status                            |
| `patient_footfall` | id, centre_id, footfall_date, patient_count                                |
| `attendance`       | id, doctor_id, centre_id, check_in, check_out, lat, lng                    |

---

## 6. Navigation Groups (Sidebar — `app.tsx`)

```
Overview:  Dashboard · Health Centres · Medicine Inventory [AI] · AI Forecasting · Redistribution
Clinical:  Bed Management · Patients · Doctor Attendance · Patient Footfall · Laboratory · Appointments
AI & Emerg: Voice AI · AI Assistant [New] · Emergency SOS · Complaints · Alerts
Insights:  Reports · Maps & GIS · Analytics
System:    Admin Panel · Offline Sync · Settings · Profile
```

Dynamic `/app/:section` handled by `app.$section.tsx` (scaffold for future modules)

---

## 7. Design System (styles.css tokens)

| Token           | Usage                               |
| --------------- | ----------------------------------- |
| `--brand-blue`  | Primary brand (headers, active nav) |
| `--brand-green` | Secondary brand (success, icons)    |
| `--panel`       | Card / sidebar background           |
| `--background`  | Page background                     |
| `--destructive` | Error / critical                    |
| `--warning`     | Warning amber                       |
| `--success`     | Success green                       |

**Key utility classes:**

- `.gradient-brand` → blue→green gradient background
- `.input` → styled form input
- `.shadow-elevated` → elevated card shadow
- `.auth-hero-bg` → auth page hero background

---

## 8. Module Status

| Route                   | Status      | Notes                                                                                                        |
| ----------------------- | ----------- | ------------------------------------------------------------------------------------------------------------ |
| `/`                     | ✅ Full     | Email+Password, OTP, Google OAuth                                                                            |
| `/auth/otp`             | ✅ Full     | Supabase signInWithOtp + verifyOtp                                                                           |
| `/auth/role`            | ✅ Full     | Upserts user_roles, shows live user info                                                                     |
| `/auth/language`        | ✅ Full     | Saves to profiles.language + localStorage                                                                    |
| `/auth/register`        | ✅ Full     | signUp with metadata                                                                                         |
| `/auth/forgot-password` | ✅ Full     | resetPasswordForEmail                                                                                        |
| `/reset-password`       | ✅ Full     | updateUser password                                                                                          |
| `/app` (Dashboard)      | ✅ Full     | Live stats from Supabase, 30s refresh                                                                        |
| `/app/profile`          | ✅ Full     | Edit profile, reset password                                                                                 |
| `/app/inventory`        | ✅ Full     |                                                                                                              |
| `/app/centres`          | ✅ Full     |                                                                                                              |
| `/app/beds`             | ✅ Full     |                                                                                                              |
| `/app/alerts`           | ✅ Full     |                                                                                                              |
| `/app/appointments`     | ✅ Full     |                                                                                                              |
| `/app/attendance`       | ✅ Full     |                                                                                                              |
| `/app/complaints`       | ✅ Full     |                                                                                                              |
| `/app/footfall`         | ✅ Full     |                                                                                                              |
| `/app/lab`              | ✅ Full     |                                                                                                              |
| `/app/patients`         | ✅ Full     |                                                                                                              |
| `/app/:section`         | 🟡 Scaffold | forecasting, redistribution, voice, assistant, emergency, reports, maps, analytics, admin, offline, settings |

---

## 9. Common Code Patterns

### Data fetch with React Query

```tsx
const { data, isLoading } = useQuery({
  queryKey: ["table-name"],
  queryFn: async () => {
    const { data, error } = await supabase.from("table").select("*");
    if (error) throw error;
    return data ?? [];
  },
  refetchInterval: 30_000,
});
```

### Mutation

```tsx
const mut = useMutation({
  mutationFn: async (payload) => {
    const { error } = await supabase.from("table").insert(payload);
    if (error) throw error;
  },
  onSuccess: () => {
    toast.success("Done");
    qc.invalidateQueries({ queryKey: ["table-name"] });
  },
  onError: (e: any) => toast.error(e.message),
});
```

### Auth-gated query

```tsx
const { data: user } = useAuthUser();
const query = useQuery({
  queryKey: ["data", user?.id],
  enabled: !!user?.id,
  queryFn: async () => { ... }
});
```

---

## 10. Development Commands

```bash
# Working directory: /home/rudra/Downloads/HEALTH CARE/HEALTH CARE/

npm run dev      # Start dev server → http://localhost:3000
npm run build    # Production build → .output/
npm run preview  # Preview build
npx tsc --noEmit # TypeScript check
```

---

## 11. Authentication Features Checklist ✅

- [x] Login with Email + Password (tab on login page)
- [x] Login with OTP / Phone (tab on login page + `/auth/otp` page)
- [x] Login with Google OAuth
- [x] Role-Based Login (Admin, Doctor, Nurse, Pharmacist, Lab Technician)
- [x] Registration (full form with role, centre, district)
- [x] Forgot Password (Supabase reset email)
- [x] Reset Password (deep link from email, `updateUser`)
- [x] Language Selection (12 Indian languages, persisted to DB + localStorage)
- [x] User Profile (view, edit, password reset)
- [x] Logout (confirm modal, `supabase.auth.signOut()`)
- [x] JWT Authentication (localStorage, auto-refresh)
- [x] OTP Verification (both phone SMS and email magic link)
- [x] Role-Based Access Control (user_roles table, upserted on role selection)
- [x] Audit Trail (Supabase auth events)
- [x] Session Persistence (localStorage, survives page refresh)
- [x] Auth State Sync (onAuthStateChange in root, invalidates all queries)

---

## 12. Rules (Never Break These)

1. **Never edit `routeTree.gen.ts`** — auto-generated
2. **Never edit `src/components/ui/`** — auto-generated shadcn
3. **VITE\_ prefix** = exposed to browser; non-prefixed = server only
4. **New routes** → `src/routes/app.mypage.tsx` (file-based convention)
5. **Always validate** forms before Supabase calls
6. **Always toast** on success/error: `toast.success()` / `toast.error()`
7. **No static JSON** — all data from Supabase
8. **Write to**: `/home/rudra/Downloads/HEALTH CARE/HEALTH CARE/` (not the zip subfolder)
