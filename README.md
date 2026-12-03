# 🛡️ CYBERLAB X
### Advanced Cybersecurity, Password Security & Mobile Device Intelligence Laboratory

A production-grade cybersecurity education, password analysis, attack simulation, cryptographic hashing, WebUSB hardware security, and **Mobile Device Intelligence** laboratory built with **React 18 + Vite**, **Tailwind CSS**, **Framer Motion**, **Node.js Express**, **Kotlin (Android Companion)**, and **Supabase PostgreSQL**.

---

## 📑 Table of Contents
- [Architecture & Tech Stack](#-architecture--tech-stack)
- [Design System & Interface](#-design-system--interface)
- [Mobile Device Intelligence Module](#-mobile-device-intelligence-module)
- [Android Companion Application](#-android-companion-application)
- [Core Laboratory Features](#-core-laboratory-features)
- [Database Schema & Security (RLS)](#-database-schema--security-rls)
- [API Endpoints](#-api-endpoints)
- [Setup & Installation](#-setup--installation)

---

## 💻 Architecture & Tech Stack

```
CYBERLAB X
├── frontend/                     # React 18 + Vite SPA
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout/           # Sidebar, Navbar, Main Layout
│   │   │   ├── UI/               # SpeedometerGauge, RiskDistributionChart, GlassCard, StrengthMeter
│   │   │   └── Mobile/           # PhoneCompanionModal, ActivityTerminal
│   │   ├── pages/
│   │   │   ├── mobile/           # MobileIntelligencePage (10-tab Mobile Intelligence Lab)
│   │   │   ├── dashboard/        # CYBERLOCK Dashboard with live telemetry
│   │   │   ├── analyzer/         # Password Analyzer (real-time entropy & pattern detection)
│   │   │   ├── generator/        # Secure Password Generator (Web Crypto API)
│   │   │   ├── attack/           # Attack Simulator (Brute-force, Dictionary, Pattern Analysis)
│   │   │   ├── hash/             # Cryptographic Hash Lab (SHA-256/384/512, Avalanche Effect)
│   │   │   ├── usb/              # USB Hardware Lab (WebUSB device inspection)
│   │   │   ├── reports/          # Security Reports with jsPDF export and filtering
│   │   │   ├── learning/         # 8 Cybersecurity modules with interactive quizzes & progress
│   │   │   └── admin/            # Role-gated Admin Panel with system analytics & user management
│   │   ├── lib/                  # Web Crypto utilities, password entropy algorithms, Supabase client
│   │   └── store/                # Zustand authentication & session store
│   └── tailwind.config.js
│
├── backend/                      # Node.js + Express REST API
│   ├── middleware/               # Supabase JWT auth verification, strict rate limiting, Helmet
│   ├── routes/                   # /api/mobile, /api/reports, /api/scans, /api/admin
│   └── server.js                 # Express server with CORS & security headers
│
├── android-companion/            # Standalone Android Kotlin Companion App
│   ├── app/src/main/
│   │   ├── java/com/cyberlabx/companion/
│   │   │   ├── MainActivity.kt
│   │   │   ├── ConsentActivity.kt
│   │   │   ├── service/DataSharingService.kt
│   │   │   └── model/ConsentModels.kt
│   │   └── res/layout/activity_consent.xml
│   └── AndroidManifest.xml
│
└── supabase/
    └── migrations/
        ├── 001_initial_schema.sql                # User profiles, security reports, scans
        └── 002_mobile_intelligence_schema.sql    # Devices, consent sessions, permissions, contacts, calls, files, audit logs
```

---

## 📱 Mobile Device Intelligence Module

When an Android smartphone is connected via USB Type-C:

1. **Detection & Notification**:
   - Hardware detection via standard WebUSB API (`navigator.usb.requestDevice`).
   - High-fidelity simulated Android environment (`Google Pixel 8 Pro`) for testing without physical hardware.
   - Real-time connection banner toaster in the web dashboard.
2. **Informed Consent Protocol**:
   - **Interactive Phone Screen Simulator**: A real-time mobile screen mockup in the web UI allowing users to experience the phone consent notification:
     - Title: `CYBERLAB X DATA SHARING REQUEST`
     - Granular switches: Basic Device Info, Owner-Approved Contacts, Approved Phone Numbers, Call History, Selected Files (SAF), Selected Photos.
     - Actions: `APPROVE SELECTED DATA`, `DENY REQUEST`, `REVOKE ACCESS`.
3. **10 Laboratory Tabs**:
   - **Overview**: Live status metrics, quick action bar, device hardware summary, mini terminal stream.
   - **Device Connection**: USB bus descriptors (VID, PID, Serial, Protocol), session consent state.
   - **Device Information**: Model, Android OS, Battery level & fast-charging telemetry, Storage space (total vs free).
   - **Contacts Manager**: Searchable and filterable table displaying only owner-approved contacts with type tags and instant revocation.
   - **Call History Analyzer**: Displays explicitly authorized records (incoming/outgoing/missed, duration, timestamp).
   - **Storage Access Framework (SAF) File Sharing**: File transfer interface showcasing file name, type, size, SHA-256 digest, and transfer progress.
   - **Security Analysis**: In-depth architecture breakdown of Android Titan M2/Knox HSM, Lock-Screen Isolation, SELinux sandboxes, and USB Debugging RSA key authorization.
   - **Activity Terminal**: Full-height live terminal streaming timestamped events with severity colors, export to `.log`, and simulation flags.
   - **Permissions Matrix & WhatsApp Security**:
     - Independent permission category toggle switches.
     - **WhatsApp Integration Status**:
       > *"WhatsApp private data access is not available through this USB website connection."*
       Explains why WhatsApp databases and messages cannot be extracted via USB due to Signal Protocol hardware encryption.

---

## 🤖 Android Companion Application (Kotlin)

Located in `android-companion/`:
- Built in Kotlin with Material Components and Android SDK 34 (Android 14).
- Implements `ConsentActivity` with runtime permission flows for `READ_CONTACTS` and `READ_CALL_LOG`.
- Uses Android's Storage Access Framework (SAF) for document sharing.
- `DataSharingService.kt` transmits only owner-approved datasets over encrypted HTTPS endpoints to `/api/mobile/sync`.

---

## 🗄️ Database Schema & RLS

- Migration `002_mobile_intelligence_schema.sql`:
  - `connected_devices`: Hardware specs, battery, storage, connection status.
  - `device_sharing_sessions`: Consent session state, timestamps, expirations.
  - `sharing_permissions`: Granular category approval flags.
  - `approved_contacts`: Owner-approved contacts with WhatsApp verification flag.
  - `approved_call_records`: Explicitly authorized incoming/outgoing records.
  - `shared_files`: Documents selected via SAF with SHA-256 digests.
  - `device_activity_logs`: Timestamped audit trail of all connection and consent events.
  - Strict PostgreSQL Row Level Security (RLS) ensures users can only access records from their own devices and sessions.

---

## 🚀 Running Locally

```bash
# Terminal 1 — Backend (Express API)
cd cyberlab-x/backend
npm run dev

# Terminal 2 — Frontend (Vite + React)
cd cyberlab-x/frontend
npm run dev
```

Visit **http://localhost:5173/mobile** for the Mobile Device Intelligence Module or **http://localhost:5173** for the main dashboard.
