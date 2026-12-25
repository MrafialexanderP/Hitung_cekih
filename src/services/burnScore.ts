/**
 * BURN SCORE SERVICE
 * ─────────────────────────────────────────────────────────────────────────────
 * "Bakar skor" is a Cekih mechanic that lets a losing player reset their total
 * score when the leading (lowest-score) player has "lapped" them.
 *
 * HOW IT WORKS (strategy: "passed_by_leader"):
 * ─────────────────────────────────────���───────
 * In Cekih, scores accumulate. The player with the LOWEST total score is
 * winning. A player is eligible to "burn" their score when:
 *
 *   leader_total + max_score <= their_total
 *
 * i.e., the leader is a full "lap" (max_score) ahead.
 *
 * When burned, the player's score is reset to match the leader's total.
 * This is implemented by inserting a negative adjustment score equal to:
 *
 *   adjustment = -(their_total - leader_total)
 *
 * Example:
 *   max_score = 100, leader total = 20, player total = 125
 *   125 >= 20 + 100 → eligible
 *   adjustment = -(125 - 20) = -105
 *   new total = 125 + (-105) = 20
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * NOTE: This module is intentionally isolated. If the actual Cekih variant uses
 * a different rule, only this file needs to change.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { GamePlayer, BurnCandidate } from "@/types";

/**
 * Returns the list of players currently eligible to burn their score.
 * Returns an empty array if no one qualifies.
 */
export function getBurnCandidates(
  players: GamePlayer[],
  maxScore: number
): BurnCandidate[] {
  if (players.length < 2) return [];

  // The leader has the lowest total score
  const lowestTotal = Math.min(...players.map(p => p.totalScore));
  const threshold = lowestTotal + maxScore;

  const candidates: BurnCandidate[] = [];

  for (const p of players) {
    if (p.totalScore >= threshold) {
      candidates.push({
        gamePlayerId: p.id,
        playerId: p.playerId,
        playerName: p.playerName,
        currentTotal: p.totalScore,
        lowestTotal,
        eligibleAmount: p.totalScore - lowestTotal, // amount burned
        reason: `Skor ${p.playerName} (${p.totalScore}) sudah dilewati pemimpin (${lowestTotal}) sejauh ${maxScore} poin`,
      });
    }
  }

  return candidates;
}

/**
 * Calculates the score adjustment needed when burning a specific player.
 * Returns a negative number to subtract from their total.
 */
export function calculateBurnAdjustment(
  currentTotal: number,
  lowestTotal: number
): number {
  // Reset to match the leader's total
  return -(currentTotal - lowestTotal);
}
