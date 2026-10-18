package com.portofolioahmadtr.wallet_app.user.repository;

import com.portofolioahmadtr.wallet_app.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, String> {

    Optional<User> findByPhone(String phone);

    boolean existsByPhone(String phone);

    /**
     * Frequent contacts: distinct counterparties from the user's completed transfers,
     * newest first. Returns up to {@code limit} users.
     */
    @Query(value = """
            SELECT u.* FROM users u
            JOIN (
                SELECT CASE WHEN t.sender_id = :userId THEN t.receiver_id ELSE t.sender_id END AS cid,
                       MAX(t.created_at) AS last_at
                FROM transactions t
                WHERE t.status = 'COMPLETED' AND t.type = 'TRANSFER'
                  AND (t.sender_id = :userId OR t.receiver_id = :userId)
                  AND t.sender_id <> t.receiver_id
                GROUP BY cid
                ORDER BY last_at DESC
                LIMIT :limit
            ) recent ON recent.cid = u.id
            ORDER BY recent.last_at DESC
            """, nativeQuery = true)
    List<User> findRecentContacts(@Param("userId") String userId, @Param("limit") int limit);
}