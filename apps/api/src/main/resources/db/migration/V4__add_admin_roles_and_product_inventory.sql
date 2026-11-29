ALTER TABLE customer_accounts
    ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER';

ALTER TABLE customer_accounts
    ADD CONSTRAINT ck_customer_accounts_role
    CHECK (role IN ('CUSTOMER', 'ADMIN'));

CREATE TABLE product_variants (
    id UUID PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    sku VARCHAR(64) NOT NULL UNIQUE,
    size VARCHAR(16) NOT NULL,
    color VARCHAR(80) NOT NULL,
    quantity_on_hand INTEGER NOT NULL DEFAULT 0 CHECK (quantity_on_hand >= 0),
    quantity_reserved INTEGER NOT NULL DEFAULT 0 CHECK (quantity_reserved >= 0 AND quantity_reserved <= quantity_on_hand),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_product_variant UNIQUE (product_id, size, color)
);

CREATE INDEX idx_product_variants_product_active
    ON product_variants(product_id, active, size);

CREATE UNIQUE INDEX uk_product_variant_default
    ON product_variants(product_id) WHERE is_default = TRUE;

-- Initial demo stock for the portfolio catalogue. These quantities are editable in the admin panel.
INSERT INTO product_variants (id, product_id, sku, size, color, quantity_on_hand, is_default)
VALUES
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000001', 'FF-TEE-CHALK-XS', 'XS', 'Chalk', 8, FALSE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000001', 'FF-TEE-CHALK-S',  'S',  'Chalk', 12, FALSE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000001', 'FF-TEE-CHALK-M',  'M',  'Chalk', 16, TRUE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000001', 'FF-TEE-CHALK-L',  'L',  'Chalk', 12, FALSE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000001', 'FF-TEE-CHALK-XL', 'XL', 'Chalk', 8, FALSE),

    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000002', 'FF-HOOD-OAT-S',  'S',  'Oat', 6, FALSE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000002', 'FF-HOOD-OAT-M',  'M',  'Oat', 10, TRUE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000002', 'FF-HOOD-OAT-L',  'L',  'Oat', 10, FALSE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000002', 'FF-HOOD-OAT-XL', 'XL', 'Oat', 6, FALSE),

    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000003', 'FF-CARGO-STONE-28', '28', 'Stone', 6, FALSE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000003', 'FF-CARGO-STONE-30', '30', 'Stone', 10, FALSE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000003', 'FF-CARGO-STONE-32', '32', 'Stone', 12, TRUE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000003', 'FF-CARGO-STONE-34', '34', 'Stone', 10, FALSE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000003', 'FF-CARGO-STONE-36', '36', 'Stone', 6, FALSE),

    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000004', 'FF-OVER-MOSS-S',  'S',  'Moss', 4, FALSE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000004', 'FF-OVER-MOSS-M',  'M',  'Moss', 8, TRUE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000004', 'FF-OVER-MOSS-L',  'L',  'Moss', 8, FALSE),
    (gen_random_uuid(), 'b95f0e89-12f8-45c8-a531-000000000004', 'FF-OVER-MOSS-XL', 'XL', 'Moss', 4, FALSE);

ALTER TABLE order_items
    ADD COLUMN product_variant_id UUID,
    ADD COLUMN variant_size VARCHAR(16);

-- Backfill existing order items to each product's default demo size.
UPDATE order_items oi
SET product_variant_id = pv.id,
    variant_size = pv.size
FROM product_variants pv
WHERE pv.product_id = oi.product_id
  AND pv.is_default = TRUE;

ALTER TABLE order_items
    ALTER COLUMN product_variant_id SET NOT NULL,
    ALTER COLUMN variant_size SET NOT NULL;

ALTER TABLE order_items
    ADD CONSTRAINT fk_order_items_product_variant
    FOREIGN KEY (product_variant_id) REFERENCES product_variants(id) ON DELETE RESTRICT;

CREATE INDEX idx_order_items_variant_id ON order_items(product_variant_id);

-- Reconcile any orders created before size-level stock tracking was introduced.
-- Completed legacy orders consume stock; open legacy orders reserve stock.
WITH sold AS (
    SELECT oi.product_variant_id, SUM(oi.quantity)::INTEGER AS quantity
    FROM order_items oi
    JOIN customer_orders co ON co.id = oi.order_id
    WHERE co.status IN ('FULFILLED', 'DELIVERED')
    GROUP BY oi.product_variant_id
),
reserved AS (
    SELECT oi.product_variant_id, SUM(oi.quantity)::INTEGER AS quantity
    FROM order_items oi
    JOIN customer_orders co ON co.id = oi.order_id
    WHERE co.status IN ('AWAITING_PAYMENT', 'CONFIRMED', 'PROCESSING', 'SHIPPED')
    GROUP BY oi.product_variant_id
),
stock_totals AS (
    SELECT pv.id,
           COALESCE(sold.quantity, 0) AS sold_quantity,
           COALESCE(reserved.quantity, 0) AS reserved_quantity
    FROM product_variants pv
    LEFT JOIN sold ON sold.product_variant_id = pv.id
    LEFT JOIN reserved ON reserved.product_variant_id = pv.id
)
UPDATE product_variants pv
SET quantity_on_hand = GREATEST(pv.quantity_on_hand - totals.sold_quantity, totals.reserved_quantity),
    quantity_reserved = totals.reserved_quantity,
    updated_at = CURRENT_TIMESTAMP
FROM stock_totals totals
WHERE totals.id = pv.id;

ALTER TABLE customer_orders
    ADD COLUMN payment_status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
    ADD CONSTRAINT ck_customer_orders_payment_status
    CHECK (payment_status IN ('PENDING', 'PAID', 'FAILED', 'REFUNDED'));

CREATE TABLE inventory_movements (
    id UUID PRIMARY KEY,
    product_variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE RESTRICT,
    order_id UUID REFERENCES customer_orders(id) ON DELETE SET NULL,
    actor_user_id UUID REFERENCES customer_accounts(id) ON DELETE SET NULL,
    movement_type VARCHAR(32) NOT NULL,
    quantity_delta INTEGER NOT NULL,
    note VARCHAR(240),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_inventory_movements_variant_created
    ON inventory_movements(product_variant_id, created_at DESC);

CREATE TABLE admin_activity (
    id UUID PRIMARY KEY,
    actor_user_id UUID REFERENCES customer_accounts(id) ON DELETE SET NULL,
    action VARCHAR(64) NOT NULL,
    target_type VARCHAR(64) NOT NULL,
    target_id VARCHAR(80) NOT NULL,
    details VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admin_activity_created ON admin_activity(created_at DESC);
