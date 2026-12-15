package org.hcl.recruit.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hcl.recruit.dto.request.LoginRequest;
import org.hcl.recruit.dto.request.RegisterRequest;
import org.hcl.recruit.dto.response.AuthResponse;
import org.hcl.recruit.dto.response.UserProfileResponse;
import org.hcl.recruit.security.CustomUserDetails;
import org.hcl.recruit.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> me(@AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(authService.getProfile(principal.getId()));
    }
}
