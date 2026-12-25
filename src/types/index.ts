// ─── Enums ─────────────────────────────────────────────────────────────────

export type GameStatus = "ongoing" | "finished" | "abandoned";

export type ActivityType =
  | "score_add"
  | "score_edit"
  | "score_delete"
  | "burn"
  | "game_start"
  | "game_end";

// ─── Database row types (raw from SQLite) ───────────────────────────────────

export interface DbGame {
  id: string;
  name: string;
  max_score: number;
  status: GameStatus;
  created_at: number;
  updated_at: number;
  finished_at: number | null;
}

export interface DbPlayer {
  id: string;
  name: string;
  created_at: number;
}

export interface DbGamePlayer {
  id: string;
  game_id: string;
  player_id: string;
  position: number;
}

export interface DbRound {
  id: string;
  game_id: string;
  round_number: number;
  created_at: number;
}

export interface DbScore {
  id: string;
  round_id: string;
  game_player_id: string;
  score: number;
  created_at: number;
  updated_at: number;
}

export interface DbScoreActivity {
  id: string;
  game_id: string;
  player_id: string;
  activity_type: ActivityType;
  previous_score: number;
  new_score: number;
  description: string;
  created_at: number;
}

// ─── Application domain types ───────────────────────────────────────────────

export interface Player {
  id: string;
  name: string;
  createdAt: number;
}

export interface GamePlayer {
  id: string;          // game_player.id
  gameId: string;
  playerId: string;
  playerName: string;
  position: number;
  totalScore: number;  // computed from scores
}

export interface RoundScore {
  id: string;
  roundId: string;
  gamePlayerId: string;
  playerName: string;
  score: number;
}

export interface Round {
  id: string;
  gameId: string;
  roundNumber: number;
  scores: RoundScore[];
  createdAt: number;
}

export interface Game {
  id: string;
  name: string;
  maxScore: number;
  status: GameStatus;
  createdAt: number;
  updatedAt: number;
  finishedAt: number | null;
  players: GamePlayer[];  // enriched
  rounds: Round[];
}

export interface ScoreActivity {
  id: string;
  gameId: string;
  playerId: string;
  activityType: ActivityType;
  previousScore: number;
  newScore: number;
  description: string;
  createdAt: number;
}

// ─── UI helpers ─────────────────────────────────────────────────────────────

export interface GameListItem {
  id: string;
  name: string;
  status: GameStatus;
  playerCount: number;
  roundCount: number;
  createdAt: number;
  finishedAt: number | null;
}

export interface PlayerRanking {
  gamePlayerId: string;
  playerId: string;
  playerName: string;
  totalScore: number;
  rank: number;
  isBest: boolean;    // lowest score
  isWorst: boolean;   // highest score
  isBurnable: boolean;
}

// Burn score eligibility result
export interface BurnCandidate {
  gamePlayerId: string;
  playerId: string;
  playerName: string;
  currentTotal: number;
  lowestTotal: number;        // the leading player's total
  eligibleAmount: number;     // how many points would be reset
  reason: string;
}
