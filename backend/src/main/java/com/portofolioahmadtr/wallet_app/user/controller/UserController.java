package com.portofolioahmadtr.wallet_app.user.controller;

import com.portofolioahmadtr.wallet_app.auth.dto.AuthDtos.UserDto;
import com.portofolioahmadtr.wallet_app.auth.security.CurrentUser;
import com.portofolioahmadtr.wallet_app.common.response.ApiResponse;
import com.portofolioahmadtr.wallet_app.user.dto.UserDtos.ContactDto;
import com.portofolioahmadtr.wallet_app.user.dto.UserDtos.UpdateProfileRequest;
import com.portofolioahmadtr.wallet_app.user.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ApiResponse<UserDto> me() {
        return ApiResponse.ok(userService.getMe(CurrentUser.get()));
    }

    @PatchMapping("/me")
    public ApiResponse<UserDto> updateMe(@Valid @RequestBody UpdateProfileRequest request) {
        return ApiResponse.ok(userService.updateProfile(CurrentUser.get(), request), "Profile updated");
    }

    @GetMapping("/lookup")
    public ApiResponse<ContactDto> lookup(@RequestParam("phone") String phone) {
        return ApiResponse.ok(userService.lookupByPhone(phone));
    }

    @GetMapping("/contacts")
    public ApiResponse<List<ContactDto>> contacts() {
        return ApiResponse.ok(userService.recentContacts(CurrentUser.get(), 6));
    }
}
