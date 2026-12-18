export interface PopulationTier {
  label: string;
  color: "red" | "orange" | "yellow" | "green" | "gray";
}

export function getPopulationTier(population: number): PopulationTier {
  if (population >= 10_000_000) return { label: "Mega City", color: "red" };
  if (population >= 1_000_000) return { label: "Large City", color: "orange" };
  if (population >= 100_000) return { label: "Medium City", color: "yellow" };
  if (population >= 10_000) return { label: "Small City", color: "green" };
  return { label: "Town", color: "gray" };
}
