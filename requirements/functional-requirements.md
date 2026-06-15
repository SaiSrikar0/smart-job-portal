# Functional Requirements Document (FRD)

## 1. Authentication & Role Gates
- The system must support separate register and login paths for Candidate, Recruiter, and Admin.
- The UI must adapt dashboard layouts, pages accessibility, and themes based on the logged-in role.

## 2. Resume Processing & Extraction
- The system must accept PDF resume uploads up to 5MB.
- The AI parsing module must extract name, contact details, skills, projects, and education, auto-populating candidate profile fields.

## 3. Semantic Job Matching & Audit
- The system must calculate a cosine similarity index between job descriptions and profile skills.
- The ATS analyzer must parse target descriptions, showing matched keywords, missing keywords, and improvement tips.
- The system must generate custom interview prep questions (Technical, Behavioral, and Scenario).
