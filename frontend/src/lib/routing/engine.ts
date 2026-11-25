export type Coordinate = { latitude: number; longitude: number };

export type RoutingGraph = {
  schema: 'raasta.route-graph.v1';
  deployable: boolean;
  nodes: Array<{ sourceId: string; name: string; latitude: number; longitude: number; isHub?: boolean }>;
  routes: Array<{ sourceId: string; code: string; name: string; mode: 'bus' | 'metro' }>;
  edges: Array<{
    id: string;
    fromStopId: string;
    toStopId: string;
    routeSourceId: string;
    directionCode: string;
    mode: 'bus' | 'metro';
    fromSequence: number;
    toSequence: number;
    estimatedTravelSeconds: number | null;
  }>;
};

export type RoutingOptions = {
  maxAccessWalkMeters?: number;
  maxTransferWalkMeters?: number;
  maxEgressWalkMeters?: number;
  maxNearbyStops?: number;
  maxResults?: number;
  walkingSpeedMetersPerSecond?: number;
  walkingDistanceMultiplier?: number;
  maxSearchExpansions?: number;
  maxGraphNodes?: number;
  maxGraphEdges?: number;
};

// Load this configuration on the server from trusted routing settings; never accept it from the browser/request.
export type FeederPricingConfig = {
  baseFareMin: number;
  baseFareMax: number;
  perKmRateMin: number;
  perKmRateMax: number;
  minimumFare: number;
  maximumFare: number;
  roadDistanceMultiplier: number;
  feederSpeedMetersPerSecond: number;
  maxRideDistanceMeters: number;
  maxCandidateHubs: number;
  maxFeederRides: 1 | 2;
  minimumTimeSavedSeconds: number;
  configurationTimestamp: string;
};

export type FeederFareEstimate = {
  minimum: number;
  maximum: number;
  midpoint: number;
  distanceMeters: number;
  durationSeconds: number;
  pricingMethod: 'configured-distance-estimate';
  confidence: 'low';
  dataTimestamp: string;
};

export type JourneyLeg = {
  mode: 'walk' | 'bus' | 'metro' | 'feeder';
  from: string;
  to: string;
  fromStopId?: string;
  toStopId?: string;
  routeSourceId?: string;
  routeCode?: string;
  directionCode?: string;
  distanceMeters: number;
  durationSeconds: number | null;
  estimated: boolean;
  fareEstimate?: FeederFareEstimate;
};

export type RoutingJourney = {
  id: string;
  label: 'Fastest' | 'Easiest' | 'Recommended';
  legs: JourneyLeg[];
  totalDurationSeconds: number | null;
  totalFare: null;
  transferCount: number;
  walkingDistanceMeters: number;
  isEstimate: true;
};

const DEFAULTS = {
  maxAccessWalkMeters: 1500,
  maxTransferWalkMeters: 500,
  maxEgressWalkMeters: 1500,
  maxNearbyStops: 5,
  maxResults: 3,
  walkingSpeedMetersPerSecond: 1.2,
  walkingDistanceMultiplier: 1.3,
  maxSearchExpansions: 250_000,
  maxGraphNodes: 100_000,
  maxGraphEdges: 500_000,
} as const;
const EARTH_RADIUS_METERS = 6_371_000;

function validCoordinate(point: Coordinate, label: string): void {
  if (!Number.isFinite(point.latitude) || point.latitude < -90 || point.latitude > 90 ||
      !Number.isFinite(point.longitude) || point.longitude < -180 || point.longitude > 180) {
    throw new Error(`${label} coordinates are invalid.`);
  }
}

export function haversineMeters(a: Coordinate, b: Coordinate): number {
  validCoordinate(a, 'First');
  validCoordinate(b, 'Second');
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const latitudeDelta = radians(b.latitude - a.latitude);
  const longitudeDelta = radians(b.longitude - a.longitude);
  const term = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude)) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(Math.min(1, term)));
}

export function estimateFeederFare(distanceMeters: number, config: FeederPricingConfig, generatedAt = new Date().toISOString()): FeederFareEstimate {
  const numericValues = [config.baseFareMin, config.baseFareMax, config.perKmRateMin, config.perKmRateMax,
    config.minimumFare, config.maximumFare, config.roadDistanceMultiplier, config.feederSpeedMetersPerSecond,
    config.maxRideDistanceMeters, config.maxCandidateHubs, config.minimumTimeSavedSeconds, distanceMeters];
  if (numericValues.some((value) => !Number.isFinite(value) || value < 0) || config.roadDistanceMultiplier < 1 ||
      config.roadDistanceMultiplier > 5 || config.feederSpeedMetersPerSecond < 0.5 || config.feederSpeedMetersPerSecond > 40 ||
      config.maxRideDistanceMeters <= 0 || config.maxRideDistanceMeters > 50_000 ||
      config.maximumFare > 100_000 || config.perKmRateMax > 10_000 || config.minimumTimeSavedSeconds > 86_400 ||
      !Number.isInteger(config.maxCandidateHubs) || config.maxCandidateHubs < 1 || config.maxCandidateHubs > 5 ||
      ![1, 2].includes(config.maxFeederRides) || config.baseFareMin > config.baseFareMax ||
      config.perKmRateMin > config.perKmRateMax || config.minimumFare > config.maximumFare ||
      !Number.isFinite(Date.parse(config.configurationTimestamp)) || !Number.isFinite(Date.parse(generatedAt))) {
    throw new Error('Feeder pricing configuration or distance is invalid.');
  }
  const kilometers = distanceMeters / 1000;
  const clamp = (fare: number) => Math.min(config.maximumFare, Math.max(config.minimumFare, fare));
  const minimum = Number(clamp(config.baseFareMin + kilometers * config.perKmRateMin).toFixed(2));
  const maximum = Number(clamp(config.baseFareMax + kilometers * config.perKmRateMax).toFixed(2));
  return {
    minimum,
    maximum,
    midpoint: Number(((minimum + maximum) / 2).toFixed(2)),
    distanceMeters,
    durationSeconds: distanceMeters / config.feederSpeedMetersPerSecond,
    pricingMethod: 'configured-distance-estimate',
    confidence: 'low',
    dataTimestamp: generatedAt,
  };
}

type Stop = RoutingGraph['nodes'][number];
type RideEdge = RoutingGraph['edges'][number];
type DirectedPattern = { routeSourceId: string; directionCode: string; mode: 'bus' | 'metro'; edges: RideEdge[] };
type NearbyStop = { stop: Stop; distance: number };

function nearestStops(stops: Stop[], point: Coordinate, maximum: number, limit: number): NearbyStop[] {
  const nearby: NearbyStop[] = [];
  for (const stop of stops) {
    const distance = haversineMeters(point, stop);
    if (distance <= maximum) nearby.push({ stop, distance });
  }
  nearby.sort((a, b) => a.distance - b.distance || a.stop.sourceId.localeCompare(b.stop.sourceId));
  return nearby.slice(0, limit);
}

function validateGraph(graph: RoutingGraph, options: Record<keyof typeof DEFAULTS, number>): { stops: Map<string, Stop>; routes: Map<string, RoutingGraph['routes'][number]>; patterns: DirectedPattern[] } {
  if (!graph || graph.schema !== 'raasta.route-graph.v1' || !Array.isArray(graph.nodes) || !Array.isArray(graph.routes) || !Array.isArray(graph.edges)) {
    throw new Error('Unsupported or invalid Raasta routing graph.');
  }
  if (graph.nodes.length > options.maxGraphNodes || graph.edges.length > options.maxGraphEdges) throw new Error('Routing graph exceeds configured size limits.');

  const stops = new Map<string, Stop>();
  for (const stop of graph.nodes) {
    if (!stop || typeof stop.sourceId !== 'string' || !stop.sourceId || typeof stop.name !== 'string' || !stop.name) throw new Error('Routing graph contains an invalid stop.');
    if (stop.isHub !== undefined && typeof stop.isHub !== 'boolean') throw new Error(`Stop "${stop.sourceId}" has invalid hub metadata.`);
    validCoordinate(stop, `Stop ${stop.sourceId}`);
    if (stops.has(stop.sourceId)) throw new Error(`Routing graph contains duplicate stop "${stop.sourceId}".`);
    stops.set(stop.sourceId, stop);
  }
  const routes = new Map<string, RoutingGraph['routes'][number]>();
  for (const route of graph.routes) {
    if (!route || typeof route.sourceId !== 'string' || !route.sourceId || typeof route.code !== 'string' || !['bus', 'metro'].includes(route.mode)) throw new Error('Routing graph contains an invalid route.');
    if (routes.has(route.sourceId)) throw new Error(`Routing graph contains duplicate route "${route.sourceId}".`);
    routes.set(route.sourceId, route);
  }

  const grouped = new Map<string, RideEdge[]>();
  for (const edge of graph.edges) {
    if (!edge || typeof edge.id !== 'string' || !edge.id || !stops.has(edge.fromStopId) || !stops.has(edge.toStopId) ||
        !routes.has(edge.routeSourceId) || !['bus', 'metro'].includes(edge.mode) || !Number.isInteger(edge.fromSequence) ||
        !Number.isInteger(edge.toSequence) || edge.toSequence <= edge.fromSequence ||
        (edge.estimatedTravelSeconds !== null && (!Number.isFinite(edge.estimatedTravelSeconds) || edge.estimatedTravelSeconds < 0))) {
      throw new Error(`Routing graph contains an invalid directed edge${edge?.id ? ` "${edge.id}"` : ''}.`);
    }
    if (routes.get(edge.routeSourceId)?.mode !== edge.mode) throw new Error(`Edge "${edge.id}" does not match its route mode.`);
    const key = `${edge.routeSourceId}\u0000${edge.directionCode}`;
    const list = grouped.get(key) ?? [];
    list.push(edge);
    grouped.set(key, list);
  }

  const patterns: DirectedPattern[] = [];
  for (const [key, edges] of grouped) {
    edges.sort((a, b) => a.fromSequence - b.fromSequence);
    for (let index = 1; index < edges.length; index += 1) {
      if (edges[index].fromSequence < edges[index - 1].toSequence) throw new Error(`Direction "${key}" has overlapping or duplicate edges.`);
      if (edges[index].fromSequence === edges[index - 1].toSequence && edges[index].fromStopId !== edges[index - 1].toStopId) {
        throw new Error(`Direction "${key}" has disconnected consecutive edges.`);
      }
    }
    patterns.push({ routeSourceId: edges[0].routeSourceId, directionCode: edges[0].directionCode, mode: edges[0].mode, edges });
  }
  return { stops, routes, patterns };
}

function walkLeg(from: string, to: string, fromStopId: string | undefined, toStopId: string | undefined, distanceMeters: number, speed: number): JourneyLeg {
  return { mode: 'walk', from, to, fromStopId, toStopId, distanceMeters, durationSeconds: distanceMeters / speed, estimated: true };
}

function planWithoutFeeder(
  graph: RoutingGraph,
  origin: Coordinate,
  destination: Coordinate,
  options: RoutingOptions = {},
): RoutingJourney[] {
  validCoordinate(origin, 'Origin');
  validCoordinate(destination, 'Destination');
  const config = { ...DEFAULTS, ...options };
  for (const [key, value] of Object.entries(config)) {
    const minimum = ['maxAccessWalkMeters', 'maxTransferWalkMeters', 'maxEgressWalkMeters'].includes(key) ? 0 : Number.MIN_VALUE;
    if (!Number.isFinite(value) || value < minimum) throw new Error(`Routing option "${key}" must be a finite ${minimum === 0 ? 'non-negative' : 'positive'} number.`);
  }
  if (!Number.isInteger(config.maxNearbyStops) || !Number.isInteger(config.maxResults) || !Number.isInteger(config.maxGraphNodes) || !Number.isInteger(config.maxGraphEdges)) throw new Error('Routing count limits must be integers.');
  if (!Number.isInteger(config.maxSearchExpansions)) throw new Error('Routing search expansion limit must be an integer.');
  const { stops, routes, patterns } = validateGraph(graph, config);
  const stopList = [...stops.values()];
  const starts = nearestStops(stopList, origin, config.maxAccessWalkMeters, config.maxNearbyStops);
  const endings = nearestStops(stopList, destination, config.maxEgressWalkMeters, config.maxNearbyStops);
  if (!starts.length || !endings.length) return [];
  const transferNeighbors = new Map<string, NearbyStop[]>();
  const cellWidth = Math.max(config.maxTransferWalkMeters / EARTH_RADIUS_METERS, 0.000001);
  const cell = (stop: Stop) => {
    const latitude = stop.latitude * Math.PI / 180;
    const longitude = stop.longitude * Math.PI / 180;
    return [Math.cos(latitude) * Math.cos(longitude), Math.cos(latitude) * Math.sin(longitude), Math.sin(latitude)] as const;
  };
  const spatialIndex = new Map<string, Stop[]>();
  const cellKey = (x: number, y: number, z: number) => `${Math.floor((x + 1) / cellWidth)}:${Math.floor((y + 1) / cellWidth)}:${Math.floor((z + 1) / cellWidth)}`;
  for (const stop of stopList) {
    const [x, y, z] = cell(stop);
    const key = cellKey(x, y, z);
    const entries = spatialIndex.get(key) ?? [];
    entries.push(stop);
    spatialIndex.set(key, entries);
  }
  for (const stop of stopList) {
    const [x, y, z] = cell(stop);
    const centerX = Math.floor((x + 1) / cellWidth);
    const centerY = Math.floor((y + 1) / cellWidth);
    const centerZ = Math.floor((z + 1) / cellWidth);
    const nearby: NearbyStop[] = [];
    for (let dx = -1; dx <= 1; dx += 1) for (let dy = -1; dy <= 1; dy += 1) for (let dz = -1; dz <= 1; dz += 1) {
      for (const candidate of spatialIndex.get(`${centerX + dx}:${centerY + dy}:${centerZ + dz}`) ?? []) {
        const distance = haversineMeters(stop, candidate);
        if (distance <= config.maxTransferWalkMeters) nearby.push({ stop: candidate, distance });
      }
    }
    nearby.sort((a, b) => a.distance - b.distance || a.stop.sourceId.localeCompare(b.stop.sourceId));
    transferNeighbors.set(stop.sourceId, nearby.slice(0, config.maxNearbyStops + 1));
  }
  const boardingsByStop = new Map<string, Array<{ pattern: DirectedPattern; index: number }>>();
  for (const pattern of patterns) for (let index = 0; index < pattern.edges.length; index += 1) {
    const stopId = pattern.edges[index].fromStopId;
    const boardings = boardingsByStop.get(stopId) ?? [];
    boardings.push({ pattern, index });
    boardingsByStop.set(stopId, boardings);
  }

  const candidates: RoutingJourney[] = [];
  const candidateIds = new Set<string>();
  let searchExpansions = 0;
  const addCandidate = (legs: JourneyLeg[], transferCount: number) => {
    if (legs.length === 0 || candidates.length >= config.maxSearchExpansions) return;
    const walkingDistanceMeters = legs.reduce((sum, leg) => sum + (leg.mode === 'walk' ? leg.distanceMeters : 0), 0);
    const durations = legs.map((leg) => leg.durationSeconds);
    const totalDurationSeconds = durations.every((duration): duration is number => duration !== null)
      ? durations.reduce((sum, duration) => sum + duration, 0)
      : null;
    const canonical = legs.map((leg) => `${leg.mode}:${leg.routeSourceId ?? ''}:${leg.fromStopId ?? leg.from}>${leg.toStopId ?? leg.to}`).join('|');
    if (candidateIds.has(canonical)) return;
    candidateIds.add(canonical);
    candidates.push({ id: canonical, label: 'Recommended', legs, totalDurationSeconds, totalFare: null, transferCount, walkingDistanceMeters, isEstimate: true });
  };

  const rideLeg = (edgePath: RideEdge[], fromStopId: string, toStopId: string): JourneyLeg => {
    const first = edgePath[0];
    const from = stops.get(fromStopId)!;
    const to = stops.get(toStopId)!;
    const route = routes.get(first.routeSourceId)!;
    const distanceMeters = edgePath.reduce((sum, edge) => sum + haversineMeters(stops.get(edge.fromStopId)!, stops.get(edge.toStopId)!), 0);
    const edgeDurations = edgePath.map((edge) => edge.estimatedTravelSeconds);
    const durationSeconds = edgeDurations.every((duration): duration is number => duration !== null)
      ? edgeDurations.reduce((sum, duration) => sum + duration, 0)
      : null;
    return { mode: first.mode, from: from.name, to: to.name, fromStopId, toStopId, routeSourceId: first.routeSourceId, routeCode: route.code, directionCode: first.directionCode, distanceMeters, durationSeconds, estimated: true };
  };

  for (const start of starts) {
    const access = start.distance > 0 ? walkLeg('Origin', start.stop.name, undefined, start.stop.sourceId, start.distance, config.walkingSpeedMetersPerSecond) : null;
    for (const { pattern, index: boardIndex } of boardingsByStop.get(start.stop.sourceId) ?? []) {
        const firstPath: RideEdge[] = [];
        for (let alightIndex = boardIndex; alightIndex < pattern.edges.length; alightIndex += 1) {
          if (++searchExpansions > config.maxSearchExpansions) break;
          const edge = pattern.edges[alightIndex];
          if (alightIndex > boardIndex && pattern.edges[alightIndex - 1].toStopId !== edge.fromStopId) break;
          firstPath.push(edge);
          const alightStopId = edge.toStopId;
          const transitLeg = rideLeg(firstPath, start.stop.sourceId, alightStopId);
          const egress = endings.find(({ stop }) => stop.sourceId === alightStopId);
          if (egress) {
            const legs = [...(access ? [walkLeg(access.from, access.to, access.fromStopId, access.toStopId, access.distanceMeters * config.walkingDistanceMultiplier, config.walkingSpeedMetersPerSecond)] : []), transitLeg];
            if (egress.distance > 0) legs.push(walkLeg(transitLeg.to, 'Destination', alightStopId, undefined, egress.distance * config.walkingDistanceMultiplier, config.walkingSpeedMetersPerSecond));
            addCandidate(legs, 0);
          }
          for (const nearby of transferNeighbors.get(alightStopId) ?? []) {
            const transferStop = nearby.stop;
            const transferWalk = transferStop.sourceId === alightStopId
              ? null
              : walkLeg(transitLeg.to, transferStop.name, alightStopId, transferStop.sourceId, nearby.distance * config.walkingDistanceMultiplier, config.walkingSpeedMetersPerSecond);
            for (const { pattern: secondPattern, index: secondBoard } of boardingsByStop.get(transferStop.sourceId) ?? []) {
                if (secondPattern.routeSourceId === pattern.routeSourceId && secondPattern.directionCode === pattern.directionCode) continue;
                const secondPath: RideEdge[] = [];
                for (let secondAlight = secondBoard; secondAlight < secondPattern.edges.length; secondAlight += 1) {
                  if (++searchExpansions > config.maxSearchExpansions) break;
                  const secondEdge = secondPattern.edges[secondAlight];
                  if (secondAlight > secondBoard && secondPattern.edges[secondAlight - 1].toStopId !== secondEdge.fromStopId) break;
                  secondPath.push(secondEdge);
                  const finalStopId = secondEdge.toStopId;
                  const finalAccess = endings.find(({ stop }) => stop.sourceId === finalStopId);
                  if (!finalAccess) continue;
                  const secondLeg = rideLeg(secondPath, transferStop.sourceId, finalStopId);
                  const legs = [...(access ? [walkLeg(access.from, access.to, access.fromStopId, access.toStopId, access.distanceMeters * config.walkingDistanceMultiplier, config.walkingSpeedMetersPerSecond)] : []), transitLeg, ...(transferWalk ? [transferWalk] : []), secondLeg];
                  if (finalAccess.distance > 0) legs.push(walkLeg(secondLeg.to, 'Destination', finalStopId, undefined, finalAccess.distance * config.walkingDistanceMultiplier, config.walkingSpeedMetersPerSecond));
                  addCandidate(legs, 1);
                }
                if (searchExpansions > config.maxSearchExpansions) break;
            }
            if (searchExpansions > config.maxSearchExpansions) break;
          }
          if (searchExpansions > config.maxSearchExpansions) break;
        }
        if (searchExpansions > config.maxSearchExpansions) break;
    }
    if (searchExpansions > config.maxSearchExpansions) break;
  }

  candidates.sort((a, b) => {
    if (a.totalDurationSeconds !== null && b.totalDurationSeconds !== null && a.totalDurationSeconds !== b.totalDurationSeconds) return a.totalDurationSeconds - b.totalDurationSeconds;
    if (a.transferCount !== b.transferCount) return a.transferCount - b.transferCount;
    if (a.walkingDistanceMeters !== b.walkingDistanceMeters) return a.walkingDistanceMeters - b.walkingDistanceMeters;
    return a.id.localeCompare(b.id);
  });
  const results = candidates.slice(0, config.maxResults);
  if (results.length === 0) return [];
  if (results.length === 1) results[0].label = 'Recommended';
  else if (results.length > 1 && results.every((journey) => journey.totalDurationSeconds !== null)) {
    results[0].label = 'Fastest';
    results[1].label = 'Easiest';
  } else {
    results[0].label = 'Easiest';
    if (results[1]) results[1].label = 'Recommended';
  }
  return results;
}

type FeederCandidate = { stop: Stop; straightLineMeters: number; isOutbound: boolean };

function feederTargets(graph: RoutingGraph, point: Coordinate, config: FeederPricingConfig, mode: 'outbound' | 'inbound'): FeederCandidate[] {
  const usefulStopIds = new Set(graph.edges.map((edge) => mode === 'outbound' ? edge.fromStopId : edge.toStopId));
  return graph.nodes.filter((stop) => usefulStopIds.has(stop.sourceId))
    .map((stop) => ({ stop, straightLineMeters: haversineMeters(point, stop), isOutbound: mode === 'outbound' }))
    .filter(({ straightLineMeters }) => straightLineMeters > 0 && straightLineMeters * config.roadDistanceMultiplier <= config.maxRideDistanceMeters)
    .sort((a, b) => Number(b.stop.isHub === true) - Number(a.stop.isHub === true) || a.straightLineMeters - b.straightLineMeters || a.stop.sourceId.localeCompare(b.stop.sourceId))
    .slice(0, config.maxCandidateHubs);
}

function feederLeg(from: string, to: string, fromStopId: string | undefined, toStopId: string | undefined, straightLineMeters: number, config: FeederPricingConfig): JourneyLeg {
  const distanceMeters = straightLineMeters * config.roadDistanceMultiplier;
  return {
    mode: 'feeder', from, to, fromStopId, toStopId, distanceMeters,
    durationSeconds: distanceMeters / config.feederSpeedMetersPerSecond,
    estimated: true,
    fareEstimate: estimateFeederFare(distanceMeters, config),
  };
}

function meaningfulFeederBenefit(straightLineMeters: number, options: RoutingOptions, config: FeederPricingConfig): boolean {
  const walkEstimate = straightLineMeters * (options.walkingDistanceMultiplier ?? DEFAULTS.walkingDistanceMultiplier);
  const walkSeconds = walkEstimate / (options.walkingSpeedMetersPerSecond ?? DEFAULTS.walkingSpeedMetersPerSecond);
  const rideSeconds = straightLineMeters * config.roadDistanceMultiplier / config.feederSpeedMetersPerSecond;
  return walkSeconds - rideSeconds >= config.minimumTimeSavedSeconds;
}

function validateFeederConfig(config: FeederPricingConfig): void {
  if (!config || !Number.isFinite(config.configurationTimestamp ? Date.parse(config.configurationTimestamp) : NaN)) {
    throw new Error('Feeder pricing configuration is required and must include a valid timestamp.');
  }
  estimateFeederFare(0, config);
}

export function planTransitJourneys(
  graph: RoutingGraph,
  origin: Coordinate,
  destination: Coordinate,
  options: RoutingOptions & { feederPricing?: FeederPricingConfig } = {},
): RoutingJourney[] {
  validCoordinate(origin, 'Origin');
  validCoordinate(destination, 'Destination');
  const { feederPricing, ...transitOptions } = options;
  const base = planWithoutFeeder(graph, origin, destination, transitOptions);
  if (!feederPricing) return base;
  validateFeederConfig(feederPricing);

  const feederCandidates: RoutingJourney[] = [];
  const targets = [
    ...feederTargets(graph, origin, feederPricing, 'outbound'),
    ...feederTargets(graph, destination, feederPricing, 'inbound'),
  ];
  const accessTargets = targets.filter((target) => target.isOutbound && meaningfulFeederBenefit(target.straightLineMeters, transitOptions, feederPricing));
  const egressTargets = targets.filter((target) => !target.isOutbound && meaningfulFeederBenefit(target.straightLineMeters, transitOptions, feederPricing));
  const noFeederOptions = {
    ...transitOptions,
    maxResults: Math.min(transitOptions.maxResults ?? DEFAULTS.maxResults, 3),
    maxSearchExpansions: Math.min(transitOptions.maxSearchExpansions ?? DEFAULTS.maxSearchExpansions, 25_000),
  };

  for (const accessTarget of accessTargets) {
    const onward = planWithoutFeeder(graph, accessTarget.stop, destination, { ...noFeederOptions, maxAccessWalkMeters: 0 });
    for (const journey of onward) {
      const firstTransit = journey.legs.find((leg) => leg.mode === 'bus' || leg.mode === 'metro');
      if (!firstTransit || firstTransit.fromStopId !== accessTarget.stop.sourceId) continue;
      const ride = feederLeg('Origin', accessTarget.stop.name, undefined, accessTarget.stop.sourceId, accessTarget.straightLineMeters, feederPricing);
      feederCandidates.push({ ...journey, id: `feeder-in:${accessTarget.stop.sourceId}:${journey.id}`, legs: [ride, ...journey.legs], totalDurationSeconds: journey.totalDurationSeconds === null ? null : ride.durationSeconds! + journey.totalDurationSeconds });
    }
  }

  for (const egressTarget of egressTargets) {
    const approach = planWithoutFeeder(graph, origin, egressTarget.stop, { ...noFeederOptions, maxEgressWalkMeters: 0 });
    for (const journey of approach) {
      const lastTransit = [...journey.legs].reverse().find((leg) => leg.mode === 'bus' || leg.mode === 'metro');
      if (!lastTransit || lastTransit.toStopId !== egressTarget.stop.sourceId) continue;
      const ride = feederLeg(egressTarget.stop.name, 'Destination', egressTarget.stop.sourceId, undefined, egressTarget.straightLineMeters, feederPricing);
      feederCandidates.push({ ...journey, id: `feeder-out:${egressTarget.stop.sourceId}:${journey.id}`, legs: [...journey.legs, ride], totalDurationSeconds: journey.totalDurationSeconds === null ? null : journey.totalDurationSeconds + ride.durationSeconds! });
    }
  }

  if (feederPricing.maxFeederRides === 2) {
    for (const accessTarget of accessTargets) for (const egressTarget of egressTargets) {
      const between = planWithoutFeeder(graph, accessTarget.stop, egressTarget.stop, { ...noFeederOptions, maxAccessWalkMeters: 0, maxEgressWalkMeters: 0 });
      for (const journey of between) {
        const firstTransit = journey.legs.find((leg) => leg.mode === 'bus' || leg.mode === 'metro');
        const lastTransit = [...journey.legs].reverse().find((leg) => leg.mode === 'bus' || leg.mode === 'metro');
        if (!firstTransit || !lastTransit || firstTransit.fromStopId !== accessTarget.stop.sourceId || lastTransit.toStopId !== egressTarget.stop.sourceId) continue;
        const inLeg = feederLeg('Origin', accessTarget.stop.name, undefined, accessTarget.stop.sourceId, accessTarget.straightLineMeters, feederPricing);
        const outLeg = feederLeg(egressTarget.stop.name, 'Destination', egressTarget.stop.sourceId, undefined, egressTarget.straightLineMeters, feederPricing);
        feederCandidates.push({ ...journey, id: `feeder-both:${accessTarget.stop.sourceId}:${egressTarget.stop.sourceId}:${journey.id}`, legs: [inLeg, ...journey.legs, outLeg], totalDurationSeconds: journey.totalDurationSeconds === null ? null : inLeg.durationSeconds! + journey.totalDurationSeconds + outLeg.durationSeconds! });
      }
    }
  }

  const unique = new Map<string, RoutingJourney>();
  for (const journey of [...base, ...feederCandidates].slice(0, 500)) unique.set(journey.id, journey);
  const ranked = [...unique.values()].sort((a, b) => {
    if (a.totalDurationSeconds !== null && b.totalDurationSeconds !== null && a.totalDurationSeconds !== b.totalDurationSeconds) return a.totalDurationSeconds - b.totalDurationSeconds;
    if (a.transferCount !== b.transferCount) return a.transferCount - b.transferCount;
    if (a.walkingDistanceMeters !== b.walkingDistanceMeters) return a.walkingDistanceMeters - b.walkingDistanceMeters;
    const aFare = a.legs.reduce((sum, leg) => sum + (leg.fareEstimate?.midpoint ?? 0), 0);
    const bFare = b.legs.reduce((sum, leg) => sum + (leg.fareEstimate?.midpoint ?? 0), 0);
    return aFare - bFare || a.id.localeCompare(b.id);
  }).slice(0, transitOptions.maxResults ?? DEFAULTS.maxResults);
  if (ranked.length > 0) ranked[0].label = 'Recommended';
  if (ranked.length > 1) ranked[1].label = 'Easiest';
  return ranked;
}
