package com.chibchaweb.chibchaweb.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final ControlAccesoInterceptor controlAcceso;
    public WebConfig(ControlAccesoInterceptor controlAcceso) { this.controlAcceso = controlAcceso; }
    @Override
    public void addInterceptors(InterceptorRegistry registry) {

        registry.addInterceptor(controlAcceso).addPathPatterns("/api/**");
    }
}
