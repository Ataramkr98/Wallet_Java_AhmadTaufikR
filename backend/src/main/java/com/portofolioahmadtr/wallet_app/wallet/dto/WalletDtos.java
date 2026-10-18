package com.portofolioahmadtr.wallet_app.wallet.dto;

import com.portofolioahmadtr.wallet_app.transaction.entity.TransactionStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public final class WalletDtos {

    private WalletDtos() {}

    /** Matches frontend Wallet interface exactly. */
    public record WalletDto(String id, String userId, BigDecimal balance, String currency,
                            long version, java.time.Instant updatedAt) {}

    public record TopupRequest(
            @NotNull(message = "Amount is required")
            @DecimalMin(value = "10000", message = "Minimum top-up is Rp 10.000")
            @Max(value = 100000000, message = "Maximum top-up is Rp 100.000.000")
            BigDecimal amount,
            @Size(max = 60) String paymentMethod,
            @Size(max = 64) String idempotencyKey) {}

    public record TopupResponseData(String transactionId, String reference, TransactionStatus status,
                                    BigDecimal amount, BigDecimal balanceAfter, String paymentMethod) {}

    public record TransferRequest(
            @NotBlank(message = "Receiver phone is required") String receiverPhone,
            @NotNull(message = "Amount is required")
            @DecimalMin(value = "1", message = "Amount must be at least Rp 1")
            @Max(value = 100000000, message = "Maximum transfer is Rp 100.000.000")
            BigDecimal amount,
            @Size(max = 100, message = "Note must not exceed 100 characters") String note,
            @NotBlank(message = "PIN is required")
            @Pattern(regexp = "\\d{6}", message = "PIN must be exactly 6 digits") String pin,
            @Size(max = 64) String idempotencyKey) {}

    public record TransferResponseData(String transactionId, String reference, TransactionStatus status,
                                       BigDecimal amount, BigDecimal senderBalanceAfter,
                                       String receiverName, String receiverPhone, String note) {}
}
