# Finance Dashboard Backend

A role-based finance data processing API built with **Node.js (Express)**, **PostgreSQL**, and **Prisma ORM**.

---

## Tech Stack

| Layer        | Choice                        |
|--------------|-------------------------------|
| Runtime      | Node.js                       |
| Framework    | Express.js                    |
| Database     | PostgreSQL                    |
| ORM          | Prisma                        |
| Auth         | JWT (jsonwebtoken)            |
| Validation   | Zod                           |
| Password     | bcryptjs                      |

---

## Project Structure

```
src/
├── config/
│   ├── prisma.js          # Prisma client singleton
│   └── roles.js           # RBAC permissions map
├── middleware/
│   ├── auth.js            # JWT authentication
│   ├── rbac.js            # Role-based access control
│   ├── validate.js        # Zod schema validation
│   └── errorHandler.js    # Global error handler
├── routes/
│   ├── auth.js            # /api/auth
│   ├── users.js           # /api/users
│   ├── records.js         # /api/records
│   └── dashboard.js       # /api/dashboard
├── services/
│   ├── AuthService.js     # Register / login logic
│   ├── UserService.js     # User CRUD + role management
│   ├── RecordService.js   # Financial records + filtering
│   └── DashboardService.js# Aggregations and analytics
├── utils/
│   ├── errors.js          # Custom error classes
│   ├── jwt.js             # Token sign/verify helpers
│   ├── response.js        # Standard response helpers
│   └── seed.js            # Database seeder
└── index.js               # App entry point
```

---

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env with your PostgreSQL connection string and JWT secret
```

`.env` values:
```
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/finance_db"
JWT_SECRET="change-this-to-a-long-random-string"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV=development
```

### 3. Run database migrations
```bash
npx prisma migrate dev --name init
```

### 4. Generate Prisma client
```bash
npm run db:generate
```

### 5. Seed demo data
```bash
npm run db:seed
```

### 6. Start the server
```bash
npm run dev       # development with hot reload
npm start         # production
```

---

## Demo Credentials (after seeding)

| Email                    | Password     | Role     |
|--------------------------|--------------|----------|
| admin@finance.dev        | admin123     | ADMIN    |
| analyst@finance.dev      | analyst123   | ANALYST  |
| viewer@finance.dev       | viewer123    | VIEWER   |

---

## Role Permissions

| Permission        | VIEWER | ANALYST | ADMIN |
|-------------------|--------|---------|-------|
| records:read      | ✅     | ✅      | ✅    |
| records:write     | ❌     | ❌      | ✅    |
| records:delete    | ❌     | ❌      | ✅    |
| dashboard:read    | ✅     | ✅      | ✅    |
| dashboard:export  | ❌     | ✅      | ✅    |
| users:read        | ❌     | ❌      | ✅    |
| users:manage      | ❌     | ❌      | ✅    |

---

## API Reference

### Auth

| Method | Endpoint           | Auth | Description              |
|--------|--------------------|------|--------------------------|
| POST   | /api/auth/register | No   | Register a new user      |
| POST   | /api/auth/login    | No   | Login, returns JWT token |
| GET    | /api/auth/me       | Yes  | Get current user info    |

**Register body:**
```json
{
  "email": "user@example.com",
  "password": "secret123",
  "name": "John Doe",
  "role": "VIEWER"
}
```

**Login body:**
```json
{
  "email": "admin@finance.dev",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "email": "...", "role": "ADMIN" },
    "token": "eyJhbGci..."
  }
}
```

---

### Users  *(ADMIN only)*

| Method | Endpoint        | Description                     |
|--------|-----------------|---------------------------------|
| GET    | /api/users      | List all users                  |
| GET    | /api/users/:id  | Get a single user               |
| PATCH  | /api/users/:id  | Update name / role / status     |
| DELETE | /api/users/:id  | Soft-delete (sets INACTIVE)     |

**PATCH body (all fields optional):**
```json
{
  "name": "New Name",
  "role": "ANALYST",
  "status": "INACTIVE"
}
```

---

### Records

| Method | Endpoint          | Role Required   | Description             |
|--------|-------------------|-----------------|-------------------------|
| GET    | /api/records      | records:read    | List records (filtered) |
| GET    | /api/records/:id  | records:read    | Get single record       |
| POST   | /api/records      | records:write   | Create a record         |
| PATCH  | /api/records/:id  | records:write   | Update a record         |
| DELETE | /api/records/:id  | records:delete  | Soft-delete a record    |

**Query parameters (GET /api/records):**
```
?type=INCOME&category=Salary&from=2024-01-01T00:00:00Z&to=2024-12-31T00:00:00Z&page=1&limit=20
```

**POST /api/records body:**
```json
{
  "amount": 5000,
  "type": "INCOME",
  "category": "Salary",
  "date": "2024-03-15T00:00:00Z",
  "notes": "March salary"
}
```

**Paginated response:**
```json
{
  "success": true,
  "data": [...records],
  "meta": {
    "total": 53,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

---

### Dashboard

| Method | Endpoint                     | Description                   |
|--------|------------------------------|-------------------------------|
| GET    | /api/dashboard/summary       | Total income, expenses, net   |
| GET    | /api/dashboard/categories    | Per-category breakdown        |
| GET    | /api/dashboard/trends?months=6 | Monthly income vs expense   |
| GET    | /api/dashboard/recent?limit=10 | Recent activity feed        |

**Summary response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalIncome": 18500,
      "totalExpenses": 11200,
      "netBalance": 7300,
      "totalRecords": 53
    }
  }
}
```

---

## Request Flow

```
Request
  → Auth middleware    (verify JWT, attach req.user)
  → RBAC middleware    (check role has required permission)
  → Validate middleware (Zod schema on body/query)
  → Route handler
  → Service layer      (business logic, DB queries via Prisma)
  → Response
```

---

## Error Responses

All errors follow this shape:
```json
{
  "success": false,
  "message": "Description of what went wrong"
}
```

| Status | Meaning                          |
|--------|----------------------------------|
| 400    | Validation failed                |
| 401    | Missing or invalid JWT           |
| 403    | Insufficient role permissions    |
| 404    | Resource not found               |
| 409    | Conflict (e.g. email taken)      |
| 500    | Internal server error            |

---

## Assumptions & Decisions

- **Soft deletes** — both users and records are never hard-deleted. Users are set `INACTIVE`, records get `isDeleted: true`. This keeps audit trails intact.
- **Role assignment** — only ADMIN can change roles. A newly registered user defaults to VIEWER.
- **Dashboard aggregations** — monthly grouping is done in application code (JS) rather than raw SQL to stay database-agnostic. For high-volume production use, `DATE_TRUNC` in a raw Prisma query would be more efficient.
- **Password hashing** — bcrypt with cost factor 12 (good balance of security and speed).
- **No refresh tokens** — kept simple with a 7-day JWT expiry for this assignment scope.
