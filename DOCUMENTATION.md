# Smart Job Portal – Architecture & Design Documentation

This document describes the design, ER schemas, user flows, API specifications, and security policies of the **Smart Job Portal**.

---

## 1. System Design

The system implements a decoupled, microservice-based architecture:
1. **Frontend Client**: Single Page Application built with React.js, styled with Material UI (dark mode core theme).
2. **Express API Gateway & REST Server**: Manages user authentication (JWT), sessions, profile modifications, database notifications, application status transitions, and redirects candidate files/payloads to the FastAPI NLP parser.
3. **FastAPI NLP Service**: Python service performing resume parsing (pdf text extraction, metadata mining), semantic recommendations (Sentence Transformers embeddings), and technical/behavioral interview question generation.

```
       +--------------------------------------------+
       |             React client (Vite)            |
       +---------------------+----------------------+
                             |
                             | HTTP / REST
                             V
       +--------------------------------------------+
       |              Express Backend               |
       +-------+----------------------------+-------+
               |                            |
               | Mongoose ODM               | HTTP / JSON REST
               V                            V
       +-------+-------+            +-------+-------+
       | MongoDB Atlas |            |  FastAPI AI   |
       +---------------+            +---------------+
```

---

## 2. Entity Relationship (ER) Diagram

The collections are relational and modeled using Mongoose ODM:

```mermaid
erDiagram
    USERS {
        ObjectId id PK
        string name
        string email UK
        string password
        string role
        date createdAt
    }
    CANDIDATE_PROFILES {
        ObjectId id PK
        ObjectId userId FK
        string headline
        string summary
        string[] skills
        object[] education
        object[] experience
        object[] projects
        string github
        string linkedin
        string resumeUrl
        int atsScore
        int profileCompletion
    }
    RECRUITER_PROFILES {
        ObjectId id PK
        ObjectId userId FK
        string companyName
        string companyWebsite
        string companyDescription
        string recruiterName
    }
    JOBS {
        ObjectId id PK
        string title
        string company
        string location
        string salaryRange
        int experienceRequired
        string[] skillsRequired
        string description
        ObjectId recruiterId FK
        string status
        date createdAt
    }
    APPLICATIONS {
        ObjectId id PK
        ObjectId candidateId FK
        ObjectId jobId FK
        string status
        int matchScore
        date appliedAt
    }
    NOTIFICATIONS {
        ObjectId id PK
        ObjectId recipientId FK
        string title
        string message
        boolean isRead
        date createdAt
    }

    USERS ||--|| CANDIDATE_PROFILES : "has profile"
    USERS ||--|| RECRUITER_PROFILES : "has profile"
    USERS ||--o{ JOBS : "posts"
    USERS ||--o{ APPLICATIONS : "submits"
    JOBS ||--o{ APPLICATIONS : "receives"
    USERS ||--o{ NOTIFICATIONS : "notified"
```

---

## 3. User Flows

### A. Candidate Flow (Apply & AI Match)
```mermaid
sequenceDiagram
    autonumber
    actor Candidate
    participant Front as React Frontend
    participant Back as Express Server
    participant AI as FastAPI Service
    
    Candidate->>Front: Uploads PDF Resume
    Front->>Back: POST /api/ai/parse-resume (Multipart)
    Back->>AI: POST /parse-resume (Forward PDF)
    AI-->>Back: JSON (Skills, Education, Experience)
    Back->>Back: Save data to CandidateProfile
    Back-->>Front: Respond with profile data & progress
    Candidate->>Front: Click Apply for Job
    Front->>Back: POST /api/applications (jobId)
    Back->>AI: POST /ats-score (candidate text vs job skills)
    AI-->>Back: JSON (score, suggestions, missing skills)
    Back->>Back: Save Application (matchScore)
    Back-->>Front: Display ATS score & suggestions dialog
```

### B. Recruiter Flow (Candidate Ranking)
```mermaid
sequenceDiagram
    autonumber
    actor Recruiter
    participant Front as React Frontend
    participant Back as Express Server
    participant AI as FastAPI Service

    Recruiter->>Front: Click View Job Applicants
    Front->>Back: GET /api/jobs/:id/applications
    Back->>AI: POST /rank-candidates (candidate profiles list)
    AI-->>Back: JSON Array (ranked candidateIds + scores)
    Back->>Back: Sort applications by rankingScore
    Back-->>Front: Render candidates list sorted by score
    Recruiter->>Front: Click "AI interview prep"
    Front->>Back: GET /api/ai/interview-questions/:jobId?difficulty=hard
    Back->>AI: POST /interview-questions (job metrics)
    AI-->>Back: JSON (Tech, behavioral, scenario questions list)
    Back-->>Front: Render questions categories dialog
```

---

## 4. API Endpoints Directory

### Authentication & Profile `/api/auth`, `/api/profiles`
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Create new account (Candidate or Recruiter) |
| `POST` | `/auth/login` | Public | User authentication, return JWT |
| `POST` | `/auth/forgot-password` | Public | Generate reset token, send mail logs |
| `POST` | `/auth/reset-password` | Public | Update user password using token |
| `GET` | `/auth/profile` | Private | Fetch current user session details |
| `PUT` | `/profiles/candidate` | Private (Candidate) | Edit candidate profile sections |
| `PUT` | `/profiles/recruiter` | Private (Recruiter) | Edit recruiter company details |

### Jobs & Applications `/api/jobs`, `/api/applications`
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/jobs` | Recruiter | Post new job listing |
| `GET` | `/jobs` | Public | Search listings with filters |
| `GET` | `/jobs/recruiter/myjobs` | Recruiter | List jobs posted by recruiter |
| `DELETE` | `/jobs/:id` | Recruiter/Admin | Remove a job listing |
| `POST` | `/applications` | Candidate | Submit job application, compute ATS score |
| `GET` | `/applications/candidate` | Candidate | Track all applied jobs and status timelines |
| `PUT` | `/applications/:id/status` | Recruiter/Admin | Shortlist, invite to interview, select or reject candidate |

### AI Integration `/api/ai`
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/ai/parse-resume` | Candidate | Upload resume PDF, parse text, fill profile |
| `GET` | `/ai/recommend-jobs` | Candidate | Recommend top 10 matching jobs (Sentence Transformers) |
| `GET` | `/ai/skill-gap/:jobId` | Candidate | Map missing skills, roadmap, courses & certificates |
| `GET` | `/ai/interview-questions/:jobId` | Private | Generate tailored interview preparation questions |

---

## 5. Security Architecture

1. **Password Hashing**: `bcryptjs` runs a pre-save database hook (10 salt rounds) to encrypt user credentials before storing.
2. **Role-Based Authorization**: Custom middleware reads JWT claims to verify candidate, recruiter, or admin role permissions.
3. **CORS Rules**: Explicit CORS routes allow frontend client request types while preventing arbitrary domain intrusions.
4. **Helmet Protection**: Express server mounts Helmet to secure HTTP headers (XSS, Sniffing protection, frameguards) with static uploads exceptions enabled.
5. **Rate Limiting**: Limits network hits to 1000 requests per 15 minutes per IP block.
