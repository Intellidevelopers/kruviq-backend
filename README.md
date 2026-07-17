# kruviq SaaS Backend

Production-oriented Node.js, Express, TypeScript, MongoDB, Redis, BullMQ backend using a modular monolith layout.

## Features

- Versioned REST API: `/api/v1` and `/api/v2`
- Multi-tenant subdomain and custom-domain resolution
- JWT access tokens, rotating refresh-token sessions, secure cookies
- RBAC and permission guards for super admins, business owners, and customers
- Store onboarding gate: dashboard is blocked until store setup and first product creation
- Product limits by subscription plan
- MongoDB models with tenant-aware indexes
- Redis, BullMQ queues, Winston logging, Helmet, CORS, compression, rate limiting
- Master Postman collection at `docs/kruviq-backend.postman_collection.json`
- Health checks at `/health`, `/health/database`, `/health/redis`
- PM2 and NGINX production config

## Run Locally

Install and start MongoDB on your machine, then configure `.env` with your database and Redis connection strings:

```bash
cp .env.example .env
npm install
npm run dev
```

Default local services:

```bash
MONGODB_URI=mongodb://localhost:27017/kruviq
REDIS_URL=redis://localhost:6379
```

To use a hosted Redis instance instead of local Redis, replace `REDIS_URL` with the provider URL:

```bash
REDIS_URL=rediss://default:password@host:port
```

## Run In Production

Build the TypeScript output and run the compiled server with Node:

```bash
npm install --omit=dev
npm run build
npm start
```

Or run with PM2:

```bash
npm run build
npm run pm2:start
```

## API Documentation

Import `docs/kruviq-backend.postman_collection.json` into Postman. The collection is named `kruviq-backend` and includes variables for `baseUrl`, `apiVersion`, `accessToken`, `storeId`, `productId`, `orderId`, and other reusable IDs.

## Architecture

The application is a modular monolith. Shared infrastructure lives under `src/common`, `src/config`, `src/database`, `src/middleware`, `src/jobs`, and `src/services`. Business capabilities live under `src/modules`, with auth, stores, products, orders, users, and health implemented as first-class modules. Additional bounded contexts are exposed through typed, tenant-aware generic CRUD modules so teams can evolve them independently without changing the API assembly.
