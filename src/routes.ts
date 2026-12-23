import { createElement } from "react";
import { LazyPage } from "@adminui-dev/antd-layout";
import { createBrowserRouter, Navigate, redirect, type RouteObject } from "react-router";
import { useAuth } from "@/auth/AuthContext";
import { extractRouteHandleMap, getFirstAccessibleRoute, type RouteHandle } from "@/auth/routeAccess";

const DashboardLayout = LazyPage(() => import("./layouts"));
const LoginPage = LazyPage(() => import("./pages/login"));
const RegisterPage = LazyPage(() => import("./pages/register"));
const ForbiddenPage = LazyPage(() => import("./pages/403"));
const NotFoundPage = LazyPage(() => import("./pages/404"));
const WelcomePage = LazyPage(() => import("./pages/welcome"));
const ConsoleMessagesPage = LazyPage(() => import("./pages/console/messages"));
const ConsoleLogsPage = LazyPage(() => import("./pages/console/logs"));
const ConsoleSmsPage = LazyPage(() => import("./pages/console/sms"));
const ConsoleOrdersPage = LazyPage(() => import("./pages/console/orders"));
const ConsolePaymentsPage = LazyPage(() => import("./pages/console/payments"));
const SalesProductsPage = LazyPage(() => import("./pages/sales/products"));
const SalesCampaignsPage = LazyPage(() => import("./pages/sales/campaigns"));
const SalesAdsPage = LazyPage(() => import("./pages/sales/ads"));
const SystemAdvancedPage = LazyPage(() => import("./pages/system/advanced"));
const SystemUsersPage = LazyPage(() => import("./pages/system/users"));
const SystemRolesPage = LazyPage(() => import("./pages/system/roles"));
const SystemDepartmentsPage = LazyPage(() => import("./pages/system/departments"));

function DashboardIndexRedirect() {
  const { user } = useAuth();
  return createElement(Navigate, {
    to: getFirstAccessibleRoute(routeHandleMap, user),
    replace: true,
  });
}

/**
 * Global router configuration with RBAC permission handles on routes.
 */
export const routeObjects: RouteObject[] = [
  {
    path: "/",
    Component: DashboardLayout,
    handle: { requiresAuth: true } satisfies RouteHandle,
    children: [
      { index: true, Component: DashboardIndexRedirect },
      {
        path: "welcome",
        Component: WelcomePage,
        handle: { requiresAuth: true, permission: "welcome" } satisfies RouteHandle,
      },
      {
        path: "console",
        children: [
          { index: true, loader: () => redirect("/console/messages") },
          {
            path: "messages",
            Component: ConsoleMessagesPage,
            handle: { requiresAuth: true, permission: "console:messages" } satisfies RouteHandle,
          },
          {
            path: "logs",
            Component: ConsoleLogsPage,
            handle: { requiresAuth: true, permission: "console:logs" } satisfies RouteHandle,
          },
          {
            path: "sms",
            Component: ConsoleSmsPage,
            handle: { requiresAuth: true, permission: "console:sms" } satisfies RouteHandle,
          },
          {
            path: "orders",
            Component: ConsoleOrdersPage,
            handle: { requiresAuth: true, permission: "console:orders" } satisfies RouteHandle,
          },
          {
            path: "payments",
            Component: ConsolePaymentsPage,
            handle: { requiresAuth: true, permission: "console:payments" } satisfies RouteHandle,
          },
        ],
      },
      {
        path: "sales",
        children: [
          { index: true, loader: () => redirect("/sales/products") },
          {
            path: "products",
            Component: SalesProductsPage,
            handle: { requiresAuth: true, permission: "sales:products" } satisfies RouteHandle,
          },
          {
            path: "campaigns",
            Component: SalesCampaignsPage,
            handle: { requiresAuth: true, permission: "sales:campaigns" } satisfies RouteHandle,
          },
          {
            path: "ads",
            Component: SalesAdsPage,
            handle: { requiresAuth: true, permission: "sales:ads" } satisfies RouteHandle,
          },
        ],
      },
      {
        path: "system",
        children: [
          { index: true, loader: () => redirect("/system/advanced") },
          {
            path: "advanced",
            Component: SystemAdvancedPage,
            handle: { requiresAuth: true, permission: "system:advanced" } satisfies RouteHandle,
          },
          {
            path: "users",
            Component: SystemUsersPage,
            handle: {
              requiresAuth: true,
              permission: "system:users",
              superAdminOnly: true,
            } satisfies RouteHandle,
          },
          {
            path: "roles",
            Component: SystemRolesPage,
            handle: {
              requiresAuth: true,
              permission: "system:roles",
              superAdminOnly: true,
            } satisfies RouteHandle,
          },
          {
            path: "departments",
            Component: SystemDepartmentsPage,
            handle: { requiresAuth: true, permission: "system:departments" } satisfies RouteHandle,
          },
        ],
      },
    ],
  },
  {
    path: "/login",
    Component: LoginPage,
    handle: { requiresAuth: false } satisfies RouteHandle,
  },
  {
    path: "/register",
    Component: RegisterPage,
    handle: { requiresAuth: false } satisfies RouteHandle,
  },
  {
    path: "/403",
    Component: ForbiddenPage,
    handle: { requiresAuth: false } satisfies RouteHandle,
  },
  {
    path: "*",
    Component: NotFoundPage,
    handle: { requiresAuth: false } satisfies RouteHandle,
  },
];

export const routeHandleMap = extractRouteHandleMap(routeObjects);

const routers = createBrowserRouter(routeObjects);

export { routers };
