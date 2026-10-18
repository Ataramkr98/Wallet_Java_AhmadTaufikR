package com.portofolioahmadtr.wallet_app.transaction.controller;

import com.portofolioahmadtr.wallet_app.auth.security.CurrentUser;
import com.portofolioahmadtr.wallet_app.common.response.ApiResponse;
import com.portofolioahmadtr.wallet_app.transaction.dto.TransactionDtos.PageResponse;
import com.portofolioahmadtr.wallet_app.transaction.dto.TransactionDtos.TransactionDto;
import com.portofolioahmadtr.wallet_app.transaction.service.TransactionService;
import com.portofolioahmadtr.wallet_app.user.entity.User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    /** F-HIS-01/F-HIS-03: paginated, filterable, newest first. */
    @GetMapping
    public ApiResponse<PageResponse<TransactionDto>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String search) {
        User viewer = CurrentUser.get();
        return ApiResponse.ok(transactionService.listMyTransactions(viewer, page, size, type, search));
    }

    @GetMapping("/{id}")
    public ApiResponse<TransactionDto> detail(@PathVariable String id) {
        return ApiResponse.ok(transactionService.getMyTransaction(CurrentUser.get(), id));
    }
}
