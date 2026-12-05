import { LazyPage } from "@adminui-dev/antd-layout";
import { createBrowserRouter, redirect } from "react-router-dom";

const DashboardLayout = LazyPage(() => import("./layouts"));
const LoginPage = LazyPage(() => import("./pages/login"));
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

/**
 * Global router configuration for admin-spring
 */
const routers = createBrowserRouter([
  {
    path: "/",
    Component: DashboardLayout,
    children: [
      { index: true, loader: () => redirect("/welcome") },
      { path: "welcome", Component: WelcomePage },
      {
        path: "console",
        children: [
          { index: true, loader: () => redirect("/console/messages") },
          { path: "messages", Component: ConsoleMessagesPage },
          { path: "logs", Component: ConsoleLogsPage },
          { path: "sms", Component: ConsoleSmsPage },
          { path: "orders", Component: ConsoleOrdersPage },
          { path: "payments", Component: ConsolePaymentsPage },
        ],
      },
      {
        path: "sales",
        children: [
          { index: true, loader: () => redirect("/sales/products") },
          { path: "products", Component: SalesProductsPage },
          { path: "campaigns", Component: SalesCampaignsPage },
          { path: "ads", Component: SalesAdsPage },
        ],
      },
      {
        path: "system",
        children: [
          { index: true, loader: () => redirect("/system/advanced") },
          { path: "advanced", Component: SystemAdvancedPage },
          { path: "users", Component: SystemUsersPage },
          { path: "roles", Component: SystemRolesPage },
          { path: "departments", Component: SystemDepartmentsPage },
        ],
      },
    ],
  },
  { path: "/login", Component: LoginPage },
  { path: "*", Component: NotFoundPage },
]);

export { routers };
