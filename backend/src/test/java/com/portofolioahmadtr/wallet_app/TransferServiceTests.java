package com.portofolioahmadtr.wallet_app;

import com.portofolioahmadtr.wallet_app.common.exception.ApiException;
import com.portofolioahmadtr.wallet_app.transaction.service.TransactionService;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.TopupRequest;
import com.portofolioahmadtr.wallet_app.user.entity.User;
import com.portofolioahmadtr.wallet_app.user.repository.UserRepository;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.TransferRequest;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.TransferResponseData;
import com.portofolioahmadtr.wallet_app.wallet.service.WalletService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@Transactional
class TransferServiceTests {

    @Autowired WalletService walletService;
    @Autowired TransactionService transactions;
    @Autowired UserRepository userRepository;
    @Autowired PasswordEncoder passwordEncoder;

    private User byPhone(String phone) {
        return userRepository.findByPhone(phone).orElseThrow();
    }

    @Test
    void searchingByReferenceIncludesTopupsWithoutASender() {
        User rina = byPhone("+6281234567890");
        var topup = walletService.topUp(rina, new TopupRequest(new BigDecimal("10000"), "Demo", null));
        var result = transactions.listMyTransactions(rina, 0, 20, "TOPUP", topup.reference());
        assertThat(result.items()).singleElement().satisfies(row -> {
            assertThat(row.senderId()).isNull();
            assertThat(row.receiverBalanceAfter()).isEqualByComparingTo(topup.balanceAfter());
        });
    }

    @Test
    void transferHistoryOnlyIncludesTheViewersBalance() {
        User rina = byPhone("+6281234567890");
        User budi = byPhone("+6281987654321");
        var transfer = walletService.transfer(rina,
                new TransferRequest(budi.getPhone(), new BigDecimal("50000"), null, "123456", null));
        var sent = transactions.getMyTransaction(rina, transfer.transactionId());
        assertThat(sent.senderBalanceAfter()).isEqualByComparingTo("1200000");
        assertThat(sent.receiverBalanceAfter()).isNull();
        var received = transactions.listMyTransactions(budi, 0, 10, "TRANSFER_IN", transfer.reference()).items().getFirst();
        assertThat(received.senderBalanceAfter()).isNull();
        assertThat(received.receiverBalanceAfter()).isEqualByComparingTo("3450000");
    }

    @Test
    void transferMovesBalanceAtomically() {
        User rina = byPhone("+6281234567890");
        User budi = byPhone("+6281987654321");

        TransferResponseData res = walletService.transfer(rina,
                new TransferRequest("+6281987654321", new BigDecimal("50000"), "lunch", "123456", null));

        assertThat(res.status()).isEqualTo(com.portofolioahmadtr.wallet_app.transaction.entity.TransactionStatus.COMPLETED);
        assertThat(res.senderBalanceAfter()).isEqualByComparingTo(new BigDecimal("1200000"));
        assertThat(res.receiverName()).isEqualTo("Budi Santoso");
        assertThat(walletService.getMyWallet(budi).balance())
                .isEqualByComparingTo(new BigDecimal("3450000"));
    }

    @Test
    void selfTransferRejected() {
        User rina = byPhone("+6281234567890");
        TransferRequest req = new TransferRequest("+6281234567890", new BigDecimal("1000"), null, "123456", null);
        assertThatThrownBy(() -> walletService.transfer(rina, req))
                .isInstanceOf(ApiException.class)
                .extracting(e -> ((ApiException) e).getCode())
                .isEqualTo("SELF_TRANSFER");
    }

    @Test
    void insufficientBalanceRejected() {
        User siti = byPhone("+6285551234567");
        TransferRequest req = new TransferRequest("+6281234567890", new BigDecimal("99999999"), null, "123456", null);
        assertThatThrownBy(() -> walletService.transfer(siti, req))
                .isInstanceOf(ApiException.class)
                .extracting(e -> ((ApiException) e).getCode())
                .isEqualTo("INSUFFICIENT_BALANCE");
    }

    @Test
    void wrongPinRejected() {
        User rina = byPhone("+6281234567890");
        TransferRequest req = new TransferRequest("+6281987654321", new BigDecimal("1000"), null, "999999", null);
        assertThatThrownBy(() -> walletService.transfer(rina, req))
                .isInstanceOf(ApiException.class)
                .extracting(e -> ((ApiException) e).getCode())
                .isEqualTo("INVALID_CREDENTIALS");
    }

    @Test
    void recipientNotFound() {
        User rina = byPhone("+6281234567890");
        TransferRequest req = new TransferRequest("+6280000000000", new BigDecimal("1000"), null, "123456", null);
        assertThatThrownBy(() -> walletService.transfer(rina, req))
                .isInstanceOf(ApiException.class)
                .extracting(e -> ((ApiException) e).getCode())
                .isEqualTo("NOT_FOUND");
    }

    @Test
    void demoPinHashIsValidBcryptOf123456() {
        User rina = byPhone("+6281234567890");
        assertThat(passwordEncoder.matches("123456", rina.getPinHash())).isTrue();
        assertThat(rina.getPinHash()).startsWith("$"); // bcrypt format
    }
}
