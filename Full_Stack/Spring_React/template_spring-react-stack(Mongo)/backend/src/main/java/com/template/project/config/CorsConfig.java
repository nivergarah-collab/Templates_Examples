/*
  CorsConfig.java
  ---
  Configuracion CORS global mediante WebMvcConfigurer.
  Permite peticiones desde el frontend en Vite
  (http://localhost:5173) con todos los metodos y headers
  necesarios. Es complementario a la configuracion CORS
  de SecurityConfig.
  Equivalente a cors(config) en Express.
*/

package com.template.project.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig {

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOrigins("http://localhost:5173")
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                        .allowedHeaders("*")
                        .allowCredentials(true);
            }
        };
    }
}
