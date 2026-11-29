CREATE TABLE customer_orders (
    id UUID PRIMARY KEY,
    order_number VARCHAR(32) NOT NULL UNIQUE,
    customer_id UUID NOT NULL REFERENCES customer_accounts(id) ON DELETE RESTRICT,
    customer_name VARCHAR(100) NOT NULL,
    customer_email VARCHAR(254) NOT NULL,
    phone VARCHAR(24) NOT NULL,
    address_line_1 VARCHAR(180) NOT NULL,
    address_line_2 VARCHAR(180),
    city VARCHAR(80) NOT NULL,
    state VARCHAR(80) NOT NULL,
    postal_code VARCHAR(16) NOT NULL,
    country VARCHAR(80) NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
    shipping_fee NUMERIC(10, 2) NOT NULL CHECK (shipping_fee >= 0),
    total NUMERIC(10, 2) NOT NULL CHECK (total = subtotal + shipping_fee),
    status VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_customer_orders_customer_created
    ON customer_orders(customer_id, created_at DESC);

CREATE TABLE order_items (
    id UUID PRIMARY KEY,
    order_id UUID NOT NULL REFERENCES customer_orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    product_name VARCHAR(180) NOT NULL,
    product_slug VARCHAR(120) NOT NULL,
    color VARCHAR(80) NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 10),
    line_total NUMERIC(10, 2) NOT NULL CHECK (line_total = unit_price * quantity)
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
