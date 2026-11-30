# FOLD/FORM by Jayendra — Streetwear Commerce

An original, minimal streetwear e-commerce experience with an editorial storefront and a scroll-driven 3D male fashion model.

## Brand and project contact

**Brand:** FOLD/FORM by Jayendra  \n**Creator:** Jayendra Kasera  \n**Email:** jayendrakasera05@gmail.com  \n**WhatsApp:** https://wa.me/919407182240\n\nFOLD/FORM is a concept e-commerce portfolio project demonstrating editorial web design, interactive 3D and full-stack commerce foundations. It is not a live retail store.\n\n## Product direction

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

## Current implementation status

- Responsive editorial storefront shell.
- GLB/GLTF 3D model loader with automatic fitting and scroll-driven 360° rotation.
- Curated product grid, category filters, size selectors and a browser-persisted bag.
- Spring Boot product and customer authentication APIs with BCrypt/JWT.
- Order creation, delivery-address snapshots, order history and pending-payment status.
- Role-protected admin workspace with orders, product visibility/pricing, size-level inventory, low-stock alerts, administrator account management, stock ledger and activity history.
- Flyway migrations V1–V5 for products, customer accounts, orders, admin roles, variants, inventory and account enablement.

## Roadmap

1. Inspect and optimize the selected 3D character for browser performance.
2. Product catalogue, product details, sizes, colours and inventory.
3. JWT authentication, customer accounts and persisted carts.
4. Order creation, checkout and verified payment gateway integration.
5. Admin product, stock and order management.
6. Accessibility, automated tests, performance and deployment.
