import type { GamePlayer, PlayerRanking } from "@/types";

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("id-ID", {
    day: "2-digit", month: "short", year: "numeric",
  });
}

export function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString("id-ID", {
    hour: "2-digit", minute: "2-digit",
  });
}

export function formatDateTime(ts: number): string {
  return `${formatDate(ts)}, ${formatTime(ts)}`;
}

/** Build ranked list from game players. Lower total = better rank. */
export function buildRankings(players: GamePlayer[], maxScore: number): PlayerRanking[] {
  const sorted = [...players].sort((a, b) => a.totalScore - b.totalScore);
  const lowestScore = sorted[0]?.totalScore ?? 0;
  const highestScore = sorted[sorted.length - 1]?.totalScore ?? 0;

  return sorted.map((p, i) => ({
    gamePlayerId: p.id,
    playerId: p.playerId,
    playerName: p.playerName,
    totalScore: p.totalScore,
    rank: i + 1,
    isBest: p.totalScore === lowestScore,
    isWorst: p.totalScore === highestScore && players.length > 1,
    isBurnable: false, // computed separately via burnScore service
  }));
}
