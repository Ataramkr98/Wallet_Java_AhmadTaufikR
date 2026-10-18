package com.portofolioahmadtr.wallet_app.notification.service;

import com.portofolioahmadtr.wallet_app.notification.entity.Notification;
import com.portofolioahmadtr.wallet_app.notification.repository.NotificationRepository;
import com.portofolioahmadtr.wallet_app.user.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void notifyTransferReceived(User receiver, User sender, BigDecimal amount, String reference, String note) {
        save(receiver, "Transfer Received",
                "%s sent you %s".formatted(sender.getFullName(), note == null ? "an amount" : "money"),
                "TRANSFER_RECEIVED", amount, reference);
    }

    @Transactional(propagation = Propagation.REQUIRED)
    public void notifyTopUpSuccess(User user, BigDecimal amount, String method, String reference) {
        save(user, "Top Up Success", "Your top up of Rp %s via %s was successful"
                .formatted(amount.toPlainString(), method), "TOPUP_SUCCESS", amount, reference);
    }

    private void save(User user, String title, String message, String type,
                      BigDecimal amount, String reference) {
        Notification n = new Notification();
        n.setUser(user);
        n.setTitle(title);
        n.setMessage(message);
        n.setType(type);
        n.setAmount(amount);
        n.setReference(reference);
        notificationRepository.save(n);
    }
}
