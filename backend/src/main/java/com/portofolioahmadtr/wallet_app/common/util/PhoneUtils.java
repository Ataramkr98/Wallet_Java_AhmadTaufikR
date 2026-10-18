package com.portofolioahmadtr.wallet_app.common.util;

public final class PhoneUtils {

    private PhoneUtils() {}

    /** Normalize Indonesian local numbers (08xx / 62xx) to E.164 +62xxxxxxxxxx. */
    public static String normalize(String raw) {
        if (raw == null) return null;
        String p = raw.replaceAll("[\\s\\-()]", "");
        if (p.startsWith("+62")) return p;
        if (p.startsWith("62")) return "+" + p;
        if (p.startsWith("0")) return "+62" + p.substring(1);
        return p;
    }
}
