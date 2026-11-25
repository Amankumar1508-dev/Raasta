import assert from 'node:assert/strict';
import test from 'node:test';
// @ts-expect-error Node 24 strips types when this test imports the TypeScript source directly.
import { estimateFeederFare, planTransitJourneys, type FeederPricingConfig, type RoutingGraph } from '../src/lib/routing/engine.ts';

function graph(edges: RoutingGraph['edges'], hubIds: string[] = []): RoutingGraph {
  return {
    schema: 'raasta.route-graph.v1',
    deployable: false,
    nodes: [
      { sourceId: 'a', name: 'A', latitude: 0, longitude: 0, isHub: hubIds.includes('a') },
      { sourceId: 'b', name: 'B', latitude: 0.01, longitude: 0, isHub: hubIds.includes('b') },
      { sourceId: 'c', name: 'C', latitude: 0.0104, longitude: 0, isHub: hubIds.includes('c') },
      { sourceId: 'd', name: 'D', latitude: 0.02, longitude: 0, isHub: hubIds.includes('d') },
      { sourceId: 'far', name: 'Far', latitude: 0.04, longitude: 0, isHub: hubIds.includes('far') },
    ],
    routes: [
      { sourceId: 'r1', code: '1', name: 'Route 1', mode: 'bus' },
      { sourceId: 'r2', code: '2', name: 'Route 2', mode: 'metro' },
    ],
    edges,
  };
}

const feederConfig: FeederPricingConfig = {
  baseFareMin: 10,
  baseFareMax: 20,
  perKmRateMin: 5,
  perKmRateMax: 8,
  minimumFare: 10,
  maximumFare: 100,
  roadDistanceMultiplier: 1.2,
  feederSpeedMetersPerSecond: 4,
  maxRideDistanceMeters: 4000,
  maxCandidateHubs: 5,
  maxFeederRides: 1,
  minimumTimeSavedSeconds: 30,
  configurationTimestamp: '2026-11-24T00:00:00.000Z',
};

function edge(id: string, fromStopId: string, toStopId: string, routeSourceId: string, fromSequence: number, toSequence: number): RoutingGraph['edges'][number] {
  const mode = routeSourceId === 'r1' ? 'bus' : 'metro';
  return { id, fromStopId, toStopId, routeSourceId, directionCode: '0', mode, fromSequence, toSequence, estimatedTravelSeconds: null };
}

test('finds a direct directed transit journey and keeps unknown fare unavailable', () => {
  const journeys = planTransitJourneys(graph([edge('e1', 'a', 'b', 'r1', 1, 2), edge('e2', 'b', 'c', 'r1', 2, 3)]),
    { latitude: 0, longitude: 0 }, { latitude: 0.0104, longitude: 0 }, { maxAccessWalkMeters: 50, maxEgressWalkMeters: 50 });
  assert.ok(journeys.length > 0);
  assert.equal(journeys[0].totalFare, null);
  assert.equal(journeys[0].transferCount, 0);
  assert.deepEqual(journeys[0].legs.filter((leg) => leg.mode !== 'walk').map((leg) => [leg.fromStopId, leg.toStopId]), [['a', 'c']]);
});

test('finds one transfer between nearby stops on separate routes', () => {
  const journeys = planTransitJourneys(graph([edge('e1', 'a', 'b', 'r1', 1, 2), edge('e2', 'c', 'd', 'r2', 1, 2)]),
    { latitude: 0, longitude: 0 }, { latitude: 0.02, longitude: 0 },
    { maxAccessWalkMeters: 50, maxEgressWalkMeters: 50, maxTransferWalkMeters: 100, maxNearbyStops: 2 });
  assert.ok(journeys.some((journey) => journey.transferCount === 1 && journey.legs.some((leg) => leg.mode === 'walk' && leg.fromStopId === 'b' && leg.toStopId === 'c')));
});

test('supports a transfer at the same shared stop without inventing a walk leg', () => {
  const journeys = planTransitJourneys(graph([edge('e1', 'a', 'b', 'r1', 1, 2), edge('e2', 'b', 'd', 'r2', 1, 2)]),
    { latitude: 0, longitude: 0 }, { latitude: 0.02, longitude: 0 },
    { maxAccessWalkMeters: 50, maxEgressWalkMeters: 50, maxTransferWalkMeters: 100, maxNearbyStops: 2 });
  const sharedStopTransfer = journeys.find((journey) => journey.transferCount === 1 && journey.legs.filter((leg) => leg.mode !== 'walk').length === 2);
  assert.ok(sharedStopTransfer);
  assert.equal(sharedStopTransfer.legs.some((leg) => leg.mode === 'walk' && leg.fromStopId === 'b' && leg.toStopId === 'b'), false);
});

test('does not reverse a route direction that the graph does not contain', () => {
  const journeys = planTransitJourneys(graph([edge('e1', 'a', 'b', 'r1', 1, 2)]),
    { latitude: 0.01, longitude: 0 }, { latitude: 0, longitude: 0 },
    { maxAccessWalkMeters: 50, maxEgressWalkMeters: 50, maxNearbyStops: 1 });
  assert.deepEqual(journeys, []);
});

test('rejects a transit dead end when the destination is not reachable', () => {
  const journeys = planTransitJourneys(graph([edge('e1', 'a', 'b', 'r1', 1, 2)]),
    { latitude: 0, longitude: 0 }, { latitude: 0.04, longitude: 0 },
    { maxAccessWalkMeters: 50, maxEgressWalkMeters: 100, maxTransferWalkMeters: 100 });
  assert.deepEqual(journeys, []);
});

test('rejects malformed graph edges and invalid search options', () => {
  const malformed = graph([edge('e1', 'missing', 'b', 'r1', 1, 2)]);
  assert.throws(() => planTransitJourneys(malformed, { latitude: 0, longitude: 0 }, { latitude: 0.01, longitude: 0 }), /invalid directed edge/);
  assert.throws(() => planTransitJourneys(graph([]), { latitude: 0, longitude: 0 }, { latitude: 0.01, longitude: 0 }, { maxResults: 0 }), /finite positive number/);
});

test('calculates a bounded fare range only from supplied pricing configuration', () => {
  const estimate = estimateFeederFare(2000, feederConfig, '2026-11-24T12:00:00.000Z');
  assert.equal(estimate.minimum, 20);
  assert.equal(estimate.maximum, 36);
  assert.equal(estimate.midpoint, 28);
  assert.equal(estimate.durationSeconds, 500);
  assert.equal(estimate.confidence, 'low');
  assert.throws(() => estimateFeederFare(2000, { ...feederConfig, minimumFare: 120, maximumFare: 100 }), /invalid/);
});

test('adds an estimated feeder leg only when it reaches a complete transit journey', () => {
  const network = graph([edge('e1', 'b', 'd', 'r1', 1, 2)], ['b']);
  const journeys = planTransitJourneys(network,
    { latitude: 0, longitude: 0 }, { latitude: 0.02, longitude: 0 },
    { maxAccessWalkMeters: 100, maxEgressWalkMeters: 50, feederPricing: feederConfig });
  const feederJourney = journeys.find((journey) => journey.legs[0]?.mode === 'feeder');
  assert.ok(feederJourney);
  assert.equal(feederJourney.legs[0].toStopId, 'b');
  assert.equal(feederJourney.legs[0].fareEstimate?.minimum, 16.67);
  assert.equal(feederJourney.legs[0].estimated, true);
});

test('supports a bounded feeder ride at each end only when configured for two', () => {
  const network = graph([edge('e1', 'b', 'd', 'r1', 1, 2)], ['b', 'd']);
  const journeys = planTransitJourneys(network,
    { latitude: 0, longitude: 0 }, { latitude: 0.04, longitude: 0 },
    { maxAccessWalkMeters: 100, maxEgressWalkMeters: 100, feederPricing: { ...feederConfig, maxCandidateHubs: 1, maxFeederRides: 2 } });
  const twoFeederJourney = journeys.find((journey) => journey.legs.filter((leg) => leg.mode === 'feeder').length === 2);
  assert.ok(twoFeederJourney);
  assert.equal(twoFeederJourney.legs[0].from, 'Origin');
  assert.equal(twoFeederJourney.legs.at(-1)?.to, 'Destination');
});

test('does not invent feeder prices or return feeder dead ends', () => {
  const deadEnd = graph([edge('e1', 'b', 'd', 'r1', 1, 2)], ['b']);
  const journeys = planTransitJourneys(deadEnd,
    { latitude: 0, longitude: 0 }, { latitude: 0.04, longitude: 0 },
    { maxAccessWalkMeters: 100, maxEgressWalkMeters: 100, feederPricing: feederConfig });
  assert.equal(journeys.some((journey) => journey.legs.some((leg) => leg.mode === 'feeder')), false);

  const withoutPricing = planTransitJourneys(deadEnd,
    { latitude: 0, longitude: 0 }, { latitude: 0.02, longitude: 0 },
    { maxAccessWalkMeters: 100, maxEgressWalkMeters: 50 });
  assert.equal(withoutPricing.some((journey) => journey.legs.some((leg) => leg.mode === 'feeder')), false);
});

test('enforces feeder ride count, benefit, and distance limits', () => {
  assert.throws(() => planTransitJourneys(graph([]), { latitude: 0, longitude: 0 }, { latitude: 0.01, longitude: 0 }, {
    feederPricing: { ...feederConfig, maxFeederRides: 3 as 1 },
  }), /invalid/);
  const noTimeBenefit = planTransitJourneys(graph([edge('e1', 'b', 'd', 'r1', 1, 2)], ['b']),
    { latitude: 0, longitude: 0 }, { latitude: 0.02, longitude: 0 },
    { maxAccessWalkMeters: 100, maxEgressWalkMeters: 50, feederPricing: { ...feederConfig, minimumTimeSavedSeconds: 3600 } });
  assert.equal(noTimeBenefit.some((journey) => journey.legs.some((leg) => leg.mode === 'feeder')), false);
});
