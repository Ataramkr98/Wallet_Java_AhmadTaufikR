package com.portofolioahmadtr.wallet_app.transaction.repository;

import com.portofolioahmadtr.wallet_app.transaction.entity.LedgerEntry;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LedgerEntryRepository extends JpaRepository<LedgerEntry, String> {
}
