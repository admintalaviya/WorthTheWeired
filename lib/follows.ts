import { database, databaseConfigured, isUniqueViolation } from "./db";
import { findUserById } from "./accounts";
import { readAccounts, writeAccounts } from "./persistence";
import type { Follow, User } from "./types";

export async function isFollowing(followerId: string, followingId: string): Promise<boolean> {
  if (followerId === followingId) return false;
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return false;
    const rows = await sql`
      SELECT 1 FROM follows WHERE follower_id = ${followerId} AND following_id = ${followingId} LIMIT 1
    `;
    return rows.length > 0;
  }
  return readAccounts().follows.some(
    (follow) => follow.followerId === followerId && follow.followingId === followingId,
  );
}

export async function followUser(
  followerId: string,
  followingId: string,
): Promise<"ok" | "self" | "exists" | "missing"> {
  if (followerId === followingId) return "self";
  const target = await findUserById(followingId);
  if (!target?.handle) return "missing";

  const createdAt = new Date().toISOString();
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return "missing";
    try {
      await sql`INSERT INTO follows (follower_id, following_id, created_at)
        VALUES (${followerId}, ${followingId}, ${createdAt})`;
      return "ok";
    } catch (error) {
      if (isUniqueViolation(error)) return "exists";
      throw error;
    }
  }

  const file = readAccounts();
  if (file.follows.some((follow) => follow.followerId === followerId && follow.followingId === followingId)) {
    return "exists";
  }
  const next: Follow = { followerId, followingId, createdAt };
  file.follows.push(next);
  writeAccounts(file);
  return "ok";
}

export async function unfollowUser(followerId: string, followingId: string): Promise<boolean> {
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return false;
    const rows = await sql`
      DELETE FROM follows WHERE follower_id = ${followerId} AND following_id = ${followingId} RETURNING follower_id
    `;
    return rows.length > 0;
  }
  const file = readAccounts();
  const next = file.follows.filter(
    (follow) => !(follow.followerId === followerId && follow.followingId === followingId),
  );
  if (next.length === file.follows.length) return false;
  file.follows = next;
  writeAccounts(file);
  return true;
}

export async function followingIds(followerId: string): Promise<string[]> {
  if (databaseConfigured()) {
    const sql = await database();
    if (!sql) return [];
    const rows = await sql`SELECT following_id FROM follows WHERE follower_id = ${followerId}`;
    return rows.map((row) => String((row as { following_id: string }).following_id));
  }
  return readAccounts()
    .follows.filter((follow) => follow.followerId === followerId)
    .map((follow) => follow.followingId);
}

export async function followingUsers(followerId: string): Promise<User[]> {
  const ids = await followingIds(followerId);
  const users = await Promise.all(ids.map((id) => findUserById(id)));
  return users.flatMap((user) => (user?.handle ? [user] : []));
}
