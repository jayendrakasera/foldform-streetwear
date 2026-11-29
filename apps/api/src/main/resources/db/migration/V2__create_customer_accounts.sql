CREATE TABLE customer_accounts (
    id UUID PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_customer_accounts_email UNIQUE (email),
    CONSTRAINT ck_customer_accounts_email_lowercase CHECK (email = lower(email))
);

CREATE INDEX idx_customer_accounts_created_at ON customer_accounts(created_at DESC);
