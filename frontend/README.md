# Digital Love Album Frontend

Premium React + Vite UI for the romantic image sharing platform.

## Tech

- React 18
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React icons

## Run

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

## Build

```bash
npm run build
```

## API Connection

By default, API calls target:

```text
http://localhost:8080
```

Override it with:

```env
VITE_API_BASE_URL=http://localhost:8080
```

## Structure

```text
src/components/   Reusable UI such as gallery, modal, upload, nav, toast
src/pages/        Landing, auth, dashboard, gallery, couple mode, admin
src/animations/   Framer Motion variants
src/services/     API wrappers for auth, user, and image endpoints
src/data/         Demo gallery and admin seed data
src/hooks/        Touch/swipe helpers
```
