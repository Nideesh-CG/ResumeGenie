package com.resumegenie.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Slf4j
@Service
@SuppressWarnings("null")
public class OpenRouterService {

    @Value("${ai.openrouter.api-key}")
    private String apiKey;

    @Value("${ai.openrouter.base-url}")
    private String baseUrl;

    @Value("${ai.openrouter.model}")
    private String model;

    @Value("${ai.openrouter.max-tokens}")
    private int maxTokens;

    @Value("${ai.openrouter.temperature}")
    private double temperature;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public String generateCompletion(String systemPrompt, String userPrompt) {
        try {
            if (apiKey == null || apiKey.isBlank()) {
                throw new RuntimeException("OpenRouter API key is not configured");
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);
            headers.set("HTTP-Referer", "https://resumegenie.com");
            headers.set("X-Title", "ResumeGenie AI Career Copilot");

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", model);
            requestBody.put("max_tokens", maxTokens);
            requestBody.put("temperature", temperature);

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", systemPrompt));
            messages.add(Map.of("role", "user", "content", userPrompt));
            requestBody.put("messages", messages);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<String> response = restTemplate.exchange(
                    baseUrl + "/chat/completions",
                    HttpMethod.POST,
                    entity,
                    String.class
            );

            JsonNode jsonResponse = objectMapper.readTree(response.getBody());
            return jsonResponse.path("choices").get(0).path("message").path("content").asText();

        } catch (Exception e) {
            log.error("OpenRouter API error: {}", e.getMessage());
            throw new RuntimeException("OpenRouter API failed: " + e.getMessage(), e);
        }
    }

    public String generateWithConversation(String systemPrompt, List<Map<String, String>> conversationHistory) {
        try {
            if (apiKey == null || apiKey.isBlank()) {
                throw new RuntimeException("OpenRouter API key is not configured");
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", model);
            requestBody.put("max_tokens", maxTokens);
            requestBody.put("temperature", temperature);

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", systemPrompt));
            messages.addAll(conversationHistory);
            requestBody.put("messages", messages);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<String> response = restTemplate.exchange(
                    baseUrl + "/chat/completions",
                    HttpMethod.POST,
                    entity,
                    String.class
            );

            JsonNode jsonResponse = objectMapper.readTree(response.getBody());
            return jsonResponse.path("choices").get(0).path("message").path("content").asText();

        } catch (Exception e) {
            log.error("OpenRouter conversation API error: {}", e.getMessage());
            throw new RuntimeException("OpenRouter API failed: " + e.getMessage(), e);
        }
    }
}
