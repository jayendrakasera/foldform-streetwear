# FOLD/FORM — Streetwear Commerce

An original, minimal streetwear e-commerce experience with an editorial storefront and a scroll-driven 3D male fashion model.

## Product direction

FOLD/FORM is a fictional fashion label created for this portfolio project. The experience takes inspiration from modern fashion retail and editorial lookbooks without copying a brand identity, website assets or source code.

- Minimal visual direction: warm paper tones, ink typography, generous whitespace and editorial photography.
- Signature 3D moment: a rigged male character wearing a grey hoodie, charcoal joggers and white trainers; scroll rotates the model through a full turn while its idle animation plays.
- Commerce roadmap: catalogue, product variants, cart, customer account, orders and admin operations.
- Backend: Java + Spring Boot + PostgreSQL.

## 3D model asset setup

The storefront loads the model from:

`apps/web/public/models/man-in-hoodie.glb`

Download the **Man in Hoodie** GLB from [Vinish.Dev — Casual People](https://vinish.dev/free-3d-models/casual-people), then place it at that exact path. The model is approximately 1.2 MB, rigged, and includes Idle, Walk and Run animation clips.

**Required attribution (CC BY 4.0):**

> "Man in Hoodie" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0.

The model is used with a scroll-driven rotation and its idle animation is played in the scene. Keep the attribution in the project when redistributing or deploying it. See `apps/web/public/models/README.md`.

## Monorepo

```
apps/
  web/       React storefront (Vite + TypeScript)
    public/
      models/  Local GLB assets and attribution notes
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

   The local API uses PostgreSQL on `localhost:5433` by default in the supplied IntelliJ run configuration. The API runs at `http://localhost:8080`.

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
- Rigged male 3D outfit loaded from a local GLB, with idle animation and scroll-driven 360° rotation.
- Curated product grid, category filters and an in-browser demo bag.
- Spring Boot product read API backed by PostgreSQL.
- Flyway schema migration and starter product data.
- CI build checks.

The model binary is a separately downloaded licensed asset and is not committed in this repository by default. Download it using the instructions above before running the full 3D scene.

Not yet implemented: product size/colour variants, persisted carts, authentication, customer accounts, checkout, payment gateway, order management and admin dashboard. These remain in the delivery roadmap.

## Roadmap

1. Refine the 3D fashion experience and add additional outfit/product models.
2. Product catalogue, product details, sizes, colours and inventory.
3. JWT authentication, customer accounts and persisted carts.
4. Order creation, checkout and verified payment gateway integration.
5. Admin product, stock and order management.
6. Accessibility, automated tests, performance and deployment.
