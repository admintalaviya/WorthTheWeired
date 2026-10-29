import { createHash, randomBytes, randomUUID } from "crypto";
import { database, databaseConfigured, isUniqueViolation, rowToUser } from "./db";
import { readAccounts, writeAccounts } from "./persistence";
import type { MagicToken, SessionLink, User } from "./types";

const TOKEN_TTL_MS = 20 * 60 * 1000;

export function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export function createRawToken(): string {
  return randomBytes(32).toString("base64url");
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

export async function findUserById(id: string): Promise<User | undefined> {
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return undefined;
    const rows = await sql`SELECT id, email, handle, created_at FROM users WHERE id = ${id} LIMIT 1`;
    return rows[0] ? rowToUser(rows[0] as Record<string, unknown>) : undefined;
  }
  return readAccounts().users.find((user) => user.id === id);
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  const normalized = normalizeEmail(email);
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return undefined;
    const rows = await sql`SELECT id, email, handle, created_at FROM users WHERE email = ${normalized} LIMIT 1`;
    return rows[0] ? rowToUser(rows[0] as Record<string, unknown>) : undefined;
  }
  return readAccounts().users.find((user) => user.email === normalized);
}

export async function findUserByHandle(handle: string): Promise<User | undefined> {
  const normalized = handle.trim().toLowerCase();
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return undefined;
    const rows = await sql`SELECT id, email, handle, created_at FROM users WHERE handle = ${normalized} LIMIT 1`;
    return rows[0] ? rowToUser(rows[0] as Record<string, unknown>) : undefined;
  }
  return readAccounts().users.find((user) => user.handle === normalized);
}

/** Handles that have a public profile page — for sitemap / discovery. */
export async function listPublicHandles(): Promise<string[]> {
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return [];
    const rows = await sql`SELECT handle FROM users WHERE handle IS NOT NULL ORDER BY handle ASC`;
    return rows.flatMap((row) => {
      const handle = typeof row.handle === "string" ? row.handle.trim().toLowerCase() : "";
      return handle ? [handle] : [];
    });
  }
  return readAccounts()
    .users.flatMap((user) => (user.handle ? [user.handle] : []))
    .sort();
}

export async function findUserBySession(sessionId: string): Promise<User | undefined> {
  if (!sessionId || sessionId === "anonymous") return undefined;
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return undefined;
    const rows = await sql`
      SELECT u.id, u.email, u.handle, u.created_at
      FROM session_users s
      JOIN users u ON u.id = s.user_id
      WHERE s.session_id = ${sessionId}
      LIMIT 1
    `;
    return rows[0] ? rowToUser(rows[0] as Record<string, unknown>) : undefined;
  }
  const file = readAccounts();
  const link = file.links.find((entry) => entry.sessionId === sessionId);
  if (!link) return undefined;
  return file.users.find((user) => user.id === link.userId);
}

export async function ensureUser(email: string): Promise<User | { error: string }> {
  const normalized = normalizeEmail(email);
  if (!isEmail(normalized)) return { error: "That does not look like an email." };
  const existing = await findUserByEmail(normalized);
  if (existing) return existing;

  const user: User = {
    id: randomUUID(),
    email: normalized,
    handle: null,
    createdAt: new Date().toISOString(),
  };

  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return { error: "Could not reach the store." };
    try {
      await sql`INSERT INTO users (id, email, handle, created_at)
        VALUES (${user.id}, ${user.email}, ${user.handle}, ${user.createdAt})`;
      return user;
    } catch (error) {
      if (isUniqueViolation(error)) {
        const again = await findUserByEmail(normalized);
        if (again) return again;
      }
      throw error;
    }
  }

  const file = readAccounts();
  if (file.users.some((entry) => entry.email === normalized)) {
    return file.users.find((entry) => entry.email === normalized)!;
  }
  file.users.push(user);
  writeAccounts(file);
  return user;
}

export async function setUserHandle(userId: string, handle: string | null): Promise<User | { error: string }> {
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return { error: "Could not reach the store." };
    try {
      await sql`UPDATE users SET handle = ${handle} WHERE id = ${userId}`;
    } catch (error) {
      if (isUniqueViolation(error)) return { error: "That handle is taken." };
      throw error;
    }
    const user = await findUserById(userId);
    return user ?? { error: "Account not found." };
  }

  const file = readAccounts();
  const index = file.users.findIndex((entry) => entry.id === userId);
  if (index < 0) return { error: "Account not found." };
  if (handle && file.users.some((entry) => entry.handle === handle && entry.id !== userId)) {
    return { error: "That handle is taken." };
  }
  file.users[index] = { ...file.users[index], handle };
  writeAccounts(file);
  return file.users[index];
}

export async function linkSession(sessionId: string, userId: string): Promise<void> {
  if (!sessionId || sessionId === "anonymous") return;
  const createdAt = new Date().toISOString();
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return;
    await sql`INSERT INTO session_users (session_id, user_id, created_at)
      VALUES (${sessionId}, ${userId}, ${createdAt})
      ON CONFLICT (session_id) DO UPDATE SET user_id = EXCLUDED.user_id`;
    return;
  }
  const file = readAccounts();
  const next: SessionLink = { sessionId, userId, createdAt };
  const index = file.links.findIndex((entry) => entry.sessionId === sessionId);
  if (index >= 0) file.links[index] = next;
  else file.links.push(next);
  writeAccounts(file);
}

export async function sessionIdsForUser(userId: string): Promise<string[]> {
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return [];
    const rows = await sql`SELECT session_id FROM session_users WHERE user_id = ${userId}`;
    return rows.map((row) => String((row as { session_id: string }).session_id));
  }
  return readAccounts().links.filter((link) => link.userId === userId).map((link) => link.sessionId);
}

export async function createMagicToken(email: string): Promise<{ raw: string; token: MagicToken } | { error: string }> {
  const normalized = normalizeEmail(email);
  if (!isEmail(normalized)) return { error: "That does not look like an email." };
  const raw = createRawToken();
  const token: MagicToken = {
    id: randomUUID(),
    email: normalized,
    tokenHash: hashToken(raw),
    expiresAt: new Date(Date.now() + TOKEN_TTL_MS).toISOString(),
    usedAt: null,
    createdAt: new Date().toISOString(),
  };

  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return { error: "Could not reach the store." };
    await sql`INSERT INTO magic_tokens (id, email, token_hash, expires_at, used_at, created_at)
      VALUES (${token.id}, ${token.email}, ${token.tokenHash}, ${token.expiresAt}, ${token.usedAt}, ${token.createdAt})`;
    return { raw, token };
  }

  const file = readAccounts();
  file.tokens = file.tokens.filter((entry) => new Date(entry.expiresAt).getTime() > Date.now() - TOKEN_TTL_MS);
  file.tokens.push(token);
  writeAccounts(file);
  return { raw, token };
}

export async function consumeMagicToken(raw: string): Promise<{ email: string } | { error: string }> {
  const tokenHash = hashToken(raw);
  const now = new Date();

  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return { error: "Could not reach the store." };
    const rows = await sql`
      SELECT id, email, expires_at, used_at FROM magic_tokens WHERE token_hash = ${tokenHash} LIMIT 1
    `;
    const row = rows[0] as { id: string; email: string; expires_at: string | Date; used_at: string | Date | null } | undefined;
    if (!row) return { error: "That link is not valid." };
    if (row.used_at) return { error: "That link was already used." };
    const expires = row.expires_at instanceof Date ? row.expires_at : new Date(row.expires_at);
    if (expires.getTime() < now.getTime()) return { error: "That link has expired." };
    await sql`UPDATE magic_tokens SET used_at = ${now.toISOString()} WHERE id = ${row.id} AND used_at IS NULL`;
    return { email: String(row.email).toLowerCase() };
  }

  const file = readAccounts();
  const index = file.tokens.findIndex((entry) => entry.tokenHash === tokenHash);
  if (index < 0) return { error: "That link is not valid." };
  const token = file.tokens[index];
  if (token.usedAt) return { error: "That link was already used." };
  if (new Date(token.expiresAt).getTime() < now.getTime()) return { error: "That link has expired." };
  file.tokens[index] = { ...token, usedAt: now.toISOString() };
  writeAccounts(file);
  return { email: token.email };
}
