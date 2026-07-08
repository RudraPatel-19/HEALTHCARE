# SmartHealth AI — District Health & Supply Chain Management Platform

SmartHealth is an AI-driven, secure, offline-capable enterprise healthcare dashboard built to optimize public health centre (PHC) operations, prevent medicine stock-outs, avoid resource scheduling conflicts, and manage patient admissions seamlessly.

---

## 🚀 Key Features

- **PWA & Offline Capability**: Built-in Service Worker caching static assets, CDN resources, and stylesheets, providing continuous access during network drops. Includes a visual status banner and IndexedDB sync queues.
- **Appointment Scheduling & Conflict Prevention**: Automatic double-booking detection prevents overlapping time slots (within 30 minutes) at the same centre.
- **Bed Management**: Real-time occupancy tracking with automatic duplicate bed warning checks (`UNIQUE` constraints validated client-side).
- **Patient Registration**: Enforces Aadhaar (last 4 digits) format validations, age constraints, and checks for duplicate patient records before creation.
- **State-of-the-Art Security**:
  - Inactivity Timeout: Automatically signs inactive users out after 15 minutes of idle time.
  - Progressive login lockout with delay multipliers (locks out after 5 failures for 15 minutes).
  - Rate limiting of the authentication endpoints (max 10 requests per minute).
  - Zero-information-leakage auth error reporting ("Incorrect email or password").
  - Server-side email and password sanitization and schema checks.

---

## 🛠️ Technology Stack

- **Framework**: [TanStack Start](https://tanstack.com/router/v1/docs/start/overview) (full-stack React framework with SSR and server functions).
- **Bundler/Dev Server**: Vite.
- **Database / Backend-as-a-Service**: Supabase.
- **Styling**: Tailwind CSS & Lucide Icons.
- **Queries & Mutations**: TanStack React Query.

---

## 📥 Getting Started

### Prerequisites

- Node.js (v18+)
- npm or Bun
- Docker & Docker Compose (optional for containerized deployment)

### 🐋 Docker Deployment (Single-Command Setup)

1. Ensure your environment variables are configured in `.env` or passed inline.
2. Build and spin up the containers:
   ```bash
   docker-compose up --build -d
   ```
3. The platform will be live at `http://localhost:3000`.

### Native Installation

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env`:
   ```env
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

---

## 👥 Role-Based Access Control (RBAC) Matrix

| User Role      | Dashboard  |    Beds    |  Patients  | Inventory  | Lab Tests  | Admin Panel | Voice / Assistant |
| :------------- | :--------: | :--------: | :--------: | :--------: | :--------: | :---------: | :---------------: |
| **Admin**      | Read/Write | Read/Write | Read/Write | Read/Write | Read/Write | Full Access |    Full Access    |
| **Doctor**     |    Read    |    Read    | Read/Write |    Read    | Read/Write |  No Access  |    Full Access    |
| **Nurse**      |    Read    | Read/Write | Read/Write |    Read    |    Read    |  No Access  | Voice Input Only  |
| **Pharmacist** |    Read    | No Access  | No Access  | Read/Write | No Access  |  No Access  |  Assistant Only   |
| **Lab Tech**   |    Read    | No Access  |    Read    | No Access  | Read/Write |  No Access  |     No Access     |

---

## 📋 Standard Clinical Workflows

### 1. Patient Intake & Vitals Tracking

- Navigate to **Clinical** ➔ **Patients**.
- Click **Add Patient**, input fields (Name, Phone, Aadhaar, Age), and click Save.
- Open the patient profile to record symptoms, heart rate, temperature, blood pressure, and generate prescriptions.

### 2. Emergency SOS Alert Dispatch

- Select **AI & Emergency** ➔ **Emergency SOS**.
- Click the red **SOS** button. A 3-second safety countdown will begin.
- Once completed, the alert registers in the history queue and alerts nearby ambulance nodes automatically.

### 3. Supply Redistribution Flow

- Go to **Overview** ➔ **Redistribution**.
- Select the medicine needed (e.g. Paracetamol), enter the desired quantity, and click **Trigger Transfer Request**.
- The system automatically coordinates with neighboring CHCs with surplus batches.

### 4. Offline Work Mode

- In case of a network disconnect, a yellow warning bar appears: "Offline Mode — Changes will cache locally".
- Staff can continue entering patient data. Actions are held in the IndexedDB synchronization list.
- Navigate to **System** ➔ **Offline Sync** to manually trigger synchronization once the connection is restored.

---

## 🔒 Security Policies & Validation Rules

### 1. Inactivity Session Timeout

- The client monitors mouse, touch, scroll, and key interactions.
- After **15 minutes** of absolute idle time, the user is signed out, cache queries are cleared, and redirect to the login page is triggered.

### 2. Progressive Account Lockout

- **Middleware Location**: `src/lib/auth-validation.server.ts`
- Limits login requests to **10 per minute** per IP.
- Locks accounts for **15 minutes** after **5 consecutive failed attempts**.
- Delay increases exponentially with each consecutive failed login.

### 3. Form Input Sanitization

- All HTML/Script tags are stripped out server-side.
- Email fields verified with a strict Zod schema regex.
- All auth response errors are completely generic to prevent username/email enumeration.
