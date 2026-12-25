/**
 * SQL schema definitions — single source of truth for table structure.
 * Each string is executed in order during initDatabase().
 */

export const SCHEMA_STATEMENTS = [
  `PRAGMA foreign_keys = ON`,
  `PRAGMA journal_mode = WAL`,

  // ── games ────────────────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS games (
    id          TEXT    PRIMARY KEY,
    name        TEXT    NOT NULL,
    max_score   INTEGER NOT NULL DEFAULT 100,
    status      TEXT    NOT NULL DEFAULT 'ongoing'
                        CHECK(status IN ('ongoing','finished','abandoned')),
    created_at  INTEGER NOT NULL,
    updated_at  INTEGER NOT NULL,
    finished_at INTEGER
  )`,

  // ── players ──────────────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS players (
    id         TEXT    PRIMARY KEY,
    name       TEXT    NOT NULL UNIQUE,
    created_at INTEGER NOT NULL
  )`,

  // ── game_players ─────────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS game_players (
    id        TEXT    PRIMARY KEY,
    game_id   TEXT    NOT NULL REFERENCES games(id)   ON DELETE CASCADE,
    player_id TEXT    NOT NULL REFERENCES players(id) ON DELETE RESTRICT,
    position  INTEGER NOT NULL
  )`,

  // ── rounds ───────────────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS rounds (
    id           TEXT    PRIMARY KEY,
    game_id      TEXT    NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    round_number INTEGER NOT NULL,
    created_at   INTEGER NOT NULL,
    UNIQUE(game_id, round_number)
  )`,

  // ── scores ───────────────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS scores (
    id             TEXT    PRIMARY KEY,
    round_id       TEXT    NOT NULL REFERENCES rounds(id)      ON DELETE CASCADE,
    game_player_id TEXT    NOT NULL REFERENCES game_players(id) ON DELETE CASCADE,
    score          INTEGER NOT NULL DEFAULT 0,
    created_at     INTEGER NOT NULL,
    updated_at     INTEGER NOT NULL,
    UNIQUE(round_id, game_player_id)
  )`,

  // ── score_activities ─────────────────────────────────────────────────────
  `CREATE TABLE IF NOT EXISTS score_activities (
    id             TEXT    PRIMARY KEY,
    game_id        TEXT    NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    player_id      TEXT    NOT NULL,
    activity_type  TEXT    NOT NULL,
    previous_score INTEGER NOT NULL DEFAULT 0,
    new_score      INTEGER NOT NULL DEFAULT 0,
    description    TEXT    NOT NULL DEFAULT '',
    created_at     INTEGER NOT NULL
  )`,

  // ── indexes ──────────────────────────────────────────────────────────────
  `CREATE INDEX IF NOT EXISTS idx_game_players_game ON game_players(game_id)`,
  `CREATE INDEX IF NOT EXISTS idx_rounds_game       ON rounds(game_id)`,
  `CREATE INDEX IF NOT EXISTS idx_scores_round      ON scores(round_id)`,
  `CREATE INDEX IF NOT EXISTS idx_activities_game   ON score_activities(game_id)`,
];
