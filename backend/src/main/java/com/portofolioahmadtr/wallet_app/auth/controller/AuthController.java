package com.portofolioahmadtr.wallet_app.auth.controller;

import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.AuthData;
import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.ChangePinRequest;
import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.LoginRequest;
import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.RefreshRequest;
import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.RegisterRequest;
import com.portofolioahmadtr.wallet_app.auth.security.CurrentUser;
import com.portofolioahmadtr.wallet_app.auth.service.AuthService;
import com.portofolioahmadtr.wallet_app.common.response.ApiResponse;
import com.portofolioahmadtr.wallet_app.user.entity.User;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AuthData> register(@Valid @RequestBody RegisterRequest request) {
        return ApiResponse.ok(authService.register(request), "Registration successful");
    }

    @PostMapping("/login")
    public ApiResponse<AuthData> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok(authService.login(request), "Login successful");
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthData> refresh(@Valid @RequestBody RefreshRequest request) {
        return ApiResponse.ok(authService.refresh(request.refreshToken()), "Token refreshed");
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@RequestBody(required = false) RefreshRequest request) {
        authService.logout(request == null ? null : request.refreshToken());
        return ApiResponse.ok(null, "Logged out");
    }

    @PostMapping("/change-pin")
    public ApiResponse<Void> changePin(@Valid @RequestBody ChangePinRequest request) {
        User user = CurrentUser.get();
        authService.changePin(user, request);
        return ApiResponse.ok(null, "PIN changed successfully");
    }
}
