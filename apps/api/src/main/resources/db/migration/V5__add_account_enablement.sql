ALTER TABLE customer_accounts
    ADD COLUMN enabled BOOLEAN NOT NULL DEFAULT TRUE;

CREATE INDEX idx_customer_accounts_role_enabled
    ON customer_accounts(role, enabled, created_at DESC);
