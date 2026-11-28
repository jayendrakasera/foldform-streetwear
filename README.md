# FOLD/FORM — Streetwear Commerce

An original, minimal streetwear e-commerce experience with an editorial storefront and a scroll-driven 3D scanned male fashion model.

## Product direction

FOLD/FORM is a fictional fashion label created for this portfolio project. The experience takes inspiration from modern fashion retail and editorial lookbooks without copying a brand identity, website assets or source code.

- Minimal visual direction: warm paper tones, ink typography, generous whitespace and editorial photography.
- Signature 3D moment: a realistic scanned male pedestrian in layered casual clothing; scroll rotates the model through a full turn. The scan is not rigged and has no animation clips.
- Commerce roadmap: catalogue, product variants, cart, customer account, orders and admin operations.
- Backend: Java + Spring Boot + PostgreSQL.

## 3D model asset setup

The current candidate asset is **00018_Stephan003 — Adult Caucasian man walking through public space in transitional seasonal clothing**, sold by HumanAlloy on Cubebrush:

https://cubebrush.co/humanalloy/products/0w8dbg/00018_stephan003-adult-caucasian-man-walking-through-public-space-in-transitional-seasonal-clothing

The product page lists a GLB archive (`00018_Stephan003_GLB.zip`, approximately 5.4 MB), about 40k triangles and a 2K colour texture. It is not rigged and is not animated.

After obtaining a licence and confirming public WebGL display rights with the seller, extract the GLB and place the model at:

`apps/web/public/models/man-in-hoodie.glb`

The frontend path is retained as `/models/man-in-hoodie.glb` so the local model can be previewed without changing application code.

### Important licence / distribution note

Cubebrush Basic and Commercial licences prohibit redistributing the original model or exposing it in a way that allows visitors to extract the original asset. A GLB loaded by a public browser-based 3D scene is normally retrievable by visitors. Do not deploy the model to a public website until HumanAlloy confirms in writing that this intended WebGL/portfolio use is permitted and what protection is required.

The model binary is intentionally excluded from Git via `.gitignore`; do not commit it to this public repository. The page indicates no attribution is required under the Cubebrush licence, but FOLD/FORM may credit HumanAlloy as a courtesy if the asset is approved for use.

## Monorepo

```
apps/
  web/       React storefront (Vite + TypeScript)
    public/
      models/  Local-only licensed GLB asset (not committed)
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
- Scroll-driven 360° rotation for a local GLB fashion scan.
- Curated product grid, category filters and an in-browser demo bag.
- Spring Boot product read API backed by PostgreSQL.
- Flyway schema migration and starter product data.
- CI build checks.

The licensed model binary is not committed. Public deployment of the model is blocked pending written seller confirmation for WebGL display and appropriate anti-extraction requirements.

Not yet implemented: product size/colour variants, persisted carts, authentication, customer accounts, checkout, payment gateway, order management and admin dashboard. These remain in the delivery roadmap.

## Roadmap

1. Secure explicit rights for browser-based 3D presentation and tune the scanned model's framing.
2. Product catalogue, product details, sizes, colours and inventory.
3. JWT authentication, customer accounts and persisted carts.
4. Order creation, checkout and verified payment gateway integration.
5. Admin product, stock and order management.
6. Accessibility, automated tests, performance and deployment.
