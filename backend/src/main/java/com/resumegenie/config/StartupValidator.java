package com.resumegenie.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;

@Slf4j
@Component
@RequiredArgsConstructor
public class StartupValidator implements CommandLineRunner {

    private final DataSource dataSource;

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Value("${ai.openrouter.api-key:}")
    private String openRouterApiKey;

    @Value("${ai.nvidia.api-key:}")
    private String nvidiaApiKey;

    @Override
    public void run(String... args) {
        log.info("====== Starting System Health Check / Startup Validation ======");

        // 1. Verify MySQL Connection & Tables
        verifyDatabase();

        // 2. Verify JWT Secret
        verifyJwtSecret();

        // 3. Verify AI Keys
        verifyAiKeys();

        log.info("====== Startup Validation Completed Successfully ======");
    }

    private void verifyDatabase() {
        log.info("Verifying MySQL connection...");
        try (Connection conn = dataSource.getConnection()) {
            log.info("MySQL connection verified successfully! Product Name: {}, Version: {}",
                    conn.getMetaData().getDatabaseProductName(),
                    conn.getMetaData().getDatabaseProductVersion());

            DatabaseMetaData dbm = conn.getMetaData();
            String[] requiredTables = {"users", "refresh_tokens", "resumes", "ats_reports", "career_roadmaps", "cover_letters"};
            
            // Check in lowercase and uppercase to cover different DB collations/OS behaviors
            for (String table : requiredTables) {
                boolean exists = false;
                try (ResultSet rs = dbm.getTables(null, null, table, null)) {
                    if (rs.next()) {
                        exists = true;
                    }
                }
                if (!exists) {
                    try (ResultSet rs = dbm.getTables(null, null, table.toUpperCase(), null)) {
                        if (rs.next()) {
                            exists = true;
                        }
                    }
                }

                if (exists) {
                    log.info("Database table '{}' verified.", table);
                } else {
                    log.warn("Database table '{}' not found in metadata. Hibernate is expected to auto-create it (spring.jpa.hibernate.ddl-auto=update).", table);
                }
            }
        } catch (Exception e) {
            log.error("CRITICAL: Failed to connect to MySQL database! Please verify your datasource credentials in the .env file.", e);
        }
    }

    private void verifyJwtSecret() {
        log.info("Validating JWT Secret configuration...");
        if (jwtSecret == null || jwtSecret.isBlank()) {
            log.error("CRITICAL: jwt.secret is NOT configured!");
            return;
        }

        if (jwtSecret.contains("myDefaultSuperSecretKeyThatIsLongEnough")) {
            log.warn("WARNING: Using default JWT secret key. Please configure a custom secure key in production environment.");
        }

        // Validate key strength (HS256 needs at least 256 bits = 32 bytes)
        byte[] keyBytes = jwtSecret.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            log.error("CRITICAL: JWT Secret key length is too short ({} bytes). It must be at least 32 bytes (256 bits) for security.", keyBytes.length);
        } else {
            log.info("JWT Secret validated. Length: {} bytes ({} bits).", keyBytes.length, keyBytes.length * 8);
        }
    }

    private void verifyAiKeys() {
        log.info("Validating AI API key configurations...");
        
        if (openRouterApiKey == null || openRouterApiKey.isBlank()) {
            log.warn("WARNING: OpenRouter API key (ai.openrouter.api-key) is not configured. AI-powered features using OpenRouter will fail at runtime.");
        } else {
            log.info("OpenRouter API key is configured.");
        }

        if (nvidiaApiKey == null || nvidiaApiKey.isBlank()) {
            log.warn("WARNING: NVIDIA NIM API key (ai.nvidia.api-key) is not configured. AI-powered features using NVIDIA will fail at runtime.");
        } else {
            log.info("NVIDIA NIM API key is configured.");
        }
    }
}
