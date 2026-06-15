# Smart Job Portal – Premium AI-Powered Hiring SaaS

Connecting talent with opportunities using next-generation NLP semantic matching, real-time analytics, and an integrated AI Copilot interface.

[![Live Web Application](https://img.shields.io/badge/Live--Demo-Vercel-blueviolet?style=for-the-badge)](https://smart-job-portal-rho.vercel.app/)
[![FastAPI Service](https://img.shields.io/badge/AI--Service-FastAPI-green?style=for-the-badge)](http://localhost:8000/docs)
[![Database](https://img.shields.io/badge/Database-MongoDB-brightgreen?style=for-the-badge)](http://localhost:27017)

🌐 **Live Application URL**: [https://smart-job-portal-rho.vercel.app/](https://smart-job-portal-rho.vercel.app/)

---

## 🚀 Project Overview

**Smart Job Portal** is a world-class AI SaaS platform engineered to optimize the recruitment loop for candidates, recruiters, and platform administrators. Built on a cutting-edge dark-theme design system resembling premium interfaces like Vercel and Linear, the application integrates semantic parsing and scoring algorithms to align candidate profiles with target positions with near-zero lag.

---

## 😟 Problem Statement

Modern job search engines and Applicant Tracking Systems (ATS) suffer from massive inefficiencies:
1. **Keyword Stuffing vs. Core Competency**: Traditional systems match strings literally, overlooking matching skills described using synonyms or related concepts.
2. **Opaque Scoring**: Candidates apply to jobs blindly without knowing how well their resume aligns with the parser filters, leading to low response rates.
3. **Manual Recruiter Screening**: Recruiters waste hours review-filtering resumes manually, without cohesive metrics tracking suitability rankings or experience depth.
4. **Disjointed Tools**: Job seekers rely on multiple platforms to write resumes, review skill gaps, practice interview prep, and talk to coaches.

---

## ✨ Solution

Smart Job Portal solves these gaps through a unified **AI-First ecosystem**:
- **Semantic Vector Recommendations**: Computes cosine similarities between candidate resumes and job postings using Sentence Transformers embeddings.
- **ATS Keyword Matching**: Runs transparent audits of profiles against target roles, displaying matched/missing skill chips and visibility indices.
- **AI Career Copilot**: Provides a persistent side-drawer chatbot helper that reviews resume gaps, answers questions, and highlights high-affinity roles.
- **Automated Recruiter Rankings**: Ranks applicants instantly by combining NLP parsing confidence, years of experience, and degrees.
- **Unified Control Panel**: Clean, charts-heavy administrative interfaces monitoring growth telemetry across the entire user base.

---

## 📂 Project Architecture

```
smart-job-portal/
├── .github/workflows/  # CI/CD pipeline automation workflows
├── ai-service/         # FastAPI Python AI Microservice (Port 8000)
│   ├── app/            # FastAPI routers & spaCy NLP parsing engines
│   │   └── services/   # AI services blueprints
│   ├── requirements/   # Pip requirements (base, dev, prod)
│   └── tests/          # Unit, integration, and E2E test suites
├── backend/            # Node.js + Express API Gateway (Port 5000)
│   ├── config/         # Database and SMTP configuration
│   ├── controllers/    # Route handler logic
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Route definitions
│   ├── services/       # Service layer abstractions (ats, recommendation, etc.)
│   └── tests/          # Backend test suites
├── deployment/         # Production deployment assets (Render, Vercel, Docker, Nginx)
├── docs/               # System documentation, API specs, and credentials
├── frontend/           # React + Vite Frontend client (Port 80)
│   ├── src/
│   │   ├── components/ # Modular UI component libraries
│   │   │   ├── common/ # Shared UI elements (Navbar, Sidebar, ProtectedRoute)
│   │   │   └── copilot/# AI Copilot chat drawer component
│   │   ├── pages/      # Dashboards, Profile, Search, Analytics
│   │   └── services/   # Axios configuration and API interceptors
│   ├── tests/          # Frontend test suites
│   └── vercel.json     # Client router fallback config for Vercel
├── requirements/       # Project scope and business/functional requirements
├── scripts/            # Database seed, backup, reset, and E2E test scripts
├── .gitignore          # Production Git ignores (ignoring node_modules, envs, caches)
├── docker-compose.yml  # Local multi-container development environment
└── package.json        # Workspace orchestrator
```

---

## 🌟 Features

### 👤 Candidate Features
- **Onboarding Wizard**: Step-by-step wizard capturing summaries, goals, and skills to bootstrap job matching.
- **Drag-and-Drop Resume Upload**: Seamless PDF file drop zone with real-time extraction loaders.
- **Ashby-Style Job Listings**: 3-panel split layout featuring quick-search, list rows, and right-hand detail previews.
- **Application Tracking**: Detailed stage telemetry (Applied, Screening, Interview, Selected, Rejected).

### 💼 Recruiter Features
- **Recruiter Command Center**: High-density dashboard detailing job postings volume, total applicants, and active interviews.
- **Structured Job Creator**: Form publisher featuring salary range sliders and a customizable **Skills Tagger**.
- **Applicant Status Controls**: Simple status toggles mapping update signals directly back to candidates.

### 🛡️ Admin Features
- **Admin Control Center**: Visualizes platform growth telemetry (Total Users, Job Openings, Growth curves).
- **Users & Job Moderation**: Tabular controls to moderate user listings and job postings.

---

## 🤖 AI Features

1. **FastAPI NLP Parser**: Utilizes **spaCy** pipelines to ingest PDF resumes and extract name, contact, education, certifications, and skills.
2. **Resume Intelligence insights**: Displays visual summaries (Polar Radar Charts) measuring leadership, system depth, and technical affinity.
3. **ATS Alignment scoring**: Calculates precise alignment ratios between resume profiles and job listings, showing gaps in real-time.
4. **AI Prep Sheets Generator**: Generates custom technical, behavioral, and scenario question banks based on years of experience.
5. **Interactive Copilot Sidebar**: Sliding context window containing quick prompt chips to review resume health and match skills.

---

## 💻 Tech Stack

- **Frontend**: React 19, Vite, Material UI (MUI), Framer Motion (Animations), Recharts (Data Visualization), React Router DOM.
- **Backend (API Gateway)**: Node.js, Express, Mongoose, JWT authentication, Bcrypt password hashing, Multer (File uploads), Express Rate Limit.
- **AI Microservice**: Python 3.11, FastAPI, Uvicorn, spaCy (NLP), PyTorch, Sentence Transformers (semantic embeddings).
- **Database**: MongoDB.
- **Containerization**: Docker, Docker Compose, Nginx (Frontend server & gateway mapping).
- **Testing**: Playwright (E2E E2E testing).

---

## 📸 Test Screenshots (E2E Verification Runs)

These screenshots were captured during our automated QA runs and verified with **0 console errors**:

- **Candidate Space**: [Candidate Dashboard](file:///C:/Users/bsais/.gemini/antigravity-ide/brain/8a80e5bf-6964-47f3-9b95-a709720a4e0d/test_candidate_dashboard_uploaded.png) | [ATS Report Details](file:///C:/Users/bsais/.gemini/antigravity-ide/brain/8a80e5bf-6964-47f3-9b95-a709720a4e0d/test_ats_analyzer_results.png) | [AI Copilot Interface](file:///C:/Users/bsais/.gemini/antigravity-ide/brain/8a80e5bf-6964-47f3-9b95-a709720a4e0d/test_ai_copilot_response.png)
- **Recruiter Space**: [Recruiter Control Center](file:///C:/Users/bsais/.gemini/antigravity-ide/brain/8a80e5bf-6964-47f3-9b95-a709720a4e0d/test_recruiter_dashboard.png) | [Hiring Analytics Metrics](file:///C:/Users/bsais/.gemini/antigravity-ide/brain/8a80e5bf-6964-47f3-9b95-a709720a4e0d/test_recruiter_analytics.png)
- **Admin Control Center**: [Admin Dashboard Panel](file:///C:/Users/bsais/.gemini/antigravity-ide/brain/8a80e5bf-6964-47f3-9b95-a709720a4e0d/test_admin_dashboard.png)
- **Responsiveness Checks**: [1920px Desktop Layout](file:///C:/Users/bsais/.gemini/antigravity-ide/brain/8a80e5bf-6964-47f3-9b95-a709720a4e0d/test_resp_1920.png) | [768px Tablet Layout](file:///C:/Users/bsais/.gemini/antigravity-ide/brain/8a80e5bf-6964-47f3-9b95-a709720a4e0d/test_resp_768.png) | [390px Mobile View](file:///C:/Users/bsais/.gemini/antigravity-ide/brain/8a80e5bf-6964-47f3-9b95-a709720a4e0d/test_resp_390.png)

---

## ⚙️ Setup Guide

### Local Docker Stack Launch (Recommended)
Make sure **Docker Desktop** is running, then run the root start command:
```bash
# Install tool configurations
npm install

# Build containers, start services in background, and open browser
npm start
```
*Port configuration mappings: Frontend operates on `http://localhost/` (Port 80), Backend API on `5000`, and FastAPI on `8000`.*

### Manual Dev Environment setup
If you want to run the microservices locally without containers:
1. **MongoDB**: Connect to a local MongoDB instance on `mongodb://localhost:27017/smart-job-portal`.
2. **AI Service**:
   ```bash
   cd ai-service
   pip install -r requirements.txt
   python -m spacy download en_core_web_sm
   uvicorn app.main:app --port 8000 --reload
   ```
3. **Backend API Gateway**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
4. **Vite Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## 🚢 Deployment Guide

To deploy the production-ready application to a remote cloud environment (AWS EC2, DigitalOcean, Google Cloud):

1. **Configure Environment Variables**:
   - Local and production credentials (`.env`, `.env.local`, etc.) are fully ignored by `.gitignore` to protect production secret keys.
   - Refer to [.env.example](file:///c:/Users/bsais/OneDrive/Desktop/aiml-ds/smart%20job%20portal/backend/.env.example) files in `frontend/`, `backend/`, and `ai-service/` for expected keys.
   - Create a production `.env` file inside `backend/` and configure database, secrets, and URLs:
     ```env
     PORT=5000
     NODE_ENV=production
     MONGO_URI=mongodb://production-mongo-ip:27017/smart-job-portal
     JWT_SECRET=use-a-secure-long-random-string-in-production-deployments
     JWT_EXPIRE=30d
     AI_SERVICE_URL=http://ai-service-internal-ip:8000
     FRONTEND_URL=https://your-domain.com
     ```
2. **Compile Production Frontend bundle**:
   - Running `npm run build` inside `frontend/` triggers Rolldown minification:
     ```bash
     vite build
     ```
   - Copy the output directory `frontend/dist` directly into the public Nginx html root (`/var/www/html/` or `/usr/share/nginx/html`).
3. **Gateway Reverse Proxy (nginx.conf)**:
   - Configure Nginx to serve static frontend bundles directly on port 80/443 and proxy `/api/*` requests back to the Express cluster, and `/ai/*` requests back to the Uvicorn workers.

---

## 🔑 Demo Credentials

Use these verified accounts to try out the system dashboards:

| Account Role | Username / Email | Password | Access Dashboard |
| :--- | :--- | :--- | :--- |
| **System Administrator** | `admin_test@example.com` | `Password123!` | [Admin Dashboard](http://localhost/admin-dashboard) |
| **Candidate Tester** | `candidate_test@example.com` | `Password123!` | [Candidate Dashboard](http://localhost/dashboard) |
| **Recruiter Tester** | `recruiter_test@example.com` | `Password123!` | [Recruiter Dashboard](http://localhost/recruiter-dashboard) |

---

## 🔮 Future Scope

- **Real-Time Video Interfacing**: Integrate WebRTC interview recording feeds with local transcription analysis.
- **Dynamic Skill Trees**: Map visual, interactive skill graph networks showing recommendations on certification courses.
- **Enterprise SSO Access**: Secure authentication controls supporting SAML and OAuth systems (Okta, Azure AD).
- **Multi-lingual Resume Parsing**: Support multi-lingual NLP extraction modules for global job listings.
- **Smart Contract Audits**: Secure candidates credentials verification checks mapped onto blockchain networks.
