package com.portofolioahmadtr.wallet_app.transaction.dto;

import com.portofolioahmadtr.wallet_app.transaction.entity.TransactionStatus;

public final class TransactionDtos {

    private TransactionDtos() {}

    /** Mirrors frontend Transaction interface: direction is relative to the requesting viewer. */
    public record TransactionDto(String id, String reference, String type, TransactionStatus status,
                                 String senderId, String senderName, String senderPhone,
                                 String receiverId, String receiverName, String receiverPhone,
                                 java.math.BigDecimal amount, String note, String paymentMethod,
                                 java.time.Instant createdAt, java.time.Instant completedAt,
                                 String direction, java.math.BigDecimal senderBalanceAfter,
                                 java.math.BigDecimal receiverBalanceAfter) {}

    /** Matches frontend PageResponse<T>. */
    public record PageResponse<T>(java.util.List<T> items, int page, int size,
                                  long totalElements, int totalPages) {}
}
