package com.portofolioahmadtr.wallet_app.auth.service;

import com.portofolioahmadtr.wallet_app.auth.entity.RefreshToken;
import com.portofolioahmadtr.wallet_app.auth.repository.RefreshTokenRepository;
import com.portofolioahmadtr.wallet_app.common.exception.ApiExceptions;
import com.portofolioahmadtr.wallet_app.config.JwtProperties;
import com.portofolioahmadtr.wallet_app.user.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.HexFormat;

/** Opaque refresh tokens stored as SHA-256 hashes; rotated on every refresh (PRD F-AUTH-04). */
@Service
public class TokenService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtProperties jwtProperties;

    public TokenService(RefreshTokenRepository refreshTokenRepository, JwtProperties jwtProperties) {
        this.refreshTokenRepository = refreshTokenRepository;
        this.jwtProperties = jwtProperties;
    }

    public record IssuedToken(String rawToken, RefreshToken entity) {}

    @Transactional
    public IssuedToken issue(User user) {
        byte[] bytes = new byte[48];
        RANDOM.nextBytes(bytes);
        String raw = HexFormat.of().formatHex(bytes);
        RefreshToken entity = new RefreshToken();
        entity.setUser(user);
        entity.setTokenHash(sha256(raw));
        entity.setExpiresAt(Instant.now().plusMillis(jwtProperties.getRefreshExpirationMs()));
        return new IssuedToken(raw, refreshTokenRepository.save(entity));
    }

    /** Validates and consumes (rotates) the given refresh token. */
    @Transactional
    public User rotate(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            throw ApiExceptions.unauthorized("Refresh token is missing");
        }
        RefreshToken token = refreshTokenRepository.findByTokenHashAndRevokedFalse(sha256(rawToken))
                .orElseThrow(() -> ApiExceptions.unauthorized("Invalid refresh token"));
        if (token.getExpiresAt().isBefore(Instant.now())) {
            throw ApiExceptions.unauthorized("Refresh token expired");
        }
        // Rotation: revoke old token before issuing a new one
        token.setRevoked(true);
        refreshTokenRepository.save(token);
        return token.getUser();
    }

    @Transactional
    public void revoke(String rawToken) {
        if (rawToken == null) return;
        refreshTokenRepository.findByTokenHashAndRevokedFalse(sha256(rawToken))
                .ifPresent(t -> {
                    t.setRevoked(true);
                    refreshTokenRepository.save(t);
                });
    }

    private String sha256(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
