# Smart Job Portal – Connecting Talent with Opportunities

[![Aesthetic Dashboard](https://img.shields.io/badge/UI--Design-Premium-blueviolet?style=for-the-badge)](http://localhost/)
[![FastAPI Service](https://img.shields.io/badge/AI--Service-FastAPI-green?style=for-the-badge)](http://localhost:8000/docs)
[![Database](https://img.shields.io/badge/Database-MongoDB-brightgreen?style=for-the-badge)](http://localhost:27017)

An AI-powered recruitment ecosystem connecting candidates, recruiters, and administrators through a streamlined, premium dashboard experience. Features include automated resume parsing, semantic job recommendation (Sentence Transformers), ATS alignment scoring, and recruiter candidate-ranking profiles.

---

## ⚡ Quick Start: Spin Up & Open Website

You can start the entire portal and automatically open the application in your web browser with a single command. 

> [!TIP]
> Make sure **Docker Desktop** is running on your machine before executing the commands below.

```bash
# 1. Install root dependencies (once, to enable launch tools)
npm install

# 2. Build, launch all containers in background, and auto-open the app
npm start
```

This starts all backend microservices, mounts volumes, spins up MongoDB, builds the React frontend, and launches `http://localhost/` in your default browser.

---

## 🛠️ Direct Commands to Open the Website

If you have already started the Docker stack manually via `docker-compose up --build` or want to re-open the portal directly from your terminal, run the appropriate command for your operating system:

| Operating System | Terminal / Shell | Command |
| :--- | :--- | :--- |
| **Windows** | PowerShell or CMD | `start http://localhost` |
| **macOS** | Terminal | `open http://localhost` |
| **Linux** | Bash / Shell | `xdg-open http://localhost` |

---

## ⚠️ Important Configuration & Port Mappings

Access the services in your browser using these verified URLs:

| Service Component | Host Access URL | Notes |
| :--- | :--- | :--- |
| **Frontend Application** | [http://localhost/](http://localhost/) | Main UI (Candidate & Recruiter portal) |
| **AI Microservice Status** | [http://localhost:8000/](http://localhost:8000/) | Verify AI Service is online |
| **AI Swagger API Docs** | [http://localhost:8000/docs](http://localhost:8000/docs) | Interactive Swagger UI API tests |
| **Backend API Gateway** | [http://localhost:5000/api](http://localhost:5000/api) | Node.js / Express API gateway endpoints |

> [!WARNING]
> **WSL2 / Windows Host Browser Restriction (ERR_ADDRESS_INVALID)**:
> Inside the Docker container logs, you might see `Uvicorn running on http://0.0.0.0:8000`.
> - `0.0.0.0` is a wildcard address used to bind the server inside the container. 
> - **Do not navigate to `http://0.0.0.0:8000`** in your browser. Browsers on Windows/macOS will fail to route to it. Always use **`http://localhost:8000`** to access the AI service from your host machine.

---

## 📂 Project Architecture

```
smart-job-portal/
├── backend/            # Node.js + Express API Gateway (Port 5000)
│   ├── config/         # Database and SMTP configuration
│   ├── controllers/    # Route handler logic
│   ├── models/         # Mongoose Schema definitions
│   └── server.js       # Main server entrance
├── frontend/           # React + Vite Frontend client (Port 80)
│   ├── src/
│   │   ├── components/ # Shared layout components (Navbar, Sidebar)
│   │   ├── pages/      # Dashboards, Profile, Search, Modals
│   │   └── services/   # Axios central API configuration
│   └── index.html      # Document HTML root (Outfit & Inter fonts)
├── ai-service/         # FastAPI Python AI Microservice (Port 8000)
│   ├── app/
│   │   ├── main.py     # FastAPI endpoints mappings
│   │   ├── parser.py   # spaCy NLP resume parser
│   │   └── recommender.py # Cosine embedding calculations
│   └── requirements.txt
├── docker-compose.yml  # Local multi-container environment configurations
├── package.json        # Root npm script orchestration
└── open-browser.js     # Cross-platform browser launcher script
```

---

## 🧪 Testing & Verification Guide

Follow this walkthrough checklist to try out the system:

1. **Authentication**: Register a new **Candidate** account, then register a **Recruiter** account. Notice the customized themes and sidebar options loading based on user roles.
2. **Resume Parsing**: Navigate to the Candidate Profile. Upload a PDF resume. The AI service will extract contact details, skills, projects, and education directly into form fields.
3. **ATS Scoring & Job Matching**: Search for open jobs as a Candidate. Open a job details page to trigger the **Skill Gap Analyzer** and view key missing items. Click "Apply" to see your calculated ATS Compatibility Score.
4. **Recruiter Overview**: Log in as a Recruiter. Open the job listing to view the applicants dashboard. Candidates are ranked automatically by a composite score balancing NLP match quality, years of experience, and degrees.
