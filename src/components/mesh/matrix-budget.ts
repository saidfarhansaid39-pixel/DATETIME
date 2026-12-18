const NAV_LINKS = 12;
const FOOTER_LINKS = 19;
const CONTEXTUAL_BUDGET = 119;

export function computeLinkBudget(
  toolCount: number,
  geoCount: number
): { maxTools: number; maxGeo: number; overBudget: number } {
  const maxTools = Math.min(toolCount, Math.floor(CONTEXTUAL_BUDGET * 0.6));
  const maxGeo = Math.min(geoCount, CONTEXTUAL_BUDGET - maxTools);
  const overBudget = Math.max(0, toolCount + geoCount - CONTEXTUAL_BUDGET);
  return { maxTools, maxGeo, overBudget };
}
