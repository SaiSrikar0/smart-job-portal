import re
import io
import PyPDF2
import spacy

# Try to load spaCy model, otherwise fallback to basic string manipulation
try:
    nlp = spacy.load("en_core_web_sm")
except Exception:
    print("spaCy model 'en_core_web_sm' not found. Using regex and string matching only.")
    nlp = None

# Comprehensive skill dictionary for matching
SKILL_DB = [
    "python", "javascript", "typescript", "react", "node.js", "nodejs", "express", "mongodb", "sql", "postgresql",
    "html", "css", "docker", "kubernetes", "aws", "gcp", "azure", "git", "github", "java", "c++", "c#", "ruby",
    "php", "django", "flask", "fastapi", "pytorch", "tensorflow", "keras", "scikit-learn", "pandas", "numpy",
    "ui/ux", "figma", "agile", "scrum", "project management", "machine learning", "deep learning", "nlp",
    "devops", "ci/cd", "rest api", "graphql", "redux", "vue", "angular", "next.js", "nextjs", "sass", "less",
    "bootstrap", "tailwind", "mysql", "redis", "elasticsearch", "firebase", "linux", "bash", "shell scripting"
]

def extract_text_from_pdf(file_bytes) -> str:
    """Extracts all text from a PDF file buffer."""
    text = ""
    try:
        pdf_file = io.BytesIO(file_bytes)
        reader = PyPDF2.PdfReader(pdf_file)
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    except Exception as e:
        print(f"Error reading PDF: {e}")
    return text

def parse_name(text: str) -> str:
    """Extracts candidate name using spaCy NER or fallback regex/lines."""
    if nlp:
        doc = nlp(text[:1000]) # Scan first 1000 characters for name
        for ent in doc.ents:
            if ent.label_ == "PERSON":
                # Ensure it looks like a name (not just one word or containing symbols)
                name = ent.text.strip()
                if len(name.split()) >= 2 and not re.search(r'[^a-zA-Z\s]', name):
                    return name
    
    # Fallback: Parse first non-empty line
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    for line in lines[:3]:
        # Simple name regex (2-3 words, capitalized)
        if re.match(r'^[A-Z][a-z]+(\s[A-Z][a-z]+){1,2}$', line):
            return line
            
    return "Candidate Name"

def parse_email(text: str) -> str:
    """Extracts email address using regex."""
    match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text)
    return match.group(0) if match else "email@example.com"

def parse_phone(text: str) -> str:
    """Extracts phone number using regex."""
    # Matches formats like +1-234-567-8901, 123 456 7890, etc.
    match = re.search(r'\+?\d[\d\s-]{8,14}\d', text)
    return match.group(0).strip() if match else "000-000-0000"

def parse_skills(text: str) -> list:
    """Matches words in text against database of skills."""
    text_lower = text.lower()
    found_skills = []
    
    # Use word boundary to avoid partial matches (e.g. "git" in "digital")
    for skill in SKILL_DB:
        # Escape for regex safety
        escaped_skill = re.escape(skill)
        if re.search(r'\b' + escaped_skill + r'\b', text_lower):
            # Format nicely
            formatted = skill.title()
            # Special capitalization fixes
            if skill == "node.js" or skill == "nodejs": formatted = "Node.js"
            elif skill == "ui/ux": formatted = "UI/UX"
            elif skill == "ci/cd": formatted = "CI/CD"
            elif skill == "api" or skill == "rest api": formatted = "REST API"
            elif skill == "aws": formatted = "AWS"
            elif skill == "gcp": formatted = "GCP"
            elif skill == "next.js" or skill == "nextjs": formatted = "Next.js"
            elif skill == "typescript": formatted = "TypeScript"
            elif skill == "javascript": formatted = "JavaScript"
            elif skill == "mongodb": formatted = "MongoDB"
            elif skill == "html": formatted = "HTML"
            elif skill == "css": formatted = "CSS"
            found_skills.append(formatted)
            
    return list(set(found_skills))

def parse_sections(text: str) -> dict:
    """Splits text into chunks based on headers to identify projects, experience, education."""
    lines = text.split('\n')
    sections = {
        "education": [],
        "experience": [],
        "projects": [],
        "certifications": []
    }
    
    current_section = None
    section_buffer = []
    
    # Header trigger words
    triggers = {
        "education": ["education", "academic", "university", "college", "studies"],
        "experience": ["experience", "employment", "work history", "professional history", "career"],
        "projects": ["projects", "personal projects", "academic projects", "key projects"],
        "certifications": ["certifications", "licenses", "courses", "credentials", "achievements"]
    }
    
    for line in lines:
        cleaned_line = line.strip().lower()
        
        # Check if line triggers a new section
        triggered = False
        for sec, keywords in triggers.items():
            if any(kw == cleaned_line or (len(cleaned_line) < 30 and kw in cleaned_line) for kw in keywords):
                if current_section:
                    sections[current_section].append("\n".join(section_buffer))
                current_section = sec
                section_buffer = []
                triggered = True
                break
                
        if not triggered and current_section:
            section_buffer.append(line)
            
    if current_section and section_buffer:
        sections[current_section].append("\n".join(section_buffer))
        
    return sections

def clean_section_data(text: str, sec_type: str) -> list:
    """Takes text of a section and parses out structured items."""
    # We will return standard list of dictionaries based on section types
    items = []
    if not text:
        return items
        
    blocks = [b.strip() for b in text.split('\n\n') if b.strip()]
    if not blocks:
        blocks = [text]
        
    for block in blocks[:3]: # Limit to top 3 entries to prevent overflow
        lines = [l.strip() for l in block.split('\n') if l.strip()]
        if not lines:
            continue
            
        if sec_type == "education":
            # Guess degree, school, field
            school = lines[0] if len(lines) > 0 else "University"
            degree = "Bachelor of Science"
            field = "Computer Science"
            
            for line in lines:
                if any(deg in line.lower() for deg in ["bachelor", "master", "phd", "b.s", "m.s", "b.tech", "m.tech", "degree"]):
                    degree = line
                if "field" in line.lower() or "major" in line.lower() or "science" in line.lower() or "engineering" in line.lower():
                    field = line
                    
            items.append({
                "school": school,
                "degree": degree,
                "fieldOfStudy": field,
                "startYear": 2020,
                "endYear": 2024
            })
            
        elif sec_type == "experience":
            role = lines[0] if len(lines) > 0 else "Software Engineer"
            company = lines[1] if len(lines) > 1 else "Company"
            description = "\n".join(lines[2:]) if len(lines) > 2 else "Developed software applications."
            
            items.append({
                "company": company,
                "role": role,
                "location": "Remote",
                "startYear": 2022,
                "endYear": 2026,
                "description": description[:300], # limit length
                "isCurrent": True
            })
            
        elif sec_type == "projects":
            title = lines[0] if len(lines) > 0 else "Project"
            description = "\n".join(lines[1:]) if len(lines) > 1 else "Created open-source full stack project."
            
            items.append({
                "title": title,
                "description": description[:300],
                "technologies": ["React", "Node.js"],
                "link": ""
            })
            
        elif sec_type == "certifications":
            items.append({
                "name": lines[0] if len(lines) > 0 else "Certification",
                "issuingOrg": lines[1] if len(lines) > 1 else "Issuing Body",
                "issueDate": "2024-01-01",
                "expirationDate": "2026-01-01"
            })
            
    return items

def parse_resume_full(file_bytes) -> dict:
    """Performs end-to-end resume PDF parsing."""
    text = extract_text_from_pdf(file_bytes)
    
    name = parse_name(text)
    email = parse_email(text)
    phone = parse_phone(text)
    skills = parse_skills(text)
    
    sections = parse_sections(text)
    
    education = clean_section_data("\n".join(sections["education"]), "education")
    experience = clean_section_data("\n".join(sections["experience"]), "experience")
    projects = clean_section_data("\n".join(sections["projects"]), "projects")
    certifications = clean_section_data("\n".join(sections["certifications"]), "certifications")
    
    # Formulate a summary/headline
    headline = f"Experienced Software Engineer skilled in {', '.join(skills[:3])}" if len(skills) > 0 else "Software Engineer"
    summary = text[:400].replace('\n', ' ') + "..." if len(text) > 400 else text.replace('\n', ' ')
    
    return {
        "name": name,
        "email": email,
        "phone": phone,
        "headline": headline,
        "summary": summary,
        "skills": skills,
        "education": education,
        "experience": experience,
        "projects": projects,
        "certifications": certifications
      }
