import 'server-only';

import type { RoutingGraph } from '@/lib/routing/engine';
import { listPublishedRoutingRows } from '@/lib/repositories/transit';

const GRAPH_CACHE_MS = 5 * 60 * 1000;
let cachedGraph: RoutingGraph | null = null;
let cachedAt = 0;
let pendingLoad: Promise<RoutingGraph> | null = null;

async function buildPublishedGraph(): Promise<RoutingGraph> {
  const { routes: routeRows, routeStops } = await listPublishedRoutingRows();
  const routes = new Map(routeRows.map((route) => [route.id, {
    sourceId: route.id,
    code: route.route_code,
    name: route.route_name,
    mode: route.transport_mode,
  }]));
  const nodes = new Map<string, RoutingGraph['nodes'][number]>();
  const groups = new Map<string, typeof routeStops>();

  for (const row of routeStops) {
    if (!routes.has(row.route_id)) continue;
    nodes.set(row.stop.id, {
      sourceId: row.stop.id,
      name: row.stop.name,
      latitude: row.stop.latitude,
      longitude: row.stop.longitude,
      isHub: row.stop.is_hub,
    });
    const key = `${row.route_id}\u0000${row.direction_id}`;
    const directionRows = groups.get(key) ?? [];
    directionRows.push(row);
    groups.set(key, directionRows);
  }

  const edges: RoutingGraph['edges'] = [];
  for (const [key, directionRows] of groups) {
    directionRows.sort((a, b) => a.stop_sequence - b.stop_sequence);
    for (let index = 1; index < directionRows.length; index += 1) {
      const previous = directionRows[index - 1];
      const current = directionRows[index];
      const route = routes.get(current.route_id);
      if (!route || previous.direction_id !== current.direction_id) continue;
      edges.push({
        id: `${key}:${previous.stop_sequence}-${current.stop_sequence}`,
        fromStopId: previous.stop_id,
        toStopId: current.stop_id,
        routeSourceId: route.sourceId,
        directionCode: current.direction.direction_code,
        mode: route.mode,
        fromSequence: previous.stop_sequence,
        toSequence: current.stop_sequence,
        estimatedTravelSeconds: current.estimated_travel_seconds,
      });
    }
  }

  if (nodes.size === 0 || routes.size === 0 || edges.length === 0) throw new Error('Published transit network is empty.');
  return { schema: 'raasta.route-graph.v1', deployable: false, nodes: [...nodes.values()], routes: [...routes.values()], edges };
}

export async function loadPublishedGraph(): Promise<RoutingGraph> {
  if (cachedGraph && Date.now() - cachedAt < GRAPH_CACHE_MS) return cachedGraph;
  if (!pendingLoad) {
    pendingLoad = buildPublishedGraph().then((graph) => {
      cachedGraph = graph;
      cachedAt = Date.now();
      return graph;
    }).finally(() => {
      pendingLoad = null;
    });
  }
  return pendingLoad;
}
