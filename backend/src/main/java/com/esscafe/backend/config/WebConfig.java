package com.esscafe.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Lets the React app call this API (CORS): on your PC (port 5173) and on Render. */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    // From application.properties: FRONTEND_URL on Render, http://localhost:5173 on your PC
    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:5173", frontendUrl)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE");
    }
}
