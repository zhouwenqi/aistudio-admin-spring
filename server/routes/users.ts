import { Router } from "express";
import { db } from "../db.ts";
import {
  hashPassword,
  requireAuth,
  requirePermission,
  requireSuperAdmin,
  type AuthenticatedRequest,
} from "../auth.ts";

const usersRouter = Router();

const USERNAME_RE = /^[a-zA-Z0-9_.-]{3,32}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface UserRow {
  id: number;
  username: string;
  real_name: string;
  email: string;
  department: string;
  role_id: number;
  enabled: number;
  last_login: string | null;
  created_at: string;
  role_code: string;
  role_name_zh: string;
  role_name_en: string;
}

function mapUserRow(row: UserRow) {
  return {
    id: row.id,
    username: row.username,
    realName: row.real_name,
    email: row.email,
    department: row.department,
    roleId: row.role_id,
    roleCode: row.role_code,
    roleNameZh: row.role_name_zh,
    roleNameEn: row.role_name_en,
    isSuperAdmin: row.role_code === "super_admin",
    enabled: row.enabled === 1,
    lastLogin: row.last_login,
    createdAt: row.created_at,
  };
}

function countEnabledSuperAdmins(excludeUserId?: number): number {
  if (typeof excludeUserId === "number") {
    const row = db
      .prepare(
        `
        SELECT COUNT(*) AS cnt
        FROM users u
        INNER JOIN roles r ON r.id = u.role_id
        WHERE r.code = 'super_admin' AND u.enabled = 1 AND u.id != ?
        `
      )
      .get(excludeUserId) as { cnt: number };
    return row.cnt;
  }

  const row = db
    .prepare(
      `
      SELECT COUNT(*) AS cnt
      FROM users u
      INNER JOIN roles r ON r.id = u.role_id
      WHERE r.code = 'super_admin' AND u.enabled = 1
      `
    )
    .get() as { cnt: number };
  return row.cnt;
}

usersRouter.use(requireAuth, requireSuperAdmin, requirePermission("system:users"));

usersRouter.get("/", (req, res) => {
  const department = typeof req.query.department === "string" ? req.query.department.trim() : "";
  const keyword = typeof req.query.keyword === "string" ? req.query.keyword.trim() : "";

  const conditions: string[] = [];
  const params: Array<string | number> = [];

  if (department && department !== "all") {
    conditions.push("u.department = ?");
    params.push(department);
  }
  if (keyword) {
    const pattern = `%${keyword}%`;
    conditions.push("(u.username LIKE ? OR u.real_name LIKE ? OR u.email LIKE ?)");
    params.push(pattern, pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const sql = `
    SELECT
      u.id,
      u.username,
      u.real_name,
      u.email,
      u.department,
      u.role_id,
      u.enabled,
      u.last_login,
      u.created_at,
      r.code AS role_code,
      r.name_zh AS role_name_zh,
      r.name_en AS role_name_en
    FROM users u
    INNER JOIN roles r ON r.id = u.role_id
    ${whereClause}
    ORDER BY u.id DESC
  `;

  const rows = db.prepare(sql).all(...params) as unknown as UserRow[];
  res.json({ items: rows.map(mapUserRow) });
});

usersRouter.post("/", (req, res) => {
  const body = req.body as Record<string, unknown>;
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const realName = typeof body.realName === "string" ? body.realName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const department = typeof body.department === "string" && body.department.trim()
    ? body.department.trim().slice(0, 64)
    : "Engineering";
  const roleId = typeof body.roleId === "number" ? body.roleId : Number(body.roleId);
  const enabled = body.enabled === undefined ? true : Boolean(body.enabled);

  if (!USERNAME_RE.test(username)) {
    res.status(400).json({ error: "Username must be 3-32 characters (letters, digits, _, ., -)" });
    return;
  }
  if (password.length < 6 || password.length > 128) {
    res.status(400).json({ error: "Password must be between 6 and 128 characters" });
    return;
  }
  if (!realName) {
    res.status(400).json({ error: "Full name is required" });
    return;
  }
  if (email && !EMAIL_RE.test(email)) {
    res.status(400).json({ error: "Invalid email format" });
    return;
  }
  if (!Number.isInteger(roleId) || roleId <= 0) {
    res.status(400).json({ error: "Valid roleId is required" });
    return;
  }

  const existing = db.prepare("SELECT id FROM users WHERE username = ?").get(username);
  if (existing) {
    res.status(409).json({ error: "Username already exists" });
    return;
  }

  const role = db.prepare("SELECT id FROM roles WHERE id = ?").get(roleId);
  if (!role) {
    res.status(400).json({ error: "Selected role does not exist" });
    return;
  }

  const passwordHash = hashPassword(password);
  const result = db
    .prepare(
      `
      INSERT INTO users (username, password_hash, real_name, email, department, role_id, enabled, token_version)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `
    )
    .run(username, passwordHash, realName.slice(0, 64), email, department, roleId, enabled ? 1 : 0);

  const created = db
    .prepare(
      `
      SELECT
        u.id, u.username, u.real_name, u.email, u.department, u.role_id,
        u.enabled, u.last_login, u.created_at,
        r.code AS role_code, r.name_zh AS role_name_zh, r.name_en AS role_name_en
      FROM users u
      INNER JOIN roles r ON r.id = u.role_id
      WHERE u.id = ?
      `
    )
    .get(Number(result.lastInsertRowid)) as unknown as UserRow;

  res.status(201).json({ item: mapUserRow(created) });
});

usersRouter.put("/:id", (req: AuthenticatedRequest, res) => {
  const userId = Number(req.params.id);
  if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
  }

  const current = db
    .prepare(
      `
      SELECT u.id, u.role_id, u.enabled, r.code AS role_code
      FROM users u
      INNER JOIN roles r ON r.id = u.role_id
      WHERE u.id = ?
      `
    )
    .get(userId) as { id: number; role_id: number; enabled: number; role_code: string } | undefined;

  if (!current) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const body = req.body as Record<string, unknown>;
  const realName = typeof body.realName === "string" ? body.realName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const department = typeof body.department === "string" && body.department.trim()
    ? body.department.trim().slice(0, 64)
    : "Engineering";
  const roleId = typeof body.roleId === "number" ? body.roleId : Number(body.roleId);
  const enabled = body.enabled === undefined ? current.enabled === 1 : Boolean(body.enabled);
  const password = typeof body.password === "string" ? body.password : "";

  if (!realName) {
    res.status(400).json({ error: "Full name is required" });
    return;
  }
  if (email && !EMAIL_RE.test(email)) {
    res.status(400).json({ error: "Invalid email format" });
    return;
  }
  if (!Number.isInteger(roleId) || roleId <= 0) {
    res.status(400).json({ error: "Valid roleId is required" });
    return;
  }
  if (password && (password.length < 6 || password.length > 128)) {
    res.status(400).json({ error: "Password must be between 6 and 128 characters" });
    return;
  }

  const targetRole = db
    .prepare("SELECT id, code FROM roles WHERE id = ?")
    .get(roleId) as { id: number; code: string } | undefined;
  if (!targetRole) {
    res.status(400).json({ error: "Selected role does not exist" });
    return;
  }

  if (req.authUser?.id === userId && (!enabled || targetRole.code !== "super_admin")) {
    res.status(400).json({ error: "You cannot disable or demote your own Super Admin account" });
    return;
  }

  if (current.role_code === "super_admin" && (!enabled || targetRole.code !== "super_admin")) {
    if (countEnabledSuperAdmins(userId) === 0) {
      res.status(400).json({ error: "At least one active Super Admin must remain" });
      return;
    }
  }

  const shouldBumpVersion =
    Boolean(password) || current.role_id !== roleId || (current.enabled === 1) !== enabled;

  if (password) {
    const newHash = hashPassword(password);
    db.prepare(
      `
      UPDATE users
      SET real_name = ?, email = ?, department = ?, role_id = ?, enabled = ?, password_hash = ?,
          token_version = token_version + 1
      WHERE id = ?
      `
    ).run(realName.slice(0, 64), email, department, roleId, enabled ? 1 : 0, newHash, userId);
  } else {
    db.prepare(
      `
      UPDATE users
      SET real_name = ?, email = ?, department = ?, role_id = ?, enabled = ?,
          token_version = token_version + ?
      WHERE id = ?
      `
    ).run(
      realName.slice(0, 64),
      email,
      department,
      roleId,
      enabled ? 1 : 0,
      shouldBumpVersion ? 1 : 0,
      userId
    );
  }

  const updated = db
    .prepare(
      `
      SELECT
        u.id, u.username, u.real_name, u.email, u.department, u.role_id,
        u.enabled, u.last_login, u.created_at,
        r.code AS role_code, r.name_zh AS role_name_zh, r.name_en AS role_name_en
      FROM users u
      INNER JOIN roles r ON r.id = u.role_id
      WHERE u.id = ?
      `
    )
    .get(userId) as unknown as UserRow;

  res.json({ item: mapUserRow(updated) });
});

usersRouter.patch("/:id/status", (req: AuthenticatedRequest, res) => {
  const userId = Number(req.params.id);
  if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
  }

  const current = db
    .prepare(
      `
      SELECT u.id, r.code AS role_code
      FROM users u
      INNER JOIN roles r ON r.id = u.role_id
      WHERE u.id = ?
      `
    )
    .get(userId) as { id: number; role_code: string } | undefined;

  if (!current) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const enabled = Boolean((req.body as Record<string, unknown>).enabled);

  if (req.authUser?.id === userId && !enabled) {
    res.status(400).json({ error: "You cannot disable your own account" });
    return;
  }

  if (current.role_code === "super_admin" && !enabled && countEnabledSuperAdmins(userId) === 0) {
    res.status(400).json({ error: "At least one active Super Admin must remain" });
    return;
  }

  db.prepare(
    `
    UPDATE users
    SET enabled = ?,
        token_version = CASE WHEN ? = 0 THEN token_version + 1 ELSE token_version END
    WHERE id = ?
    `
  ).run(enabled ? 1 : 0, enabled ? 1 : 0, userId);

  res.json({ ok: true, enabled });
});

usersRouter.delete("/:id", (req: AuthenticatedRequest, res) => {
  const userId = Number(req.params.id);
  if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({ error: "Invalid user ID" });
    return;
  }

  if (req.authUser?.id === userId) {
    res.status(400).json({ error: "You cannot delete your own account" });
    return;
  }

  const current = db
    .prepare(
      `
      SELECT u.id, r.code AS role_code
      FROM users u
      INNER JOIN roles r ON r.id = u.role_id
      WHERE u.id = ?
      `
    )
    .get(userId) as { id: number; role_code: string } | undefined;

  if (!current) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (current.role_code === "super_admin" && countEnabledSuperAdmins(userId) === 0) {
    res.status(400).json({ error: "At least one active Super Admin must remain" });
    return;
  }

  db.prepare("DELETE FROM users WHERE id = ?").run(userId);
  res.json({ ok: true });
});

export { usersRouter };
