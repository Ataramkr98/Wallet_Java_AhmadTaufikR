package com.portofolioahmadtr.wallet_app.auth.security;

import com.portofolioahmadtr.wallet_app.user.entity.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class CurrentUser {

    private CurrentUser() {}

    /** Returns the authenticated User entity from the SecurityContext. */
    public static User get() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof User u) {
            return u;
        }
        throw new IllegalStateException("No authenticated user in context");
    }
}
