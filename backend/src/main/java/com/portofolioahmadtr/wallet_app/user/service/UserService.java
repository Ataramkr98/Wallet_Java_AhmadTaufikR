package com.portofolioahmadtr.wallet_app.user.service;

import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.UserDto;
import com.portofolioahmadtr.wallet_app.auth.service.AuthService;
import com.portofolioahmadtr.wallet_app.user.dto.UserDtos.ContactDto;
import com.portofolioahmadtr.wallet_app.user.entity.User;
import com.portofolioahmadtr.wallet_app.user.dto.UserDtos.UpdateProfileRequest;
import com.portofolioahmadtr.wallet_app.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserDto getMe(User current) {
        return AuthService.toUserDto(current);
    }

    /** F-PRF-02: only name and avatar are editable; phone is immutable (F-PRF-03). */
    @Transactional
    public UserDto updateProfile(User current, UpdateProfileRequest request) {
        User managed = userRepository.findById(current.getId()).orElseThrow();
        if (request.fullName() != null && !request.fullName().isBlank()) {
            managed.setFullName(request.fullName().trim());
        }
        if (request.avatarUrl() != null) {
            managed.setAvatarUrl(request.avatarUrl());
        }
        return AuthService.toUserDto(userRepository.save(managed));
    }

    public ContactDto lookupByPhone(String phone) {
        return userRepository.findByPhone(normalize(phone))
                .map(u -> new ContactDto(u.getFullName(), u.getPhone(), u.getAvatarUrl()))
                .orElse(null);
    }

    public List<ContactDto> recentContacts(User current, int limit) {
        return userRepository.findRecentContacts(current.getId(), limit).stream()
                .map(u -> new ContactDto(u.getFullName(), u.getPhone(), u.getAvatarUrl()))
                .toList();
    }

    private static String normalize(String raw) {
        String p = raw == null ? "" : raw.replaceAll("[\\s\\-()]", "");
        if (p.startsWith("+62")) return p;
        if (p.startsWith("62")) return "+" + p;
        if (p.startsWith("0")) return "+62" + p.substring(1);
        return p;
    }
}
