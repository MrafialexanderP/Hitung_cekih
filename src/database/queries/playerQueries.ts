import { getDb } from "../db";
import type { DbPlayer } from "@/types";

export function getAllPlayers(): DbPlayer[] {
  return getDb().getAllSync<DbPlayer>(
    "SELECT * FROM players ORDER BY name ASC"
  );
}

export function getPlayerById(id: string): DbPlayer | null {
  return getDb().getFirstSync<DbPlayer>(
    "SELECT * FROM players WHERE id = ?", id
  ) ?? null;
}

export function insertPlayer(player: DbPlayer): void {
  getDb().runSync(
    "INSERT INTO players (id, name, created_at) VALUES (?, ?, ?)",
    player.id, player.name, player.created_at
  );
}

export function updatePlayerName(id: string, name: string): void {
  getDb().runSync(
    "UPDATE players SET name = ? WHERE id = ?", name, id
  );
}

export function deletePlayer(id: string): void {
  getDb().runSync("DELETE FROM players WHERE id = ?", id);
}

export function playerNameExists(name: string, excludeId?: string): boolean {
  const row = getDb().getFirstSync<{ cnt: number }>(
    `SELECT COUNT(*) as cnt FROM players WHERE LOWER(name) = LOWER(?) AND id != ?`,
    name, excludeId ?? ""
  );
  return (row?.cnt ?? 0) > 0;
}
