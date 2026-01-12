# Domain Management API

A production-ready RESTful API for managing domain registrations, users, and automated expiry alerts.

![Node.js](https://img.shields.io/badge/Node.js-20+-green)
![Express](https://img.shields.io/badge/Express-5.x-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-7+-green)
![License](https://img.shields.io/badge/License-ISC-yellow)

## Features

- **RESTful API Design** - Clean JSON API following REST conventions
- **Authentication & Authorization** - JWT with HTTP-only cookies, role-based access (Admin/User)
- **Input Validation** - Zod schemas with detailed error messages
- **Rate Limiting** - Brute-force protection on auth endpoints
- **API Documentation** - Interactive Swagger/OpenAPI docs
- **Domain Management** - Full CRUD, WHOIS lookup, bulk import/export
- **Automated Alerts** - Cron-based expiry notifications via Email (Resend) & SMS (Twilio)
- **Security** - Helmet.js, CORS, secure cookies
- **Logging** - Structured JSON logs with Winston
- **Testing** - Jest + Supertest
- **Docker Ready** - Dockerfile + docker-compose included

## Role-Based Access

| Role  | Company    | Access                                      |
| ----- | ---------- | ------------------------------------------- |
| Admin | None       | Full access to all companies and domains    |
| User  | Required   | Access only to their company's domains      |

- **Admins** have no company association and can manage everything
- **Users** belong to a company and can only see/manage their company's domains
- **Alerts**: Admins receive alerts for ALL domains, Users receive alerts for their company only

## Tech Stack

| Category         | Technology              |
| ---------------- | ----------------------- |
| Runtime          | Node.js 20+             |
| Framework        | Express 5               |
| Database         | MongoDB + Mongoose      |
| Auth             | JWT (HTTP-only cookies) |
| Validation       | Zod                     |
| Documentation    | Swagger/OpenAPI         |
| Logging          | Winston                 |
| Testing          | Jest + Supertest        |
| Containerization | Docker                  |

## Quick Start

### Prerequisites

- Node.js 20+
- MongoDB 7+ (local or Atlas)

### Installation

```bash
# Clone and install
git clone <your-repo-url>
cd backend
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Start development server
npm run dev
```

### Using Docker

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop
docker-compose down
```

## API Documentation

**Swagger UI**: http://localhost:3000/api-docs

**OpenAPI Spec**: http://localhost:3000/api-docs.json

## API Endpoints

### Authentication

| Method | Endpoint                    | Description       |
| ------ | --------------------------- | ----------------- |
| POST   | `/api/auth/register`        | Register new user |
| POST   | `/api/auth/login`           | Login             |
| POST   | `/api/auth/logout`          | Logout            |
| GET    | `/api/auth/me`              | Get current user  |
| PUT    | `/api/auth/me`              | Update profile    |
| PUT    | `/api/auth/change-password` | Change password   |

### Domains

| Method | Endpoint             | Description                             |
| ------ | -------------------- | --------------------------------------- |
| GET    | `/api/domains`       | List domains (with pagination, filters) |
| GET    | `/api/domains/stats` | Domain statistics                       |
| GET    | `/api/domains/:id`   | Get domain by ID                        |
| POST   | `/api/domains`       | Create domain                           |
| PUT    | `/api/domains/:id`   | Update domain                           |
| DELETE | `/api/domains/:id`   | Delete domain                           |
| POST   | `/api/domains/whois` | WHOIS lookup                            |

### Admin (requires admin role)

| Method | Endpoint                    | Description                    |
| ------ | --------------------------- | ------------------------------ |
| GET    | `/api/admin/stats`          | Dashboard statistics           |
| GET    | `/api/admin/companies`      | List companies                 |
| POST   | `/api/admin/companies`      | Create company                 |
| PUT    | `/api/admin/companies/:id`  | Update company                 |
| DELETE | `/api/admin/companies/:id`  | Delete company                 |
| GET    | `/api/admin/users`          | List users                     |
| POST   | `/api/admin/users`          | Create user (requires company) |
| PUT    | `/api/admin/users/:id`      | Update user                    |
| DELETE | `/api/admin/users/:id`      | Delete user                    |
| POST   | `/api/admin/admins`         | Create admin (no company)      |
| POST   | `/api/admin/domains/import` | Bulk import (Excel)            |
| GET    | `/api/admin/domains/export` | Export to Excel                |

### Health

| Method | Endpoint  | Description  |
| ------ | --------- | ------------ |
| GET    | `/health` | Health check |
| GET    | `/`       | API info     |

## Project Structure

```
src/
├── config/
│   ├── db.js              # MongoDB connection
│   ├── logger.js          # Winston logger
│   └── swagger.js         # OpenAPI config
├── controllers/
│   ├── admin.controller.js
│   ├── auth.controller.js
│   ├── domain.controller.js
│   ├── export.controller.js
│   └── upload.controller.js
├── cron/
│   └── alertCron.js       # Scheduled notifications
├── middleware/
│   ├── auth.middleware.js
│   ├── error.middleware.js
│   ├── rateLimiter.middleware.js
│   ├── upload.middleware.js
│   └── validate.middleware.js
├── models/
│   ├── company.model.js
│   ├── domain.model.js
│   └── user.model.js
├── routes/
│   ├── admin.routes.js
│   ├── auth.routes.js
│   └── domain.routes.js
├── services/
│   ├── email.service.js
│   ├── sms.service.js
│   └── whois.service.js
├── utils/
│   ├── ApiError.js
│   ├── ApiResponse.js
│   ├── AsyncHandler.js
│   └── token.js
├── validators/
│   └── schemas.js         # Zod schemas
├── app.js
└── index.js

tests/
├── unit/
│   ├── schemas.test.js
│   ├── token.test.js
│   ├── utils.test.js
│   └── validate.middleware.test.js
├── integration/
│   └── auth.test.js
└── setup.js
```

## Scripts

```bash
npm run dev          # Development with hot-reload
npm start            # Production
npm test             # Run tests
npm run seed         # Seed database with test data
npm run lint         # Check formatting
npm run lint:fix     # Fix formatting
```

## Environment Variables

| Variable         | Description                   | Required |
| ---------------- | ----------------------------- | -------- |
| `PORT`           | Server port (default: 3000)   | No       |
| `NODE_ENV`       | Environment                   | Yes      |
| `MONGODB_URI`    | MongoDB connection string     | Yes      |
| `JWT_SECRET`     | JWT signing secret            | Yes      |
| `JWT_EXPIRE`     | Token expiration (e.g., "7d") | Yes      |
| `CORS_ORIGIN`    | Allowed CORS origin           | Yes      |
| `WHOIS_API_KEY`  | WhoisXML API key              | No       |
| `RESEND_API_KEY` | Resend email API key          | No       |
| `TWILIO_*`       | Twilio credentials            | No       |

## Security Features

- **Password Hashing** - bcrypt with salt rounds
- **JWT in HTTP-only Cookies** - Prevents XSS token theft
- **Rate Limiting** - 5 login attempts / 15 min
- **Input Validation** - All inputs validated with Zod
- **Helmet.js** - Security headers
- **CORS** - Configurable allowed origins

## Testing

```bash
npm test
```

### Test Credentials (after seeding)

```
Admin: admin@test.com / password123
User:  john@acme.com / password123
User:  jane@techstart.io / password123
```

## Deployment

### Docker (Recommended)

```bash
docker-compose up -d --build
```

### Manual

```bash
npm ci --only=production
npm start
```

### Environment

Set `NODE_ENV=production` and use a strong `JWT_SECRET`.

## License

ISC

## Author

**Kushagra Pansari**
