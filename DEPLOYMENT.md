# Production Deployment Guide

This repo is prepared for:

- Backend: Spring Boot microservices on Render with Docker and Render Postgres
- Frontend: React/Vite on GitHub Pages with `gh-pages`

Official references:

- Render Blueprints: https://render.com/docs/infrastructure-as-code
- Render Blueprint YAML reference: https://render.com/docs/blueprint-spec
- Render Docker services: https://render.com/docs/docker
- Render environment variables: https://render.com/docs/configure-environment-variables
- Render Postgres connections: https://render.com/docs/databases
- Vite GitHub Pages deployment: https://vite.dev/guide/static-deploy.html
- GitHub Pages publishing source: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## What Is Already Configured

Backend:

- `render.yaml` creates the API gateway, private auth/user/image services, and three Postgres databases.
- Dockerfiles are already present for each Spring Boot service.
- Production profile files are present:
  - `api-gateway/src/main/resources/application-prod.yml`
  - `auth-service/src/main/resources/application-prod.yml`
  - `user-service/src/main/resources/application-prod.yml`
  - `image-service/src/main/resources/application-prod.yml`
- Secrets are read from environment variables:
  - `JWT_SECRET`
  - `INTERNAL_SERVICE_TOKEN`
  - `DATABASE_URL`
  - `CLOUDINARY_CLOUD_NAME`
  - `CLOUDINARY_API_KEY`
  - `CLOUDINARY_API_SECRET`
- Render `postgresql://...` database URLs are converted to JDBC URLs at startup.
- Gateway CORS is controlled by `CORS_ALLOWED_ORIGINS`.

Frontend:

- `gh-pages` is installed and configured.
- Vite production base path is configurable with `VITE_BASE_PATH`.
- API URL is configurable with `VITE_API_BASE_URL`.
- Example production env file: `frontend/.env.production.example`.

## 1. Deploy Backend On Render

1. Push this repository to GitHub.

2. Open Render Dashboard.

3. Click `New` -> `Blueprint`.

4. Connect this repository.

5. Render will detect `render.yaml`.

6. When Render asks for unsynced environment variables, paste:

```env
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
CORS_ALLOWED_ORIGINS=https://YOUR_GITHUB_USERNAME.github.io
```

Use only the origin for `CORS_ALLOWED_ORIGINS`, without the repository path.

Correct:

```text
https://akshay.github.io
```

Not:

```text
https://akshay.github.io/my-repo
```

7. Click `Deploy Blueprint`.

8. Wait until these services are live:

- `love-album-api-gateway`
- `love-album-auth-service`
- `love-album-user-service`
- `love-album-image-service`

9. Open the `love-album-api-gateway` service in Render and copy its public URL.

It will look like:

```text
https://love-album-api-gateway.onrender.com
```

10. Test the backend health endpoint:

```bash
curl https://love-album-api-gateway.onrender.com/actuator/health
```

Expected:

```json
{"status":"UP"}
```

## 2. Deploy Frontend To GitHub Pages

1. Create a local production env file:

```bash
cd frontend
cp .env.production.example .env.production
```

2. Edit `frontend/.env.production`:

```env
VITE_API_BASE_URL=https://love-album-api-gateway.onrender.com
VITE_BASE_PATH=/YOUR_REPOSITORY_NAME/
```

Example:

```env
VITE_API_BASE_URL=https://love-album-api-gateway.onrender.com
VITE_BASE_PATH=/build-a-production-ready-microservices-based/
```

3. Build and deploy:

```bash
npm run deploy
```

This runs:

- `npm run build:github`
- `gh-pages -d dist`

4. In GitHub, open your repository.

5. Go to `Settings` -> `Pages`.

6. Under `Build and deployment`, select:

```text
Deploy from a branch
```

7. Select:

```text
Branch: gh-pages
Folder: /(root)
```

8. Save.

9. Your frontend will be available at:

```text
https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPOSITORY_NAME/
```

## Production Environment Checklist

Render prompts/pastes:

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CORS_ALLOWED_ORIGINS=https://YOUR_GITHUB_USERNAME.github.io
```

Frontend `frontend/.env.production`:

```env
VITE_API_BASE_URL=https://YOUR_API_GATEWAY_SERVICE.onrender.com
VITE_BASE_PATH=/YOUR_REPOSITORY_NAME/
```

Generated automatically by Render:

```env
JWT_SECRET=
INTERNAL_SERVICE_TOKEN=
DATABASE_URL=
```

## Notes

- The API gateway is the only public backend service.
- Auth, user, and image services are private Render services.
- Render Postgres internal URLs are used through `DATABASE_URL`.
- The frontend must call only the API gateway URL.
- If you change your GitHub Pages domain later, update `CORS_ALLOWED_ORIGINS` on `love-album-api-gateway` and redeploy.
