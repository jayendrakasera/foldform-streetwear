# FOLD/FORM — Streetwear Commerce

An original, minimal streetwear e-commerce experience with an editorial storefront and a scroll-driven 3D mannequin.

## Product direction

FOLD/FORM is a fictional fashion label created for this portfolio project. The experience takes inspiration from modern fashion retail and editorial lookbooks without copying any brand identity, website assets, or source code.

- Minimal visual direction: warm paper tones, ink typography, generous whitespace, editorial photography.
- Core 3D moment: one outfit on a 3D mannequin, animated as the visitor scrolls.
- Commerce flow: catalogue, product variants, cart, customer account, orders and admin operations.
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

### Web
- React 19.3 + TypeScript
- Vite 8.4
- Tailwind CSS 4
- Three.js + React Three Fiber + Drei
- GSAP + ScrollTrigger
- Lenis smooth scrolling
- Zustand for client-side cart and UI state

### API
- Java 21
- Spring Boot 4.2
- Spring Web, Validation, Security, Data JPA
- PostgreSQL + Flyway
- JWT access tokens
- OpenAPI documentation

## Local development

Requirements:
- Node.js 22.12+ (for Vite 8)
- Java 21
- Docker Desktop / Docker Engine

1. Start PostgreSQL:

   ```bash
   docker compose -f infra/docker-compose.yml up -d
   ```

2. Start the API:

   ```bash
   cd apps/api
   ./mvnw spring-boot:run
   ```

   On Windows PowerShell use `mvnw.cmd spring-boot:run`. The API runs at `http://localhost:8080`.

3. Start the storefront:

   ```bash
   cd apps/web
   npm install
   npm run dev
   ```

   Open `http://localhost:5173`.

## Environment

Copy each `.env.example` to `.env` in the relevant app. Never commit real secrets.

## Delivery roadmap

1. Repository foundation and local development environment.
2. Responsive editorial storefront and 3D mannequin scroll sequence.
3. Product catalogue, variants, size selection and cart.
4. API foundation, database migrations, authentication and roles.
5. Inventory-aware cart and order placement.
6. Admin product, stock and order management.
7. Tests, accessibility, performance and deployment.

## Project status

Foundation in progress. Commerce, payments and production operations are not yet implemented.
