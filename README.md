# Finance Dashboard Backend

This is the backend implementation for the Finance Data Processing and Access Control assignment. It is built using standard industry practices with a focus on correctness, security, type safety, and maintainability.

## Technology Stack
- **Node.js** & **Express**
- **TypeScript**
- **PostgreSQL** (via Docker Compose)
- **Prisma ORM** (for safe DB interaction & schemas)
- **Zod** (for runtime request validation)
- **JWT & bcrypt** (for authentication and security)

## Features Included
- **User Authentication using JWT.**
- **Role-Based Access Control (RBAC):** `VIEWER`, `ANALYST`, `ADMIN`.
- **Zod Validation Middleware:** ensures `req.body`, `req.query`, and `req.params` match their types perfectly.
- **Financial Records CRUD:** complete with pagination, filtering by category/type/date limits.
- **Aggregated Analytics:** Prisma `groupBy` powers an efficient `/api/dashboard/summary` endpoint.

## Setup Instructions

### 1. Start PostgreSQL
Run the docker container for PostgreSQL.
```bash
docker-compose up -d
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Initialize Prisma (Run migrations)
```bash
npx prisma generate
npx prisma db push
```

### 4. Run Development Server
```bash
npx nodemon --exec npx ts-node src/index.ts
```
Or start a compiled version:
```bash
npx tsc
node dist/index.js
```

### 5. Testing the API
An `api-test.http` file is included in the project root. You can install the **REST Client** extension in VS Code to click and run API requests directly from this file against the running server.

## Available Roles & Access

| Endpoint | Method | Security Need | Description |
|---|---|---|---|
| `/api/auth/register` | POST | Public | Registers a user (First user gets `ADMIN`, others get `VIEWER`) |
| `/api/auth/login` | POST | Public | Logs a user in and returns a JWT token |
| `/api/users/` | GET | `ADMIN` | List all users |
| `/api/users/:id` | PUT/DEL | `ADMIN` | Update roles or remove user |
| `/api/records/` | POST/PUT/DEL | `ADMIN` | Manage financial records |
| `/api/records/` | GET | `ADMIN`, `ANALYST` | View all records (supports `?type=INCOME` etc.) |
| `/api/dashboard/summary` | GET | `ADMIN`, `ANALYST`, `VIEWER` | Aggregated dashboard view |

## Assumptions
1. For simplicity, the first user who registers automatically gains the `ADMIN` role. All subsequent users get the `VIEWER` role by default. The Admin can change their role via the update user route.
2. Soft deletes are omitted in favor of standard SQL deletes for simplicity.
3. Pagination is left out directly for `findMany` but can be easily integrated using `skip` and `take` inside Prisma's `findMany` filter.

