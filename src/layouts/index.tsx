import { useMemo } from "react";
import { BrandPopoverPanel, UserPopoverPanel } from "@/components/PopoverPanel";
import { ThemeButton } from "@/components/ThemeButton";
import { LanguageButton } from "@/components/LanguageButton";
import themeSkins from "@/components/warden-skins";
import { AntdLayout, PageLoading } from "@adminui-dev/antd-layout";
import { Navigate, useLocation, useMatches } from "react-router";
import { useAuth } from "@/auth/AuthContext";
import {
  filterMenuByRoutePermissions,
  hasRouteAccess,
  type RouteHandle,
} from "@/auth/routeAccess";
import { routeHandleMap } from "@/routes";
import { menuData } from "./menuData";
import { layoutConfig } from "./layout.config";
import { localeMessages } from "./localeMessages";

// Ensure existing browser storage updates cleanly when skin/layout defaults change
const SKIN_MIGRATION_KEY = "admin-spring-active-skin-version";
if (typeof window !== "undefined" && window.localStorage.getItem(SKIN_MIGRATION_KEY) !== "buttercupCat-v1") {
  Object.keys(window.localStorage).forEach((key) => {
    if (key.startsWith("/") || key === "adminui-default-config") {
      window.localStorage.removeItem(key);
    }
  });
  window.localStorage.setItem(SKIN_MIGRATION_KEY, "buttercupCat-v1");
}

/**
 * Main layout shell for admin-spring with route-handle authentication,
 * RBAC 403 interception, and automatic route-driven menu filtering.
 */
export default function DashboardLayout() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const matches = useMatches();

  const effectiveLayoutConfig = useMemo(() => {
    if (!user) return layoutConfig;
    return {
      ...layoutConfig,
      userInfo: {
        id: user.id,
        uid: user.realName || user.username,
        title: user.email || user.roleNameZh,
        avatar: layoutConfig.userInfo?.avatar || "/images/visitiors.webp",
        permissions: user.permissions,
      },
    };
  }, [user]);

  const filteredMenuData = useMemo(
    () => filterMenuByRoutePermissions(menuData, routeHandleMap, user),
    [user]
  );

  if (loading) {
    return <PageLoading />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  }

  for (const match of matches) {
    const handle = match.handle as RouteHandle | undefined;
    const access = hasRouteAccess(handle, user);
    if (!access.allowed) {
      if (access.reason === "unauthenticated") {
        return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
      }
      return <Navigate to="/403" state={{ from: location.pathname }} replace />;
    }
  }

  return (
    <AntdLayout
      layoutConfig={effectiveLayoutConfig}
      menuData={filteredMenuData}
      localeMessages={localeMessages}
      themeSkins={themeSkins}
    >
      <AntdLayout.BrandPopoverContent>
        <BrandPopoverPanel />
      </AntdLayout.BrandPopoverContent>
      <AntdLayout.AvatarPopoverContent>
        <UserPopoverPanel />
      </AntdLayout.AvatarPopoverContent>
      <AntdLayout.HeaderToolbarExtra>
        <LanguageButton />
        <ThemeButton />
      </AntdLayout.HeaderToolbarExtra>
    </AntdLayout>
  );
}
