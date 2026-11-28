# Local 3D model asset — Navy Jacket Portrait

## Download from Sketchfab

Open the model page:

https://sketchfab.com/3d-models/navy-jacket-portrait-059c30509a5b4df9a77578a3c7fb3e56

The listing identifies the model as downloadable and licensed under **CC Attribution (CC BY 4.0)**.

1. Sign in to Sketchfab if prompted.
2. Click **Download 3D Model**.
3. Download the available glTF package/archive.
4. Extract the downloaded ZIP. Keep all referenced texture and binary files together.
5. Rename the main `scene.gltf` file to `navy-jacket-portrait.gltf` without moving it away from `scene.bin` or the `textures/` directory; the relative resource paths must remain valid. If the download instead contains a single `.glb`, keep the GLB and tell us so the loader path can be switched.

The model listing reports 301.4k triangles, 150.7k vertices and says the model was generated with AI. File size and animation tracks have not yet been verified. This is relatively dense for a hero model; test it locally first, then optimize a copy if frame rate suffers.

## Local folder

Place the extracted model and every referenced resource under:

`apps/web/public/models/`

Do not flatten the archive if the `.gltf` references textures or a `.bin` file by relative path.

## Required attribution

"Navy Jacket Portrait" by restore50, via Sketchfab:
https://sketchfab.com/3d-models/navy-jacket-portrait-059c30509a5b4df9a77578a3c7fb3e56

License: CC Attribution 4.0 International (CC BY 4.0):
https://creativecommons.org/licenses/by/4.0/

Changes: integrated into FOLD/FORM's Three.js / React Three Fiber scene, auto-fitted to the scene bounds and rotated in response to scroll.

For Vercel deployment, commit the extracted `.gltf`, matching `.bin` and the complete `textures/` directory (the CC BY licence permits redistribution with attribution). Do not commit the original ZIP archive. If an individual binary exceeds GitHub's 100 MB file limit, use Git LFS or external object storage instead.
