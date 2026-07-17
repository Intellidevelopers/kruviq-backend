export const Roles = {
  SUPER_ADMIN: "super_admin",
  BUSINESS_OWNER: "business_owner",
  CUSTOMER: "customer"
} as const;

export const Permissions = {
  MANAGE_PLATFORM: "platform:manage",
  MANAGE_STORE: "store:manage",
  READ_DASHBOARD: "dashboard:read",
  MANAGE_PRODUCTS: "products:manage",
  MANAGE_ORDERS: "orders:manage",
  MANAGE_CUSTOMERS: "customers:manage",
  MANAGE_SETTINGS: "settings:manage"
} as const;

export const rolePermissions: Record<string, string[]> = {
  [Roles.SUPER_ADMIN]: Object.values(Permissions),
  [Roles.BUSINESS_OWNER]: [
    Permissions.MANAGE_STORE,
    Permissions.READ_DASHBOARD,
    Permissions.MANAGE_PRODUCTS,
    Permissions.MANAGE_ORDERS,
    Permissions.MANAGE_CUSTOMERS,
    Permissions.MANAGE_SETTINGS
  ],
  [Roles.CUSTOMER]: []
};
