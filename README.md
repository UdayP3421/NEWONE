# Production-Ready Image Upload Microservices

Spring Boot microservices for authenticated image uploads with Cloudinary storage, PostgreSQL metadata, JWT security, role-based access, and Docker Compose.

## Architecture

| Service | Port | Responsibility |
| --- | ---: | --- |
| API Gateway | 8080 | Routes external traffic to backend services |
| Auth Service | 8081 | Signup, login, BCrypt password storage, JWT issuing |
| User Service | 8082 | User profile API and internal profile provisioning |
| Image Service | 8083 | Image upload/delete/list, Cloudinary integration, image metadata |
| PostgreSQL | 5432 | Separate databases for auth, user, and image services |

## Repository Layout

```text
api-gateway/      Spring Cloud Gateway routes
auth-service/     Spring Security auth API and JWT issuer
user-service/     User profile API and internal signup provisioning
image-service/    Cloudinary image API and metadata ownership
frontend/         React, Vite, Tailwind, Framer Motion premium UI
docker/postgres/  Database bootstrap
docker-compose.yml
```

## Prerequisites

- Java 21
- Maven 3.9+
- Docker and Docker Compose
- Cloudinary account credentials

## Configuration

Create a local `.env` file:

```bash
cp .env.example .env
```

Set strong values:

```env
JWT_SECRET=use-at-least-32-characters-and-prefer-64-random-characters
INTERNAL_SERVICE_TOKEN=use-a-long-random-service-token
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

`JWT_SECRET` is required by the auth, user, and image services. Each service validates the secret at startup and fails with a clear error if it is missing, blank, or shorter than 32 characters.

The default PostgreSQL credentials in `docker/postgres/init.sql` are for local development. Rotate them and inject secrets through your deployment platform for production.

## Run Locally With Docker

```bash
docker compose up --build
```

API entrypoint:

```text
http://localhost:8080
```

Health checks:

```bash
curl http://localhost:8080/actuator/health
curl http://localhost:8081/actuator/health
curl http://localhost:8082/actuator/health
curl http://localhost:8083/actuator/health
```

## API Examples

### Signup

```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"StrongerPass123","displayName":"Example User"}'
```

### Login

```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"StrongerPass123"}' | jq -r .accessToken)
```

### Current User Profile

```bash
curl http://localhost:8080/api/users/me \
  -H "Authorization: Bearer $TOKEN"
```

### Update Current User Profile

```bash
curl -X PATCH http://localhost:8080/api/users/me \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"displayName":"New Display Name"}'
```

### Upload Image

```bash
curl -X POST http://localhost:8080/api/images \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@/path/to/image.jpg"
```

### List My Images

```bash
curl http://localhost:8080/api/images \
  -H "Authorization: Bearer $TOKEN"
```

### Delete My Image

```bash
curl -X DELETE http://localhost:8080/api/images/{imageId} \
  -H "Authorization: Bearer $TOKEN"
```

## Admin Access

New signups are created as `USER`. Promote a trusted user directly in the databases, then log in again to receive an `ADMIN` JWT:

```bash
docker compose exec postgres psql -U postgres -d auth_db \
  -c "UPDATE auth_users SET role = 'ADMIN' WHERE email = 'admin@example.com';"

docker compose exec postgres psql -U postgres -d user_db \
  -c "UPDATE user_profiles SET role = 'ADMIN' WHERE email = 'admin@example.com';"
```

Admin APIs:

```bash
curl http://localhost:8080/api/users \
  -H "Authorization: Bearer $ADMIN_TOKEN"

curl http://localhost:8080/api/images/admin/all \
  -H "Authorization: Bearer $ADMIN_TOKEN"

curl -X DELETE http://localhost:8080/api/images/{anyImageId} \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

## Database Schema

Schemas are managed by Flyway:

- `auth-service/src/main/resources/db/migration/V1__create_auth_users.sql`
- `user-service/src/main/resources/db/migration/V1__create_user_profiles.sql`
- `image-service/src/main/resources/db/migration/V1__create_image_metadata.sql`

Each service uses `spring.jpa.hibernate.ddl-auto=validate`; Flyway owns DDL and the application validates mappings at startup.

## Production Notes

- Put services behind TLS at the ingress or gateway layer.
- Use a managed PostgreSQL cluster with one database/user per service.
- Store `JWT_SECRET`, `INTERNAL_SERVICE_TOKEN`, and Cloudinary credentials in a secret manager.
- Use the same `JWT_SECRET` for auth-service, user-service, and image-service so issued tokens validate consistently.
- Keep `JWT_EXPIRATION_MINUTES` short and add refresh-token support if clients need long sessions.
- Restrict CORS origins in `api-gateway/src/main/java/com/example/gateway/config/CorsConfig.java`.
- Consider moving service-to-service auth from a shared internal token to mTLS or signed internal JWTs.
- Add centralized logs, traces, metrics, and alerting before internet exposure.

## Build Without Docker

```bash
mvn clean package
```

Run services individually:

```bash
mvn -pl user-service spring-boot:run
mvn -pl auth-service spring-boot:run
mvn -pl image-service spring-boot:run
mvn -pl api-gateway spring-boot:run
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and defaults to the API Gateway at `http://localhost:8080`.
