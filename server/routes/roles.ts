import { Router } from "express";
import { db } from "../db.ts";
import { requireAuth, requirePermission, requireSuperAdmin } from "../auth.ts";

const rolesRouter = Router();

interface PermissionRow {
  id: number;
  code: string;
  parent_code: string | null;
  name_zh: string;
  name_en: string;
  route_path: string;
  sort_order: number;
}

interface RoleRow {
  id: number;
  code: string;
  name_zh: string;
  name_en: string;
  desc_zh: string;
  desc_en: string;
  is_system: number;
  created_at: string;
  member_count: number;
}

function getAllPermissionCodes(): Set<string> {
  const rows = db.prepare("SELECT code FROM permissions").all() as Array<{ code: string }>;
  return new Set(rows.map((r) => r.code));
}

function loadRolesWithPermissions() {
  const roleRows = db
    .prepare(
      `
      SELECT
        r.id,
        r.code,
        r.name_zh,
        r.name_en,
        r.desc_zh,
        r.desc_en,
        r.is_system,
        r.created_at,
        COUNT(u.id) AS member_count
      FROM roles r
      LEFT JOIN users u ON u.role_id = r.id
      GROUP BY r.id
      ORDER BY r.id ASC
      `
    )
    .all() as unknown as RoleRow[];

  const rpRows = db
    .prepare("SELECT role_id, permission_code FROM role_permissions ORDER BY permission_code ASC")
    .all() as Array<{ role_id: number; permission_code: string }>;

  const permMap = new Map<number, string[]>();
  for (const row of rpRows) {
    const existing = permMap.get(row.role_id) ?? [];
    existing.push(row.permission_code);
    permMap.set(row.role_id, existing);
  }

  return roleRows.map((r) => ({
    id: r.id,
    code: r.code,
    nameZh: r.name_zh,
    nameEn: r.name_en,
    descZh: r.desc_zh,
    descEn: r.desc_en,
    isSystem: r.is_system === 1,
    createdAt: r.created_at,
    memberCount: r.member_count,
    permissions: permMap.get(r.id) ?? [],
  }));
}

rolesRouter.use(requireAuth, requireSuperAdmin, requirePermission("system:roles"));

rolesRouter.get("/permissions", (_req, res) => {
  const rows = db
    .prepare(
      `
      SELECT id, code, parent_code, name_zh, name_en, route_path, sort_order
      FROM permissions
      ORDER BY sort_order ASC, id ASC
      `
    )
    .all() as unknown as PermissionRow[];

  res.json({
    items: rows.map((p) => ({
      id: p.id,
      code: p.code,
      parentCode: p.parent_code,
      nameZh: p.name_zh,
      nameEn: p.name_en,
      routePath: p.route_path,
      sortOrder: p.sort_order,
    })),
  });
});

rolesRouter.get("/roles", (_req, res) => {
  res.json({ items: loadRolesWithPermissions() });
});

rolesRouter.post("/roles", (req, res) => {
  const body = req.body as Record<string, unknown>;
  const rawCode = typeof body.code === "string" ? body.code.trim() : "";
  const nameZh = typeof body.nameZh === "string" ? body.nameZh.trim() : "";
  const nameEn = typeof body.nameEn === "string" ? body.nameEn.trim() : "";
  const descZh = typeof body.descZh === "string" ? body.descZh.trim() : "";
  const descEn = typeof body.descEn === "string" ? body.descEn.trim() : "";
  const requestedPerms = Array.isArray(body.permissions)
    ? body.permissions.filter((p): p is string => typeof p === "string")
    : ["welcome"];

  if (!nameZh && !nameEn) {
    res.status(400).json({ error: "Role name is required" });
    return;
  }

  const code = (
    rawCode ||
    `role_${Date.now().toString(36)}`
  )
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "_")
    .slice(0, 48);

  if (!code) {
    res.status(400).json({ error: "Invalid role code" });
    return;
  }

  const existing = db.prepare("SELECT id FROM roles WHERE code = ?").get(code);
  if (existing) {
    res.status(409).json({ error: "Role code already exists" });
    return;
  }

  const validCodes = getAllPermissionCodes();
  const filteredPerms = Array.from(new Set(requestedPerms.filter((p) => validCodes.has(p))));

  let createdId = 0;
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = db
      .prepare(
        `
        INSERT INTO roles (code, name_zh, name_en, desc_zh, desc_en, is_system)
        VALUES (?, ?, ?, ?, ?, 0)
        `
      )
      .run(
        code,
        (nameZh || nameEn).slice(0, 64),
        (nameEn || nameZh).slice(0, 64),
        (descZh || descEn).slice(0, 256),
        (descEn || descZh).slice(0, 256)
      );

    createdId = Number(result.lastInsertRowid);
    const insertPerm = db.prepare(
      "INSERT OR IGNORE INTO role_permissions (role_id, permission_code) VALUES (?, ?)"
    );
    for (const perm of filteredPerms) {
      insertPerm.run(createdId, perm);
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const created = loadRolesWithPermissions().find((r) => r.id === createdId);
  res.status(201).json({ item: created });
});

rolesRouter.put("/roles/:id/permissions", (req, res) => {
  const roleId = Number(req.params.id);
  if (!Number.isInteger(roleId) || roleId <= 0) {
    res.status(400).json({ error: "Invalid role ID" });
    return;
  }

  const role = db
    .prepare("SELECT id, code FROM roles WHERE id = ?")
    .get(roleId) as { id: number; code: string } | undefined;
  if (!role) {
    res.status(404).json({ error: "Role not found" });
    return;
  }

  const body = req.body as Record<string, unknown>;
  if (!Array.isArray(body.permissions)) {
    res.status(400).json({ error: "permissions must be an array" });
    return;
  }

  const validCodes = getAllPermissionCodes();
  const sanitized = new Set(
    body.permissions
      .filter((p): p is string => typeof p === "string")
      .filter((p) => validCodes.has(p))
  );

  // Safeguard: super_admin always keeps RBAC & core admin permissions
  if (role.code === "super_admin") {
    sanitized.add("welcome");
    sanitized.add("system:users");
    sanitized.add("system:roles");
  }

  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare("DELETE FROM role_permissions WHERE role_id = ?").run(roleId);
    const insertPerm = db.prepare(
      "INSERT OR IGNORE INTO role_permissions (role_id, permission_code) VALUES (?, ?)"
    );
    for (const code of sanitized) {
      insertPerm.run(roleId, code);
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const updated = loadRolesWithPermissions().find((r) => r.id === roleId);
  res.json({ item: updated });
});

rolesRouter.delete("/roles/:id", (req, res) => {
  const roleId = Number(req.params.id);
  if (!Number.isInteger(roleId) || roleId <= 0) {
    res.status(400).json({ error: "Invalid role ID" });
    return;
  }

  const role = db
    .prepare("SELECT id, is_system FROM roles WHERE id = ?")
    .get(roleId) as { id: number; is_system: number } | undefined;
  if (!role) {
    res.status(404).json({ error: "Role not found" });
    return;
  }
  if (role.is_system === 1) {
    res.status(400).json({ error: "Built-in system roles cannot be deleted" });
    return;
  }

  const memberRow = db
    .prepare("SELECT COUNT(*) AS cnt FROM users WHERE role_id = ?")
    .get(roleId) as { cnt: number };
  if (memberRow.cnt > 0) {
    res.status(400).json({ error: "Cannot delete a role that still has assigned users" });
    return;
  }

  db.prepare("DELETE FROM roles WHERE id = ?").run(roleId);
  res.json({ ok: true });
});

export { rolesRouter };
