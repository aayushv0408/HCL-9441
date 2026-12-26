package org.hcl.recruit.controller;

import org.hcl.recruit.config.SecurityConfig;
import org.hcl.recruit.dto.response.JobResponse;
import org.hcl.recruit.entity.AccountStatus;
import org.hcl.recruit.entity.JobStatus;
import org.hcl.recruit.entity.Role;
import org.hcl.recruit.entity.User;
import org.hcl.recruit.exception.GlobalExceptionHandler;
import org.hcl.recruit.security.CustomUserDetails;
import org.hcl.recruit.security.CustomUserDetailsService;
import org.hcl.recruit.security.JwtAuthenticationFilter;
import org.hcl.recruit.security.JwtService;
import org.hcl.recruit.service.AuthService;
import org.hcl.recruit.service.JobService;
import org.hcl.recruit.service.ScreeningService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {AuthController.class, JobController.class, ScreeningController.class})
@Import({SecurityConfig.class, JwtService.class, JwtAuthenticationFilter.class, GlobalExceptionHandler.class})
@TestPropertySource(properties = {
        "app.jwt.secret=test-jwt-secret-key-at-least-32-characters-long",
        "app.jwt.expiration-ms=3600000"
})
class SecurityAndControllerWebTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private CustomUserDetailsService userDetailsService;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private JobService jobService;

    @MockitoBean
    private ScreeningService screeningService;

    @Test
    void unauthenticatedMeReturns401() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void publicCanBrowseActiveJobs() throws Exception {
        when(jobService.getActiveJobs(any(), any())).thenReturn(new PageImpl<>(List.of()));

        mockMvc.perform(get("/api/jobs"))
                .andExpect(status().isOk());
    }

    @Test
    void candidateCannotCreateJobReturns403() throws Exception {
        String candidateToken = mockUserAndIssueToken(2L, "cand@test.com", Role.CANDIDATE);

        mockMvc.perform(post("/api/jobs")
                        .header("Authorization", "Bearer " + candidateToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Java Developer",
                                  "description": "Spring Boot APIs",
                                  "requiredSkills": ["Java"]
                                }
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void candidateCannotViewJobLeaderboardReturns403() throws Exception {
        String candidateToken = mockUserAndIssueToken(2L, "cand@test.com", Role.CANDIDATE);

        mockMvc.perform(get("/api/jobs/1/candidates")
                        .header("Authorization", "Bearer " + candidateToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void hrCreateJobWithInvalidPayloadReturns400ValidationErrors() throws Exception {
        String hrToken = mockUserAndIssueToken(1L, "hr@test.com", Role.HR);

        mockMvc.perform(post("/api/jobs")
                        .header("Authorization", "Bearer " + hrToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "",
                                  "description": "",
                                  "requiredSkills": []
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.validationErrors.title").exists())
                .andExpect(jsonPath("$.validationErrors.description").exists())
                .andExpect(jsonPath("$.validationErrors.requiredSkills").exists());
    }

    @Test
    void hrCreateJobWithValidPayloadReturns201() throws Exception {
        String hrToken = mockUserAndIssueToken(1L, "hr@test.com", Role.HR);
        JobResponse created = new JobResponse(
                10L, 1L, "HR Lead", "Java Developer", "Build REST APIs",
                List.of("Java", "Spring Boot"), "0-2_YEARS", 12, "Bengaluru", "FULL_TIME",
                null, null, "INR", 30, JobStatus.ACTIVE, Instant.now(), Instant.now()
        );
        when(jobService.createJob(any(), eq(1L))).thenReturn(created);

        mockMvc.perform(post("/api/jobs")
                        .header("Authorization", "Bearer " + hrToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Java Developer",
                                  "description": "Build REST APIs",
                                  "requiredSkills": ["Java", "Spring Boot"],
                                  "jobStatus": "ACTIVE"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(10))
                .andExpect(jsonPath("$.title").value("Java Developer"));
    }

    private String mockUserAndIssueToken(Long id, String email, Role role) {
        User user = User.builder()
                .id(id)
                .fullName(role.name() + " User")
                .email(email)
                .passwordHash("hashed")
                .role(role)
                .accountStatus(AccountStatus.ACTIVE)
                .build();
        CustomUserDetails details = new CustomUserDetails(user);
        when(userDetailsService.loadUserByUsername(email)).thenReturn(details);
        return jwtService.generateToken(details);
    }
}
