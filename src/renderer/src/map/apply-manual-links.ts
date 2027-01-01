/** Pure overlay that applies user-defined manual link overrides on top of an automatic Topology. */
import type { ManualLink } from '@shared/types/manual-links';
import type { MapEdge, Topology } from '../map-model';

const samePair = (a: string, b: string, x: string, y: string) => (a === x && b === y) || (a === y && b === x);

/**
 * Returns `topo` unchanged when `enabled` is false or there are no overrides. Otherwise hides
 * matching automatic edges and appends manual `add` edges (marked `manual: true`).
 */
export function applyManualLinks(topo: Topology, links: readonly ManualLink[], enabled: boolean): Topology {
  if (!enabled || !links.length) return topo;
  const nodeIds = new Set(topo.nodes.map((n) => n.id));
  const hides = links.filter((l) => l.mode === 'hide');
  const adds = links.filter((l) => l.mode === 'add' && nodeIds.has(l.sourceId) && nodeIds.has(l.targetId));

  const autoEdges = topo.edges;
  const visibleEdges = autoEdges.filter((e) => !hides.some((h) => samePair(e.source, e.target, h.sourceId, h.targetId)));
  const manualEdges: MapEdge[] = adds.map((l) => ({
    id: `manual:${l.id}`,
    source: l.sourceId,
    target: l.targetId,
    inferred: true,
    manual: true,
    manualConflict: autoEdges.some((e) => samePair(e.source, e.target, l.sourceId, l.targetId)),
    sourcePort: l.sourcePort,
    targetPort: l.targetPort,
  }));

  return {
    ...topo,
    edges: [...visibleEdges, ...manualEdges],
  };
}
