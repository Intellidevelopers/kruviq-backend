
# Kruviq Backend API Flow Guide

This document explains the complete API flow from authentication to store setup, product management, publishing, and dashboard access.

## Overview

The Kruviq backend API follows a modular, tenant-aware architecture with JWT-based authentication. The key stages are:
1. **Authentication**: Sign up and log in to obtain access tokens
2. **Store Setup**: Create and configure your store
3. **Product Management**: Add, edit, and publish products
4. **Dashboard Access**: View store analytics and metrics

---

## 1. Authentication

### Base Path
`/api/v1/auth`

### Endpoints

#### 1.1 Sign Up
- **Method**: `POST`
- **Path**: `/signup`
- **Description**: Register a new user and receive access/refresh tokens
- **Validation**: Requires email, password, and name
- **Response**: 201 Created with access token and sets cookies for both tokens

**Example Request**:
```json
POST /api/v1/auth/signup
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "name": "John Doe"
}
```

**Example Response**:
```json
{
  "success": true,
  "message": "Signup successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "meta": null
}
```

#### 1.2 Log In
- **Method**: `POST`
- **Path**: `/login`
- **Description**: Authenticate an existing user
- **Validation**: Requires email and password
- **Response**: 200 OK with access token and sets cookies

**Example Request**:
```json
POST /api/v1/auth/login
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

#### 1.3 Refresh Token
- **Method**: `POST`
- **Path**: `/refresh`
- **Description**: Get a new access token using the refresh token cookie
- **Response**: 200 OK with new access token

#### 1.4 Log Out
- **Method**: `POST`
- **Path**: `/logout`
- **Description**: Invalidate the user's session and clear cookies
- **Requires Authentication**: Yes

---

## 2. Store Setup

### Base Path
`/api/v1/stores`
- All store endpoints require authentication and `MANAGE_STORE` permission

### Endpoints

#### 2.1 Create Store
- **Method**: `POST`
- **Path**: `/`
- **Description**: Create a new store for the authenticated user
- **Validation**: Requires store name and other details
- **Response**: 201 Created

**Example Request**:
```json
POST /api/v1/stores
{
  "name": "My Awesome Store",
  "description": "A great place to buy awesome products",
  "currency": "USD",
  "timezone": "America/New_York"
}
```

#### 2.2 Update Store
- **Method**: `PATCH`
- **Path**: `/:id`
- **Description**: Update store details
- **Requires**: Store ID in URL

#### 2.3 Add Domain
- **Method**: `POST`
- **Path**: `/:id/domains`
- **Description**: Add a custom domain to your store
- **Validation**: Requires hostname
- **Response**: 200 OK, starts domain verification

**Example Request**:
```json
POST /api/v1/stores/6696b5f9a3c8b2f1a2c3d4e5/domains
{
  "hostname": "shop.mydomain.com"
}
```

#### 2.4 Dashboard Gate
- **Method**: `GET`
- **Path**: `/:id/dashboard-gate`
- **Description**: Verify access to a store's dashboard
- **Response**: 200 OK with store details, grants dashboard access

---

## 3. Product Management

### Base Path
`/api/v1/products`
- All product endpoints require authentication and `MANAGE_PRODUCTS` permission
- Product limits are enforced based on subscription tier

### Endpoints

#### 3.1 List Products
- **Method**: `GET`
- **Path**: `/`
- **Query Params**: `page` (default 1), `limit` (default 20, max 100)
- **Description**: Get a paginated list of products for the user's stores

**Example Request**:
```
GET /api/v1/products?page=1&limit=20
```

#### 3.2 Create Product
- **Method**: `POST`
- **Path**: `/`
- **Description**: Create a new product
- **Validation**: Product schema validation
- **Response**: 201 Created

**Example Request**:
```json
POST /api/v1/products
{
  "name": "Premium Widget",
  "description": "High-quality widget for all your needs",
  "price": 29.99,
  "stock": 100,
  "category": "Widgets",
  "status": "draft" // or "published"
}
```

#### 3.3 Duplicate Product
- **Method**: `POST`
- **Path**: `/:id/duplicate`
- **Description**: Create a copy of an existing product

#### 3.4 Update Product
- **Method**: `PATCH`
- **Path**: `/:id`
- **Description**: Update product details, including status (publish/unpublish)
- **Requires**: Product ID in URL

**Publishing a Product**:
```json
PATCH /api/v1/products/6696b5f9a3c8b2f1a2c3d4e6
{
  "status": "published"
}
```

#### 3.5 Delete Product
- **Method**: `DELETE`
- **Path**: `/:id`
- **Description**: Delete a product

---

## 4. Dashboard Access

### Base Path
`/api/v1/dashboard`
- Requires authentication and `READ_DASHBOARD` permission

### Endpoints

#### 4.1 Dashboard Summary
- **Method**: `GET`
- **Path**: `/`
- **Description**: Get dashboard summary with key metrics and analytics
- **Response**: Summary data including sales, orders, products, etc.

---

## Key Concepts & Middleware

### Authentication Flow
1. User signs up or logs in
2. Server returns `accessToken` (short-lived) and `refreshToken` (long-lived) as HTTP-only cookies
3. Subsequent requests use `accessToken` in cookie or Authorization header
4. When `accessToken` expires, use `refreshToken` to get a new one
5. Logout invalidates the session and clears cookies

### Store Context
- Most tenant-aware endpoints require a store context
- Store context can be set via header or automatically determined from user's stores
- Middleware: [subscription.middleware.ts](file:///c:/dev/kruviq-backend/src/middleware/subscription.middleware.ts)

### Permissions
- Permissions are defined in [roles.ts](file:///c:/dev/kruviq-backend/src/constants/roles.ts)
- Middleware: [auth.middleware.ts](file:///c:/dev/kruviq-backend/src/middleware/auth.middleware.ts) handles authentication and authorization

### Subscription Limits
- Product limits and other features are enforced based on subscription tier
- Middleware: [subscription.middleware.ts](file:///c:/dev/kruviq-backend/src/middleware/subscription.middleware.ts)

---

## Complete User Flow Example

1. **Sign Up**: `POST /api/v1/auth/signup`
2. **Create Store**: `POST /api/v1/stores`
3. **Add Product**: `POST /api/v1/products` (status: draft)
4. **Publish Product**: `PATCH /api/v1/products/:id` (status: published)
5. **Access Dashboard**: `GET /api/v1/stores/:id/dashboard-gate`, then `GET /api/v1/dashboard`
