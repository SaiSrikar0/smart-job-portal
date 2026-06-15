import re
from app.parser import parse_skills

def calculate_ats_score(resume_text: str, job_skills: list) -> dict:
    """
    Compares candidate resume text with a list of job skills.
    Returns score (0-100), matchedSkills, missingSkills, and suggestions.
    """
    # Normalize job skills
    if not job_skills:
        return {
            "score": 100,
            "matchedSkills": [],
            "missingSkills": [],
            "suggestions": ["This job listing has no required skills listed. Your resume is a perfect fit."]
        }

    # Extract skills present in resume text
    resume_skills = parse_skills(resume_text)
    
    # Make case-insensitive match lists
    resume_skills_lower = [s.lower() for s in resume_skills]
    job_skills_lower = [s.lower() for s in job_skills]
    
    matched = []
    missing = []
    
    # Map back to original case formatting
    for js in job_skills:
        js_lower = js.lower()
        # Direct word matching or substring matching
        if any(js_lower in rs or rs in js_lower for rs in resume_skills_lower) or re.search(r'\b' + re.escape(js_lower) + r'\b', resume_text.lower()):
            matched.append(js)
        else:
            missing.append(js)
            
    # Calculate percentage based on skills matched
    match_percentage = round((len(matched) / len(job_skills)) * 100)
    
    # Generate suggestions based on missing skills
    suggestions = []
    if len(missing) == 0:
        suggestions.append("Outstanding match! You satisfy all core technical skills listed for this position.")
    else:
        suggestions.append(f"Consider acquiring experience or certificates in: {', '.join(missing[:3])}.")
        for ms in missing[:2]:
            suggestions.append(f"Incorporate concrete projects demonstrating your work with '{ms}' into your portfolio.")
            
    # Add general advice
    if len(resume_text.split()) < 200:
        suggestions.append("Your resume content seems brief. Elaborate on your past work achievements to pass layout screens.")
    if not re.search(r'\b(github|linkedin)\b', resume_text.lower()):
        suggestions.append("Link your GitHub and LinkedIn profiles to demonstrate active coding presence to recruiters.")

    return {
        "score": match_percentage,
        "matchedSkills": matched,
        "missingSkills": missing,
        "suggestions": suggestions
    }
