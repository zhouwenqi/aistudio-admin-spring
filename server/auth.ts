import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { db } from "./db.ts";

const AUTH_SECRET = process.env.AUTH_SECRET?.trim() || crypto.randomBytes(32).toString("hex");
const TOKEN_TTL_SECONDS = 60 * 60 * 24;

export interface AuthUserProfile {
  id: number;
  username: string;
  realName: string;
  email: string;
  department: string;
  roleId: number;
  roleCode: string;
  roleNameZh: string;
  roleNameEn: string;
  isSuperAdmin: boolean;
  enabled: boolean;
  lastLogin: string | null;
  createdAt: string;
  permissions: string[];
}

export interface AuthenticatedRequest extends Request {
  authUser?: AuthUserProfile;
}

interface TokenPayload {
  sub: number;
  ver: number;
  iat: number;
  exp: number;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(hexHash, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input).toString("base64url");
}

export function signToken(userId: number, tokenVersion: number): string {
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = toBase64Url(
    JSON.stringify({
      sub: userId,
      ver: tokenVersion,
      iat: now,
      exp: now + TOKEN_TTL_SECONDS,
    } satisfies TokenPayload)
  );
  const signingInput = `${header}.${payload}`;
  const signature = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(signingInput)
    .digest("base64url");
  return `${signingInput}.${signature}`;
}

export function verifyToken(token: string): TokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  if (!header || !payload || !signature) return null;

  const signingInput = `${header}.${payload}`;
  const expectedSig = crypto
    .createHmac("sha256", AUTH_SECRET)
    .update(signingInput)
    .digest("base64url");

  const actualBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (actualBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as TokenPayload;
    if (
      typeof parsed.sub !== "number" ||
      typeof parsed.ver !== "number" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (parsed.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getUserAuthProfile(userId: number): {
  profile: AuthUserProfile;
  tokenVersion: number;
} | null {
  const row = db
    .prepare(
      `
      SELECT
        u.id,
        u.username,
        u.real_name,
        u.email,
        u.department,
        u.role_id,
        u.enabled,
        u.token_version,
        u.last_login,
        u.created_at,
        r.code AS role_code,
        r.name_zh AS role_name_zh,
        r.name_en AS role_name_en
      FROM users u
      INNER JOIN roles r ON r.id = u.role_id
      WHERE u.id = ?
      `
    )
    .get(userId) as
    | {
        id: number;
        username: string;
        real_name: string;
        email: string;
        department: string;
        role_id: number;
        enabled: number;
        token_version: number;
        last_login: string | null;
        created_at: string;
        role_code: string;
        role_name_zh: string;
        role_name_en: string;
      }
    | undefined;

  if (!row) return null;

  const permRows = db
    .prepare(
      `
      SELECT permission_code
      FROM role_permissions
      WHERE role_id = ?
      ORDER BY permission_code ASC
      `
    )
    .all(row.role_id) as Array<{ permission_code: string }>;

  return {
    tokenVersion: row.token_version,
    profile: {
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
      permissions: permRows.map((p) => p.permission_code),
    },
  };
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  const token = header.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: "Invalid or expired session token" });
    return;
  }

  const found = getUserAuthProfile(payload.sub);
  if (!found || found.tokenVersion !== payload.ver) {
    res.status(401).json({ error: "Session invalidated, please sign in again" });
    return;
  }

  if (!found.profile.enabled) {
    res.status(403).json({ error: "Account is disabled" });
    return;
  }

  req.authUser = found.profile;
  next();
}

export function requireSuperAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  if (!req.authUser.isSuperAdmin) {
    res.status(403).json({ error: "Super Admin privileges required" });
    return;
  }
  next();
}

export function requirePermission(permissionCode: string) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    if (!req.authUser.isSuperAdmin && !req.authUser.permissions.includes(permissionCode)) {
      res.status(403).json({ error: `Missing required permission: ${permissionCode}` });
      return;
    }
    next();
  };
}
