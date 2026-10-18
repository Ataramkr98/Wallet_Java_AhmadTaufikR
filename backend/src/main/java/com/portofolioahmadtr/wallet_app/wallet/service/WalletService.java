package com.portofolioahmadtr.wallet_app.wallet.service;

import com.portofolioahmadtr.wallet_app.common.exception.ApiExceptions;
import com.portofolioahmadtr.wallet_app.notification.service.NotificationService;
import com.portofolioahmadtr.wallet_app.transaction.entity.LedgerDirection;
import com.portofolioahmadtr.wallet_app.transaction.entity.LedgerEntry;
import com.portofolioahmadtr.wallet_app.transaction.entity.Transaction;
import com.portofolioahmadtr.wallet_app.transaction.entity.TransactionStatus;
import com.portofolioahmadtr.wallet_app.transaction.entity.TransactionType;
import com.portofolioahmadtr.wallet_app.transaction.repository.LedgerEntryRepository;
import com.portofolioahmadtr.wallet_app.transaction.repository.TransactionRepository;
import com.portofolioahmadtr.wallet_app.user.entity.User;
import com.portofolioahmadtr.wallet_app.user.repository.UserRepository;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.TopupRequest;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.TopupResponseData;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.TransferRequest;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.TransferResponseData;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.WalletDto;
import com.portofolioahmadtr.wallet_app.wallet.entity.Wallet;
import com.portofolioahmadtr.wallet_app.wallet.repository.WalletRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.ThreadLocalRandom;

/**
 * Money movement: top-up (mocked provider) and P2P transfer.
 * Wallet balance is the cached current value; every change appends ledger entries (PRD F-WAL-03).
 */
@Service
public class WalletService {

    private static final Logger log = LoggerFactory.getLogger(WalletService.class);
    private static final DateTimeFormatter REF_DATE = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final UserRepository userRepository;
    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final LedgerEntryRepository ledgerEntryRepository;
    private final NotificationService notificationService;
    private final PasswordEncoder passwordEncoder;

    public WalletService(UserRepository userRepository, WalletRepository walletRepository,
                         TransactionRepository transactionRepository,
                         LedgerEntryRepository ledgerEntryRepository,
                         NotificationService notificationService,
                         PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.walletRepository = walletRepository;
        this.transactionRepository = transactionRepository;
        this.ledgerEntryRepository = ledgerEntryRepository;
        this.notificationService = notificationService;
        this.passwordEncoder = passwordEncoder;
    }

    public WalletDto getMyWallet(User user) {
        Wallet wallet = walletRepository.findByUserId(user.getId())
                .orElseThrow(() -> ApiExceptions.notFound("Wallet not found"));
        return new WalletDto(wallet.getId(), user.getId(), wallet.getBalance(), wallet.getCurrency(),
                wallet.getVersion(), wallet.getUpdatedAt());
    }

    /** F-TOP-01..05: pending -> completed; balance credited only on COMPLETED. */
    @Transactional
    public TopupResponseData topUp(User user, TopupRequest request) {
        if (request.idempotencyKey() != null && !request.idempotencyKey().isBlank()) {
            var existing = transactionRepository.findByIdempotencyKey(request.idempotencyKey());
            if (existing.isPresent()) {
                return toTopupResponse(existing.get()); // idempotent replay
            }
        }

        User receiver = userRepository.findById(user.getId()).orElseThrow();
        Wallet wallet = walletRepository.lockByUserId(receiver.getId())
                .orElseThrow(() -> ApiExceptions.notFound("Wallet not found"));

        String method = request.paymentMethod() != null ? request.paymentMethod() : "Mock Payment Provider";
        String reference = newReference("TOP");
        Transaction tx = new Transaction();
        tx.setReference(reference);
        tx.setType(TransactionType.TOPUP);
        tx.setStatus(TransactionStatus.PENDING); // F-TOP-02
        tx.setReceiver(receiver);
        tx.setAmount(request.amount());
        tx.setNote("Top up via " + method);
        tx.setPaymentMethod(method);
        tx.setIdempotencyKey(request.idempotencyKey());
        transactionRepository.save(tx);

        // Mocked payment provider: immediate success path
        tx.setStatus(TransactionStatus.COMPLETED);
        tx.setCompletedAt(Instant.now());
        BigDecimal newBalance = wallet.getBalance().add(request.amount());
        wallet.setBalance(newBalance);
        tx.setReceiverBalanceAfter(newBalance);
        transactionRepository.save(tx);

        addLedgerEntry(tx, wallet, LedgerDirection.CREDIT, request.amount(), newBalance);
        notificationService.notifyTopUpSuccess(receiver, request.amount(), method, reference);

        log.info("Topup {} completed for user {}: {}", reference, receiver.getId(), request.amount());
        return new TopupResponseData(tx.getId(), reference, TransactionStatus.COMPLETED,
                request.amount(), newBalance, method);
    }

    /** F-TRF-01..08: atomic P2P transfer guarded by pessimistic row locks. */
    @Transactional
    public TransferResponseData transfer(User sender, TransferRequest request) {
        if (request.idempotencyKey() != null && !request.idempotencyKey().isBlank()) {
            var existing = transactionRepository.findByIdempotencyKey(request.idempotencyKey());
            if (existing.isPresent()) {
                return toTransferResponse(existing.get()); // idempotent replay
            }
        }

        if (!passwordEncoder.matches(request.pin(), sender.getPinHash())) {
            throw ApiExceptions.invalidCredentials(); // F-TRF-02
        }

        String receiverPhone = normalizePhone(request.receiverPhone());
        User receiver = userRepository.findByPhone(receiverPhone)
                .orElseThrow(() -> ApiExceptions.notFound("Recipient with that phone number is not registered"));
        if (receiver.getId().equals(sender.getId())) {
            throw ApiExceptions.selfTransfer(); // F-TRF-04
        }

        String senderId = sender.getId();
        String receiverId = receiver.getId();
        Wallet senderWallet;
        Wallet receiverWallet;
        if (senderId.compareTo(receiverId) < 0) {
            senderWallet = walletRepository.lockByUserId(senderId).orElseThrow();
            receiverWallet = walletRepository.lockByUserId(receiverId).orElseThrow();
        } else {
            receiverWallet = walletRepository.lockByUserId(receiverId).orElseThrow();
            senderWallet = walletRepository.lockByUserId(senderId).orElseThrow();
        }
        if (senderWallet.getBalance().compareTo(request.amount()) < 0) {
            throw ApiExceptions.insufficientBalance(request.amount().longValueExact()); // F-TRF-05
        }

        String reference = newReference("TRF");
        Transaction tx = new Transaction();
        tx.setReference(reference);
        tx.setType(TransactionType.TRANSFER);
        tx.setStatus(TransactionStatus.PENDING);
        tx.setSender(sender);
        tx.setReceiver(receiver);
        tx.setAmount(request.amount());
        tx.setNote(request.note());
        tx.setIdempotencyKey(request.idempotencyKey());
        transactionRepository.save(tx);

        BigDecimal newSenderBalance = senderWallet.getBalance().subtract(request.amount());
        BigDecimal newReceiverBalance = receiverWallet.getBalance().add(request.amount());
        senderWallet.setBalance(newSenderBalance);
        receiverWallet.setBalance(newReceiverBalance);

        tx.setStatus(TransactionStatus.COMPLETED);
        tx.setCompletedAt(Instant.now());
        tx.setSenderBalanceAfter(newSenderBalance);
        tx.setReceiverBalanceAfter(newReceiverBalance);
        transactionRepository.save(tx);

        addLedgerEntry(tx, senderWallet, LedgerDirection.DEBIT, request.amount(), newSenderBalance);
        addLedgerEntry(tx, receiverWallet, LedgerDirection.CREDIT, request.amount(), newReceiverBalance);
        notificationService.notifyTransferReceived(receiver, sender, request.amount(), reference, request.note());

        log.info("Transfer {} completed: {} -> {}: {}", reference, sender.getId(), receiver.getId(), request.amount());
        return new TransferResponseData(tx.getId(), reference, TransactionStatus.COMPLETED,
                request.amount(), newSenderBalance, receiver.getFullName(), receiver.getPhone(), request.note());
    }

    private void addLedgerEntry(Transaction tx, Wallet wallet, LedgerDirection direction,
                                BigDecimal amount, BigDecimal balanceAfter) {
        LedgerEntry entry = new LedgerEntry();
        entry.setTransaction(tx);
        entry.setWallet(wallet);
        entry.setDirection(direction);
        entry.setAmount(amount);
        entry.setBalanceAfter(balanceAfter);
        ledgerEntryRepository.save(entry);
    }

    public static String newReference(String prefix) {
        long suffix = ThreadLocalRandom.current().nextLong(0x100000L, 0xFFFFFFL);
        return (prefix + "-" + LocalDate.now().format(REF_DATE) + "-" + Long.toHexString(suffix)).toUpperCase();
    }

    private static String normalizePhone(String raw) {
        String p = raw == null ? "" : raw.replaceAll("[\\s\\-()]", "");
        if (p.isBlank()) {
            throw ApiExceptions.notFound("Recipient phone is required");
        }
        if (p.startsWith("+62")) return p;
        if (p.startsWith("62")) return "+" + p;
        if (p.startsWith("0")) return "+62" + p.substring(1);
        return p;
    }

    private TopupResponseData toTopupResponse(Transaction tx) {
        return new TopupResponseData(tx.getId(), tx.getReference(), tx.getStatus(),
                tx.getAmount(), tx.getReceiverBalanceAfter(), tx.getPaymentMethod());
    }

    private TransferResponseData toTransferResponse(Transaction tx) {
        User receiver = tx.getReceiver();
        return new TransferResponseData(tx.getId(), tx.getReference(), tx.getStatus(),
                tx.getAmount(), tx.getSenderBalanceAfter(),
                receiver == null ? null : receiver.getFullName(),
                receiver == null ? null : receiver.getPhone(), tx.getNote());
    }
}
