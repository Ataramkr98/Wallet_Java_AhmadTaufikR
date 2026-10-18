package com.portofolioahmadtr.wallet_app.transaction.entity;

import com.portofolioahmadtr.wallet_app.wallet.entity.Wallet;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "ledger_entries", indexes = {
        @Index(name = "idx_ledger_wallet_created", columnList = "wallet_id, created_at"),
        @Index(name = "idx_ledger_tx", columnList = "transaction_id")
})
public class LedgerEntry {

    @Id
    @Column(length = 36)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "transaction_id", nullable = false)
    private Transaction transaction;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "wallet_id", nullable = false)
    private Wallet wallet;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private LedgerDirection direction;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(name = "balance_after", nullable = false, precision = 19, scale = 2)
    private BigDecimal balanceAfter;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void prePersist() {
        if (id == null) id = java.util.UUID.randomUUID().toString();
        if (createdAt == null) createdAt = Instant.now();
    }

    public Transaction getTransaction() { return transaction; }
    public void setTransaction(Transaction t) { this.transaction = t; }
    public Wallet getWallet() { return wallet; }
    public void setWallet(Wallet w) { this.wallet = w; }
    public LedgerDirection getDirection() { return direction; }
    public void setDirection(LedgerDirection d) { this.direction = d; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal a) { this.amount = a; }
    public BigDecimal getBalanceAfter() { return balanceAfter; }
    public void setBalanceAfter(BigDecimal b) { this.balanceAfter = b; }
}
