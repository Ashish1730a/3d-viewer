# 3D Product Viewer

A React and Three.js product viewer with an Express and MongoDB backend.

## Run locally

Start the frontend in one terminal:

```powershell
Set-Location .\client
npm install
npm run dev
```

Start the backend in another terminal:

```powershell
Set-Location .\server
npm install
Copy-Item .env.example .env
npm run dev
```

Edit `server/.env` if MongoDB is not running locally. Keep this file private; it is excluded by `.gitignore`.
The frontend uses `VITE_API_URL` for the backend address. Its local default is `http://localhost:5000`; set it in the frontend hosting environment when deploying.

## Backend APIs

- `POST /api/models/upload` — multipart form upload using the field name `model`. Accepts `.glb` and `.gltf` files up to 50 MB and returns the generated file URL.
- `POST /api/settings` — JSON body with `backgroundColor` (six-digit hex color) and `wireframe` (boolean). MongoDB adds a timestamp.
- `GET /api/settings` — returns saved viewer settings, newest first.
- `GET /api/health` — reports that the API and database are connected.

Uploaded models are stored in `server/uploads/` and served from `/uploads/`. Viewer settings are stored in MongoDB.
