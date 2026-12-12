export const PERMISSIONS = {
  DASHBOARD_READ: "dashboard.read",

  CUSTOMER_READ: "customer.read",
  CUSTOMER_CREATE: "customer.create",
  CUSTOMER_UPDATE: "customer.update",
  CUSTOMER_DELETE: "customer.delete",

  ORDER_READ: "order.read",
  ORDER_CREATE: "order.create",
  ORDER_UPDATE: "order.update",
  ORDER_DELETE: "order.delete",

  OFFER_READ: "offer.read",
  OFFER_MANAGE: "offer.manage",

  REPORT_READ: "report.read",

  TEAM_READ: "team.read",
  TEAM_MANAGE: "team.manage",
  TEAM_ROLE_UPDATE: "team.role.update",
  TEAM_STATUS_UPDATE: "team.status.update",

  BUSINESS_SETTINGS: "business.settings",
} as const;

export type Permission =
  typeof PERMISSIONS[keyof typeof PERMISSIONS];

// export const ROLE_PERMISSIONS: Record<
//   BusinessRole,
//   Permission[]
// > = {
//   [BusinessRole.OWNER]: Object.values(PERMISSIONS),

//   [BusinessRole.MANAGER]: [
//     PERMISSIONS.DASHBOARD_READ,

//     PERMISSIONS.CUSTOMER_READ,
//     PERMISSIONS.CUSTOMER_CREATE,
//     PERMISSIONS.CUSTOMER_UPDATE,

//     PERMISSIONS.ORDER_READ,
//     PERMISSIONS.ORDER_CREATE,
//     PERMISSIONS.ORDER_UPDATE,

//     PERMISSIONS.OFFER_READ,
//     PERMISSIONS.OFFER_MANAGE,

//     PERMISSIONS.REPORT_READ,

//     PERMISSIONS.TEAM_READ,
//     PERMISSIONS.TEAM_STATUS_UPDATE,
//   ],

//   [BusinessRole.STAFF]: [
//     PERMISSIONS.DASHBOARD_READ,

//     PERMISSIONS.CUSTOMER_READ,

//     PERMISSIONS.ORDER_READ,
//     PERMISSIONS.ORDER_CREATE,
//     PERMISSIONS.ORDER_UPDATE,
//   ],
//};