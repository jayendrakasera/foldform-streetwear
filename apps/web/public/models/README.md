# Local 3D model asset — Navy Jacket Portrait

## Download from Sketchfab

Open the model page:

https://sketchfab.com/3d-models/navy-jacket-portrait-059c30509a5b4df9a77578a3c7fb3e56

The listing identifies the model as downloadable and licensed under **CC Attribution (CC BY 4.0)**.

1. Sign in to Sketchfab if prompted.
2. Click **Download 3D Model**.
3. Download the available glTF package/archive.
4. Extract the downloaded ZIP. Keep all referenced texture and binary files together.
5. Do not rename a `.gltf` file to `.glb`; they are different formats. After extraction, note the actual model filename and extension so the frontend loader can target the right file.

The model listing reports 301.4k triangles, 150.7k vertices and says the model was generated with AI. The file size and animation tracks have not yet been verified; inspect the downloaded archive before deciding whether optimization or animation support is needed.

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

The local model folder's `.glb`, `.gltf`, `.bin`, texture and ZIP files are excluded from Git until the downloaded package structure and size are inspected.
