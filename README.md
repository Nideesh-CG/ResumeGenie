# ResumeGenie — AI Career Copilot

ResumeGenie is a production-ready, AI-powered career intelligence platform designed to automate and optimize the job search lifecycle. It features a complete React 19 frontend served via Nginx and a Spring Boot 3.x backend backed by a MySQL database. All components are fully containerized using Docker Compose.

---

## Architecture Diagram

```mermaid
graph TD
    Client[Web Browser / React 19] -->|Port 80| Nginx[Nginx Reverse Proxy]
    Nginx -->|Proxy /api| SpringBoot[Spring Boot Backend]
    Nginx -->|Static Assets| Static[React Assets]
    SpringBoot -->|Port 3306| MySQL[(MySQL Database)]
    SpringBoot -->|REST| OpenRouter[OpenRouter AI API]
    SpringBoot -.->|Fallback NIM| Nvidia[NVIDIA NIM API]
```

---

## Key Features

1. **ATS Score Optimizer**: Paste a job description and score your resume. Receive missing keyword lists, missing skill lists, and recommendations.
2. **Resume Builder**: Multi-tab editor supporting Personal Details, Work History, Education, Projects, Skills, and Certifications. Download resumes instantly as A4 PDFs formatted for standard recruitment trackers.
3. **AI Cover Letter Generator**: Generates customized cover letters matched against target roles, company descriptions, and selected resume details.
4. **Mock Interview prep**: Generate role-specific questions across Easy, Medium, and Hard difficulties with ideal model answers and conceptual explanations.
5. **AI Career Coach Chatbot**: persistent chatbot session history to consult on pivots, resume phrasing, and negotiations.
6. **30-60-90 Day Skill Roadmaps**: Input your current skills and target role to generate structured learning phases with learning recommendations and priorities.

---

## Database ER Diagram

```mermaid
erDiagram
    USERS {
        Long id PK
        String firstName
        String lastName
        String email UK
        String password
        String phone
        String role
        Boolean isActive
        LocalDateTime createdAt
        LocalDateTime updatedAt
    }
    REFRESH_TOKENS {
        Long id PK
        String token UK
        Long user_id FK
        LocalDateTime expiryDate
        Boolean revoked
    }
    RESUMES {
        Long id PK
        Long user_id FK
        String title
        String targetRole
        String templateType
        String status
        String fullName
        String email
        String phone
        String address
        String linkedIn
        String github
        String website
        String portfolio
        String professionalSummary
        LocalDateTime createdAt
        LocalDateTime updatedAt
    }
    ATS_REPORTS {
        Long id PK
        Long user_id FK
        Long resume_id FK
        String jobTitle
        String companyName
        String jobDescription
        String resumeText
        Integer atsScore
        Double keywordMatchPercentage
        String missingKeywords
        String missingSkills
        String suggestions
        String matchedKeywords
        Double readabilityScore
        LocalDateTime createdAt
    }
    CAREER_ROADMAPS {
        Long id PK
        Long user_id FK
        String currentSkills
        String targetRole
        String missingSkills
        String roadmap30Day
        String roadmap60Day
        String roadmap90Day
        String recommendations
        String priorityRanking
        LocalDateTime createdAt
    }
    COVER_LETTERS {
        Long id PK
        Long user_id FK
        Long resume_id FK
        String companyName
        String jobTitle
        String content
        LocalDateTime createdAt
        LocalDateTime updatedAt
    }
    INTERVIEW_SESSIONS {
        Long id PK
        Long user_id FK
        String targetRole
        String difficulty
        LocalDateTime createdAt
    }
    INTERVIEW_QUESTIONS {
        Long id PK
        Long session_id FK
        String category
        String question
        String answer
        String explanation
        String difficulty
    }
    CHAT_HISTORY {
        Long id PK
        Long user_id FK
        String sessionId
        String role
        String message
        LocalDateTime createdAt
    }

    USERS ||--o{ REFRESH_TOKENS : "owns"
    USERS ||--o{ RESUMES : "creates"
    USERS ||--o{ ATS_REPORTS : "views"
    USERS ||--o{ CAREER_ROADMAPS : "generates"
    USERS ||--o{ COVER_LETTERS : "creates"
    USERS ||--o{ INTERVIEW_SESSIONS : "starts"
    USERS ||--o{ CHAT_HISTORY : "sends"
    
    INTERVIEW_SESSIONS ||--o{ INTERVIEW_QUESTIONS : "contains"
```

---

## Setup & Running Guide

### Prerequisites
- Docker & Docker Compose installed.

### Setup environment variables
Create a `.env` file at the root directory of the project (`d:\fullstack\ResumeGenie\.env`):

```env
# AI Service API Keys
OPENROUTER_API_KEY=your_openrouter_api_key_here
NVIDIA_API_KEY=your_nvidia_api_key_here

# JWT Authentication Config
JWT_SECRET=40b3967812abce67e91a03f47c94b391307bdfa59124458f3b6a0319e0cf56372
```

### Launch the Application
Run the following command in the root folder:

```bash
docker compose up --build
```

Docker will:
1. Initialize the MySQL database and run health checks.
2. Compile and package the Java Spring Boot service inside the backend container.
3. Build the React Vite frontend and launch Nginx to host client bundles.

### Accessing the Platform
- **Frontend App**: [http://localhost](http://localhost) (Register an account or use Demo Login directly in the portal)
- **API Documentation (Swagger UI)**: [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)
- **Database Connection Port**: `3306` (Credentials match parameters in `docker-compose.yml`)
