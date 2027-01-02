package com.portofolioahmadtr.wallet_app.transaction.service;

import com.portofolioahmadtr.wallet_app.common.exception.ApiExceptions;
import com.portofolioahmadtr.wallet_app.transaction.dto.TransactionDtos.PageResponse;
import com.portofolioahmadtr.wallet_app.transaction.dto.TransactionDtos.TransactionDto;
import com.portofolioahmadtr.wallet_app.transaction.entity.Transaction;
import com.portofolioahmadtr.wallet_app.transaction.entity.TransactionType;
import com.portofolioahmadtr.wallet_app.transaction.repository.TransactionRepository;
import com.portofolioahmadtr.wallet_app.user.entity.User;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** F-HIS-01..05: paginated + filterable ledger view for the requesting user. */
@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;

    public TransactionService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<TransactionDto> listMyTransactions(User viewer, int page, int size,
                                                           String type, String search) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        Specification<Transaction> spec = visibleTo(viewer.getId())
                .and(typeFilter(viewer.getId(), type))
                .and(searchFilter(search));
        Page<Transaction> result = transactionRepository.findAll(spec, pageable);
        return new PageResponse<>(result.getContent().stream()
                .map(tx -> toDto(tx, viewer.getId()))
                .toList(),
                result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }

    @Transactional(readOnly = true)
    public TransactionDto getMyTransaction(User viewer, String id) {
        Transaction tx = transactionRepository.findById(id)
                .orElseThrow(() -> ApiExceptions.notFound("Transaction not found"));
        boolean involved = viewer.getId().equals(idOf(tx.getSender()))
                || viewer.getId().equals(idOf(tx.getReceiver()));
        if (!involved) {
            throw ApiExceptions.forbidden("You cannot view this transaction");
        }
        return toDto(tx, viewer.getId());
    }

    private Specification<Transaction> visibleTo(String userId) {
        return (root, query, cb) -> cb.or(
                cb.equal(root.get("sender").get("id"), userId),
                cb.equal(root.get("receiver").get("id"), userId));
    }

    private Specification<Transaction> typeFilter(String userId, String type) {
        if (type == null || type.isBlank() || "ALL".equalsIgnoreCase(type)) {
            return null;
        }
        String t = type.toUpperCase().replace("-", "_");
        return switch (t) {
            case "TOPUP" -> (root, q, cb) -> cb.equal(root.get("type"), TransactionType.TOPUP);
            case "TRANSFER_OUT" -> (root, q, cb) -> cb.and(
                    cb.equal(root.get("type"), TransactionType.TRANSFER),
                    cb.equal(root.get("sender").get("id"), userId));
            case "TRANSFER_IN" -> (root, q, cb) -> cb.and(
                    cb.equal(root.get("type"), TransactionType.TRANSFER),
                    cb.equal(root.get("receiver").get("id"), userId));
            default -> null;
        };
    }

    private Specification<Transaction> searchFilter(String search) {
        if (search == null || search.isBlank()) {
            return null;
        }
        String like = "%" + search.toLowerCase().trim() + "%";
        return (root, query, cb) -> {
            // A top-up has no sender. An implicit inner join would hide it from search.
            var sender = root.join("sender", JoinType.LEFT);
            var receiver = root.join("receiver");
            return cb.or(
                cb.like(cb.lower(cb.coalesce(root.get("note"), "")), like),
                cb.like(cb.lower(root.get("reference").as(String.class)), like),
                cb.like(cb.lower(sender.get("fullName")), like),
                cb.like(cb.lower(receiver.get("fullName")), like),
                cb.like(cb.lower(sender.get("phone")), like),
                cb.like(cb.lower(receiver.get("phone")), like));
        };
    }

    private static String idOf(User u) { return u == null ? null : u.getId(); }

    public static TransactionDto toDto(Transaction tx, String viewerId) {
        User sender = tx.getSender();
        User receiver = tx.getReceiver();
        String direction = null;
        if (tx.getType() == TransactionType.TRANSFER && viewerId != null) {
            if (viewerId.equals(idOf(sender))) {
                direction = "DEBIT";
            } else if (viewerId.equals(idOf(receiver))) {
                direction = "CREDIT";
            }
        }
        return new TransactionDto(
                tx.getId(), tx.getReference(), tx.getType().name(), tx.getStatus(),
                idOf(sender), sender == null ? null : sender.getFullName(), sender == null ? null : sender.getPhone(),
                idOf(receiver), receiver == null ? null : receiver.getFullName(), receiver == null ? null : receiver.getPhone(),
                tx.getAmount(), tx.getNote(), tx.getPaymentMethod(),
                tx.getCreatedAt(), tx.getCompletedAt(), direction,
                viewerId != null && viewerId.equals(idOf(sender)) ? tx.getSenderBalanceAfter() : null,
                viewerId != null && viewerId.equals(idOf(receiver)) ? tx.getReceiverBalanceAfter() : null);
    }
}
