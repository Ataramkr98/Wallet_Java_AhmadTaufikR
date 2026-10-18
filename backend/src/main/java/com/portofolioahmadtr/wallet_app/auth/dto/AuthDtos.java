package com.portofolioahmadtr.wallet_app.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {}

    public record UserDto(String id, String phone, String fullName, String avatarUrl,
                          java.time.Instant createdAt, java.time.Instant updatedAt) {}

    public record TokenResponse(String accessToken, String refreshToken, long expiresIn) {}

    public record AuthData(UserDto user, TokenResponse tokens) {}

    public record RegisterRequest(
            @NotBlank(message = "Phone number is required")
            @Pattern(regexp = "^(\\+62|62|0)8\\d{7,12}$", message = "Invalid Indonesian phone number")
            String phone,
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 80, message = "Full name must be 2-80 characters")
            String fullName,
            @NotBlank(message = "PIN is required")
            @Pattern(regexp = "\\d{6}", message = "PIN must be exactly 6 digits")
            String pin) {}

    public record LoginRequest(
            @NotBlank(message = "Phone number is required") String phone,
            @NotBlank(message = "PIN is required") @Pattern(regexp = "\\d{6}", message = "PIN must be exactly 6 digits") String pin) {}

    public record RefreshRequest(@NotBlank(message = "Refresh token is required") String refreshToken) {}

    public record ChangePinRequest(
            @NotBlank @Pattern(regexp = "\\d{6}", message = "Current PIN must be 6 digits") String currentPin,
            @NotBlank @Pattern(regexp = "\\d{6}", message = "New PIN must be 6 digits") String newPin) {}
}
