# Smart Job Portal – Connecting Talent with Opportunities

The **Smart Job Portal** is an AI-powered hiring ecosystem that connects candidates, recruiters, and administrators through a centralized platform. It streamlines profile building, resume parsing, ATS scoring, candidate ranking, and semantic job recommendations.

---

## Technical Stack

- **Frontend**: React.js (Vite), React Router, Material UI (MUI), Axios, Recharts, React Hook Form
- **Backend API Gateway**: Node.js, Express.js, JWT Authentication, Multer, Nodemailer, MongoDB Atlas, Mongoose ODM
- **AI Microservice**: FastAPI (Python), Sentence Transformers (`all-MiniLM-L6-v2`), spaCy (`en_core_web_sm`), Scikit-Learn, PyPDF2

---

## Key AI Modules

1. **Resume Parser (spaCy + PyPDF2)**: Upload PDF resumes to automatically extract contact info, skills, education, projects, and work experiences.
2. **ATS Compatibility Engine (Scikit-Learn / Regex)**: Calculates a match score, highlights missing skills, and suggests improvements for job postings.
3. **Semantic Recommender (Sentence Transformers)**: Scores open jobs against candidate profiles via Cosine Similarity, showing match reasons.
4. **Composite Candidate Ranker**: Ranks applicants for recruiters based on skill overlap, experience, education matching, and semantic score.
5. **Skill Gap Analyzer**: Generates target learning roadmaps, recommended certifications, and courses for target jobs.
6. **AI Interview Prep Generator**: Auto-generates Technical, Behavioral, and Scenario questions based on job parameters and difficulty.

---

## Folder Directory Structure

```
smart-job-portal/
├── backend/            # Express.js REST API
│   ├── config/         # Database and SMTP configs
│   ├── controllers/    # Controller route logic
│   ├── middleware/     # Auth, limiter, error handler middlewares
│   ├── models/         # Mongoose Schemas
│   ├── routes/         # Router endpoints
│   ├── uploads/        # Uploaded resumes
│   └── server.js       # Main server gate
├── frontend/           # Vite React Client
│   ├── src/
│   │   ├── components/ # Navbar, Sidebar, ProtectedRoute
│   │   ├── context/    # AuthContext state
│   │   ├── pages/      # Dashboards, Profile, Search, Modals
│   │   ├── services/   # Axios client
│   │   └── theme.js    # MUI custom theme config
│   └── index.html      # SEO and Google Fonts
├── ai-service/         # FastAPI Python Microservice
│   ├── app/
│   │   ├── main.py     # Router endpoint mappings
│   │   ├── parser.py   # PDF text extraction and parsing
│   │   ├── recommender.py # Embedding similarity calculations
│   │   └── generator.py# Interview questions databases
│   └── requirements.txt
├── docker-compose.yml  # Orchestrator for local deployment
├── DOCUMENTATION.md    # API specifications and ER diagrams
└── README.md
```

---

## Quick Start Configuration

### Option A: Run with Docker Compose (Recommended)
Make sure Docker is running on your machine, then execute:
```bash
docker-compose up --build
```
This builds and launches:
- **Frontend** at `http://localhost`
- **Backend API Gateway** at `http://localhost:5000`
- **FastAPI AI Service** at `http://localhost:8000`
- **MongoDB** local instance at `http://localhost:27017`

### Option B: Local Setup without Docker

#### 1. Setup & Launch AI Microservice (FastAPI)
```bash
cd ai-service
python -m venv venv
# On Windows
.\venv\Scripts\activate
# On Linux/macOS
source venv/bin/activate

pip install -r requirements.txt
python -m spacy download en_core_web_sm
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### 2. Setup & Launch Backend Server (Node.js)
Ensure you have a MongoDB instance running locally or use Atlas. Create a `.env` in `backend/` using the `.env.example` template:
```bash
cd backend
npm install
npm run dev
```

#### 3. Setup & Launch Frontend client (React Vite)
Create a `.env` in `frontend/` containing `VITE_API_URL=http://localhost:5000/api`:
```bash
cd backend
npm install
npm run dev
```
Navigate to `http://localhost:5173`.

---

## Testing & Verification Strategy

- **Authentication**: Register as a Candidate, then as a Recruiter. Verify role-based dashboard screens.
- **Resume Parsing**: Go to Candidate profile or dashboard. Upload a resume PDF. Check parsed items (Headline, Skills chips, History).
- **ATS & Applied**: Click "Search Jobs" as a Candidate. Open any listing. View "Skill Gap Analyzer". Click "Apply". Confirm ATS Score and improvement suggestions dialog.
- **Applicant Review**: Log in as the Recruiter who posted the job. Click on "Applications". Review candidates sorted by AI ranking score. Change status (e.g. invite to Interview). Confirm database notifications update.
