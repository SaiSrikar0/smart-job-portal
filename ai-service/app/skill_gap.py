def analyze_skill_gap(candidate_skills: list, target_job_skills: list) -> dict:
    """
    Compares candidate skills against job skills.
    Generates missing skills, learning roadmaps, courses, and certificates.
    """
    if not target_job_skills:
        return {
            "missingSkills": [],
            "learningRoadmap": ["No skills required for this job listing. Maintain your current stack."],
            "recommendedCertifications": [],
            "recommendedCourses": []
        }

    c_skills_lower = [s.lower() for s in candidate_skills]
    missing = []
    
    for js in target_job_skills:
        js_lower = js.lower()
        # Case insensitive match
        if not any(js_lower in cs or cs in js_lower for cs in c_skills_lower):
            missing.append(js)
            
    # Generate roadmap
    roadmap = []
    certs = []
    courses = []
    
    if not missing:
        roadmap.append("Your profile is fully aligned with the job requirement. Focus on review and mock interviews.")
        certs.append("No missing certifications. Your current technical profile is excellent.")
        courses.append("Review advanced architecture designs or system design courses.")
    else:
        for ms in missing:
            roadmap.append(f"Phase 1: Study core concepts of {ms}. Phase 2: Build a micro-project integrating {ms}. Phase 3: Implement unit testing.")
            certs.append(f"AWS/Google Cloud Certified Associate (for cloud/infra)" if ms.lower() in ["aws", "gcp", "azure", "docker", "kubernetes", "devops"] else f"Certified Professional in {ms}")
            courses.append(f"{ms} Masterclass on Udemy/Coursera" if ms.lower() not in ["react", "vue", "angular"] else f"Modern Frontend Development with {ms}")
            
    # Deduplicate lists
    return {
        "missingSkills": missing,
        "learningRoadmap": list(set(roadmap))[:4],
        "recommendedCertifications": list(set(certs))[:3],
        "recommendedCourses": list(set(courses))[:3]
      }
