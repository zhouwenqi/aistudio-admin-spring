import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dataDir = path.resolve(process.cwd(), "data");
const configuredPath = process.env.DB_PATH ? path.resolve(process.cwd(), process.env.DB_PATH) : path.join(dataDir, "admin-spring.db");
const dbDir = path.dirname(configuredPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new DatabaseSync(configuredPath);

export interface SeedPermission {
  code: string;
  parentCode: string | null;
  nameZh: string;
  nameEn: string;
  routePath: string;
  sortOrder: number;
}

const INITIAL_PERMISSIONS: SeedPermission[] = [
  { code: "welcome", parentCode: null, nameZh: "欢迎页", nameEn: "Welcome", routePath: "/welcome", sortOrder: 10 },
  { code: "console:messages", parentCode: "console", nameZh: "消息中心", nameEn: "Messages", routePath: "/console/messages", sortOrder: 21 },
  { code: "console:logs", parentCode: "console", nameZh: "日志监控", nameEn: "Log Monitor", routePath: "/console/logs", sortOrder: 22 },
  { code: "console:sms", parentCode: "console", nameZh: "短信记录", nameEn: "SMS Logs", routePath: "/console/sms", sortOrder: 23 },
  { code: "console:orders", parentCode: "console", nameZh: "订单管理", nameEn: "Orders", routePath: "/console/orders", sortOrder: 24 },
  { code: "console:payments", parentCode: "console", nameZh: "支付报表", nameEn: "Payment Reports", routePath: "/console/payments", sortOrder: 25 },
  { code: "sales:products", parentCode: "sales", nameZh: "商品管理", nameEn: "Products", routePath: "/sales/products", sortOrder: 31 },
  { code: "sales:campaigns", parentCode: "sales", nameZh: "活动管理", nameEn: "Campaigns", routePath: "/sales/campaigns", sortOrder: 32 },
  { code: "sales:ads", parentCode: "sales", nameZh: "广告管理", nameEn: "Advertising", routePath: "/sales/ads", sortOrder: 33 },
  { code: "system:advanced", parentCode: "system", nameZh: "高级设置", nameEn: "Advanced", routePath: "/system/advanced", sortOrder: 41 },
  { code: "system:users", parentCode: "system", nameZh: "用户管理", nameEn: "Users", routePath: "/system/users", sortOrder: 42 },
  { code: "system:roles", parentCode: "system", nameZh: "角色管理", nameEn: "Roles", routePath: "/system/roles", sortOrder: 43 },
  { code: "system:departments", parentCode: "system", nameZh: "部门管理", nameEn: "Departments", routePath: "/system/departments", sortOrder: 44 },
];

interface SeedRole {
  code: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  isSystem: number;
  permissions: string[];
}

const INITIAL_ROLES: SeedRole[] = [
  {
    code: "super_admin",
    nameZh: "超级管理员",
    nameEn: "Super Admin",
    descZh: "拥有全平台控制台、销售业务与系统用户角色权限管理能力",
    descEn: "Full administrative access across Console, Sales, and System RBAC management",
    isSystem: 1,
    permissions: INITIAL_PERMISSIONS.map((p) => p.code),
  },
  {
    code: "user",
    nameZh: "普通用户",
    nameEn: "Regular User",
    descZh: "默认注册用户角色，可访问工作台及基础业务查阅模块",
    descEn: "Default role for registered users with access to Welcome and core operational modules",
    isSystem: 1,
    permissions: ["welcome", "console:messages", "console:orders", "sales:products"],
  },
  {
    code: "ops_lead",
    nameZh: "运营主管",
    nameEn: "Operations Lead",
    descZh: "负责日常订单履约、消息通知、商品与营销活动运营",
    descEn: "Manages order fulfillment, messages, products, and marketing campaigns",
    isSystem: 0,
    permissions: [
      "welcome",
      "console:messages",
      "console:orders",
      "sales:products",
      "sales:campaigns",
      "sales:ads",
    ],
  },
  {
    code: "finance_auditor",
    nameZh: "财务审计",
    nameEn: "Finance Auditor",
    descZh: "负责订单对账、支付结算报表查阅与日志审计",
    descEn: "Reviews order reconciliation, payment reports, and audit logs",
    isSystem: 0,
    permissions: ["welcome", "console:logs", "console:orders", "console:payments"],
  },
];

let initialized = false;

export function initDatabase(): void {
  if (initialized) return;

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS permissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      parent_code TEXT DEFAULT NULL,
      name_zh TEXT NOT NULL,
      name_en TEXT NOT NULL,
      route_path TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name_zh TEXT NOT NULL,
      name_en TEXT NOT NULL,
      desc_zh TEXT NOT NULL DEFAULT '',
      desc_en TEXT NOT NULL DEFAULT '',
      is_system INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS role_permissions (
      role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
      permission_code TEXT NOT NULL REFERENCES permissions(code) ON DELETE CASCADE,
      PRIMARY KEY (role_id, permission_code)
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      real_name TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      department TEXT NOT NULL DEFAULT 'Engineering',
      role_id INTEGER NOT NULL REFERENCES roles(id),
      enabled INTEGER NOT NULL DEFAULT 1,
      token_version INTEGER NOT NULL DEFAULT 1,
      last_login TEXT DEFAULT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  db.exec("BEGIN IMMEDIATE");
  try {
    const upsertPerm = db.prepare(`
      INSERT INTO permissions (code, parent_code, name_zh, name_en, route_path, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(code) DO UPDATE SET
        parent_code = excluded.parent_code,
        name_zh = excluded.name_zh,
        name_en = excluded.name_en,
        route_path = excluded.route_path,
        sort_order = excluded.sort_order
    `);

    for (const perm of INITIAL_PERMISSIONS) {
      upsertPerm.run(
        perm.code,
        perm.parentCode,
        perm.nameZh,
        perm.nameEn,
        perm.routePath,
        perm.sortOrder
      );
    }

    const roleCountRow = db.prepare("SELECT COUNT(*) AS cnt FROM roles").get() as { cnt: number };
    if (roleCountRow.cnt === 0) {
      const insertRole = db.prepare(`
        INSERT INTO roles (code, name_zh, name_en, desc_zh, desc_en, is_system)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const insertRolePerm = db.prepare(`
        INSERT OR IGNORE INTO role_permissions (role_id, permission_code)
        VALUES (?, ?)
      `);

      for (const role of INITIAL_ROLES) {
        const res = insertRole.run(
          role.code,
          role.nameZh,
          role.nameEn,
          role.descZh,
          role.descEn,
          role.isSystem
        );
        const roleId = Number(res.lastInsertRowid);
        for (const permCode of role.permissions) {
          insertRolePerm.run(roleId, permCode);
        }
      }
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  initialized = true;
}
