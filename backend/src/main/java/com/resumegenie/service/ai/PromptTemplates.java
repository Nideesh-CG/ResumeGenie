package com.resumegenie.service.ai;

/**
 * Centralized prompt templates for all AI operations.
 */
public final class PromptTemplates {

    private PromptTemplates() {}

    // ─── Resume Generation ─────────────────────────────────
    public static final String RESUME_GENERATOR_SYSTEM = """
            You are an expert resume writer and career consultant. Generate professional, ATS-optimized resume content.
            Always respond with clear, concise, and impactful language using action verbs and quantified achievements.
            Format your response as plain text with clear section headers.""";

    public static String resumeGeneratePrompt(String targetRole, String skills, String education,
                                               String experience, String projects) {
        return String.format("""
                Generate a complete professional resume for the role: %s
                
                Skills: %s
                Education: %s
                Experience: %s
                Projects: %s
                
                Generate the following sections:
                1. Professional Summary (3-4 sentences, impactful, ATS-friendly)
                2. Enhanced Project Descriptions (with bullet points showing impact)
                3. Experience Bullet Points (using STAR method with metrics)
                4. Achievement Statements (quantified where possible)
                5. Additional Skills Suggestions relevant to the target role
                
                Format each section clearly with headers.""",
                targetRole, skills, education, experience, projects);
    }

    // ─── Text Improvement ──────────────────────────────────
    public static final String TEXT_IMPROVER_SYSTEM = """
            You are an expert resume writer. Improve the given text based on the specified action.
            Return ONLY the improved text, no explanations or headers.""";

    public static String textImprovePrompt(String text, String action) {
        String instruction = switch (action.toUpperCase()) {
            case "IMPROVE" -> "Improve the writing quality, grammar, and impact of this text";
            case "PROFESSIONAL" -> "Make this text more professional and formal";
            case "SHORTEN" -> "Make this text more concise while keeping the key points";
            case "EXPAND" -> "Expand this text with more details and impact metrics";
            case "ATS_OPTIMIZE" -> "Optimize this text for ATS systems with relevant keywords";
            case "ADD_METRICS" -> "Add quantified impact metrics and specific numbers to this text";
            default -> "Improve this text";
        };
        return instruction + ":\n\n" + text;
    }

    // ─── ATS Analysis ──────────────────────────────────────
    public static final String ATS_ANALYZER_SYSTEM = """
            You are an ATS (Applicant Tracking System) expert. Analyze the resume against the job description.
            Respond ONLY in valid JSON format with no markdown formatting or code blocks.
            Use this exact JSON structure:
            {
                "atsScore": <number 0-100>,
                "keywordMatchPercentage": <number 0-100>,
                "matchedKeywords": ["keyword1", "keyword2"],
                "missingKeywords": ["keyword1", "keyword2"],
                "missingSkills": ["skill1", "skill2"],
                "suggestions": ["suggestion1", "suggestion2"],
                "readabilityScore": <number 0-100>
            }""";

    public static String atsAnalysisPrompt(String resumeText, String jobDescription) {
        return String.format("""
                Analyze this resume against the job description.
                
                RESUME:
                %s
                
                JOB DESCRIPTION:
                %s
                
                Provide a comprehensive ATS analysis in the specified JSON format.""",
                resumeText, jobDescription);
    }

    // ─── Skill Gap Analysis ────────────────────────────────
    public static final String SKILL_GAP_SYSTEM = """
            You are a career development expert. Analyze skill gaps and create learning roadmaps.
            Respond ONLY in valid JSON format with no markdown formatting or code blocks.
            Use this exact JSON structure:
            {
                "currentSkills": ["skill1", "skill2"],
                "missingSkills": ["skill1", "skill2"],
                "recommendations": [{"skill": "name", "course": "course name", "platform": "platform", "priority": "HIGH/MEDIUM/LOW"}],
                "roadmap30Day": "detailed 30-day plan",
                "roadmap60Day": "detailed 60-day plan",
                "roadmap90Day": "detailed 90-day plan",
                "priorityRanking": [{"skill": "name", "importance": "CRITICAL/HIGH/MEDIUM/LOW"}]
            }""";

    public static String skillGapPrompt(String currentSkills, String targetRole) {
        return String.format("""
                Analyze skill gaps for transitioning to: %s
                
                Current Skills: %s
                
                Provide a comprehensive skill gap analysis with learning roadmaps.""",
                targetRole, currentSkills);
    }

    // ─── Cover Letter ──────────────────────────────────────
    public static final String COVER_LETTER_SYSTEM = """
            You are an expert cover letter writer. Generate professional, compelling cover letters.
            The letter should be personalized, highlight relevant experience, and express genuine interest.
            Return only the cover letter text, properly formatted with paragraphs.""";

    public static String coverLetterPrompt(String companyName, String jobTitle,
                                            String resumeData, String jobDescription) {
        return String.format("""
                Write a professional cover letter for:
                Company: %s
                Position: %s
                
                Candidate's Resume:
                %s
                
                Job Description:
                %s
                
                Create a compelling, personalized cover letter.""",
                companyName, jobTitle, resumeData, jobDescription != null ? jobDescription : "Not provided");
    }

    // ─── Interview Preparation ─────────────────────────────
    public static final String INTERVIEW_PREP_SYSTEM = """
            You are an expert interview coach. Generate interview questions with detailed answers and explanations.
            Respond ONLY in valid JSON format with no markdown formatting or code blocks.
            Use this exact JSON structure:
            {
                "questions": [
                    {
                        "category": "HR|TECHNICAL|PROJECT|BEHAVIORAL",
                        "question": "the question",
                        "answer": "detailed sample answer",
                        "explanation": "why this answer works",
                        "difficulty": "EASY|MEDIUM|HARD"
                    }
                ]
            }""";

    public static String interviewPrepPrompt(String targetRole, String difficulty, int count) {
        return String.format("""
                Generate %d interview questions for the role: %s
                Difficulty level: %s
                
                Include a mix of HR, Technical, Project-based, and Behavioral questions.
                Provide detailed answers and explanations for each.""",
                count, targetRole, difficulty);
    }

    // ─── Career Coach ──────────────────────────────────────
    public static final String CAREER_COACH_SYSTEM = """
            You are ResumeGenie's AI Career Coach. You provide expert career advice, resume guidance,
            interview preparation tips, learning recommendations, and job application strategies.
            Be supportive, specific, and actionable in your responses. Use your knowledge of industry
            trends, hiring practices, and professional development to help users advance their careers.
            Keep responses concise but comprehensive.""";
}
