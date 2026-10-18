package com.portofolioahmadtr.wallet_app.user.dto;

import jakarta.validation.constraints.Size;

public final class UserDtos {

    private UserDtos() {}

    public record UpdateProfileRequest(
            @Size(min = 2, max = 80, message = "Full name must be 2-80 characters") String fullName,
            @Size(max = 500, message = "Avatar URL too long") String avatarUrl) {}

    public record ContactDto(String fullName, String phone, String avatarUrl) {}
}
