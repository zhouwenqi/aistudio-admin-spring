import { Router } from "express";
import { db } from "../db.ts";
import {
  getUserAuthProfile,
  hashPassword,
  requireAuth,
  signToken,
  verifyPassword,
  type AuthenticatedRequest,
} from "../auth.ts";

const authRouter = Router();

const USERNAME_RE = /^[a-zA-Z0-9_.-]{3,32}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatNow(): string {
  return new Date().toISOString().replace("T", " ").slice(0, 19);
}

authRouter.get("/status", (_req, res) => {
  const row = db.prepare("SELECT COUNT(*) AS cnt FROM users").get() as { cnt: number };
  res.json({ hasUsers: row.cnt > 0 });
});

authRouter.post("/register", (req, res) => {
  const body = req.body as Record<string, unknown>;
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const realName = typeof body.realName === "string" ? body.realName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const department = typeof body.department === "string" && body.department.trim()
    ? body.department.trim().slice(0, 64)
    : "Engineering";

  if (!USERNAME_RE.test(username)) {
    res.status(400).json({ error: "Username must be 3-32 characters (letters, digits, _, ., -)" });
    return;
  }
  if (password.length < 6 || password.length > 128) {
    res.status(400).json({ error: "Password must be between 6 and 128 characters" });
    return;
  }
  if (email && !EMAIL_RE.test(email)) {
    res.status(400).json({ error: "Invalid email format" });
    return;
  }

  const displayName = (realName || username).slice(0, 64);
  const passwordHash = hashPassword(password);
  const now = formatNow();

  let newUserId = 0;
  let isFirstUser = false;

  db.exec("BEGIN IMMEDIATE");
  try {
    const existing = db
      .prepare("SELECT id FROM users WHERE username = ?")
      .get(username) as { id: number } | undefined;
    if (existing) {
      db.exec("ROLLBACK");
      res.status(409).json({ error: "Username already exists" });
      return;
    }

    const countRow = db.prepare("SELECT COUNT(*) AS cnt FROM users").get() as { cnt: number };
    isFirstUser = countRow.cnt === 0;
    const targetRoleCode = isFirstUser ? "super_admin" : "user";

    const roleRow = db
      .prepare("SELECT id FROM roles WHERE code = ?")
      .get(targetRoleCode) as { id: number } | undefined;

    if (!roleRow) {
      db.exec("ROLLBACK");
      res.status(500).json({ error: `System role '${targetRoleCode}' is not initialized` });
      return;
    }

    const result = db
      .prepare(
        `
        INSERT INTO users (username, password_hash, real_name, email, department, role_id, enabled, token_version, last_login)
        VALUES (?, ?, ?, ?, ?, ?, 1, 1, ?)
        `
      )
      .run(username, passwordHash, displayName, email, department, roleRow.id, now);

    newUserId = Number(result.lastInsertRowid);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const found = getUserAuthProfile(newUserId);
  if (!found) {
    res.status(500).json({ error: "Failed to load registered user profile" });
    return;
  }

  const token = signToken(found.profile.id, found.tokenVersion);
  res.status(201).json({
    token,
    user: found.profile,
    isFirstUser,
  });
});

authRouter.post("/login", (req, res) => {
  const body = req.body as Record<string, unknown>;
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!username || !password) {
    res.status(400).json({ error: "Username and password are required" });
    return;
  }

  const row = db
    .prepare("SELECT id, password_hash, enabled, token_version FROM users WHERE username = ?")
    .get(username) as
    | { id: number; password_hash: string; enabled: number; token_version: number }
    | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: "Invalid username or password" });
    return;
  }

  if (row.enabled !== 1) {
    res.status(403).json({ error: "This account has been disabled by an administrator" });
    return;
  }

  const now = formatNow();
  db.prepare("UPDATE users SET last_login = ? WHERE id = ?").run(now, row.id);

  const found = getUserAuthProfile(row.id);
  if (!found) {
    res.status(500).json({ error: "Failed to load user profile" });
    return;
  }

  const token = signToken(found.profile.id, found.tokenVersion);
  res.json({
    token,
    user: found.profile,
  });
});

authRouter.get("/me", requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.authUser });
});

authRouter.post("/logout", requireAuth, (req: AuthenticatedRequest, res) => {
  if (req.authUser) {
    db.prepare("UPDATE users SET token_version = token_version + 1 WHERE id = ?").run(
      req.authUser.id
    );
  }
  res.json({ ok: true });
});

export { authRouter };
