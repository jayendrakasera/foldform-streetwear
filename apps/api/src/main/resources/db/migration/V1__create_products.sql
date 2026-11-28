CREATE TABLE products (
 id UUID PRIMARY KEY,
 slug VARCHAR(120) NOT NULL UNIQUE,
 name VARCHAR(180) NOT NULL,
 category VARCHAR(60) NOT NULL,
 price NUMERIC(10,2) NOT NULL CHECK (price>=0),
 color VARCHAR(80) NOT NULL,
 image_url VARCHAR(1000) NOT NULL,
 active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_products_active_created_at ON products(active,created_at DESC);
INSERT INTO products(id,slug,name,category,price,color,image_url) VALUES
('b95f0e89-12f8-45c8-a531-000000000001','form-heavyweight-tee','Form Heavyweight Tee','Tops',1499,'Chalk','https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85'),
('b95f0e89-12f8-45c8-a531-000000000002','everyday-relaxed-hoodie','Everyday Relaxed Hoodie','Tops',3299,'Oat','https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85'),
('b95f0e89-12f8-45c8-a531-000000000003','wide-form-cargo','Wide Form Cargo','Bottoms',2799,'Stone','https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=900&q=85'),
('b95f0e89-12f8-45c8-a531-000000000004','transit-overshirt','Transit Overshirt','Outerwear',3899,'Moss','https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85');
