package com.portofolioahmadtr.wallet_app.common.exception;

import org.springframework.http.HttpStatus;

public final class ApiExceptions {

    private ApiExceptions() {}

    public static ApiException notFound(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", message);
    }

    public static ApiException unauthorized(String message) {
        return new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", message);
    }

    public static ApiException invalidCredentials() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS",
                "Wrong phone number or PIN");
    }

    public static ApiException forbidden(String message) {
        return new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", message);
    }

    public static ApiException duplicatePhone(String phone) {
        return new ApiException(HttpStatus.CONFLICT, "DUPLICATE_PHONE",
                "Phone number already registered", phone);
    }

    public static ApiException insufficientBalance(long amount) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "INSUFFICIENT_BALANCE",
                "Your balance is not enough for this transfer", amount);
    }

    public static ApiException selfTransfer() {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "SELF_TRANSFER",
                "You cannot transfer to yourself");
    }

    public static ApiException rateLimited(String message) {
        return new ApiException(HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMITED", message);
    }
}
