package org.hcl.recruit.service;

import lombok.RequiredArgsConstructor;
import org.hcl.recruit.dto.request.LoginRequest;
import org.hcl.recruit.dto.request.RegisterRequest;
import org.hcl.recruit.dto.response.AuthResponse;
import org.hcl.recruit.dto.response.UserProfileResponse;
import org.hcl.recruit.entity.AccountStatus;
import org.hcl.recruit.entity.User;
import org.hcl.recruit.exception.DuplicateResourceException;
import org.hcl.recruit.exception.ResourceNotFoundException;
import org.hcl.recruit.repository.UserRepository;
import org.hcl.recruit.security.CustomUserDetails;
import org.hcl.recruit.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().toLowerCase().trim();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        User user = User.builder()
                .fullName(request.fullName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(request.role())
                .phone(request.phone())
                .accountStatus(AccountStatus.ACTIVE)
                .build();

        User saved = userRepository.save(user);
        CustomUserDetails principal = new CustomUserDetails(saved);
        String token = jwtService.generateToken(principal);

        return new AuthResponse(token, "Bearer", toProfile(saved));
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.email().toLowerCase().trim();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        CustomUserDetails principal = (CustomUserDetails) authentication.getPrincipal();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String token = jwtService.generateToken(principal);
        return new AuthResponse(token, "Bearer", toProfile(user));
    }

    public UserProfileResponse getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toProfile(user);
    }

    private UserProfileResponse toProfile(User user) {
        return new UserProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getPhone(),
                user.getAccountStatus()
        );
    }
}
