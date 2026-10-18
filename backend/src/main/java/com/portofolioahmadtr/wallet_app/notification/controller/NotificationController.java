package com.portofolioahmadtr.wallet_app.notification.controller;

import com.portofolioahmadtr.wallet_app.auth.security.CurrentUser;
import com.portofolioahmadtr.wallet_app.common.response.ApiResponse;
import com.portofolioahmadtr.wallet_app.notification.repository.NotificationRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notifications")
public class NotificationController {

    private final NotificationRepository notificationRepository;

    public NotificationController(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public record NotificationItemDto(String id, String title, String message, String type,
                                      BigDecimal amount, java.time.Instant timestamp,
                                      boolean read, String reference) {}

    @GetMapping
    public ApiResponse<List<NotificationItemDto>> list() {
        String userId = CurrentUser.get().getId();
        List<NotificationItemDto> items = notificationRepository.findByUser_IdOrderByCreatedAtDesc(userId)
                .stream()
                .map(n -> new NotificationItemDto(n.getId(), n.getTitle(), n.getMessage(), n.getType(),
                        n.getAmount(), n.getCreatedAt(), n.isRead(), n.getReference()))
                .toList();
        return ApiResponse.ok(items);
    }

    @PostMapping("/read-all")
    @Transactional
    public ApiResponse<Map<String, Boolean>> readAll() {
        notificationRepository.markAllRead(CurrentUser.get().getId());
        return ApiResponse.ok(Map.of("allRead", true));
    }
}
