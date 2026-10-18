package com.portofolioahmadtr.wallet_app.config;

import com.portofolioahmadtr.wallet_app.transaction.entity.LedgerDirection;
import com.portofolioahmadtr.wallet_app.transaction.entity.LedgerEntry;
import com.portofolioahmadtr.wallet_app.transaction.entity.Transaction;
import com.portofolioahmadtr.wallet_app.transaction.entity.TransactionStatus;
import com.portofolioahmadtr.wallet_app.transaction.entity.TransactionType;
import com.portofolioahmadtr.wallet_app.transaction.repository.LedgerEntryRepository;
import com.portofolioahmadtr.wallet_app.transaction.repository.TransactionRepository;
import com.portofolioahmadtr.wallet_app.user.entity.User;
import com.portofolioahmadtr.wallet_app.user.repository.UserRepository;
import com.portofolioahmadtr.wallet_app.wallet.entity.Wallet;
import com.portofolioahmadtr.wallet_app.wallet.repository.WalletRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

/** Seeds the demo personas from the frontend mock (PRD 2.1) on first run. */
@Component
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final LedgerEntryRepository ledgerEntryRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, WalletRepository walletRepository,
                      TransactionRepository transactionRepository,
                      LedgerEntryRepository ledgerEntryRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.ledgerEntryRepository = ledgerEntryRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.count() > 0) {
            return;
        }
        log.info("Seeding PayWave demo accounts...");
        String pinHash = passwordEncoder.encode("123456");

        User rina = seedUser("+6281234567890", "Rina Wulandari", pinHash, "1250000",
                Instant.now().minus(223, ChronoUnit.DAYS));
        User budi = seedUser("+6281987654321", "Budi Santoso", pinHash, "3400000",
                Instant.now().minus(198, ChronoUnit.DAYS));
        User siti = seedUser("+6285551234567", "Siti Rahma", pinHash, "750000",
                Instant.now().minus(179, ChronoUnit.DAYS));
        User andi = seedUser("+6289876543210", "Andi Saputra", pinHash, "500000",
                Instant.now().minus(168, ChronoUnit.DAYS));

        Instant now = Instant.now();
        // Mirrors the frontend mock history for an identical demo experience
        seedTx(null, rina, new BigDecimal("500000"), "Top up via BCA Virtual Account",
                "TOP-20260827-BCA99", TransactionType.TOPUP, now.minus(25, ChronoUnit.MINUTES),
                null, new BigDecimal("1250000"), "BCA Virtual Account");
        seedTx(rina, andi, new BigDecimal("50000"), "Lunch yesterday",
                "TRF-20260826-X8A2C1", TransactionType.TRANSFER, now.minus(20, ChronoUnit.HOURS),
                new BigDecimal("750000"), new BigDecimal("500000"), null);
        seedTx(siti, rina, new BigDecimal("100000"), "Movie ticket reimbursement",
                "TRF-20260825-K3L9M2", TransactionType.TRANSFER, now.minus(48, ChronoUnit.HOURS),
                new BigDecimal("650000"), new BigDecimal("800000"), null);
        seedTx(budi, siti, new BigDecimal("200000"), "Payment for design work",
                "TRF-20260824-P9Q4R7", TransactionType.TRANSFER, now.minus(72, ChronoUnit.HOURS),
                new BigDecimal("3200000"), new BigDecimal("850000"), null);
        log.info("Demo accounts seeded: Rina/Budi/Siti/Andi (PIN 123456)");
    }

    private User seedUser(String phone, String fullName, String pinHash, String balanceRaw, Instant createdAt) {
        User user = new User();
        user.setPhone(phone);
        user.setFullName(fullName);
        user.setPinHash(pinHash);
        userRepository.save(user);

        Wallet wallet = new Wallet();
        wallet.setUser(user);
        wallet.setBalance(new BigDecimal(balanceRaw));
        walletRepository.save(wallet);
        return user;
    }

    private void seedTx(User sender, User receiver, BigDecimal amount, String note, String reference,
                        TransactionType type, Instant completedAt, BigDecimal senderBalanceAfter,
                        BigDecimal receiverBalanceAfter, String paymentMethod) {
        Transaction tx = new Transaction();
        tx.setReference(reference);
        tx.setType(type);
        tx.setStatus(TransactionStatus.COMPLETED);
        tx.setSender(sender);
        tx.setReceiver(receiver);
        tx.setAmount(amount);
        tx.setNote(note);
        tx.setPaymentMethod(paymentMethod);
        tx.setCompletedAt(completedAt);
        tx.setSenderBalanceAfter(senderBalanceAfter);
        tx.setReceiverBalanceAfter(receiverBalanceAfter);
        transactionRepository.save(tx);

        Wallet receiverWallet = walletRepository.findByUserId(receiver.getId()).orElseThrow();
        LedgerEntry credit = new LedgerEntry();
        credit.setTransaction(tx);
        credit.setWallet(receiverWallet);
        credit.setDirection(LedgerDirection.CREDIT);
        credit.setAmount(amount);
        credit.setBalanceAfter(receiverBalanceAfter != null ? receiverBalanceAfter : amount);
        ledgerEntryRepository.save(credit);

        if (sender != null && senderBalanceAfter != null) {
            Wallet senderWallet = walletRepository.findByUserId(sender.getId()).orElseThrow();
            LedgerEntry debit = new LedgerEntry();
            debit.setTransaction(tx);
            debit.setWallet(senderWallet);
            debit.setDirection(LedgerDirection.DEBIT);
            debit.setAmount(amount);
            debit.setBalanceAfter(senderBalanceAfter);
            ledgerEntryRepository.save(debit);
        }
    }
}
