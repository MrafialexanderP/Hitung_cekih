export const GAME_RULES = {
  MIN_PLAYERS: 2,
  MAX_PLAYERS: 8,
  DEFAULT_MAX_SCORE: 100,
  MAX_SCORE_OPTIONS: [50, 100, 150, 200, 500, 1000],
} as const;

/**
 * BURN SCORE RULES
 * ─────────────────────────────────────────────────────────────────────────────
 * "Bakar skor" (burn score) is a Cekih mechanic where a player who falls behind
 * can have their score reset based on another player's position.
 *
 * IMPORTANT: The exact algorithm is kept in src/services/burnScore.ts as a
 * separate pluggable module. These constants define the configurable thresholds.
 *
 * Known rules from reference app:
 * - A player is eligible to burn when their total score has been "passed" by
 *   another player (i.e., the leading player's score is lower AND the gap is
 *   significant, depending on variant).
 * - The burn resets the eligible player's score to match or be relative to
 *   the leading player's score.
 * - The activity is logged in score_activities.
 *
 * Since the exact variant rule is not publicly documented, the burn service
 * exposes a configurable strategy. Update burnScore.ts when confirmed.
 */
export const BURN_RULES = {
  /**
   * Strategy: "passed_by_leader"
   * A player can burn their score when the player with the LOWEST total has
   * "lapped" them — meaning the leader's score is lower than (this player's
   * score - max_score). The burn sets their score to the leader's score.
   *
   * This is the most common Cekih variant. Update if different rule confirmed.
   */
  STRATEGY: "passed_by_leader" as const,
} as const;
