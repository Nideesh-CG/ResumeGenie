package com.resumegenie.service.ai;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

/**
 * AI Service Facade with automatic fallback mechanism.
 * Primary: OpenRouter → Fallback: NVIDIA NIM → Fallback: Local Templates.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AIServiceFacade {

    private final OpenRouterService openRouterService;
    private final NvidiaService nvidiaService;

    /**
     * Generate AI completion with automatic fallback.
     */
    public String generate(String systemPrompt, String userPrompt) {
        // Try OpenRouter first
        try {
            log.debug("Attempting OpenRouter API...");
            String result = openRouterService.generateCompletion(systemPrompt, userPrompt);
            log.debug("OpenRouter API succeeded");
            return result;
        } catch (Exception e) {
            log.warn("OpenRouter failed, falling back to NVIDIA: {}", e.getMessage());
        }

        // Fallback to NVIDIA
        try {
            log.debug("Attempting NVIDIA NIM API...");
            String result = nvidiaService.generateCompletion(systemPrompt, userPrompt);
            log.debug("NVIDIA NIM API succeeded");
            return result;
        } catch (Exception e) {
            log.error("NVIDIA NIM also failed: {}", e.getMessage());
        }

        // Fallback to Local Templates
        log.warn("All AI APIs failed. Returning local fallback template.");
        return getLocalFallbackResponse(systemPrompt, userPrompt);
    }

    /**
     * Generate AI completion with conversation history and automatic fallback.
     */
    public String generateWithConversation(String systemPrompt, List<Map<String, String>> history) {
        try {
            log.debug("Attempting OpenRouter API with conversation...");
            return openRouterService.generateWithConversation(systemPrompt, history);
        } catch (Exception e) {
            log.warn("OpenRouter conversation failed, falling back to NVIDIA: {}", e.getMessage());
        }

        try {
            log.debug("Attempting NVIDIA NIM API with conversation...");
            return nvidiaService.generateWithConversation(systemPrompt, history);
        } catch (Exception e) {
            log.error("NVIDIA NIM conversation also failed: {}", e.getMessage());
        }

        // Fallback to Local Templates
        log.warn("All AI APIs failed. Returning local fallback template for conversation.");
        String lastMessage = (history == null || history.isEmpty()) ? "" : history.get(history.size() - 1).getOrDefault("content", "");
        return getLocalFallbackResponse(systemPrompt, lastMessage);
    }

    private String getLocalFallbackResponse(String systemPrompt, String userPrompt) {
        if (systemPrompt == null) {
            return "This is a generic local template response because AI was unavailable.";
        }

        // Determine request type based on system prompt contents
        if (systemPrompt.contains("ATS (Applicant Tracking System)") || systemPrompt.contains("atsScore")) {
            return """
            {
                "atsScore": 85,
                "keywordMatchPercentage": 80,
                "matchedKeywords": ["Java", "Spring Boot", "REST API", "Database", "Git"],
                "missingKeywords": ["Docker", "Kubernetes", "AWS", "CI/CD"],
                "missingSkills": ["Cloud Architecture", "Containerization"],
                "suggestions": [
                    "Incorporate Docker containerization to demonstrate modern deployment workflows.",
                    "Highlight experience with cloud services like AWS, GCP, or Azure.",
                    "Explicitly mention Git and CI/CD pipelines in your workflow descriptions."
                ],
                "readabilityScore": 90
            }
            """;
        } else if (systemPrompt.contains("career development expert") || systemPrompt.contains("roadmap30Day")) {
            return """
            {
                "currentSkills": ["Java", "Spring Boot", "SQL"],
                "missingSkills": ["Docker", "Kubernetes", "AWS", "CI/CD", "System Design"],
                "recommendations": [
                    {"skill": "Docker", "course": "Docker Technologies for DevOps", "platform": "Udemy", "priority": "HIGH"},
                    {"skill": "Kubernetes", "course": "Certified Kubernetes Administrator (CKA)", "platform": "Udemy", "priority": "HIGH"},
                    {"skill": "AWS", "course": "AWS Certified Solutions Architect", "platform": "Coursera", "priority": "MEDIUM"},
                    {"skill": "System Design", "course": "Grokking the System Design Interview", "platform": "Educative", "priority": "MEDIUM"}
                ],
                "roadmap30Day": "Focus on Containerization basics. Study Dockerfile optimization, container networks, volume management, and deploy a Spring Boot application inside a Docker container.",
                "roadmap60Day": "Deep dive into Orchestration with Kubernetes. Learn Pods, Deployments, Services, ConfigMaps, Secrets, and set up a local minikube cluster with basic deployments.",
                "roadmap90Day": "Deploy to Cloud (AWS/GCP). Learn CI/CD pipelines (GitHub Actions/Jenkins) to automate build and deployment workflows, and review key System Design patterns (caching, load balancing, sharding).",
                "priorityRanking": [
                    {"skill": "Docker", "importance": "CRITICAL"},
                    {"skill": "Kubernetes", "importance": "HIGH"},
                    {"skill": "AWS", "importance": "MEDIUM"},
                    {"skill": "System Design", "importance": "MEDIUM"}
                ]
            }
            """;
        } else if (systemPrompt.contains("interview coach") || systemPrompt.contains("questions")) {
            return """
            {
                "questions": [
                    {
                        "category": "TECHNICAL",
                        "question": "Explain the concept of Dependency Injection in Spring Framework.",
                        "answer": "Dependency Injection (DI) is a design pattern used to achieve Inversion of Control (IoC) between classes and their dependencies. Instead of objects creating their dependencies manually, the Spring IoC container instantiates, configures, and manages these objects, injecting them at runtime using constructor injection, setter injection, or field injection.",
                        "explanation": "Demonstrates core knowledge of Spring Framework lifecycle and design patterns. Constructor injection is highly recommended for immutability and testability.",
                        "difficulty": "EASY"
                    },
                    {
                        "category": "TECHNICAL",
                        "question": "What is the difference between optimistic and pessimistic locking in JPA/Hibernate?",
                        "answer": "Optimistic locking assumes conflicts are rare and uses a version column (@Version) to detect concurrent modifications, throwing an exception if a conflict occurs during commit. Pessimistic locking locks the database row explicitly (e.g., SELECT FOR UPDATE) to prevent other transactions from accessing or modifying it until the current transaction completes.",
                        "explanation": "Evaluates database concurrency management and performance trade-offs in enterprise applications.",
                        "difficulty": "MEDIUM"
                    },
                    {
                        "category": "BEHAVIORAL",
                        "question": "Describe a challenging technical project you worked on and how you resolved a major issue.",
                        "answer": "Use the STAR method: Situation (describe context), Task (describe challenge), Action (explain your specific technical solutions), and Result (quantified business or system improvement, e.g., 'reduced memory usage by 40%').",
                        "explanation": "Assesses problem-solving ability, communication, and systematic troubleshooting approach.",
                        "difficulty": "MEDIUM"
                    },
                    {
                        "category": "PROJECT",
                        "question": "How do you design a system to handle high read and write traffic during peak loads?",
                        "answer": "I would decouple writes using a message broker like RabbitMQ or Kafka, implement distributed caching with Redis for fast reads, use read replicas for the database, set up a load balancer to distribute traffic, and scale services horizontally using Kubernetes.",
                        "explanation": "Tests system design and scalability architectural principles.",
                        "difficulty": "HARD"
                    },
                    {
                        "category": "HR",
                        "question": "Why do you want to join our organization and what value do you bring?",
                        "answer": "Align your personal career goals with the company's mission and engineering standards. Emphasize your technical expertise in Spring Boot, clean architecture, and your eagerness to collaborate in agile teams.",
                        "explanation": "Checks cultural fit, alignment of goals, and long-term interest in the company.",
                        "difficulty": "EASY"
                    }
                ]
            }
            """;
        } else if (systemPrompt.contains("cover letter writer")) {
            return """
            Dear Hiring Manager,

            I am writing to express my strong interest in the target role at your esteemed company. With a solid foundation in software development and a proven track record of designing scalable applications using Spring Boot, Hibernate, and modern cloud technologies, I am confident in my ability to contribute value to your engineering team.

            Throughout my career, I have focused on writing clean, maintainable code, optimizing database performance, and integrating secure API services. My background in developing modular monoliths and microservices aligns well with the technical challenges your organization tackles.

            Thank you for your time and consideration. I welcome the opportunity to discuss how my technical skills and passion for engineering can support your objectives.

            Sincerely,
            [Your Name]
            """;
        } else if (systemPrompt.contains("expert resume writer") && systemPrompt.contains("Improve the given text")) {
            return "Improved text (Local Fallback):\n" + userPrompt;
        } else if (systemPrompt.contains("expert resume writer and career consultant")) {
            return """
            PROFESSIONAL SUMMARY:
            Motivated and skilled Software Engineer with extensive experience in Java, Spring Boot, and database development. Adept at building robust APIs, integrating microservices, and optimizing system performance to deliver high-quality software solutions.
            
            ENHANCED PROJECT DESCRIPTIONS:
            - E-Commerce Backend: Designed and implemented scalable RESTful endpoints using Spring Boot, reducing API latency by 35% through Redis caching.
            - Job Platform: Integrated secure OAuth2/JWT authentication flow and automated CI/CD deployment using GitHub Actions and AWS ECS.
            
            EXPERIENCE BULLET POINTS:
            - Developed, tested, and maintained microservices handling high-throughput web requests.
            - Collaborated in cross-functional agile teams to deploy software features on schedule.
            
            ACHIEVEMENT STATEMENTS:
            - Decreased database query execution times by 40% through index optimization.
            
            ADDITIONAL SKILLS SUGGESTIONS:
            Docker, Kubernetes, AWS, PostgreSQL, Redis, CI/CD, Git.
            """;
        } else if (systemPrompt.contains("Career Coach") || systemPrompt.contains("career coach")) {
            return "Hello! I am ResumeGenie's local Career Coach. It looks like my connection to the AI APIs is temporarily unavailable, but I can still offer guidance on career development, resume writing, and interview preparation. Please ask your question and I'll do my best to help!";
        }

        return "Local Fallback Template:\nAI APIs are currently offline. Please try again later.";
    }
}
