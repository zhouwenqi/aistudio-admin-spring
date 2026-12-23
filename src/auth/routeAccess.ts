import type { MenuData } from "@adminui-dev/antd-layout";
import type { RouteObject } from "react-router";
import type { AuthUserProfile } from "./AuthContext";

export interface RouteHandle {
  /** Whether authentication is required to access this route (defaults to true in dashboard) */
  requiresAuth?: boolean;
  /** Required permission code bound to the user's role */
  permission?: string;
  /** Restrict explicitly to Super Admin role */
  superAdminOnly?: boolean;
}

export function normalizeRoutePath(parentPath: string, childPath?: string): string {
  if (!childPath) return parentPath || "/";
  if (childPath.startsWith("/")) return childPath;
  const base = parentPath === "/" ? "" : parentPath.replace(/\/+$/, "");
  return `${base}/${childPath.replace(/^\/+/, "")}`;
}

export function hasRouteAccess(
  handle: RouteHandle | undefined,
  user: AuthUserProfile | null
): { allowed: boolean; reason?: "unauthenticated" | "forbidden" } {
  if (handle?.requiresAuth === false) {
    return { allowed: true };
  }
  if (!user) {
    return { allowed: false, reason: "unauthenticated" };
  }
  if (handle?.superAdminOnly && !user.isSuperAdmin) {
    return { allowed: false, reason: "forbidden" };
  }
  if (handle?.permission && !user.permissions.includes(handle.permission)) {
    return { allowed: false, reason: "forbidden" };
  }
  return { allowed: true };
}

/**
 * Extracts route path -> RouteHandle mapping directly from react-router RouteObject definitions.
 * Menu items stay clean without permission fields; visibility derives from route handles.
 */
export function extractRouteHandleMap(
  routes: RouteObject[],
  parentPath = ""
): Map<string, RouteHandle> {
  const map = new Map<string, RouteHandle>();

  const walk = (nodes: RouteObject[], currentBase: string, inheritedHandle?: RouteHandle) => {
    for (const node of nodes) {
      if (node.index) continue;
      const fullPath = node.path ? normalizeRoutePath(currentBase, node.path) : currentBase;
      const mergedHandle: RouteHandle | undefined =
        inheritedHandle || node.handle
          ? {
              ...inheritedHandle,
              ...(node.handle as RouteHandle | undefined),
            }
          : undefined;

      if (node.path && node.path !== "*" && mergedHandle) {
        map.set(fullPath, mergedHandle);
      }

      if (node.children && node.children.length > 0) {
        walk(node.children, fullPath, mergedHandle);
      }
    }
  };

  walk(routes, parentPath);
  return map;
}

/**
 * Filters MenuData recursively using the route handles extracted from react-router.
 * Removes any leaf item whose route is unauthorized and prunes empty parent groups.
 */
export function filterMenuByRoutePermissions(
  menu: MenuData,
  routeHandleMap: Map<string, RouteHandle>,
  user: AuthUserProfile | null
): MenuData {
  const filterChildren = (items: MenuData[], parentPath: string): MenuData[] => {
    const result: MenuData[] = [];
    for (const item of items) {
      const fullPath = normalizeRoutePath(parentPath, item.path);
      if (item.children && item.children.length > 0) {
        const visibleChildren = filterChildren(item.children, fullPath);
        if (visibleChildren.length > 0) {
          result.push({
            ...item,
            children: visibleChildren,
          });
        }
      } else {
        const handle = routeHandleMap.get(fullPath);
        if (hasRouteAccess(handle, user).allowed) {
          result.push(item);
        }
      }
    }
    return result;
  };

  return {
    ...menu,
    children: menu.children ? filterChildren(menu.children, menu.path || "/") : [],
  };
}

export function getFirstAccessibleRoute(
  routeHandleMap: Map<string, RouteHandle>,
  user: AuthUserProfile | null
): string {
  if (!user) return "/login";
  const welcomeHandle = routeHandleMap.get("/welcome");
  if (welcomeHandle && hasRouteAccess(welcomeHandle, user).allowed) {
    return "/welcome";
  }
  for (const [path, handle] of routeHandleMap.entries()) {
    if (handle.permission && hasRouteAccess(handle, user).allowed) {
      return path;
    }
  }
  return "/403";
}
