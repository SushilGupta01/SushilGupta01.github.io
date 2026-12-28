/**
 * AlumniHub's API, transcribed from backend/src/routes. `who` is the check the server makes:
 *   anyone     no sign-in
 *   member     any signed-in account
 *   alumnus    needs an alumni profile, which staff accounts do not have
 *   directory  a verified alumnus, or staff
 *   admin      a staff permission held by Admin and Super Admin
 *   super      Super Admin only
 *   provider   Razorpay's signed webhook, no person at all
 */
export type Who = "anyone" | "member" | "alumnus" | "directory" | "admin" | "super" | "provider";
export type Role = "Visitor" | "Alumnus" | "Admin" | "Super Admin";

export interface Route {
  method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  path: string;
  who: Who;
}

const r = (method: Route["method"], path: string, who: Who): Route => ({ method, path, who });

export const routeGroups: { name: string; routes: Route[] }[] = [
  {
    name: "Sign-in",
    routes: [
      r("POST", "/auth/register", "anyone"),
      r("POST", "/auth/login", "anyone"),
      r("POST", "/auth/logout", "anyone"),
      r("POST", "/auth/refresh", "member"),
      r("GET", "/auth/me", "member"),
    ],
  },
  {
    name: "Reference lists",
    routes: [
      r("GET", "/reference/programs", "anyone"),
      r("GET", "/reference/departments", "anyone"),
      r("GET", "/reference/skills", "anyone"),
    ],
  },
  {
    name: "Events",
    routes: [
      r("GET", "/events", "anyone"),
      r("GET", "/events/:id", "anyone"),
      r("POST", "/events/:id/rsvp", "member"),
      r("DELETE", "/events/:id/rsvp", "member"),
      r("GET", "/events/:id/me", "member"),
    ],
  },
  {
    name: "Donations",
    routes: [
      r("GET", "/donations/campaigns", "anyone"),
      r("GET", "/donations/campaigns/:slug", "anyone"),
      r("POST", "/donations/campaigns/:id/intents", "member"),
      r("GET", "/donations/me", "member"),
    ],
  },
  {
    name: "Payments",
    routes: [
      r("GET", "/payments/availability", "anyone"),
      r("POST", "/payments/orders", "member"),
      r("GET", "/payments/orders/:id", "member"),
      r("POST", "/payments/mock/:id/capture", "member"),
      r("POST", "/payments/checkout/verify", "member"),
      r("POST", "/payments/webhooks/razorpay", "provider"),
    ],
  },
  {
    name: "My profile",
    routes: [
      r("GET", "/alumni/profile", "alumnus"),
      r("PATCH", "/alumni/profile", "alumnus"),
      r("POST", "/alumni/profile/avatar", "alumnus"),
      r("GET", "/alumni/timeline", "alumnus"),
      r("POST", "/alumni/timeline/:kind", "alumnus"),
      r("PATCH", "/alumni/timeline/:kind/:id", "alumnus"),
      r("DELETE", "/alumni/timeline/:kind/:id", "alumnus"),
    ],
  },
  {
    name: "Directory",
    routes: [
      r("GET", "/directory", "directory"),
      r("GET", "/directory/filters", "directory"),
      r("GET", "/directory/:id", "directory"),
    ],
  },
  {
    name: "Notifications",
    routes: [
      r("GET", "/notifications", "member"),
      r("GET", "/notifications/unread-count", "member"),
      r("PATCH", "/notifications/read-all", "member"),
      r("PATCH", "/notifications/:id/read", "member"),
    ],
  },
  {
    name: "Run events",
    routes: [
      r("GET", "/admin/events", "admin"),
      r("POST", "/admin/events", "admin"),
      r("PATCH", "/admin/events/:id", "admin"),
      r("PATCH", "/admin/events/:id/status", "admin"),
    ],
  },
  {
    name: "Run donations",
    routes: [
      r("GET", "/admin/donations/summary", "admin"),
      r("GET", "/admin/donations/campaigns", "admin"),
      r("POST", "/admin/donations/campaigns", "admin"),
      r("PATCH", "/admin/donations/campaigns/:id", "admin"),
      r("PATCH", "/admin/donations/campaigns/:id/status", "admin"),
      r("GET", "/admin/donations/donors", "admin"),
      r("GET", "/admin/donations/ledger", "admin"),
      r("POST", "/admin/donations/offline", "admin"),
    ],
  },
  {
    name: "Verify alumni",
    routes: [
      r("GET", "/admin/review", "admin"),
      r("GET", "/admin/review/summary", "admin"),
      r("GET", "/admin/review/:id", "admin"),
      r("PATCH", "/admin/review/:id", "admin"),
    ],
  },
  {
    name: "Accounts",
    routes: [
      r("GET", "/admin/access/summary", "super"),
      r("GET", "/admin/access/users", "super"),
      r("GET", "/admin/access/users/:id", "super"),
      r("PATCH", "/admin/access/users/:id/status", "super"),
      r("PUT", "/admin/access/users/:id/admin-role", "super"),
      r("DELETE", "/admin/access/users/:id/admin-role", "super"),
      r("POST", "/admin/access/users/:id/revoke-sessions", "super"),
    ],
  },
  {
    name: "Reports and health",
    routes: [
      r("GET", "/analytics/me", "member"),
      r("GET", "/admin/analytics", "admin"),
      r("GET", "/admin/audit", "admin"),
      r("GET", "/health/live", "anyone"),
      r("GET", "/health/ready", "anyone"),
      r("GET", "/health/metrics", "anyone"),
    ],
  },
];

const allowed: Record<Role, Who[]> = {
  Visitor: ["anyone"],
  Alumnus: ["anyone", "member", "alumnus", "directory"],
  Admin: ["anyone", "member", "directory", "admin"],
  "Super Admin": ["anyone", "member", "directory", "admin", "super"],
};

export const roles = Object.keys(allowed) as Role[];
export const can = (role: Role, route: Route) => allowed[role].includes(route.who);

export const allRoutes = routeGroups.flatMap((group) => group.routes);
export const countFor = (role: Role) => allRoutes.filter((route) => can(role, route)).length;
