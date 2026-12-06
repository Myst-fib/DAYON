package com.example.dayon.backend.config;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.example.dayon.backend.repository.StaffSessionRepository;
import com.example.dayon.backend.repository.StaffUserRepository;
import com.example.dayon.backend.security.TokenAuthFilter;
import com.example.dayon.backend.security.RateLimitFilter;
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, StaffSessionRepository sessions,
                                    StaffUserRepository staff) throws Exception {
        http
            .csrf(csrf -> csrf.disable())          // token in a header, no cookies
            .cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(e -> e.authenticationEntryPoint(
                    new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .addFilterBefore(new TokenAuthFilter(sessions, staff), UsernamePasswordAuthenticationFilter.class)
            .addFilterAfter(new RateLimitFilter(), TokenAuthFilter.class)
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/actuator/health", "/actuator/health/**").permitAll()
                .requestMatchers("/error").permitAll()
                .requestMatchers("/api/public/**", "/api/auth/**").permitAll()
                // Organizer only
                .requestMatchers(HttpMethod.POST, "/api/staff/events").hasRole("ORGANIZER")
                .requestMatchers(HttpMethod.PUT, "/api/staff/events/*").hasRole("ORGANIZER")
                .requestMatchers(HttpMethod.POST, "/api/staff/events/*/waitlist/promote").hasRole("ORGANIZER")
                .requestMatchers(HttpMethod.POST, "/api/staff/registrations/*/cancel").hasRole("ORGANIZER")
                .requestMatchers(HttpMethod.GET, "/api/staff/events/*/export.csv").hasRole("ORGANIZER")
                .requestMatchers("/api/staff/audit-log").hasRole("ORGANIZER")
                // Any signed-in staff member
                .requestMatchers("/api/staff/**").hasAnyRole("ORGANIZER", "DOOR_STAFF")
                .anyRequest().authenticated());
        return http.build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // We do our own login, so Spring's default generated-password user is not needed
    @Bean
    UserDetailsService noDefaultUsers() {
        return username -> { throw new UsernameNotFoundException(username); };
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource(
            @Value("${app.cors.allowed-origins}") List<String> allowedOrigins) {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(allowedOrigins);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}