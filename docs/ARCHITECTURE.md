# FOLD/FORM Architecture

## Decisions
- Monorepo: frontend and API evolve together but deploy independently.
- Frontend: Vite + React + TypeScript. The 3D canvas is isolated from normal DOM content.
- 3D: React Three Fiber and Drei load a locally stored GLB scan. GSAP ScrollTrigger maps page progress to a mutable ref, rotating the complete model through a full turn without a React render every frame.
- 3D asset candidate: 00018_Stephan003 by HumanAlloy (Cubebrush). The product listing specifies about 40k triangles, a 2K colour texture, GLB format, and no rig/animation. The original binary is kept local and excluded from Git.
- Asset licensing: obtain written confirmation from HumanAlloy before public WebGL deployment. The Cubebrush terms restrict redistribution and display in a way that enables extraction of the original asset.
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
2. Licensed scanned 3D fashion model, scroll rotation, responsive framing, reduced-motion fallback and mobile performance.
3. Product catalogue, product details, variants and inventory.
4. Authentication, cart persistence and stock handling.
5. Orders and verified payment gateway integration.
6. Admin product, stock and order management.
7. Tests, observability, security hardening and deployment.
