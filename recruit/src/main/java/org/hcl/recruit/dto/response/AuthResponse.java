package org.hcl.recruit.dto.response;

public record AuthResponse(
        String token,
        String tokenType,
        UserProfileResponse user
) {
}
