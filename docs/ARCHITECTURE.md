# FOLD/FORM Architecture

## Decisions
- Monorepo: frontend and API evolve together but deploy independently.
- Frontend: Vite + React + TypeScript. The 3D canvas is isolated from normal DOM content.
- 3D: React Three Fiber and Drei render a procedural mannequin placeholder. GSAP ScrollTrigger maps scroll progress to a mutable ref; the render loop applies transforms without React renders each frame. Replace the procedural figure with an appropriately licensed GLB after selecting the asset.
- Motion: Lenis is synchronized with GSAP / ScrollTrigger.
- State: Zustand is reserved for cross-page client state; catalogue, inventory and orders remain server-authoritative.
- API: Spring Boot REST API; DTOs are separate from persistence entities.
- Database: PostgreSQL with Flyway migrations. Hibernate schema mode is validate.
- Authentication: JWT and customer/admin roles will be implemented before account and admin routes are exposed.
- Payments: create a pending order first; verify payment server-to-server before marking it paid.

## Core domain
User, Address, Category, Product, ProductVariant (SKU, size, colour, stock), Cart, CartItem, Order, OrderItem, PaymentAttempt.

## API boundaries
- Public: products, categories, health
- Customer: profile, addresses, cart, orders
- Admin: products, variants, inventory, orders

Prices and inventory are server-authoritative. The browser never determines payable totals or stock availability.

## Initial endpoints
- GET /api/v1/products
- GET /api/v1/products/{slug}
- GET /actuator/health

## Delivery phases
1. Foundation, local DB and responsive visual shell.
2. 3D garment scene, reduced-motion fallback and performance tiers.
3. Catalogue, categories, variants and product details.
4. Authentication, cart persistence and stock handling.
5. Orders and verified payment gateway integration.
6. Admin product, stock and order management.
7. Tests, observability, security hardening and deployment.
