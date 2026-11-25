import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';

type JsonRecord = Record<string, unknown>;
const MAX_GRAPH_NODES = 100_000;
const MAX_GRAPH_ROUTES = 20_000;
const MAX_GRAPH_DIRECTIONS = 100_000;
const MAX_GRAPH_EDGES = 500_000;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringField(record: JsonRecord, key: string, path: string): string {
  const value = record[key];
  if (typeof value !== 'string' || value.length === 0) throw new Error(`${path}.${key} must be a non-empty string.`);
  return value;
}

function parseArgs(args: string[]) {
  const [input, output] = args;
  if (!input || !output || args.length !== 2) {
    throw new Error('Usage: npm run gtfs:build-graph -- <staging.json> <graph.json>');
  }
  return { inputPath: resolve(input), outputPath: resolve(output) };
}

async function main() {
  const { inputPath, outputPath } = parseArgs(process.argv.slice(2));
  if (inputPath === outputPath) throw new Error('Input and output paths must be different.');

  const inputBytes = await readFile(inputPath);
  if (inputBytes.byteLength === 0 || inputBytes.byteLength > 100 * 1024 * 1024) {
    throw new Error('Staging JSON must be non-empty and no larger than 100 MB.');
  }

  let stagingValue: unknown;
  try {
    stagingValue = JSON.parse(inputBytes.toString('utf8')) as unknown;
  } catch {
    throw new Error('Staging file is not valid JSON.');
  }
  if (!isRecord(stagingValue) || stagingValue.schema !== 'raasta.gtfs-staging.v1') {
    throw new Error('Unsupported or invalid Raasta GTFS staging schema.');
  }
  if (!isRecord(stagingValue.feed) || !isRecord(stagingValue.report) || stagingValue.report.status !== 'valid') {
    throw new Error('Only successfully validated staging data can be built into a graph.');
  }
  const feed = stagingValue.feed;
  const source = {
    feedKey: stringField(feed, 'feedKey', 'feed'),
    sourceName: stringField(feed, 'sourceName', 'feed'),
    sourceUrl: stringField(feed, 'sourceUrl', 'feed'),
    license: stringField(feed, 'license', 'feed'),
    attribution: stringField(feed, 'attribution', 'feed'),
    sha256: stringField(feed, 'sha256', 'feed'),
    verificationStatus: stringField(feed, 'verificationStatus', 'feed'),
    publicationStatus: stringField(feed, 'publicationStatus', 'feed'),
  };
  if (source.verificationStatus !== 'unverified' || source.publicationStatus !== 'draft') {
    throw new Error('This builder accepts only unverified, unpublished staging data.');
  }
  if (!Array.isArray(stagingValue.stops) || !Array.isArray(stagingValue.routes) || !Array.isArray(stagingValue.directions)) {
    throw new Error('Staging data must contain stops, routes, and directions arrays.');
  }

  const shapes = new Map<string, Array<{ latitude: number; longitude: number; sequence: number }>>();
  if (stagingValue.shapes !== undefined && !Array.isArray(stagingValue.shapes)) throw new Error('Staging shapes must be an array.');
  for (const [index, shapeValue] of (stagingValue.shapes ?? []).entries()) {
    if (!isRecord(shapeValue) || !Array.isArray(shapeValue.points)) throw new Error(`shapes[${index}] is invalid.`);
    const id = stringField(shapeValue, 'sourceId', `shapes[${index}]`);
    if (shapes.has(id)) throw new Error(`Duplicate source shape ID "${id}".`);
    const points: Array<{ latitude: number; longitude: number; sequence: number }> = [];
    for (const [pointIndex, pointValue] of shapeValue.points.entries()) {
      if (!isRecord(pointValue)) throw new Error(`shapes[${index}].points[${pointIndex}] is invalid.`);
      const latitude = pointValue.latitude;
      const longitude = pointValue.longitude;
      const sequence = pointValue.sequence;
      if (typeof latitude !== 'number' || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) throw new Error(`shapes[${index}] has an invalid latitude.`);
      if (typeof longitude !== 'number' || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) throw new Error(`shapes[${index}] has an invalid longitude.`);
      if (typeof sequence !== 'number' || !Number.isInteger(sequence) || sequence < 1) throw new Error(`shapes[${index}] has an invalid point sequence.`);
      points.push({ latitude, longitude, sequence });
    }
    points.sort((left, right) => left.sequence - right.sequence);
    if (points.length < 2 || points.some((point, pointIndex) => pointIndex > 0 && point.sequence <= points[pointIndex - 1].sequence)) {
      throw new Error(`Shape "${id}" must contain at least two points with increasing sequence.`);
    }
    shapes.set(id, points);
  }

  const stops = new Map<string, JsonRecord>();
  for (const [index, stopValue] of stagingValue.stops.entries()) {
    if (!isRecord(stopValue)) throw new Error(`stops[${index}] must be an object.`);
    const id = stringField(stopValue, 'sourceId', `stops[${index}]`);
    const name = stringField(stopValue, 'name', `stops[${index}]`);
    const latitude = stopValue.latitude;
    const longitude = stopValue.longitude;
    if (typeof latitude !== 'number' || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      throw new Error(`stops[${index}].latitude is invalid.`);
    }
    if (typeof longitude !== 'number' || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      throw new Error(`stops[${index}].longitude is invalid.`);
    }
    const stopType = stopValue.stopType;
    if (stopType !== 'bus' && stopType !== 'metro' && stopType !== 'hub') {
      throw new Error(`stops[${index}].stopType is invalid.`);
    }
    if (stops.has(id)) throw new Error(`Duplicate source stop ID "${id}" in staging data.`);
    stops.set(id, { sourceId: id, name, latitude, longitude, stopType, isHub: stopType === 'hub' });
  }
  if (stops.size > MAX_GRAPH_NODES) throw new Error(`Graph exceeds the ${MAX_GRAPH_NODES} node limit.`);

  const routes = new Map<string, JsonRecord>();
  for (const [index, routeValue] of stagingValue.routes.entries()) {
    if (!isRecord(routeValue)) throw new Error(`routes[${index}] must be an object.`);
    const id = stringField(routeValue, 'sourceId', `routes[${index}]`);
    const mode = stringField(routeValue, 'mode', `routes[${index}]`);
    if (mode !== 'bus' && mode !== 'metro') throw new Error(`routes[${index}].mode is unsupported.`);
    if (routes.has(id)) throw new Error(`Duplicate source route ID "${id}" in staging data.`);
    routes.set(id, { sourceId: id, code: stringField(routeValue, 'code', `routes[${index}]`), name: stringField(routeValue, 'name', `routes[${index}]`), operator: typeof routeValue.operator === 'string' ? routeValue.operator : null, mode });
  }
  if (routes.size > MAX_GRAPH_ROUTES) throw new Error(`Graph exceeds the ${MAX_GRAPH_ROUTES} route limit.`);
  if (stagingValue.directions.length > MAX_GRAPH_DIRECTIONS) throw new Error(`Graph exceeds the ${MAX_GRAPH_DIRECTIONS} direction limit.`);

  const edges: Array<{ id: string; fromStopId: string; toStopId: string; routeSourceId: string; directionCode: string; mode: string; fromSequence: number; toSequence: number; estimatedTravelSeconds: null }> = [];
  const directionKeys = new Set<string>();
  for (const [index, directionValue] of stagingValue.directions.entries()) {
    if (!isRecord(directionValue) || !Array.isArray(directionValue.stops)) throw new Error(`directions[${index}] is invalid.`);
    const routeSourceId = stringField(directionValue, 'routeSourceId', `directions[${index}]`);
    const directionCode = stringField(directionValue, 'directionCode', `directions[${index}]`);
    const route = routes.get(routeSourceId);
    if (!route) throw new Error(`directions[${index}] references unknown route "${routeSourceId}".`);
    if (directionValue.mode !== route.mode) throw new Error(`directions[${index}] mode does not match its route.`);
    if (Array.isArray(directionValue.shapeSourceIds)) {
      for (const shapeId of directionValue.shapeSourceIds) {
        if (typeof shapeId !== 'string' || !shapes.has(shapeId)) throw new Error(`Direction "${directionCode}" references an unknown shape.`);
      }
    }
    const key = `${routeSourceId}\u0000${directionCode}`;
    if (directionKeys.has(key)) throw new Error(`Duplicate route direction "${routeSourceId}/${directionCode}".`);
    directionKeys.add(key);

    const orderedStops: Array<{ id: string; sequence: number }> = [];
    for (const [stopIndex, stopValue] of directionValue.stops.entries()) {
      if (!isRecord(stopValue)) throw new Error(`directions[${index}].stops[${stopIndex}] is invalid.`);
      const stopSourceId = stringField(stopValue, 'stopSourceId', `directions[${index}].stops[${stopIndex}]`);
      const sequence = stopValue.sequence;
      if (!Number.isInteger(sequence) || typeof sequence !== 'number' || sequence < 1) {
        throw new Error(`directions[${index}].stops[${stopIndex}].sequence is invalid.`);
      }
      if (!stops.has(stopSourceId)) throw new Error(`Direction references unknown stop "${stopSourceId}".`);
      orderedStops.push({ id: stopSourceId, sequence });
    }
    orderedStops.sort((left, right) => left.sequence - right.sequence);
    if (orderedStops.length < 2) throw new Error(`Direction "${directionCode}" has fewer than two stops.`);
    for (let stopIndex = 1; stopIndex < orderedStops.length; stopIndex += 1) {
      if (orderedStops[stopIndex].sequence <= orderedStops[stopIndex - 1].sequence) {
        throw new Error(`Direction "${directionCode}" has duplicate or non-increasing stop sequences.`);
      }
      const from = orderedStops[stopIndex - 1];
      const to = orderedStops[stopIndex];
      if (edges.length >= MAX_GRAPH_EDGES) throw new Error(`Graph exceeds the ${MAX_GRAPH_EDGES} directed edge limit.`);
      edges.push({
        id: `${routeSourceId}:${directionCode}:${from.sequence}-${to.sequence}`,
        fromStopId: from.id,
        toStopId: to.id,
        routeSourceId,
        directionCode,
        mode: String(route.mode),
        fromSequence: from.sequence,
        toSequence: to.sequence,
        estimatedTravelSeconds: null,
      });
    }
  }

  if (stops.size === 0 || routes.size === 0 || edges.length === 0) {
    throw new Error('Graph requires at least one stop, route, and directed ride edge.');
  }

  const snapshot = {
    schema: 'raasta.route-graph.v1',
    graphVersion: createHash('sha256').update(JSON.stringify({ ...stagingValue, generatedAt: null })).digest('hex'),
    builtAt: new Date().toISOString(),
    publicationStatus: 'staging',
    verificationStatus: 'unverified',
    deployable: false,
    source,
    counts: { stops: stops.size, routes: routes.size, directions: directionKeys.size, directedRideEdges: edges.length },
    nodes: [...stops.values()],
    routes: [...routes.values()],
    directions: stagingValue.directions.map((directionValue, index) => {
      if (!isRecord(directionValue)) throw new Error(`directions[${index}] is invalid.`);
      return {
        routeSourceId: stringField(directionValue, 'routeSourceId', `directions[${index}]`),
        directionCode: stringField(directionValue, 'directionCode', `directions[${index}]`),
        name: stringField(directionValue, 'name', `directions[${index}]`),
        headsign: typeof directionValue.headsign === 'string' ? directionValue.headsign : null,
        shapeSourceIds: Array.isArray(directionValue.shapeSourceIds) ? directionValue.shapeSourceIds : [],
      };
    }),
    shapes: [...shapes.entries()].map(([sourceId, points]) => ({ sourceId, points })),
    edges,
  };

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`, { flag: 'wx' });
  console.log(JSON.stringify({ status: 'staging', ...snapshot.counts, output: outputPath, deployable: false }, null, 2));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Graph generation failed.');
  process.exitCode = 1;
});

