# SkillSet AI — Intelligent Recognition of Prior Learning (RPL) Platform

**Smart India Hackathon Prototype — SIH26242**

> *"Recognising India's Existing Skills Through AI-Assisted, Evidence-Based and Standardised Assessment."*

## Overview

SkillSet AI is a multi-role frontend prototype built with React, TypeScript, Vite, Tailwind CSS, Recharts, React Hook Form, Zod, Framer Motion, and Lucide icons. It demonstrates the complete end-to-end Recognition of Prior Learning (RPL) workflow across three user roles:

1. **Worker / Candidate** (`/worker/*`) — Profile, Experience Declaration, AI Skill Mapping, Evidence Upload & Gallery, Practical Assessment view, Competency Report (with 5-axis Radar Chart, Print & Download).
2. **Assessor / Evaluator** (`/assessor/*`) — Dashboard analytics, Candidate Queue, Evidence Verification, Split-Panel Practical Evaluation Workspace (`0–4` rubric, advisory AI recommendations with override justification).
3. **Administrator** (`/admin/*`) — Platform Overview, Worker & Assessor Management (search, filter, sort, pagination, assessor assignment), Trades & Demo Qualification Packs, Assessment Reports & Approval, Platform Analytics.

## Demo Login Credentials

| Role | Email | Password |
| --- | --- | --- |
| **Worker** (Ramesh Kumar, 10 yrs Electrician) | `ramesh.kumar@skillset.demo` | `Worker@123` |
| **Assessor** (Anita Sharma) | `anita.sharma@skillset.demo` | `Assessor@123` |
| **Administrator** (Restricted) | `admin@skillset.demo` | `Admin@123` |

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Architecture Notes

- **Persistence & Offline Mode**: Uses browser `LocalStorage` and a basic PWA service worker (`public/sw.js`) to demonstrate offline draft saving and local change staging without claiming remote server sync.
- **Modular AI Service (`src/services/aiService.ts`)**: Simulates NLP skill extraction and contextual assistant guidance locally, structured for future FastAPI (`POST /api/v1/ai/...`) integration.
- **Demonstration Qualification Data**: Qualification references (e.g., `DEMO-QP-ELE-01`) and statistics are illustrative demonstration data only.
