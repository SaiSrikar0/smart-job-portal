# Smart Job Portal – API Specification

The Smart Job Portal platform relies on a Node.js + Express API Gateway routing backend requests and delegating parsing computations to a FastAPI Python helper.

## Authentication Gateway (`/api/auth`)

### 1. Register User
- **Method**: `POST`
- **Route**: `/api/auth/register`
- **Body**:
  ```json
  {
    "name": "Candidate Test",
    "email": "candidate_test@example.com",
    "password": "Password123!",
    "role": "candidate"
  }
  ```

### 2. Login User
- **Method**: `POST`
- **Route**: `/api/auth/login`
- **Body**:
  ```json
  {
    "email": "candidate_test@example.com",
    "password": "Password123!"
  }
  ```

---

## Candidate Profiles (`/api/profiles`)

### 1. Get Logged-in Profile
- **Method**: `GET`
- **Route**: `/api/auth/profile`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`

### 2. Update Profile Parameters
- **Method**: `PUT`
- **Route**: `/api/profiles/candidate`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`
- **Body**:
  ```json
  {
    "headline": "React Architect",
    "skills": ["React", "JavaScript", "HTML", "CSS"],
    "summary": "Experienced engineer."
  }
  ```

---

## AI Recommendation Services (`/api/ai`)

### 1. Parse Resume File
- **Method**: `POST`
- **Route**: `/api/ai/parse-resume`
- **Content-Type**: `multipart/form-data`
- **Body**: `resume: [PDF_FILE]`

### 2. Recommend Jobs
- **Method**: `GET`
- **Route**: `/api/ai/recommend-jobs`
- **Headers**: `Authorization: Bearer <JWT_TOKEN>`
