-- PayWave baseline schema (PRD §6).
-- Compatible with H2 (PostgreSQL mode) and PostgreSQL 15+.

CREATE TABLE users (
    id          VARCHAR(36)   NOT NULL PRIMARY KEY,
    phone       VARCHAR(20)   NOT NULL,
    full_name   VARCHAR(80)   NOT NULL,
    pin_hash    VARCHAR(120)  NOT NULL,
    avatar_url  VARCHAR(500),
    created_at  TIMESTAMP(6)  NOT NULL,
    updated_at  TIMESTAMP(6)  NOT NULL,
    CONSTRAINT uq_users_phone UNIQUE (phone)
);

CREATE TABLE wallets (
    id          VARCHAR(36)   NOT NULL PRIMARY KEY,
    user_id     VARCHAR(36)   NOT NULL,
    balance     DECIMAL(19,2) NOT NULL DEFAULT 0,
    currency    VARCHAR(3)    NOT NULL DEFAULT 'IDR',
    version     BIGINT        NOT NULL DEFAULT 0,
    updated_at  TIMESTAMP(6)  NOT NULL,
    CONSTRAINT uq_wallets_user UNIQUE (user_id),
    CONSTRAINT fk_wallets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE transactions (
    id                       VARCHAR(36)   NOT NULL PRIMARY KEY,
    reference                VARCHAR(40)   NOT NULL,
    type                     VARCHAR(16)   NOT NULL,
    status                   VARCHAR(16)   NOT NULL,
    sender_id                VARCHAR(36),
    receiver_id              VARCHAR(36)   NOT NULL,
    amount                   DECIMAL(19,2) NOT NULL,
    note                     VARCHAR(100),
    payment_method           VARCHAR(60),
    idempotency_key          VARCHAR(64),
    created_at               TIMESTAMP(6)  NOT NULL,
    completed_at             TIMESTAMP(6),
    sender_balance_after     DECIMAL(19,2),
    receiver_balance_after   DECIMAL(19,2),
    CONSTRAINT uq_tx_reference UNIQUE (reference),
    CONSTRAINT uq_tx_idempotency UNIQUE (idempotency_key),
    CONSTRAINT fk_tx_sender   FOREIGN KEY (sender_id)   REFERENCES users(id),
    CONSTRAINT fk_tx_receiver FOREIGN KEY (receiver_id) REFERENCES users(id)
);

CREATE INDEX idx_tx_sender_created   ON transactions (sender_id,   created_at);
CREATE INDEX idx_tx_receiver_created ON transactions (receiver_id, created_at);

CREATE TABLE ledger_entries (
    id              VARCHAR(36)   NOT NULL PRIMARY KEY,
    transaction_id  VARCHAR(36)   NOT NULL,
    wallet_id       VARCHAR(36)   NOT NULL,
    direction       VARCHAR(10)   NOT NULL,
    amount          DECIMAL(19,2) NOT NULL,
    balance_after   DECIMAL(19,2) NOT NULL,
    created_at      TIMESTAMP(6)  NOT NULL,
    CONSTRAINT fk_ledger_tx     FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
    CONSTRAINT fk_ledger_wallet FOREIGN KEY (wallet_id)      REFERENCES wallets(id)      ON DELETE CASCADE
);

CREATE INDEX idx_ledger_wallet_created ON ledger_entries (wallet_id, created_at);
CREATE INDEX idx_ledger_tx             ON ledger_entries (transaction_id);

CREATE TABLE refresh_tokens (
    id          VARCHAR(36)  NOT NULL PRIMARY KEY,
    user_id     VARCHAR(36)  NOT NULL,
    token_hash  VARCHAR(64)  NOT NULL,
    expires_at  TIMESTAMP(6) NOT NULL,
    revoked     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP(6) NOT NULL,
    CONSTRAINT uq_rt_hash UNIQUE (token_hash),
    CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_rt_user ON refresh_tokens (user_id);

CREATE TABLE notifications (
    id          VARCHAR(36)   NOT NULL PRIMARY KEY,
    user_id     VARCHAR(36)   NOT NULL,
    title       VARCHAR(120)  NOT NULL,
    message     VARCHAR(500)  NOT NULL,
    type        VARCHAR(30)   NOT NULL,
    amount      DECIMAL(19,2),
    reference   VARCHAR(40),
    is_read     BOOLEAN       NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP(6)  NOT NULL,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_notif_user ON notifications (user_id, created_at);
