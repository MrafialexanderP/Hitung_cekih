import { getDb, withTransaction } from "../db";
import type {
  DbGame, DbGamePlayer, DbRound, DbScore, DbScoreActivity,
  Game, GameListItem, GamePlayer, Round, RoundScore, ScoreActivity,
  GameStatus,
} from "@/types";

// ─── Games ─────────────────────────────────────────────────────────────────

export function insertGame(g: DbGame): void {
  getDb().runSync(
    `INSERT INTO games (id, name, max_score, status, created_at, updated_at, finished_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    g.id, g.name, g.max_score, g.status, g.created_at, g.updated_at, g.finished_at
  );
}

export function updateGame(id: string, fields: Partial<Pick<DbGame, "name" | "max_score" | "status" | "updated_at" | "finished_at">>): void {
  const sets: string[] = [];
  const vals: (string | number | null)[] = [];
  for (const [k, v] of Object.entries(fields)) {
    sets.push(`${k} = ?`);
    vals.push(v as string | number | null);
  }
  if (!sets.length) return;
  vals.push(id);
  getDb().runSync(`UPDATE games SET ${sets.join(", ")} WHERE id = ?`, ...vals);
}

export function getGameListItems(): GameListItem[] {
  return getDb().getAllSync<{
    id: string; name: string; status: string;
    player_count: number; round_count: number;
    created_at: number; finished_at: number | null;
  }>(
    `SELECT
       g.id, g.name, g.status,
       COUNT(DISTINCT gp.id) AS player_count,
       COUNT(DISTINCT r.id)  AS round_count,
       g.created_at, g.finished_at
     FROM games g
     LEFT JOIN game_players gp ON gp.game_id = g.id
     LEFT JOIN rounds r         ON r.game_id  = g.id
     GROUP BY g.id
     ORDER BY g.created_at DESC`
  ).map(row => ({
    id: row.id,
    name: row.name,
    status: row.status as GameStatus,
    playerCount: row.player_count,
    roundCount: row.round_count,
    createdAt: row.created_at,
    finishedAt: row.finished_at,
  }));
}

export function getOngoingGames(): GameListItem[] {
  return getGameListItems().filter(g => g.status === "ongoing");
}

/** Full game with players and rounds (expensive — use only on game screen) */
export function getFullGame(gameId: string): Game | null {
  const db = getDb();

  const g = db.getFirstSync<DbGame>("SELECT * FROM games WHERE id = ?", gameId);
  if (!g) return null;

  // Compute per-player totals
  const gpRows = db.getAllSync<DbGamePlayer & { player_name: string }>(
    `SELECT gp.*, p.name AS player_name
     FROM game_players gp
     JOIN players p ON p.id = gp.player_id
     WHERE gp.game_id = ?
     ORDER BY gp.position ASC`,
    gameId
  );

  const totalMap = new Map<string, number>();
  for (const gp of gpRows) totalMap.set(gp.id, 0);

  const scoreRows = db.getAllSync<{ game_player_id: string; score: number }>(
    `SELECT s.game_player_id, s.score
     FROM scores s
     JOIN rounds r ON r.id = s.round_id
     WHERE r.game_id = ?`,
    gameId
  );
  for (const s of scoreRows) {
    totalMap.set(s.game_player_id, (totalMap.get(s.game_player_id) ?? 0) + s.score);
  }

  const players: GamePlayer[] = gpRows.map(gp => ({
    id: gp.id,
    gameId: gp.game_id,
    playerId: gp.player_id,
    playerName: gp.player_name,
    position: gp.position,
    totalScore: totalMap.get(gp.id) ?? 0,
  }));

  // Rounds
  const roundRows = db.getAllSync<DbRound>(
    "SELECT * FROM rounds WHERE game_id = ? ORDER BY round_number ASC",
    gameId
  );

  const rounds: Round[] = roundRows.map(r => {
    const sRows = db.getAllSync<DbScore & { player_name: string }>(
      `SELECT s.*, gp.player_id,
              (SELECT name FROM players WHERE id = gp.player_id) AS player_name
       FROM scores s
       JOIN game_players gp ON gp.id = s.game_player_id
       WHERE s.round_id = ?`,
      r.id
    );
    const scores: RoundScore[] = sRows.map(s => ({
      id: s.id,
      roundId: s.round_id,
      gamePlayerId: s.game_player_id,
      playerName: s.player_name,
      score: s.score,
    }));
    return {
      id: r.id,
      gameId: r.game_id,
      roundNumber: r.round_number,
      scores,
      createdAt: r.created_at,
    };
  });

  return {
    id: g.id,
    name: g.name,
    maxScore: g.max_score,
    status: g.status,
    createdAt: g.created_at,
    updatedAt: g.updated_at,
    finishedAt: g.finished_at,
    players,
    rounds,
  };
}

export function deleteGame(id: string): void {
  getDb().runSync("DELETE FROM games WHERE id = ?", id);
}

// ─── Game Players ──────────────────────────────────────────────────────────

export function insertGamePlayer(gp: DbGamePlayer): void {
  getDb().runSync(
    "INSERT INTO game_players (id, game_id, player_id, position) VALUES (?, ?, ?, ?)",
    gp.id, gp.game_id, gp.player_id, gp.position
  );
}

// ─── Rounds ────────────────────────────────────────────────────────────────

export function insertRound(r: DbRound): void {
  getDb().runSync(
    "INSERT INTO rounds (id, game_id, round_number, created_at) VALUES (?, ?, ?, ?)",
    r.id, r.game_id, r.round_number, r.created_at
  );
}

export function deleteRound(roundId: string): void {
  getDb().runSync("DELETE FROM rounds WHERE id = ?", roundId);
}

export function getNextRoundNumber(gameId: string): number {
  const row = getDb().getFirstSync<{ max_num: number | null }>(
    "SELECT MAX(round_number) AS max_num FROM rounds WHERE game_id = ?", gameId
  );
  return (row?.max_num ?? 0) + 1;
}

// ─── Scores ────────────────────────────────────────────────────────────────

export function insertScore(s: DbScore): void {
  getDb().runSync(
    `INSERT INTO scores (id, round_id, game_player_id, score, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    s.id, s.round_id, s.game_player_id, s.score, s.created_at, s.updated_at
  );
}

export function updateScore(scoreId: string, newScore: number): void {
  getDb().runSync(
    "UPDATE scores SET score = ?, updated_at = ? WHERE id = ?",
    newScore, Date.now(), scoreId
  );
}

export function deleteScore(scoreId: string): void {
  getDb().runSync("DELETE FROM scores WHERE id = ?", scoreId);
}

export function getPlayerTotalScore(gamePlayerId: string): number {
  const row = getDb().getFirstSync<{ total: number | null }>(
    `SELECT SUM(s.score) AS total
     FROM scores s
     WHERE s.game_player_id = ?`,
    gamePlayerId
  );
  return row?.total ?? 0;
}

// ─── Score Activities ──────────────────────────────────────────────────────

export function insertActivity(a: DbScoreActivity): void {
  getDb().runSync(
    `INSERT INTO score_activities
     (id, game_id, player_id, activity_type, previous_score, new_score, description, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    a.id, a.game_id, a.player_id, a.activity_type,
    a.previous_score, a.new_score, a.description, a.created_at
  );
}

export function getActivitiesForGame(gameId: string): ScoreActivity[] {
  return getDb().getAllSync<DbScoreActivity>(
    "SELECT * FROM score_activities WHERE game_id = ? ORDER BY created_at DESC",
    gameId
  ).map(a => ({
    id: a.id,
    gameId: a.game_id,
    playerId: a.player_id,
    activityType: a.activity_type,
    previousScore: a.previous_score,
    newScore: a.new_score,
    description: a.description,
    createdAt: a.created_at,
  }));
}
