# FOLD/FORM Architecture

## Decisions
- Monorepo: frontend and API evolve together but deploy independently.
- Frontend: Vite + React + TypeScript. The 3D canvas is isolated from normal DOM content.
- 3D: React Three Fiber and Drei load the selected downloadable Sketchfab model. GSAP ScrollTrigger maps page progress to a mutable ref, rotating the complete model through a full turn without a React render every frame.
- 3D asset: "Navy Jacket Portrait" by restore50 on Sketchfab, licensed CC Attribution (CC BY 4.0). The page lists 301.4k triangles, 150.7k vertices and identifies it as AI-generated. Credit the creator and link both model and licence; note that the model was integrated, fitted and scroll-rotated.
- Performance: inspect the downloaded GLB/GLTF package size and optimize a copy if necessary. Preserve the source download.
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
1. Foundation, local database and responsive storefront.
2. Licensed Sketchfab character, scroll rotation, responsive framing, reduced-motion fallback and mobile performance.
3. Product catalogue, product details, variants and inventory.
4. Authentication, cart persistence and stock handling.
5. Orders and verified payment gateway integration.
6. Admin product, stock and order management.
7. Tests, observability, security hardening and deployment.
