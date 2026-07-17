import fs from "node:fs";
import path from "node:path";

const collection = {
  info: {
    name: "kruviq-backend",
    description:
      "Master Postman collection for the Kruviq multi-tenant SaaS backend. Covers authentication, users, stores, products, orders, categories, customers, inventory, analytics, subscriptions, discounts, themes, notifications, reports, payments, domains, search, uploads, settings, dashboard, admin, emails, and health checks.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  variable: [
    { key: "baseUrl", value: "http://localhost:5000" },
    { key: "apiVersion", value: "v1" },
    { key: "accessToken", value: "" },
    { key: "storeId", value: "000000000000000000000001" },
    { key: "productId", value: "000000000000000000000002" },
    { key: "orderId", value: "000000000000000000000003" },
    { key: "resourceId", value: "000000000000000000000004" },
    { key: "customDomain", value: "demo-store.com" },
    { key: "subdomain", value: "demo-store" }
  ],
  auth: {
    type: "bearer",
    bearer: [{ key: "token", value: "{{accessToken}}", type: "string" }]
  },
  event: [
    {
      listen: "prerequest",
      script: {
        type: "text/javascript",
        exec: [
          "pm.request.headers.upsert({ key: 'Accept', value: 'application/json' });",
          "if (!pm.request.headers.has('Content-Type') && pm.request.body && pm.request.body.mode === 'raw') {",
          "  pm.request.headers.upsert({ key: 'Content-Type', value: 'application/json' });",
          "}"
        ]
      }
    },
    {
      listen: "test",
      script: {
        type: "text/javascript",
        exec: [
          "pm.test('Response is JSON when body is present', function () {",
          "  if (pm.response.text()) pm.response.to.have.header('Content-Type');",
          "});"
        ]
      }
    }
  ],
  item: []
};

function url(pathname, query = []) {
  const segments = pathname.replace(/^\/+/, "").split("/").filter(Boolean);
  return {
    raw: `{{baseUrl}}/${segments.join("/")}${query.length ? `?${query.map((q) => `${q.key}=${q.value}`).join("&")}` : ""}`,
    host: ["{{baseUrl}}"],
    path: segments,
    query
  };
}

function apiUrl(modulePath, query = []) {
  return url(`/api/{{apiVersion}}${modulePath}`, query);
}

function rawBody(body) {
  return {
    mode: "raw",
    raw: JSON.stringify(body, null, 2),
    options: { raw: { language: "json" } }
  };
}

function formDataBody(fields) {
  return {
    mode: "formdata",
    formdata: fields
  };
}

function request(name, method, pathname, { description, body, query, auth = "bearer", headers = [], testScript = [] } = {}) {
  const item = {
    name,
    request: {
      method,
      header: headers,
      description,
      url: pathname.startsWith("/api/") || pathname.startsWith("/health") ? url(pathname, query ?? []) : apiUrl(pathname, query ?? [])
    },
    response: []
  };

  if (auth === "none") {
    item.request.auth = { type: "noauth" };
  }

  if (body) {
    item.request.body = body.mode ? body : rawBody(body);
  }

  if (testScript.length > 0) {
    item.event = item.event || [];
    item.event.push({
      listen: "test",
      script: {
        type: "text/javascript",
        exec: testScript
      }
    });
  }

  return item;
}

function folder(name, description, items) {
  return { name, description, item: items };
}

function crudFolder({ name, path: modulePath, description, createBody, updateBody, extra = [] }) {
  return folder(name, description, [
    request(`List ${name}`, "GET", modulePath, {
      description: `Paginated list endpoint for ${name}. Supports tenant isolation through the authenticated business owner and optional search/status filters where implemented.`,
      query: [
        { key: "page", value: "1", description: "Page number." },
        { key: "limit", value: "20", description: "Items per page, capped at 100." },
        { key: "search", value: "", disabled: true, description: "Optional search term for searchable modules." },
        { key: "status", value: "", disabled: true, description: "Optional status filter." }
      ]
    }),
    request(`Create ${name}`, "POST", modulePath, {
      description: `Creates a ${name} resource scoped to the current store. Include storeId when the token is not scoped to one store.`,
      body: createBody,
      testScript: [
        `pm.test('${name} created', function () { pm.response.to.have.status(200); });`,
        "const jsonData = pm.response.json();",
        "if (jsonData.data?._id) { pm.collectionVariables.set('resourceId', jsonData.data._id); }"
      ]
    }),
    request(`Update ${name}`, "PATCH", `${modulePath}/{{resourceId}}`, {
      description: `Partially updates a ${name} resource. Replace resourceId with the target document id.`,
      body: updateBody
    }),
    request(`Delete ${name}`, "DELETE", `${modulePath}/{{resourceId}}`, {
      description: `Deletes a ${name} resource scoped to the authenticated owner/store.`
    }),
    ...extra
  ]);
}

collection.item.push(
  folder("Auth", "Authentication, session management, cookie auth, access tokens, and refresh-token rotation.", [
    request("Signup Business Owner", "POST", "/auth/signup", {
      auth: "none",
      description: "Creates a business owner account, stores a hashed password, queues email verification OTP, and returns an access token plus secure cookies.",
      body: {
        name: "Demo Owner",
        email: "owner@example.com",
        password: "Password123!",
        phone: "+2348012345678"
      },
      testScript: [
        "pm.test('Signup successful', function () { pm.response.to.have.status(200); });",
        "const jsonData = pm.response.json();",
        "if (jsonData.data?.accessToken) { pm.collectionVariables.set('accessToken', jsonData.data.accessToken); }"
      ]
    }),
    request("Login", "POST", "/auth/login", {
      auth: "none",
      description: "Authenticates an existing account and creates a refresh-token session.",
      body: { email: "owner@example.com", password: "Password123!" },
      testScript: [
        "pm.test('Login successful', function () { pm.response.to.have.status(200); });",
        "const jsonData = pm.response.json();",
        "if (jsonData.data?.accessToken) { pm.collectionVariables.set('accessToken', jsonData.data.accessToken); }"
      ]
    }),
    request("Refresh Token", "POST", "/auth/refresh", {
      auth: "none",
      description: "Rotates the refresh token using the refreshToken cookie and returns a new access token.",
      testScript: [
        "pm.test('Refresh token successful', function () { pm.response.to.have.status(200); });",
        "const jsonData = pm.response.json();",
        "if (jsonData.data?.accessToken) { pm.collectionVariables.set('accessToken', jsonData.data.accessToken); }"
      ]
    }),
    request("Logout", "POST", "/auth/logout", {
      description: "Revokes the current session and clears auth cookies."
    }),
    request("Verify Email", "POST", "/auth/verify-email", {
      auth: "none",
      description: "Verifies an email address using an OTP.",
      body: {
        email: "owner@example.com",
        otp: "123456"
      }
    }),
    request("Resend OTP", "POST", "/auth/resend-otp", {
      auth: "none",
      description: "Resends an email verification OTP.",
      body: {
        email: "owner@example.com"
      }
    }),
    request("Forgot Password", "POST", "/auth/forgot-password", {
      auth: "none",
      description: "Sends a password reset token to the user's email if the email exists.",
      body: {
        email: "owner@example.com"
      }
    }),
    request("Reset Password", "POST", "/auth/reset-password", {
      auth: "none",
      description: "Resets the user's password using a valid reset token.",
      body: {
        token: "replace-with-reset-token",
        password: "NewPassword123!"
      }
    })
  ]),
  folder("Users", "Authenticated user profile and password-management endpoints.", [
    request("Get Current User", "GET", "/users/me", { description: "Returns the authenticated user's profile." }),
    request("Update Current User", "PATCH", "/users/me", {
      description: "Updates profile fields for the authenticated user.",
      body: { name: "Demo Owner Updated", phone: "+2348099999999" }
    }),
    request("Change Password", "POST", "/users/change-password", {
      description: "Changes password after validating the current password and revokes existing sessions.",
      body: { currentPassword: "Password123!", nextPassword: "Password456!" }
    })
  ]),
  folder("Stores", "Store setup, onboarding gate, subdomain reservation, and custom domain verification bootstrap.", [
    request("Create Store", "POST", "/stores", {
      description: "Creates a tenant store (subdomain is not set yet - user will set it in domain setup step).",
      body: {
        name: "Demo Store",
        logo: "https://example.com/logo.png",
        banner: "https://example.com/banner.png",
        description: "A complete demo store for testing the Kruviq backend API.",
        category: "Fashion",
        phoneNumber: "+2348012345678",
        whatsappNumber: "+2348012345678",
        address: "15 Commerce Avenue, Lagos"
      },
      testScript: [
        "pm.test('Store created', function () { pm.response.to.have.status(200); });",
        "const jsonData = pm.response.json();",
        "if (jsonData.data?._id) { pm.collectionVariables.set('storeId', jsonData.data._id); }"
      ]
    }),
    request("Setup Domain", "POST", "/stores/{{storeId}}/setup-domain", {
      description: "Sets the preferred subdomain for the store (e.g., 'demo-store' becomes 'demo-store.kruviq.com').",
      body: { subdomain: "demo-store" },
      testScript: [
        "pm.test('Domain setup completed', function () { pm.response.to.have.status(200); });",
        "const jsonData = pm.response.json();",
        "if (jsonData.data?.subdomain) { pm.collectionVariables.set('subdomain', jsonData.data.subdomain); }"
      ]
    }),
    request("Update Store", "PATCH", "/stores/{{storeId}}", {
      description: "Updates store profile, media, category, contact, or address details.",
      body: { description: "Updated production-ready storefront description.", category: "Beauty" }
    }),
    request("Add Custom Domain", "POST", "/stores/{{storeId}}/domains", {
      description: "Adds a premium/custom domain and returns DNS verification data.",
      body: { hostname: "{{customDomain}}" }
    }),
    request("Dashboard Gate", "GET", "/stores/{{storeId}}/dashboard-gate", {
      description: "Checks whether onboarding is complete. Dashboard remains blocked until store setup, domain setup, and first product creation are complete."
    })
  ]),
  folder("Products", "Product catalog, variants, media, inventory quantities, duplication, featured products, and subscription-limit enforcement.", [
    request("List Products", "GET", "/products", {
      description: "Lists products owned by the authenticated business owner.",
      query: [
        { key: "page", value: "1" },
        { key: "limit", value: "20" }
      ]
    }),
    request("Create Product", "POST", "/products", {
      description: "Creates a product and enforces subscription product limits. First product activates the dashboard gate.",
      body: {
        storeId: "{{storeId}}",
        name: "Classic Shirt",
        description: "Premium cotton shirt with multiple sizes and colors.",
        images: ["https://example.com/products/shirt.jpg"],
        quantity: 50,
        availability: "in_stock",
        price: 12500,
        discount: { kind: "percentage", value: 10 },
        sizes: ["S", "M", "L"],
        colors: ["black", "white"],
        featured: true
      },
      testScript: [
        "pm.test('Product created', function () { pm.response.to.have.status(200); });",
        "const jsonData = pm.response.json();",
        "if (jsonData.data?._id) { pm.collectionVariables.set('productId', jsonData.data._id); }"
      ]
    }),
    request("Duplicate Product", "POST", "/products/{{productId}}/duplicate", {
      description: "Duplicates an existing product for the same store owner and applies subscription-limit checks."
    }),
    request("Update Product", "PATCH", "/products/{{productId}}", {
      description: "Partially updates a product.",
      body: { price: 11500, featured: false }
    }),
    request("Delete Product", "DELETE", "/products/{{productId}}", {
      description: "Deletes a product scoped to the authenticated owner/store."
    })
  ]),
  folder("Orders", "Order creation, status management, filtering, pagination, and server-calculated totals.", [
    request("List Orders", "GET", "/orders", {
      description: "Lists orders with optional status filtering.",
      query: [
        { key: "page", value: "1" },
        { key: "limit", value: "20" },
        { key: "status", value: "pending", disabled: true }
      ]
    }),
    request("Create Order", "POST", "/orders", {
      description: "Creates an order and calculates total server-side from item quantity and unitPrice.",
      body: {
        storeId: "{{storeId}}",
        status: "pending",
        items: [{ productId: "{{productId}}", name: "Classic Shirt", quantity: 2, unitPrice: 12500 }],
        customer: {
          name: "Jane Customer",
          email: "jane@example.com",
          phone: "+2348011111111",
          address: "21 Market Road, Abuja"
        }
      },
      testScript: [
        "pm.test('Order created', function () { pm.response.to.have.status(200); });",
        "const jsonData = pm.response.json();",
        "if (jsonData.data?._id) { pm.collectionVariables.set('orderId', jsonData.data._id); }"
      ]
    }),
    request("Update Order", "PATCH", "/orders/{{orderId}}", {
      description: "Updates order status or customer/order metadata.",
      body: { status: "processing" }
    }),
    request("Delete Order", "DELETE", "/orders/{{orderId}}", {
      description: "Deletes an order scoped to the authenticated owner/store."
    })
  ])
);

const crudModules = [
  {
    name: "Categories",
    path: "/categories",
    description: "Product categorization, hierarchy, images, and active/archive lifecycle.",
    createBody: { storeId: "{{storeId}}", name: "Shirts", slug: "shirts", description: "All shirt products", image: "https://example.com/category.jpg", status: "active" },
    updateBody: { name: "Premium Shirts", status: "active" }
  },
  {
    name: "Customers",
    path: "/customers",
    description: "Customer records, contact details, customer status, and searchable customer history.",
    createBody: { storeId: "{{storeId}}", name: "Jane Customer", email: "jane@example.com", phone: "+2348011111111", address: "21 Market Road, Abuja", status: "active" },
    updateBody: { phone: "+2348022222222", status: "active" }
  },
  {
    name: "Inventory",
    path: "/inventory",
    description: "Product stock tracking, SKU records, low-stock thresholds, and reserved quantities.",
    createBody: { storeId: "{{storeId}}", productId: "{{productId}}", sku: "SHIRT-BLK-M", quantity: 50, lowStockThreshold: 5, reservedQuantity: 0, status: "in_stock" },
    updateBody: { quantity: 25, status: "in_stock" }
  },
  {
    name: "Analytics",
    path: "/analytics",
    description: "Store views, visitors, revenue, products sold, conversion rate, orders, and WhatsApp-click analytics.",
    createBody: { storeId: "{{storeId}}", metric: "visitors", value: 125, period: "daily", metadata: { source: "storefront" } },
    updateBody: { value: 140, metadata: { source: "storefront", campaign: "launch" } }
  },
  {
    name: "Subscriptions",
    path: "/subscriptions",
    description: "Plan records, plan status, renewal dates, and usage snapshots.",
    createBody: { storeId: "{{storeId}}", plan: "starter", status: "active", renewsAt: "2026-12-31T00:00:00.000Z", usage: { products: 30 } },
    updateBody: { plan: "business", usage: { products: 120 } }
  },
  {
    name: "Discounts",
    path: "/discounts",
    description: "Discount codes, fixed/percentage values, active windows, and archive lifecycle.",
    createBody: { storeId: "{{storeId}}", code: "LAUNCH10", kind: "percentage", value: 10, startsAt: "2026-07-16T00:00:00.000Z", endsAt: "2026-08-16T00:00:00.000Z", status: "active" },
    updateBody: { value: 15 }
  },
  {
    name: "Themes",
    path: "/themes",
    description: "Storefront theme settings, colors, font choices, and theme activation lifecycle.",
    createBody: { storeId: "{{storeId}}", name: "Modern Retail", primaryColor: "#111827", secondaryColor: "#14b8a6", fontFamily: "Inter", settings: { layout: "grid" }, status: "active" },
    updateBody: { primaryColor: "#0f172a", settings: { layout: "editorial" } }
  },
  {
    name: "Notifications",
    path: "/notifications",
    description: "Email and in-app notification records with read/archive lifecycle.",
    createBody: { storeId: "{{storeId}}", title: "Low stock", message: "Classic Shirt is almost out of stock.", channel: "in_app", status: "unread" },
    updateBody: { status: "read", readAt: "2026-07-16T10:00:00.000Z" }
  },
  {
    name: "Reports",
    path: "/reports",
    description: "Report job records for orders, customers, inventory, and analytics exports.",
    createBody: { storeId: "{{storeId}}", name: "July Orders", kind: "orders", status: "queued", filters: { from: "2026-07-01", to: "2026-07-31" } },
    updateBody: { status: "completed", fileUrl: "https://example.com/reports/july-orders.csv" }
  },
  {
    name: "Payments",
    path: "/payments",
    description: "Payment provider references, amount/currency records, and payment lifecycle states.",
    createBody: { storeId: "{{storeId}}", provider: "paystack", reference: "PSK_123456", amount: 25000, currency: "NGN", status: "pending" },
    updateBody: { status: "successful" }
  },
  {
    name: "Domains",
    path: "/domains",
    description: "Custom-domain records, DNS verification tokens, SSL status, and active/archive lifecycle.",
    createBody: { storeId: "{{storeId}}", hostname: "{{customDomain}}", verified: false, sslStatus: "pending", dnsVerificationToken: "dns-token-example", status: "active" },
    updateBody: { verified: true, sslStatus: "active" }
  },
  {
    name: "Settings",
    path: "/settings",
    description: "Store configuration grouped by key/value records. Values support JSON objects and secret flags.",
    createBody: { storeId: "{{storeId}}", key: "checkout", value: { requirePhone: true }, group: "checkout", isSecret: false },
    updateBody: { value: { requirePhone: true, allowGuestCheckout: true } }
  }
];

for (const mod of crudModules) {
  collection.item.push(crudFolder(mod));
}

collection.item.push(
  folder("Search", "Cross-resource search over products, orders, and customers.", [
    request("Search All Resources", "GET", "/search", {
      description: "Searches products, orders, and customers visible to the authenticated store owner.",
      query: [
        { key: "q", value: "shirt" },
        { key: "type", value: "all", description: "all | products | orders | customers" },
        { key: "limit", value: "20" }
      ]
    })
  ]),
  folder("Uploads", "Cloudinary-backed image upload endpoints for logos, banners, and product images.", [
    request("Upload Image", "POST", "/uploads/image", {
      description: "Uploads one image file to Cloudinary using multipart/form-data. Use key `file` for the image and optional `folder`.",
      body: formDataBody([
        { key: "folder", value: "kruviq/products", type: "text" },
        { key: "file", type: "file", src: [], description: "Select an image file." }
      ]),
      headers: []
    })
  ]),
  folder("Dashboard", "Business dashboard summary and onboarding-facing aggregate data.", [
    request("Get Dashboard Summary", "GET", "/dashboard", {
      description: "Returns revenue, visitors, orders, products, and customers for the authenticated owner/store."
    })
  ]),
  folder("Admin", "Super-admin platform-level operational endpoints.", [
    request("Platform Summary", "GET", "/admin", {
      description: "Returns platform-wide user, store, order, and revenue counts. Requires platform management permission."
    }),
    request("List Platform Stores", "GET", "/admin/stores", {
      description: "Lists all stores across the platform for super-admin operations.",
      query: [
        { key: "page", value: "1" },
        { key: "limit", value: "20" }
      ]
    })
  ]),
  folder("Emails", "Transactional email endpoints using Nodemailer.", [
    request("Send Transactional Email", "POST", "/emails/send", {
      description: "Sends a transactional email. Requires settings-management permission.",
      body: {
        to: "customer@example.com",
        subject: "Welcome to Kruviq",
        html: "<h1>Welcome</h1><p>Your store is ready.</p>"
      }
    })
  ]),
  folder("Health", "Public operational health checks for API, MongoDB, and Redis.", [
    request("API Health", "GET", "/health", { auth: "none", description: "Checks API process health.", query: [] }),
    request("Database Health", "GET", "/health/database", { auth: "none", description: "Checks MongoDB connection state.", query: [] }),
    request("Redis Health", "GET", "/health/redis", { auth: "none", description: "Checks Redis connectivity with PING.", query: [] }),
    request("Versioned API Health", "GET", "/health", { description: "Versioned health endpoint also available under `/api/{{apiVersion}}/health`.", query: [] })
  ])
);

const docsDir = path.join(process.cwd(), "docs");
fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(path.join(docsDir, "kruviq-backend.postman_collection.json"), `${JSON.stringify(collection, null, 2)}\n`);
console.log("Generated docs/kruviq-backend.postman_collection.json");
