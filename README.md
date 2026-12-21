<div align="center">

# AegisHealth

### Your Health. Connected. Protected.

**A connected healthcare management prototype that brings the patient, physician, nurse, and hospital administrator into one coordinated care workflow.**

[**Explore Live Demo ↗**](https://aegis-healthcare.ai.studio/) · [Architecture](#system-architecture) · [Run Locally](#run-locally)

![React](https://img.shields.io/badge/React-Frontend-287E77?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Type%20Safety-287E77?style=flat-square&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-API-287E77?style=flat-square&logo=express&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-3D%20Anatomy-287E77?style=flat-square&logo=threedotjs&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini-AI%20Assistance-287E77?style=flat-square&logo=googlegemini&logoColor=white)

<img src="src/assets/images/story_clinical_team_1797838400889.jpg" alt="Concept illustration of a clinical team collaborating around a shared patient record" width="760" />

<sub>Clinical collaboration concept artwork from the AegisHealth landing page.</sub>

</div>

---

## The problem

A hospital runs on interdependent decisions: a physician creates an order, a nurse records its delivery, a patient needs to understand what happened, and an administrator coordinates resources. When those perspectives are disconnected, the care journey becomes difficult to follow.

AegisHealth explores a different approach: **four role-oriented workspaces organized around one shared patient record**. Rather than building four disconnected dashboards, the prototype models an end-to-end care lifecycle, with a particular focus on visibility, accountability, and patient participation.

> **Design premise:** A completed care task should be visible to the people involved in it, not disappear into an isolated system.

## What makes AegisHealth different

### 01 — The four-hour care verification loop

The signature workflow is a time-bound patient feedback mechanism. After a nurse documents a care task, the patient can review the entry, confirm receipt, or flag a discrepancy. Disputes and expired verification windows remain visible for review; the original record is preserved in the simulated audit history.

```mermaid
flowchart LR
    D["Doctor<br/>Assigns care"] --> N["Nurse<br/>Records outcome"]
    N --> P["Patient<br/>Reviews logged task"]
    P --> W{"4-hour<br/>window"}
    W -->|Confirm| C["Confirmed"]
    W -->|Dispute| R["Clinical review"]
    W -->|No response| E["Expired / unconfirmed"]
    R --> H["Shared care history"]
    C --> H
    E --> H
    classDef role fill:#e0f2ef,stroke:#287e77,color:#164e49;
    classDef state fill:#f4f6f8,stroke:#99a6ad,color:#26343b;
    class D,N,P,W role;
    class C,R,E,H state;
```

This feature is a fictional workflow demonstration, not a clinically validated verification or medication-safety mechanism. Patient confirmation does not replace professional assessment, and expiry does not prevent ongoing care.

### 02 — A visual patient record

A Three.js anatomical viewer connects body regions with relevant observations, recovery notes, and medications. The model assets cover skeletal, muscular, vascular, nervous-system, and organ views. The patient can explore health information visually, with a lightweight fallback when WebGL is unavailable.

<table>
  <tr>
    <td width="50%">
      <img src="src/assets/images/anatomy_body_preview_1797838399341.jpg" alt="Anatomical visualization concept" width="100%" />
    </td>
    <td width="50%">
      <img src="src/assets/images/ops_hospital_atrium_1797838401749.jpg" alt="Hospital operations concept illustration" width="100%" />
    </td>
  </tr>
  <tr>
    <td><strong>Spatial health understanding</strong><br/><sub>Anatomical concept preview used on the landing page.</sub></td>
    <td><strong>Operational intelligence</strong><br/><sub>Hospital concept imagery from the landing page.</sub></td>
  </tr>
</table>

### 03 — Clinical time, without waiting four real hours

The built-in **Demo Tools** support a simulated clinical clock. A reviewer can advance the clock to explore medication schedules and care verification expiry, without changing the system clock or waiting in real time.

## Four portals, one care journey

| Workspace | Designed for | Key workflows |
| :--- | :--- | :--- |
| **Patient** | Awareness and participation | Action Center, medications, prescriptions, care verification, recovery trends, 3D body map, reports, appointments and Smart Care Timeline |
| **Doctor** | Clinical coordination | Patient charts, prescriptions, daily workspace, appointment management, follow-up inbox and care dispute review |
| **Nurse** | Bedside execution | Assigned patient lists, ward and bed roster, medication administration records, vitals, outcome documentation and SBAR handover summary |
| **Administration** | Hospital operations | Admissions and discharges, bed utilization, staff and credential directories, billing, insurance, expenses, refunds and administrative activity |

The public landing page includes a separate interactive patient journey illustration:

**Admission → Clinical Planning → Nursing Care → Patient Verification → Follow-up**

That illustration is isolated from the actual portal demo records. Use the individual portal entry buttons to explore the implemented workflows.

## System architecture

```mermaid
flowchart TB
    L["Public landing page / demo access"]
    L --> P["Patient portal"]
    L --> D["Doctor portal"]
    L --> N["Nurse portal"]
    L --> A["Admin portal"]
    P --> S["Central Health Store<br/>shared browser state"]
    D --> S
    N --> S
    A --> S
    M["Fictional seed data"] --> S
    S <--> LS[("Browser LocalStorage<br/>selected persisted records")]
    P --> V["Three.js anatomy viewer"]
    V --> G["GLB model assets"]
    P --> E["Express API"]
    D --> E
    N --> E
    M --> E
    E --> AI["Google Gemini API<br/>server-side AI request handlers"]
    classDef teal fill:#e0f2ef,stroke:#287e77,color:#164e49;
    classDef core fill:#287e77,stroke:#164e49,color:#ffffff;
    class L,P,D,N,A,V,E teal;
    class S core;
```

**The distinction matters:** the Express server handles AI requests and serves the application, while clinical and administrative demo workflows primarily share a client-side TypeScript store. LocalStorage persists selected demo data in the browser. There is no deployed central clinical database or production-grade authorization layer.

### Technology stack

| Layer | Technologies |
| :--- | :--- |
| Interface | React, TypeScript, Tailwind CSS, Lucide icons |
| Interaction | Motion, accessibility and language contexts |
| 3D visualization | Three.js, GLB anatomical assets |
| Application state | Central TypeScript health store, in-memory state, LocalStorage |
| Backend | Node.js, Express, TSX |
| AI integration | Google Gemini through the Google Gen AI SDK |
| Build and tooling | Vite, Bun lockfile, TypeScript compiler |

### Source map

```text
AEGIS-HEALTHCARE/
├── public/
│   ├── assets/             # Imported demonstration assets
│   └── models/             # 3D anatomical models
├── src/
│   ├── assets/images/      # Landing page illustrations
│   ├── components/
│   │   ├── landing/        # Public platform and interactive journey
│   │   ├── auth/           # Demo sign-in and credential flow
│   │   ├── patient/        # Personal health workspace
│   │   ├── doctor/         # Physician workspace
│   │   ├── nurse/          # Ward and bedside workflows
│   │   ├── hospital/       # Admin, operations and finance
│   │   ├── anatomy/        # 3D visualization
│   │   └── ai/             # AI assistance interface
│   ├── context/           # Language and accessibility
│   ├── data/              # Fictional seed records
│   ├── services/          # Health store and domain services
│   ├── types/             # Shared TypeScript models
│   ├── utils/             # Formatting and clinical time helpers
│   └── App.tsx            # Portal composition
├── server.ts              # Express + Gemini server
├── package.json
└── .env.example
```

## Explore the live demo

**[Open AegisHealth](https://aegis-healthcare.ai.studio/)**

For a quick walkthrough:

1. Explore the connected care ecosystem and the five-stage patient journey on the homepage.
2. Open the **Patient** demo and inspect the Action Center and body map.
3. Sign out and open **Doctor** or **Nurse** to inspect their corresponding clinical workflows.
4. Open **Admin** to review ward capacity, credential directories, and financial records.
5. Use **Demo Tools** to explore the simulated clinical clock and verification window behavior.

The built-in demo accounts use fictional identities. Please do not enter real medical records, credentials, or personal information.

## Run locally

### Prerequisites

- Git
- Bun package manager and a compatible Node.js runtime
- A Gemini API key only if you want to exercise the AI endpoints

```bash
git clone https://github.com/yuvrajsandeepsingh-prog/AEGIS-HEALTHCARE.git
cd AEGIS-HEALTHCARE

bun install --frozen-lockfile
```

Copy the environment template:

```bash
# macOS / Linux
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Set your own `GEMINI_API_KEY` in `.env` if you intend to use Gemini-backed features. Keep the key on the server; never commit it or expose it in browser code.

```bash
bun run dev
```

Open **http://localhost:3000**. The Express server integrates Vite middleware during development.

### Checks and build

```bash
bun run lint    # TypeScript type check (tsc --noEmit)
bun run build   # Vite production frontend build
```

To serve a built frontend together with its Express API, set `NODE_ENV=production` and run `bun run start`. The server also provides a health endpoint at `/api/health`. The AI endpoints require a configured Gemini key for model-backed responses.

## Project boundaries

AegisHealth is an **educational portfolio prototype**, not a product approved for clinical use.

- The clinical, billing, bed and credential records are fictional. State is browser-local, not a multi-user clinical database.
- Role separation and verification are simulated application behaviors, not enforced server-side identity or security controls.
- AI responses are informational demonstration outputs, not diagnoses or treatment decisions. They are not clinically validated.
- SBAR handover is a read-only summary; persistent sign-off storage is not implemented.
- The repository includes build and type-check scripts, but does not currently include a dedicated automated unit-test or browser E2E suite.
- The visual illustrations above are concept assets, not screenshots of the live dashboards.

Potential future technical extensions include a database-backed API, enforced authorization, durable audit records, and automated cross-role integration tests. These are out of scope for the current portfolio demonstration.

---

<div align="center">

### Built by Yuvraj Sandeep Singh

B.E. Computer Engineering · Portfolio project

[GitHub Profile](https://github.com/yuvrajsandeepsingh-prog) · [Live AegisHealth Demo](https://aegis-healthcare.ai.studio/)

**One patient. One connected journey.**

</div>
