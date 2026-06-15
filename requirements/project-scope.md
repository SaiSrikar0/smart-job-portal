# Project Scope – Smart Job Portal

## 1. Objectives & Boundaries
The **Smart Job Portal** is a web-based microservice recruiting platform that streamlines matching between candidates and recruiters using natural language processing (NLP) vector models.

### In Scope
- Candidate registration, onboarding wizards, and drag-and-drop PDF resume uploading.
- Automatic resume parsing using spaCy, yielding profiles synced into candidate records.
- Semantic job matching (Sentence Transformers cosine similarity) and technical keyword gap analyzers.
- Recruiter workspaces enabling job publishing, skills tagging, and applicant rankings.
- System Admin interface providing telemetry statistics (users, listings, security).
- Centralized chat sidebar AI Copilot.

### Out of Scope (Future Phases)
- Active payment gateway modules (Stripe/PayPal integrations).
- Video interview hosting (WebRTC video streaming servers).
- Advanced enterprise Single Sign-On (SSO) configurations.
