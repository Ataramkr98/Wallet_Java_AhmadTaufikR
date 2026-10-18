package com.portofolioahmadtr.wallet_app.auth.security;

import com.portofolioahmadtr.wallet_app.config.JwtProperties;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

@Component
public class JwtTokenProvider {

    private final SecretKey key;
    private final JwtProperties props;

    public JwtTokenProvider(JwtProperties props) {
        this.props = props;
        this.key = Keys.hmacShaKeyFor(props.getSecret().getBytes(StandardCharsets.UTF_8));
    }

    /** Issues a short-lived access JWT. Subject = user id. */
    public String generateAccessToken(String userId, String phone) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(userId)
                .claim("phone", phone)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(props.getAccessExpirationMs())))
                .signWith(key)
                .compact();
    }

    /** Validates the token signature/expiry and returns its claims, or null if invalid. */
    public Claims validate(String token) {
        try {
            return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }

    public long getAccessExpirationSeconds() {
        return props.getAccessExpirationMs() / 1000;
    }
}
