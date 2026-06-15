from app.recommender import get_similarity_scores

def rank_candidates(job_description: str, job_skills: list, job_experience: int, candidates: list) -> list:
    """
    Ranks a list of candidate applicants based on a job description.
    Each candidate dict: { id, resume_text, skills, experience_years, degree }
    Returns sorted list of { candidateId, rankingScore }
    """
    if not candidates:
        return []

    # Get semantic scores for all candidates at once to optimize performance
    candidate_texts = [c.get("resume_text", "") for c in candidates]
    semantic_scores = get_similarity_scores(job_description, candidate_texts)

    ranked_list = []
    
    # Normalize inputs
    job_skills_lower = [s.lower() for s in job_skills] if job_skills else []
    job_experience = int(job_experience) if job_experience else 0

    for idx, candidate in enumerate(candidates):
        c_id = candidate.get("id")
        c_skills = candidate.get("skills", [])
        c_experience = int(candidate.get("experience_years", 0))
        c_degree = candidate.get("degree", "").lower()
        
        # 1. Skill Score (40 points max)
        skill_score = 0
        if job_skills_lower:
            c_skills_lower = [s.lower() for s in c_skills]
            matches = sum(1 for js in job_skills_lower if any(js in rs or rs in js for rs in c_skills_lower))
            skill_score = (matches / len(job_skills_lower)) * 40
        else:
            skill_score = 40 # No specific skills required

        # 2. Experience Score (20 points max)
        exp_score = 0
        if job_experience > 0:
            if c_experience >= job_experience:
                exp_score = 20
            else:
                exp_score = (c_experience / job_experience) * 20
        else:
            exp_score = 20 # Entry level / no experience required

        # 3. Semantic Score (30 points max)
        # semantic_scores[idx] ranges 0-100, scale it to 30 max
        sem_score = (semantic_scores[idx] / 100) * 30

        # 4. Education Score (10 points max)
        edu_score = 10
        # If job description mentions master/phd and candidate doesn't have it, adjust slightly
        job_desc_lower = job_description.lower()
        if "master" in job_desc_lower or "ph.d" in job_desc_lower or "phd" in job_desc_lower:
            if not any(edu in c_degree for edu in ["master", "ms", "phd", "doctorate"]):
                edu_score = 5

        # Sum composite score
        total_score = round(skill_score + exp_score + sem_score + edu_score)
        
        # Bound score [0, 100]
        total_score = max(0, min(100, total_score))

        ranked_list.append({
            "candidateId": c_id,
            "rankingScore": total_score
        })

    # Sort descending by score
    ranked_list.sort(key=lambda x: x["rankingScore"], reverse=True)
    return ranked_list
