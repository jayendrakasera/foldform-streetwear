# FOLD/FORM by Jayendra — Streetwear Commerce

An original, minimal streetwear e-commerce experience with an editorial storefront and a scroll-driven 3D male fashion model.

## Live demo

- **Frontend — Vercel:** [https://foldform-streetwear-web.vercel.app/](https://foldform-streetwear-web.vercel.app/)
- **Backend API — Render:** [https://foldform-streetwear.onrender.com/](https://foldform-streetwear.onrender.com/)
- **API health check:** [https://foldform-streetwear.onrender.com/actuator/health](https://foldform-streetwear.onrender.com/actuator/health)

FOLD/FORM is a portfolio/demo project, not a live retail store. The current checkout does not process real payments.

## Brand and project contact

**Brand:** FOLD/FORM by Jayendra  
**Creator:** Jayendra Kasera  
**Email:** jayendrakasera05@gmail.com  
**WhatsApp:** https://wa.me/919407182240

FOLD/FORM is a concept e-commerce portfolio project demonstrating editorial web design, interactive 3D and full-stack commerce foundations. It is not a live retail store.

## Product direction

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

The original download is relatively dense. A web-optimized copy is now included at `apps/web/public/models/navy-jacket-portrait-optimized.glb`.

- Original source asset: approximately **29.29 MB**.
- Optimized GLB: approximately **1.96 MB** (about **93.3% smaller**).
- Optimization: Meshopt geometry compression, WebP texture compression and geometry quantization.
- The optimized model is loaded by the storefront; the original GLTF package is retained in the repository as a source/fallback asset.

### Attribution

"Navy Jacket Portrait" by restore50, via Sketchfab: https://sketchfab.com/3d-models/navy-jacket-portrait-059c30509a5b4df9a77578a3c7fb3e56

Licensed under Creative Commons Attribution 4.0 International (CC BY 4.0): https://creativecommons.org/licenses/by/4.0/

Changes for FOLD/FORM: integrated into a Three.js / React Three Fiber scene, automatically fitted to the scene bounds, and rotated with page scroll.

See `apps/web/public/models/README.md` for download and local setup instructions. The production storefront currently loads `/models/navy-jacket-portrait-optimized.glb`; keep this optimized GLB committed to Git so Vercel can serve it. The original `.gltf`, `scene.bin` and texture files are retained as source assets. Do not commit the original download ZIP. Keep the Sketchfab CC BY 4.0 attribution in the site and repository.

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

## Admin panel and inventory

The private admin workspace is available at `http://localhost:5173/admin`.

### First administrator setup

1. Pull the latest code, then let Flyway apply V4 and V5 to your local development database. V4 adds customer roles, size-level product variants, starter demo stock, inventory movements and admin activity records; it reconciles existing orders to stock. V5 adds the database-backed account enable/disable flag.
2. In IntelliJ, open **Run → Edit Configurations → FoldformApiApplication → Environment variables**.
3. Add `APP_ADMIN_EMAIL` with an email address that is not already registered as a CUSTOMER.
4. Add `APP_ADMIN_PASSWORD` with a new password of at least 12 characters.
5. Start the backend. The startup bootstrap creates that first administrator account using BCrypt. It never promotes a customer account. If the email already belongs to a CUSTOMER, startup stops with an explanatory error; choose a separate admin email.
6. Open `http://localhost:5173/admin` and sign in using that administrator email and password.

The Administrators section lets an active admin create additional admins, update their name/email, reset their password, reactivate disabled accounts, and remove admin access. There is no public admin signup endpoint or page.

Removed admins are deactivated rather than physically deleted, preserving historical records. Disabled admins cannot sign in and are rejected by admin APIs even if they still have an unexpired token. You cannot deactivate your own account or remove the last active administrator. Passwords are never returned to the UI or written to the activity log.

Keep the bootstrap credentials in IntelliJ's local Run Configuration or your deployment provider's secret manager. Do not commit real credentials to GitHub or place them in frontend `VITE_` variables. After role changes, sign out and sign in again to obtain a fresh token.

### Admin features

- Dashboard: order counts, customers, products, inventory totals and low-stock SKUs.
- Orders: view all orders and move them through allowed fulfilment statuses.
- Inventory: manage on-hand quantities per product size/SKU, with reserved and available stock displayed.
- Products: update price and storefront visibility; product deletion is intentionally disabled to protect order history.
- Customers: view the latest customer accounts.
- Administrators: create, edit, reset passwords, reactivate and revoke administrator access.
- Activity: review admin changes and inventory movement records.

Stock is reserved transactionally when an order is created. Cancelling an eligible order releases its reservation. Marking an order delivered deducts the reserved quantity from physical stock. Recording a return restocks the returned quantity. The low-stock indicator is based on available stock (on-hand minus reserved), with five units or fewer flagged.

Order status and payment status are separate. This project does not yet integrate a payment gateway or verify payment automatically; orders remain `PENDING` for payment until a later verified payment integration is added. Administrators must not treat an order as paid merely because its fulfilment status changes.

## Production deployment

The repository is prepared for a split deployment:

- **Vercel** serves the React/Vite storefront and admin UI.
- **Render** runs the Java 21 Spring Boot API using `apps/api/Dockerfile`.
- **Neon** provides the production PostgreSQL database.

The project has live deployments:

- Storefront: [https://foldform-streetwear-web.vercel.app/](https://foldform-streetwear-web.vercel.app/)
- Spring Boot API: [https://foldform-streetwear.onrender.com/](https://foldform-streetwear.onrender.com/)

Use the API health endpoint at `/actuator/health` when checking backend availability.

### 1. Publish the 3D model assets

The storefront loads the optimized model at `/models/navy-jacket-portrait-optimized.glb`. This file is already part of the repository:

- `apps/web/public/models/navy-jacket-portrait-optimized.glb` (approximately 1.96 MB)

The original extracted `.gltf`, `scene.bin` and texture files are retained in the repository as source assets. Keep the optimized GLB committed so the deployed Vercel site can load it.

Check `git status --short` and the file sizes before committing. Keep the Sketchfab model attribution and CC BY 4.0 licence information in this README and the site footer.

### 2. Deploy the API on Render

Create a **Web Service** from this GitHub repository and configure:

| Setting | Value |
|---|---|
| Runtime / Language | Docker |
| Root Directory | Leave blank (repository root) |
| Dockerfile Path | `apps/api/Dockerfile` |
| Docker build context | Repository root |
| Health Check Path | `/actuator/health` |
| Branch | `main` |

Add these environment variables in the Render service dashboard. Never commit their real values:

| Key | Value |
|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://<NEON_DIRECT_HOST>:5432/foldform?sslmode=require` |
| `SPRING_DATASOURCE_USERNAME` | Neon database role |
| `SPRING_DATASOURCE_PASSWORD` | Newly rotated Neon password |
| `APP_JWT_SECRET` | New random secret, at least 32 bytes |
| `APP_JWT_TTL_SECONDS` | `3600` |
| `APP_ADMIN_EMAIL` | Initial production admin email, not already registered as a customer |
| `APP_ADMIN_PASSWORD` | New private password, at least 12 characters |
| `APP_CORS_ALLOWED_ORIGIN` | Exact production Vercel origin, e.g. `https://<project>.vercel.app` |

Render supplies `PORT`; the Spring Boot application reads it automatically. Use the direct Neon hostname (without the `-pooler` segment) for the Flyway startup migration connection. Retrieve the actual host, database role and database name from Neon; do not copy the example hostname literally.

The exposed Neon password and previously shared JWT secret must be rotated before production use. Generate a fresh JWT secret and use a different production admin password. Store secrets only in Render's Environment settings.

**Production database warning:** on the first successful API startup, Flyway will automatically attempt to apply pending migrations V1–V5 to the configured Neon database. V1 seeds four sample products and V4 creates 18 demo size variants as well as inventory/admin tables. Verify that the selected Neon database is the intended production database and has no conflicting application schema/data before the first startup. Do not point Render at the local Docker database.

### 3. Deploy the storefront on Vercel

Import `jayendrakasera/foldform-streetwear` in Vercel and use:

| Setting | Value |
|---|---|
| Root Directory | Repository root (`.` / default) |
| Framework Preset | Vite |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `apps/web/dist` |
| Production Branch | `main` |

The root `vercel.json` already contains these build settings and an SPA rewrite so direct navigation to `/admin`, `/orders`, and `/checkout` returns the app.

Add the Vercel build environment variable:

| Key | Value |
|---|---|
| `VITE_API_URL` | Render API origin, e.g. `https://<service>.onrender.com` |

Vite variables are embedded into the frontend at build time. Add the correct API URL before deploying/redeploying. Never put database credentials, JWT secrets or admin passwords in any `VITE_` variable.

After Vercel assigns the production domain, set `APP_CORS_ALLOWED_ORIGIN` in Render to that exact origin and redeploy the API.

### 4. Production smoke tests

With the live deployments, verify:

1. [The Render API health endpoint](https://foldform-streetwear.onrender.com/actuator/health) returns `UP`.
2. [The Vercel storefront](https://foldform-streetwear-web.vercel.app/) loads successfully.
3. [The optimized GLB asset](https://foldform-streetwear-web.vercel.app/models/navy-jacket-portrait-optimized.glb) is served successfully (HTTP 200).
4. The 3D model is visible and rotates with page scroll. Check browser Network and Console panels for model-loading errors.
5. The product catalogue loads from the API.
6. Customer signup/login works.
7. Admin login works and a CUSTOMER account receives no admin access.
8. Checkout creates an order and reserves the selected variant stock.
9. Admin order, inventory and audit screens load.

The current checkout is **not a live payment flow**: orders use pending payment status and no payment gateway is connected. Keep the hosted site clearly labelled as a portfolio/demo until a payment provider, webhook verification, order confirmation and fulfilment policies are implemented.

## Current implementation status

- Responsive editorial storefront shell.
- Optimized GLB 3D model loader with automatic fitting, a percentage loading indicator and scroll-driven 360° rotation.
- Curated product grid, category filters, size selectors and a browser-persisted bag.
- Spring Boot product and customer authentication APIs with BCrypt/JWT.
- Order creation, delivery-address snapshots, order history and pending-payment status.
- Role-protected admin workspace with orders, product visibility/pricing, size-level inventory, low-stock alerts, administrator account management, stock ledger and activity history.
- Flyway migrations V1–V5 for products, customer accounts, orders, admin roles, variants, inventory and account enablement.

## Roadmap

1. ~~Inspect and optimize the selected 3D character for browser performance.~~ **Completed:** optimized GLB reduced from approximately 29.29 MB to 1.96 MB.
2. Product catalogue, product details, sizes, colours and inventory.
3. JWT authentication, customer accounts and persisted carts.
4. Order creation, checkout and verified payment gateway integration.
5. Admin product, stock and order management.
6. Accessibility, automated tests, performance and deployment.
