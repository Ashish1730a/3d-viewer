# 3D Product Viewer

A beginner-friendly product viewer built with React, Three.js, Express, and MongoDB.
It includes a sample helmet model so you can try the viewer before uploading a model.

## Project folders

```text
client/                       React page and Three.js viewer
  src/App.jsx                 Holds settings and talks to the backend
  src/Controls.jsx            Upload, color, wireframe, and saved-settings controls
  src/Viewer.jsx              Loads and displays the 3D model
  public/models/helmet.glb    Sample model shown when the app starts
server/                       Express API and MongoDB code
  config/db.js                Connects to MongoDB
  models/ViewerSettings.js    Describes a saved viewer setting
  routes/modelRoutes.js       Accepts model uploads
  routes/settingsRoutes.js    Saves and fetches settings
  server.js                   Starts the API
```

## How the app works

1. React shows the controls and keeps the selected color and wireframe choice.
2. Three.js loads the model into the preview. Drag to rotate, use the wheel to zoom,
   and right-drag to pan.
3. When you select a model, the browser displays it and sends a copy to the Express API.
4. Express saves the uploaded file in `server/uploads/`.
5. When you save settings, React sends them to Express and MongoDB stores them.
   The app fetches saved settings when it starts; choose one to restore it.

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
