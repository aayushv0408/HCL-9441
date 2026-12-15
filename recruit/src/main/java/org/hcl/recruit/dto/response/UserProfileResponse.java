package org.hcl.recruit.dto.response;

import org.hcl.recruit.entity.AccountStatus;
import org.hcl.recruit.entity.Role;

public record UserProfileResponse(
        Long id,
        String fullName,
        String email,
        Role role,
        String phone,
        AccountStatus accountStatus
) {
}
