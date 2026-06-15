def generate_questions(job_role: str, skills: list, experience_years: int, difficulty: str) -> dict:
    """
    Generates technical, behavioral, and scenario-based interview questions.
    """
    role_lower = job_role.lower()
    diff_lower = difficulty.lower()
    
    # Base Question Pools
    tech_pool = {
        "frontend": {
            "easy": [
                "What is the difference between let, const, and var in JavaScript?",
                "Explain the virtual DOM and how React utilizes it to optimize page rendering.",
                "How does CSS Flexbox differ from Grid, and when would you use each?"
            ],
            "medium": [
                "Explain the React component lifecycle or Hooks dependency arrays and how to prevent memory leaks.",
                "What is Webpack / Vite, and how do they bundle static assets?",
                "How do you manage global state in React? Compare Redux, Context API, and Zustand."
            ],
            "hard": [
                "Explain Server-Side Rendering (SSR) vs Static Site Generation (SSG) in Next.js and how they affect SEO.",
                "How do you profile React application performance, locate re-rendering bottles, and use useMemo/useCallback?",
                "Detail how you would design a micro-frontend architecture for a large enterprise SaaS application."
            ]
        },
        "backend": {
            "easy": [
                "What is the difference between SQL and NoSQL databases? When would you use MongoDB over PostgreSQL?",
                "What are HTTP status codes in the 2xx, 4xx, and 5xx series?",
                "Explain what middleware is in Express.js and how it functions."
            ],
            "medium": [
                "How do you handle password hashing, JWT signing, and session validation securely in a Node.js API?",
                "Explain MongoDB indexing. How does it improve read speeds, and what are the trade-offs on writes?",
                "Explain database transactions and ACID properties. How does MongoDB handle multi-document transactions?"
            ],
            "hard": [
                "How do you implement horizontal scaling, rate limiting, and caching (e.g., Redis) for a high-traffic Express server?",
                "Describe how you would debug memory leaks in a Node.js process under high throughput.",
                "Design a distributed message queue system (e.g., RabbitMQ/Kafka) for background email sending and PDF parsing."
            ]
        },
        "general": {
            "easy": [
                "What is Git, and what is the difference between git merge and git rebase?",
                "What is a RESTful API, and what are the key constraints of REST?",
                "How do you ensure your web application is responsive across mobile and desktop screens?"
            ],
            "medium": [
                "Explain the differences between Monolith and Microservices architectures, including their pros and cons.",
                "What is CI/CD, and how do tools like GitHub Actions or Jenkins automate deployment pipelines?",
                "Explain Docker containers and how containerization simplifies environment configuration."
            ],
            "hard": [
                "How do you design a secure, role-based OAuth2 SSO system that scales across multiple internal platforms?",
                "Detail your approach to performing database migrations on a zero-downtime production database.",
                "Explain how you would architect a real-time notification system using WebSockets, WebPush, and Redis Pub/Sub."
            ]
        }
    }

    behavioral_pool = [
        "Describe a time you had a technical disagreement with a peer. How did you handle it and reach a resolution?",
        "Tell me about a project that failed or missed a critical deadline. What did you learn, and what would you do differently?",
        "How do you prioritize tasks when you have multiple competing deliverables with short timelines?",
        "Describe a situation where you had to explain a complex technical concept to a non-technical stakeholder.",
        "Tell me about a time you took initiative to automate a manual task or improve a slow development process."
    ]

    scenario_pool = [
        "A critical production database goes down right before a major client demo. Walk me through your immediate actions.",
        "An API you deployed is logging 504 Gateway Timeout errors for 5% of users. How do you trace and solve this issue?",
        "You are tasked with refactoring a massive, undocumented legacy module that is prone to bugs. How do you approach this safely?",
        "The project manager asks you to bypass unit tests and security reviews to push a feature live tomorrow. How do you handle this?",
        "A security audit flags that your JWT tokens are vulnerable to replay attacks. How do you patch the authentication layer?"
    ]

    # Classify the job role
    role_category = "general"
    if any(keyword in role_lower for keyword in ["front", "react", "vue", "angular", "ui", "ux", "css", "html", "web"]):
        role_category = "frontend"
    elif any(keyword in role_lower for keyword in ["back", "node", "express", "django", "flask", "fastapi", "database", "sql", "api", "server"]):
        role_category = "backend"

    # Select technical questions based on category and difficulty
    difficulty_key = diff_lower if diff_lower in ["easy", "medium", "hard"] else "medium"
    
    tech_questions = tech_pool[role_category][difficulty_key]
    
    # Add skill-specific questions
    skill_questions = []
    for skill in skills[:3]:
        skill_questions.append(f"Describe your hands-on experience using {skill}. What are some common pitfalls or best practices you've observed?")
    
    # Merge tech questions
    all_tech = tech_questions + skill_questions
    
    # Select behavioral questions based on experience level
    # Senior candidates get harder behavioral prompts
    if experience_years >= 5:
        selected_behavioral = [
            behavioral_pool[0],
            "Tell me about a time you mentored a junior engineer or led a team of developers through a major release.",
            behavioral_pool[1]
        ]
        selected_scenarios = [
            scenario_pool[2],
            "Your team is split between two competing technologies (e.g. Next.js vs SPA). How do you lead the architecture decision?",
            scenario_pool[0]
        ]
    else:
        selected_behavioral = behavioral_pool[:3]
        selected_scenarios = scenario_pool[:3]

    return {
        "technical": all_tech[:4], # return top 4
        "behavioral": selected_behavioral,
        "scenario": selected_scenarios
    }
ops = {}
