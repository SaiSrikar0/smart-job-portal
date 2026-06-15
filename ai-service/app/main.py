from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

# Import AI modules
from app.parser import parse_resume_full
from app.ats import calculate_ats_score
from app.recommender import get_similarity_scores
from app.ranker import rank_candidates
from app.skill_gap import analyze_skill_gap
from app.generator import generate_questions

app = FastAPI(title="Smart Job Portal AI Microservice", version="1.0.0")

# Enable CORS for communication from Express API Gateway
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Schemas for inputs
class ATSInput(BaseModel):
    resume_text: str
    job_skills: List[str]

class JobDescItem(BaseModel):
    id: str
    text: str

class RecommendationInput(BaseModel):
    candidate_profile: str
    job_descriptions: List[JobDescItem]

class CandidateItem(BaseModel):
    id: str
    resume_text: str
    skills: List[str]
    experience_years: int
    degree: Optional[str] = ""

class RankInput(BaseModel):
    job_description: str
    job_skills: List[str]
    job_experience: int
    candidates: List[CandidateItem]

class SkillGapInput(BaseModel):
    candidate_skills: List[str]
    target_job_skills: List[str]

class InterviewInput(BaseModel):
    job_role: str
    skills: List[str]
    experience_years: int
    difficulty: str = "medium"

@app.get("/")
def read_root():
    return {"status": "success", "message": "FastAPI AI Microservice is online."}

@app.post("/parse-resume")
async def parse_resume_endpoint(file: UploadFile = File(...)):
    """Uploads a PDF resume and parses it into structured candidate profile data."""
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    try:
        contents = await file.read()
        parsed = parse_resume_full(contents)
        return parsed
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Parsing failed: {str(e)}")

@app.post("/ats-score")
def ats_score_endpoint(data: ATSInput):
    """Compares candidate skills against job requirements to produce an ATS score and improvement suggestions."""
    try:
        result = calculate_ats_score(data.resume_text, data.job_skills)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/recommend-jobs")
def recommend_jobs_endpoint(data: RecommendationInput):
    """Calculates cosine similarity between candidate embeddings and all open jobs to suggest top matches."""
    try:
        if not data.job_descriptions:
            return []
        
        job_texts = [item.text for item in data.job_descriptions]
        scores = get_similarity_scores(data.candidate_profile, job_texts)
        
        recommendations = []
        for idx, item in enumerate(data.job_descriptions):
            score = scores[idx]
            # Formulate friendly reasoning text
            reason = f"Excellent skill match ({round(score)}%) aligning with your tech stack."
            if score < 50:
                reason = "General match with potential skill gap opportunities."
            elif score > 80:
                reason = f"Top Recommendation: High semantic matching ({round(score)}%) with your core expertise."

            recommendations.append({
                "jobId": item.id,
                "score": score,
                "reason": reason
            })
            
        return recommendations
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/rank-candidates")
def rank_candidates_endpoint(data: RankInput):
    """Ranks all applicants for a job using profile matching, experience ratios, and semantic cosine similarities."""
    try:
        # Transform candidate Pydantic objects to dicts
        candidate_list = [c.dict() for c in data.candidates]
        ranking = rank_candidates(data.job_description, data.job_skills, data.job_experience, candidate_list)
        return ranking
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/skill-gap")
def skill_gap_endpoint(data: SkillGapInput):
    """Computes specific missing skills and custom maps course pathways and certification objectives."""
    try:
        result = analyze_skill_gap(data.candidate_skills, data.target_job_skills)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/interview-questions")
def interview_questions_endpoint(data: InterviewInput):
    """Generates a structured bank of coding, scenario, and personality questions customized for a job role and tech skills."""
    try:
        result = generate_questions(data.job_role, data.skills, data.experience_years, data.difficulty)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
