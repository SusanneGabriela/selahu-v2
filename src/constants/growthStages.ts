export type GrowthStage = {
  label: string;
  icon: string; // MaterialCommunityIcons name
};

/**
 * Thresholds are a design assumption (not specified exactly in the
 * brief) chosen so the first stage change happens quickly -- within
 * the first week -- to reward early consistency, then spaces out.
 * Tune freely; nothing else depends on these exact numbers.
 */
const STAGES: { minDays: number; label: string; icon: string }[] = [
  { minDays: 0, label: "Seed", icon: "seed-outline" },
  { minDays: 3, label: "Sprout", icon: "sprout-outline" },
  { minDays: 14, label: "Small Tree", icon: "tree-outline" },
  { minDays: 45, label: "Big Tree", icon: "tree" },
];

export function getGrowthStage(daysLived: number): GrowthStage {
  let current = STAGES[0];

  for (const stage of STAGES) {
    if (daysLived >= stage.minDays) {
      current = stage;
    }
  }

  return { label: current.label, icon: current.icon };
}
