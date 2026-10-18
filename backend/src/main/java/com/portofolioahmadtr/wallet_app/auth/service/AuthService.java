package com.portofolioahmadtr.wallet_app.auth.service;

import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.AuthData;
import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.ChangePinRequest;
import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.LoginRequest;
import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.RegisterRequest;
import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.TokenResponse;
import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.UserDto;
import com.portofolioahmadtr.wallet_app.auth.security.JwtTokenProvider;
import com.portofolioahmadtr.wallet_app.auth.service.TokenService.IssuedToken;
import com.portofolioahmadtr.wallet_app.common.exception.ApiExceptions;
import com.portofolioahmadtr.wallet_app.common.util.PhoneUtils;
import com.portofolioahmadtr.wallet_app.user.entity.User;
import com.portofolioahmadtr.wallet_app.user.repository.UserRepository;
import com.portofolioahmadtr.wallet_app.wallet.entity.Wallet;
import com.portofolioahmadtr.wallet_app.wallet.repository.WalletRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final int MAX_LOGIN_ATTEMPTS_PER_MINUTE = 5; // PRD F-AUTH-07

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final PasswordEncoder passwordEncoder;
    private final DaoAuthenticationProvider authenticationProvider;
    private final JwtTokenProvider jwtTokenProvider;
    private final TokenService tokenService;

    private final Map<String, Deque<Instant>> loginAttempts = new ConcurrentHashMap<>();

    public AuthService(UserRepository userRepository,
                       WalletRepository walletRepository,
                       PasswordEncoder passwordEncoder,
                       DaoAuthenticationProvider authenticationProvider,
                       JwtTokenProvider jwtTokenProvider,
                       TokenService tokenService) {
        this.userRepository = userRepository;
        this.walletRepository = walletRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationProvider = authenticationProvider;
        this.jwtTokenProvider = jwtTokenProvider;
        this.tokenService = tokenService;
    }

    @Transactional
    public AuthData register(RegisterRequest request) {
        String phone = PhoneUtils.normalize(request.phone());
        if (userRepository.existsByPhone(phone)) {
            throw ApiExceptions.duplicatePhone(phone);
        }
        User user = new User();
        user.setPhone(phone);
        user.setFullName(request.fullName().trim());
        user.setPinHash(passwordEncoder.encode(request.pin()));
        userRepository.save(user);

        // F-WAL-01: exactly one wallet provisioned at registration
        Wallet wallet = new Wallet();
        wallet.setUser(user);
        walletRepository.save(wallet);

        log.info("New user registered: {}", phone);
        return buildAuthData(user);
    }

    public AuthData login(LoginRequest request) {
        String phone = PhoneUtils.normalize(request.phone());
        enforceRateLimit(phone);
        try {
            authenticationProvider.authenticate(
                    new UsernamePasswordAuthenticationToken(phone, request.pin()));
            loginAttempts.remove(phone); // reset on success

            User user = userRepository.findByPhone(phone)
                    .orElseThrow(ApiExceptions::invalidCredentials);
            return buildAuthData(user);
        } catch (AuthenticationException ex) {
            // Never leak whether the phone exists (PRD acceptance #8)
            throw ApiExceptions.invalidCredentials();
        }
    }

    private void enforceRateLimit(String key) {
        Instant now = Instant.now();
        Deque<Instant> attempts = loginAttempts.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (attempts) {
            while (!attempts.isEmpty() && attempts.peekFirst().isBefore(now.minus(Duration.ofMinutes(1)))) {
                attempts.pollFirst();
            }
            if (attempts.size() >= MAX_LOGIN_ATTEMPTS_PER_MINUTE) {
                throw ApiExceptions.rateLimited("Too many login attempts. Try again in a minute.");
            }
            attempts.addLast(now);
        }
    }

@Transactional
    public AuthData refresh(String refreshToken) {
        User user = tokenService.rotate(refreshToken);
        return buildAuthData(user);
    }

    public void logout(String refreshToken) {
        tokenService.revoke(refreshToken);
    }

    @Transactional
    public void changePin(User current, ChangePinRequest request) {
        if (!passwordEncoder.matches(request.currentPin(), current.getPinHash())) {
            throw ApiExceptions.invalidCredentials();
        }
        current.setPinHash(passwordEncoder.encode(request.newPin()));
        userRepository.save(current);
        log.info("PIN changed for user {}", current.getId());
    }

    private AuthData buildAuthData(User user) {
        IssuedToken issued = tokenService.issue(user);
        TokenResponse tokens = new TokenResponse(
                jwtTokenProvider.generateAccessToken(user.getId(), user.getPhone()),
                issued.rawToken(),
                jwtTokenProvider.getAccessExpirationSeconds());
        return new AuthData(toUserDto(user), tokens);
    }

    public static UserDto toUserDto(User u) {
        return new UserDto(u.getId(), u.getPhone(), u.getFullName(), u.getAvatarUrl(),
                u.getCreatedAt(), u.getUpdatedAt());
    }
}
