# FOLD/FORM by Jayendra — Streetwear Commerce

An original, minimal streetwear e-commerce experience with an editorial storefront and a scroll-driven 3D male fashion model.

## Brand and project contact\n\n**Brand:** FOLD/FORM by Jayendra  \n**Creator:** Jayendra Kasera  \n**Email:** jayendrakasera05@gmail.com  \n**WhatsApp:** https://wa.me/919407182240\n\nFOLD/FORM is a concept e-commerce portfolio project demonstrating editorial web design, interactive 3D and full-stack commerce foundations. It is not a live retail store.\n\n## Product direction

FOLD/FORM is a fictional fashion label created and presented by Jayendra Kasera as a portfolio project. The experience takes inspiration from modern fashion retail and editorial lookbooks without copying a brand identity, website assets or source code.

- Minimal visual direction: warm paper tones, ink typography, generous whitespace and editorial photography.
- Signature 3D moment: a downloadable male character in a navy jacket. Scroll rotates the model through a full turn.
- Commerce roadmap: catalogue, product variants, cart, customer account, orders and admin operations.
- Backend: Java + Spring Boot + PostgreSQL.

## 3D model asset setup

Current model selected: **Navy Jacket Portrait** by **restore50** on Sketchfab.

Model page and download button:
https://sketchfab.com/3d-models/navy-jacket-portrait-059c30509a5b4df9a77578a3c7fb3e56

The listing indicates:
- Downloadable 3D model
- CC Attribution (CC BY 4.0)
- 301.4k triangles and 150.7k vertices
- AI-generated model

The asset is relatively dense. After downloading, inspect its package and test it locally. If performance is poor, optimize a copy for web (reduce geometry and compress textures) while retaining the original download unchanged.

### Attribution

"Navy Jacket Portrait" by restore50, via Sketchfab: https://sketchfab.com/3d-models/navy-jacket-portrait-059c30509a5b4df9a77578a3c7fb3e56

Licensed under Creative Commons Attribution 4.0 International (CC BY 4.0): https://creativecommons.org/licenses/by/4.0/

Changes for FOLD/FORM: integrated into a Three.js / React Three Fiber scene, automatically fitted to the scene bounds, and rotated with page scroll.

See `apps/web/public/models/README.md` for download and local setup instructions. The GLB/GLTF binary is kept local and excluded from Git until its actual package structure and size are checked.

## Monorepo

```
apps/
  web/       React storefront (Vite + TypeScript)
    public/
      models/  Local 3D model assets and attribution notes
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
- GLB/GLTF 3D model loader with automatic fitting and scroll-driven 360° rotation.
- Curated product grid, category filters and an in-browser demo bag.
- Spring Boot product read API backed by PostgreSQL.
- Flyway schema migration and starter product data.
- CI build checks.

## Roadmap

1. Inspect and optimize the selected 3D character for browser performance.
2. Product catalogue, product details, sizes, colours and inventory.
3. JWT authentication, customer accounts and persisted carts.
4. Order creation, checkout and verified payment gateway integration.
5. Admin product, stock and order management.
6. Accessibility, automated tests, performance and deployment.
