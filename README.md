# FOLD/FORM — Streetwear Commerce

An original, minimal streetwear e-commerce experience with an editorial storefront and a scroll-driven 3D mannequin.

## Product direction

FOLD/FORM is a fictional fashion label created for this portfolio project. The experience takes inspiration from modern fashion retail and editorial lookbooks without copying a brand identity, website assets or source code.

- Minimal visual direction: warm paper tones, ink typography, generous whitespace and editorial photography.
- Signature 3D moment: one outfit on a stylised mannequin, animated as the visitor scrolls.
- Commerce roadmap: catalogue, product variants, cart, customer account, orders and admin operations.
- Backend: Java + Spring Boot + PostgreSQL.

## Monorepo

```
apps/
  web/       React storefront (Vite + TypeScript)
  api/       Spring Boot REST API
infra/
  docker-compose.yml
docs/
  ARCHITECTURE.md
```

## Technology

**Web:** React 19.3, TypeScript, Vite 8.4, Tailwind CSS 4, Three.js, React Three Fiber, Drei, GSAP ScrollTrigger, Lenis and Zustand.

**API:** Java 21, Spring Boot 4.2, Spring Web MVC, Spring Data JPA, Bean Validation, PostgreSQL, Flyway and Actuator.

## Local development

Requirements: Node.js 22.12+ (Node 24 recommended), Java 21, Maven 3.6.3+ and Docker Desktop / Docker Engine.

1. Start PostgreSQL from the repository root:

   ```bash
   docker compose -f infra/docker-compose.yml up -d
   ```

2. Start the API:

   ```bash
   cd apps/api
   mvn spring-boot:run
   ```

   On Windows PowerShell, run the same command from `apps/api`. The API runs at `http://localhost:8080`.

3. Start the storefront in a second terminal:

   ```bash
   cd apps/web
   npm install
   npm run dev
   ```

   Open `http://localhost:5173`.

The storefront uses a local sample catalogue if the API is offline. When the API is running, it reads the seeded catalogue from PostgreSQL.

## Environment

The defaults are suitable for local development. For custom settings, copy `.env.example` to `.env` at the repository root and change the local credentials. Never commit real secrets.

## Current implementation status

- Responsive editorial storefront shell.
- Scroll-linked 3D mannequin scene (procedural visual placeholder; not yet a scanned or rigged garment model).
- Curated product grid, category filters and an in-browser demo bag.
- Spring Boot product read API backed by PostgreSQL.
- Flyway schema migration and starter product data.
- CI build checks.

Not yet implemented: product size/colour variants, persisted carts, authentication, customer accounts, checkout, payment gateway, order management and admin dashboard. These remain in the delivery roadmap.

## Roadmap

1. Refine the visual storefront and replace the procedural mannequin with a properly licensed optimised GLB outfit.
2. Product catalogue, product details, sizes, colours and inventory.
3. JWT authentication, customer accounts and persisted carts.
4. Order creation, checkout and verified payment gateway integration.
5. Admin product, stock and order management.
6. Accessibility, automated tests, performance and deployment.
