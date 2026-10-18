package com.portofolioahmadtr.wallet_app.wallet.controller;

import com.portofolioahmadtr.wallet_app.auth.security.CurrentUser;
import com.portofolioahmadtr.wallet_app.common.response.ApiResponse;
import com.portofolioahmadtr.wallet_app.user.entity.User;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.TopupRequest;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.TopupResponseData;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.TransferRequest;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.TransferResponseData;
import com.portofolioahmadtr.wallet_app.wallet.dto.WalletDtos.WalletDto;
import com.portofolioahmadtr.wallet_app.wallet.service.WalletService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/wallets")
public class WalletController {

    private final WalletService walletService;

    public WalletController(WalletService walletService) {
        this.walletService = walletService;
    }

    @GetMapping("/me")
    public ApiResponse<WalletDto> myWallet() {
        return ApiResponse.ok(walletService.getMyWallet(CurrentUser.get()));
    }

    @PostMapping("/topup")
    public ApiResponse<TopupResponseData> topUp(@Valid @RequestBody TopupRequest request) {
        User user = CurrentUser.get();
        return ApiResponse.ok(walletService.topUp(user, request), "Top up successful");
    }

    @PostMapping("/transfer")
    public ApiResponse<TransferResponseData> transfer(@Valid @RequestBody TransferRequest request) {
        User user = CurrentUser.get();
        return ApiResponse.ok(walletService.transfer(user, request), "Transfer successful");
    }
}
