package com.portofolioahmadtr.wallet_app.common.response;

import java.time.Instant;

/**
 * Consistent response shape per PRD 7.3.
 */
public record ApiResponse<T>(boolean success, T data, String message, ErrorBody error, Instant timestamp) {

    public record ErrorBody(String code, String message, Object details) {}

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, data, "OK", null, Instant.now());
    }

    public static <T> ApiResponse<T> ok(T data, String message) {
        return new ApiResponse<>(true, data, message, null, Instant.now());
    }

    public static <T> ApiResponse<T> error(String code, String message, Object details) {
        return new ApiResponse<>(false, null, null, new ErrorBody(code, message, details), Instant.now());
    }
}
