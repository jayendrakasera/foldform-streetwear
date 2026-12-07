# Third-Party Notices

FOLD/FORM is a portfolio/demo project. The MIT License in the repository root
covers only original source code and project-authored documentation owned by
Jayendra Kasera. The third-party materials below are **not** relicensed under
MIT and remain subject to their respective license terms.

## 1. 3D model — Navy Jacket Portrait

- **Title:** "Navy Jacket Portrait"
- **Creator:** restore50
- **Source:** https://sketchfab.com/3d-models/navy-jacket-portrait-059c30509a5b4df9a77578a3c7fb3e56
- **License:** Creative Commons Attribution 4.0 International (CC BY 4.0)
- **License text:** https://creativecommons.org/licenses/by/4.0/
- **Files used:** `apps/web/public/models/navy-jacket-portrait.gltf`,
  `apps/web/public/models/navy-jacket-portrait-optimized.glb`,
  `apps/web/public/models/scene.bin`, and the textures in
  `apps/web/public/models/textures/`.

**Changes made:** The model has been integrated into a Three.js / React Three
Fiber scene, fitted to the scene bounds, and rotated in response to page
scrolling. A separate web-optimized GLB was created using glTF-Transform,
including geometry processing, Meshopt compression, and WebP texture
compression. The original glTF package is retained alongside the optimized
copy.

This attribution is also displayed in the storefront.

## 2. Photography — Unsplash

The following remotely hosted photographs are used as illustrative editorial
and sample-catalogue imagery. They are not original FOLD/FORM product
photography. They are used under the **Unsplash License**:

- **Homepage hero** — https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2200&q=90
- **Campaign / editorial image** — https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1400&q=85
- **Form Heavyweight Tee sample image** — https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85
- **Everyday Relaxed Hoodie sample image** — https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85
- **Wide Form Cargo sample image** — https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=900&q=85
- **Transit Overshirt sample image** — https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85

- **License:** https://unsplash.com/license

The Unsplash License generally permits free commercial and non-commercial use
without requiring attribution, subject to its restrictions. Attribution is
included here as an asset record. The Unsplash copyright license does not
automatically grant rights to any trademarks, artwork, recognizable people,
or other third-party rights depicted in a photograph; assess those separately
for any use beyond this portfolio/demo context.

## 3. Web fonts — Google Fonts

The storefront requests these font families from Google Fonts:

- **DM Sans** — SIL Open Font License 1.1 (OFL-1.1).
  - Source: https://fonts.google.com/specimen/DM+Sans
  - Upstream project: https://github.com/googlefonts/dm-fonts
- **Manrope** — SIL Open Font License 1.1 (OFL-1.1).
  - Source: https://fonts.google.com/specimen/Manrope
  - Upstream font files: https://github.com/google/fonts/tree/main/ofl/manrope

- **OFL 1.1 license information:** https://openfontlicense.org/

The font files are requested from Google Fonts at runtime and are not included
as standalone font files in this repository. Each font remains under its own
font license, not the repository's MIT License.

## 4. Other dependencies

Third-party JavaScript, Java, and build-tool dependencies are identified in
the npm and Maven manifests/lockfiles. Each dependency remains under the
license supplied by its respective upstream project; this notice does not
change those licenses.

## 5. Screenshot documentation

The screenshots in `docs/screenshots/` are captures of the running demo.
They may visibly include the Unsplash photography and the Sketchfab 3D model
listed above, which remain subject to the same third-party terms.
