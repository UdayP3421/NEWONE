# Love Album Backend

Single Spring Boot backend for authenticated image uploads with Cloudinary storage, PostgreSQL metadata, JWT security, role-based access, user connections, and admin approval.

## Architecture

| Service | Port | Responsibility |
| --- | ---: | --- |
| Backend | 8080 | Auth, users, connections, admin approval, image upload/list/delete |
| PostgreSQL | 5432 | Single database for auth users, profiles, connections, and image metadata |
| Frontend | 5173 | React/Vite client |

## Repository Layout

```text
backend/          Spring Boot monolith
frontend/         React, Vite, Tailwind, Framer Motion UI
docker/postgres/  Local PostgreSQL bootstrap
docker-compose.yml
render.yaml
```

## Configuration

Create a local `.env` file:

```bash
cp .env.example .env
```

Set strong values:

```env
JWT_SECRET=use-at-least-32-characters-and-prefer-64-random-characters
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CLOUDINARY_FOLDER=image-upload-system
```

`JWT_SECRET` is validated at startup and must be at least 32 characters. The default PostgreSQL credentials in `docker/postgres/init.sql` are for local development only.

## Run Locally With Docker

```bash
docker compose up --build
```

API entrypoint:

```text
http://localhost:8080
```

Health check:

```bash
curl http://localhost:8080/actuator/health
```

## Build Without Docker

```bash
mvn -pl backend -am package
```

Run the backend:

```bash
mvn -pl backend spring-boot:run
```

## API Examples

```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"StrongerPass123","displayName":"Example User"}'
```

```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"Admin123!"}' | jq -r .accessToken)
```

```bash
curl http://localhost:8080/api/users/me \
  -H "Authorization: Bearer $TOKEN"
```

```bash
curl -X POST http://localhost:8080/api/images \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/path/to/image.jpg"
```

## Admin Approval

New signups are created with `PENDING` status and cannot log in until approved by an admin. A seeded admin account is created by Flyway:

```text
email: admin@test.com
password: Admin123!
```

Admin APIs:

```bash
curl http://localhost:8080/api/admin/users \
  -H "Authorization: Bearer $ADMIN_TOKEN"

curl -X PUT http://localhost:8080/api/admin/approve/{userId} \
  -H "Authorization: Bearer $ADMIN_TOKEN"

curl -X PUT http://localhost:8080/api/admin/reject/{userId} \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

## Database Schema

Flyway manages the single PostgreSQL schema at:

```text
backend/src/main/resources/db/migration/V1__create_love_app_schema.sql
```

The application uses `spring.jpa.hibernate.ddl-auto=validate`; Flyway owns DDL and JPA validates mappings at startup.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend defaults to `http://localhost:8080`.
