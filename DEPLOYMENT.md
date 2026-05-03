# Production Deployment Guide

This repo is configured for one deployable Spring Boot backend plus the React/Vite frontend.

## Backend On Render

`render.yaml` creates:

- `love-album-backend`
- `love-album-db`

The backend Docker image is built from `backend/Dockerfile`, listens on `PORT`, and reads the managed Render PostgreSQL URL from `DATABASE_URL`.

Render prompts for these unsynced values:

```env
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
CORS_ALLOWED_ORIGINS=https://YOUR_GITHUB_USERNAME.github.io
```

Render generates or supplies:

```env
JWT_SECRET=
DATABASE_URL=
```

After deployment, test:

```bash
curl https://love-album-backend.onrender.com/actuator/health
```

Expected:

```json
{"status":"UP"}
```

## Frontend On GitHub Pages

Create `frontend/.env.production`:

```env
VITE_API_BASE_URL=https://love-album-backend.onrender.com
VITE_BASE_PATH=/YOUR_REPOSITORY_NAME/
```

Deploy:

```bash
cd frontend
npm run deploy
```

In GitHub Pages settings, publish the `gh-pages` branch from `/(root)`.

## Notes

- Deploy only one backend service.
- Use one PostgreSQL database.
- Keep `JWT_SECRET` and Cloudinary credentials in the deployment platform secret store.
- Set `CORS_ALLOWED_ORIGINS` to the frontend origin only, without a repository path.
