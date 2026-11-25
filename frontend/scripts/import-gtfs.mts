import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { Unzip, UnzipInflate, UnzipPassThrough } from 'fflate';

type CsvRow = Record<string, string>;
type VerificationStatus = 'unverified';
type PublicationStatus = 'draft';
type TransportMode = 'bus' | 'metro';

type ImportReport = {
  status: 'valid' | 'invalid';
  errors: string[];
  warnings: string[];
  counts: Record<string, number>;
};

type Stop = {
  sourceId: string;
  name: string;
  normalizedName: string;
  latitude: number;
  longitude: number;
  stopType: 'bus' | 'metro' | 'hub';
  aliases: Array<{ value: string; normalizedValue: string; language: 'en' | 'hi' | 'und' }>;
  verificationStatus: VerificationStatus;
  publicationStatus: PublicationStatus;
};

type Route = {
  sourceId: string;
  code: string;
  name: string;
  operator: string | null;
  mode: TransportMode;
  verificationStatus: VerificationStatus;
  publicationStatus: PublicationStatus;
};

type DirectionStop = { stopSourceId: string; sequence: number };
type Direction = {
  routeSourceId: string;
  sourceDirectionId: string | null;
  directionCode: string;
  name: string;
  headsign: string | null;
  mode: TransportMode;
  shapeSourceIds: string[];
  stops: DirectionStop[];
};

type StagingData = {
  schema: 'raasta.gtfs-staging.v1';
  generatedAt: string;
  feed: {
    feedKey: string;
    sourceName: string;
    sourceUrl: string;
    license: string;
    attribution: string;
    sha256: string;
    verificationStatus: VerificationStatus;
    publicationStatus: PublicationStatus;
  };
  stops: Stop[];
  routes: Route[];
  directions: Direction[];
  services: Array<Record<string, string | boolean>>;
  trips: Array<{ sourceId: string; routeSourceId: string; serviceSourceId: string; directionCode: string; headsign: string | null; shapeSourceId: string | null }>;
  stopTimes: Array<{ tripSourceId: string; stopSourceId: string; sequence: number; arrivalTime: string | null; departureTime: string | null }>;
  shapes: Array<{ sourceId: string; points: Array<{ latitude: number; longitude: number; sequence: number }> }>;
  transfers: CsvRow[];
  fareData: { attributes: CsvRow[]; rules: CsvRow[]; otherFiles: Record<string, CsvRow[]> };
  agency: CsvRow[];
  feedInfo: CsvRow[];
  report: ImportReport;
};

const MAX_ARCHIVE_BYTES = 50 * 1024 * 1024;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_EXPANDED_BYTES = 100 * 1024 * 1024;
const MAX_ENTRIES = 500;
const GTFS_FILES = new Set([
  'agency.txt', 'stops.txt', 'routes.txt', 'trips.txt', 'stop_times.txt',
  'calendar.txt', 'calendar_dates.txt', 'shapes.txt', 'transfers.txt',
  'fare_attributes.txt', 'fare_rules.txt', 'fare_products.txt', 'fare_leg_rules.txt',
  'fare_media.txt', 'fare_transfer_rules.txt', 'feed_info.txt', 'stop_aliases.txt',
]);
const REQUIRED_HEADERS: Record<string, string[]> = {
  'agency.txt': ['agency_name', 'agency_url', 'agency_timezone'],
  'stops.txt': ['stop_id', 'stop_name', 'stop_lat', 'stop_lon'],
  'routes.txt': ['route_id', 'route_type'],
  'trips.txt': ['route_id', 'service_id', 'trip_id'],
  'stop_times.txt': ['trip_id', 'stop_id', 'stop_sequence'],
  'calendar.txt': ['service_id', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'start_date', 'end_date'],
  'calendar_dates.txt': ['service_id', 'date', 'exception_type'],
  'shapes.txt': ['shape_id', 'shape_pt_lat', 'shape_pt_lon', 'shape_pt_sequence'],
  'transfers.txt': ['from_stop_id', 'to_stop_id'],
  'fare_attributes.txt': ['fare_id', 'price', 'currency_type', 'payment_method'],
  'fare_rules.txt': ['fare_id'],
  'stop_aliases.txt': ['stop_id', 'alias', 'language'],
};

class CappedDiagnostics extends Array<string> {
  private hasTruncationNotice = false;
  private readonly maximum: number;

  constructor(maximum: number) {
    super();
    this.maximum = maximum;
  }

  override push(...messages: string[]): number {
    for (const message of messages) {
      if (this.length < this.maximum - 1) super.push(message);
      else if (!this.hasTruncationNotice) {
        super.push(`Further diagnostics omitted after reaching the ${this.maximum} message limit.`);
        this.hasTruncationNotice = true;
      }
    }
    return this.length;
  }
}

function usage(): never {
  throw new Error(
    'Usage: npm run gtfs:import -- <feed.zip> --feed-key <stable-key> --source-name <name> --source-url <https-url> --license <license> --attribution <credit> --out <staging.json>',
  );
}

function parseArgs(args: string[]) {
  const positional: string[] = [];
  const options = new Map<string, string>();
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const value = args[i + 1];
    if (!value || value.startsWith('--')) throw new Error(`Missing value for ${arg}`);
    options.set(arg.slice(2), value);
    i += 1;
  }

  const zipPath = positional[0];
  const feedKey = options.get('feed-key');
  const sourceName = options.get('source-name');
  const sourceUrl = options.get('source-url');
  const license = options.get('license');
  const attribution = options.get('attribution');
  const outputPath = options.get('out');
  if (!zipPath || !feedKey || !sourceName || !sourceUrl || !license || !attribution || !outputPath) usage();

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(sourceUrl);
  } catch {
    throw new Error('--source-url must be a valid HTTPS URL.');
  }
  if (parsedUrl.protocol !== 'https:') throw new Error('--source-url must use HTTPS.');
  if (parsedUrl.username || parsedUrl.password || [...parsedUrl.searchParams.keys()].some((key) => /token|secret|password|api.?key|signature|auth/i.test(key))) {
    throw new Error('--source-url must not contain credentials or secret query parameters.');
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/.test(feedKey)) throw new Error('--feed-key must use letters, numbers, dot, underscore, colon, or hyphen.');
  if (sourceName.trim().length === 0 || license.trim().length === 0 || attribution.trim().length === 0 ||
    sourceUrl.length > 2048 || sourceName.length > 200 || license.length > 500 || attribution.length > 1000) {
    throw new Error('Feed metadata exceeds the database field limits.');
  }

  return { zipPath: resolve(zipPath), outputPath: resolve(outputPath), feedKey, sourceName: sourceName.trim(), sourceUrl, license: license.trim(), attribution: attribution.trim() };
}

function unzipTextFiles(archive: Uint8Array, errors: string[]): Map<string, Uint8Array> {
  const extracted = new Map<string, Uint8Array>();
  let entryCount = 0;
  let declaredTotal = 0;
  let expandedTotal = 0;
  let entryLimitReported = false;
  let expandedLimitReported = false;

  const unzip = new Unzip((file) => {
    entryCount += 1;
    if (entryCount > MAX_ENTRIES) {
      if (!entryLimitReported) errors.push(`ZIP contains more than ${MAX_ENTRIES} entries.`);
      entryLimitReported = true;
      return;
    }

    const filename = basename(file.name.replaceAll('\\', '/')).toLowerCase();
    if (!GTFS_FILES.has(filename)) return;
    if (expandedLimitReported) return;
    if (extracted.has(filename)) {
      errors.push(`ZIP contains more than one ${filename}.`);
      return;
    }
    if (file.compression !== 0 && file.compression !== 8) {
      errors.push(`${filename} uses unsupported ZIP compression method ${file.compression}.`);
      return;
    }
    if (file.originalSize !== undefined && file.originalSize > MAX_FILE_BYTES) {
      errors.push(`${filename} exceeds the ${MAX_FILE_BYTES} byte per-file limit.`);
      expandedLimitReported = true;
      return;
    }
    declaredTotal += file.originalSize ?? 0;
    if (declaredTotal > MAX_EXPANDED_BYTES) {
      errors.push(`ZIP expands beyond the ${MAX_EXPANDED_BYTES} byte total limit.`);
      expandedLimitReported = true;
      return;
    }

    let fileSize = 0;
    const chunks: Uint8Array[] = [];
    file.ondata = (error, chunk, final) => {
      if (error) {
        if (!expandedLimitReported) errors.push(`Could not decompress ${filename}: ${error.message}`);
        expandedLimitReported = true;
        file.terminate();
        return;
      }
      fileSize += chunk.length;
      expandedTotal += chunk.length;
      if (fileSize > MAX_FILE_BYTES || expandedTotal > MAX_EXPANDED_BYTES) {
        if (!expandedLimitReported) errors.push(`Expanded ZIP content exceeds the configured size limit while reading ${filename}.`);
        expandedLimitReported = true;
        file.terminate();
        return;
      }
      chunks.push(chunk);
      if (final) {
        const contents = new Uint8Array(fileSize);
        let offset = 0;
        for (const part of chunks) {
          contents.set(part, offset);
          offset += part.length;
        }
        extracted.set(filename, contents);
      }
    };

    try {
      file.start();
    } catch (error) {
      errors.push(`Could not read ${filename}: ${error instanceof Error ? error.message : 'invalid ZIP entry'}`);
    }
  });

  unzip.register(UnzipPassThrough);
  unzip.register(UnzipInflate);
  try {
    unzip.push(archive, true);
  } catch (error) {
    errors.push(`Invalid GTFS ZIP: ${error instanceof Error ? error.message : 'archive parsing failed'}`);
  }
  return extracted;
}

function parseCsv(filename: string, contents: Uint8Array, errors: string[]): CsvRow[] {
  const text = new TextDecoder('utf-8', { fatal: true }).decode(contents).replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let closedQuote = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        inQuotes = false;
        closedQuote = true;
      } else {
        field += char;
      }
      continue;
    }

    if (char === '"' && field.length === 0 && !closedQuote) {
      inQuotes = true;
    } else if (char === '"') {
      errors.push(`${filename}: unexpected quote inside an unquoted field near record ${rows.length + 2}.`);
      field += char;
    } else if (char === ',') {
      row.push(field);
      field = '';
      closedQuote = false;
    } else if (char === '\n') {
      row.push(field.replace(/\r$/, ''));
      if (row.some((cell) => cell.length > 0)) rows.push(row);
      row = [];
      field = '';
      closedQuote = false;
    } else if (closedQuote && char !== '\r' && char !== ' ' && char !== '\t') {
      errors.push(`${filename}: unexpected character after closing quote near record ${rows.length + 2}.`);
      closedQuote = false;
      field += char;
    } else if (!closedQuote && char !== '\r') {
      field += char;
    }
  }

  if (inQuotes) errors.push(`${filename}: unterminated quoted field.`);
  if (field.length > 0 || row.length > 0) {
    row.push(field.replace(/\r$/, ''));
    if (row.some((cell) => cell.length > 0)) rows.push(row);
  }
  if (rows.length === 0) {
    errors.push(`${filename}: file is empty.`);
    return [];
  }

  const headers = rows[0].map((header) => header.trim());
  if (headers.some((header) => !header)) errors.push(`${filename}: contains an empty header.`);
  if (new Set(headers).size !== headers.length) errors.push(`${filename}: contains duplicate headers.`);
  for (const required of REQUIRED_HEADERS[filename] ?? []) {
    if (!headers.includes(required)) errors.push(`${filename}: missing required header "${required}".`);
  }

  const result: CsvRow[] = [];
  for (let index = 1; index < rows.length; index += 1) {
    const cells = rows[index];
    if (cells.length !== headers.length) {
      errors.push(`${filename}: record ${index + 1} has ${cells.length} fields; expected ${headers.length}.`);
      continue;
    }
    result.push(Object.fromEntries(headers.map((header, column) => [header, cells[column].trim()])));
  }
  return result;
}

function value(row: CsvRow, key: string): string {
  return row[key]?.trim() ?? '';
}

function uniqueRows(rows: CsvRow[], idField: string, filename: string, errors: string[]): Map<string, CsvRow> {
  const result = new Map<string, CsvRow>();
  for (let index = 0; index < rows.length; index += 1) {
    const id = value(rows[index], idField);
    if (!id) {
      errors.push(`${filename}: record ${index + 2} has an empty ${idField}.`);
    } else if (id.length > 200) {
      errors.push(`${filename}: record ${index + 2} ${idField} exceeds 200 characters.`);
    } else if (result.has(id)) {
      errors.push(`${filename}: duplicate ${idField} "${id}".`);
    } else {
      result.set(id, rows[index]);
    }
  }
  return result;
}

function parseFiniteNumber(raw: string, label: string, minimum: number, maximum: number, errors: string[]): number {
  const number = Number(raw);
  if (!raw || !Number.isFinite(number) || number < minimum || number > maximum) {
    errors.push(`${label} must be a number between ${minimum} and ${maximum}.`);
    return Number.NaN;
  }
  return number;
}

function normalizeName(name: string): string {
  return name.normalize('NFKC').toLocaleLowerCase('en-IN').trim().replace(/\s+/g, ' ');
}

function validDate(value: string): boolean {
  if (!/^\d{8}$/.test(value)) return false;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(4, 6));
  const day = Number(value.slice(6, 8));
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

function validTime(value: string): boolean {
  const match = /^(\d{1,3}):([0-5]\d):([0-5]\d)$/.exec(value);
  return Boolean(match && Number(match[1]) <= 99);
}

function buildStaging(files: Map<string, Uint8Array>, meta: ReturnType<typeof parseArgs>, sha256: string, errors: string[], warnings: string[]): StagingData {
  const requiredFiles = ['agency.txt', 'stops.txt', 'routes.txt', 'trips.txt', 'stop_times.txt'];
  for (const file of requiredFiles) if (!files.has(file)) errors.push(`Missing required GTFS file ${file}.`);
  if (!files.has('calendar.txt') && !files.has('calendar_dates.txt')) {
    errors.push('At least one of calendar.txt or calendar_dates.txt is required.');
  }

  const parsed = new Map<string, CsvRow[]>();
  for (const [filename, bytes] of files) {
    try {
      parsed.set(filename, parseCsv(filename, bytes, errors));
    } catch {
      errors.push(`${filename}: file is not valid UTF-8 text.`);
    }
  }
  const getRows = (filename: string) => parsed.get(filename) ?? [];

  const stopsById = uniqueRows(getRows('stops.txt'), 'stop_id', 'stops.txt', errors);
  const routesById = uniqueRows(getRows('routes.txt'), 'route_id', 'routes.txt', errors);
  const tripsById = uniqueRows(getRows('trips.txt'), 'trip_id', 'trips.txt', errors);
  const agencyRows = getRows('agency.txt');
  const agenciesById = new Map<string, CsvRow>();
  for (let index = 0; index < agencyRows.length; index += 1) {
    const agency = agencyRows[index];
    const id = value(agency, 'agency_id');
    const name = value(agency, 'agency_name');
    const url = value(agency, 'agency_url');
    const timezone = value(agency, 'agency_timezone');
    if (!name || name.length > 200) errors.push(`agency.txt record ${index + 2} has an empty or oversized agency_name.`);
    if (url.length > 2048 || !/^https?:\/\//i.test(url)) errors.push(`agency.txt record ${index + 2} agency_url must be an HTTP(S) URL.`);
    try {
      new Intl.DateTimeFormat('en', { timeZone: timezone });
    } catch {
      errors.push(`agency.txt record ${index + 2} has an invalid IANA agency_timezone.`);
    }
    const key = id || '';
    if (agenciesById.has(key)) errors.push(`agency.txt contains duplicate agency_id "${key}".`);
    agenciesById.set(key, agency);
  }
  if (agencyRows.length > 1 && agencyRows.some((agency) => !value(agency, 'agency_id'))) {
    errors.push('agency.txt must provide agency_id on every row when it contains multiple agencies.');
  }
  const servicesById = new Map<string, CsvRow>();
  for (const row of [...getRows('calendar.txt'), ...getRows('calendar_dates.txt')]) {
    const id = value(row, 'service_id');
    if (id.length > 100) errors.push(`Calendar service_id "${id}" exceeds 100 characters.`);
    if (id && !servicesById.has(id)) servicesById.set(id, row);
  }

  const stopTimesByTrip = new Map<string, Array<{ row: CsvRow; sequence: number }>>();
  const seenTimes = new Set<string>();
  for (let index = 0; index < getRows('stop_times.txt').length; index += 1) {
    const row = getRows('stop_times.txt')[index];
    const tripId = value(row, 'trip_id');
    const stopId = value(row, 'stop_id');
    const sequence = Number(value(row, 'stop_sequence'));
    if (!tripsById.has(tripId)) errors.push(`stop_times.txt record ${index + 2}: unknown trip_id "${tripId}".`);
    if (!stopsById.has(stopId)) errors.push(`stop_times.txt record ${index + 2}: unknown stop_id "${stopId}".`);
    if (!Number.isInteger(sequence) || sequence < 1) errors.push(`stop_times.txt record ${index + 2}: stop_sequence must be a positive integer.`);
    const arrival = value(row, 'arrival_time');
    const departure = value(row, 'departure_time');
    if (!arrival && !departure) errors.push(`stop_times.txt record ${index + 2}: arrival_time or departure_time is required.`);
    if ((arrival && !validTime(arrival)) || (departure && !validTime(departure))) {
      errors.push(`stop_times.txt record ${index + 2}: time must use GTFS HH:MM:SS format.`);
    }
    const key = `${tripId}\u0000${sequence}`;
    if (seenTimes.has(key)) errors.push(`stop_times.txt: duplicate sequence ${sequence} for trip "${tripId}".`);
    seenTimes.add(key);
    const list = stopTimesByTrip.get(tripId) ?? [];
    list.push({ row, sequence });
    stopTimesByTrip.set(tripId, list);
  }

  const routeModes = new Map<string, TransportMode>();
  const routes: Route[] = [];
  for (const [id, row] of routesById) {
    const routeType = value(row, 'route_type');
    let mode: TransportMode;
    if (routeType === '3') mode = 'bus';
    else if (routeType === '1') mode = 'metro';
    else {
      errors.push(`routes.txt: route "${id}" uses unsupported route_type "${routeType}"; Raasta imports only GTFS bus (3) and subway/metro (1) routes.`);
      continue;
    }
    routeModes.set(id, mode);
    const routeName = value(row, 'route_long_name') || value(row, 'route_short_name') || id;
    const routeCode = value(row, 'route_short_name') || id;
    const agencyId = value(row, 'agency_id');
    const agency = agenciesById.get(agencyId) ?? (agencyRows.length === 1 ? agencyRows[0] : undefined);
    if (agencyId && !agency) errors.push(`routes.txt route "${id}" references unknown agency_id "${agencyId}".`);
    if (routeCode.length > 40) errors.push(`routes.txt route "${id}" has a route code longer than 40 characters.`);
    if (routeName.length > 200) errors.push(`routes.txt route "${id}" has a name longer than 200 characters.`);
    routes.push({ sourceId: id, code: routeCode, name: routeName, operator: agency ? value(agency, 'agency_name') : null, mode, verificationStatus: 'unverified', publicationStatus: 'draft' });
  }

  const tripDetails = new Map<string, { row: CsvRow; mode: TransportMode }>();
  for (const [id, row] of tripsById) {
    const routeId = value(row, 'route_id');
    const serviceId = value(row, 'service_id');
    const directionId = value(row, 'direction_id');
    if (!routesById.has(routeId) || !routeModes.has(routeId)) errors.push(`trips.txt: trip "${id}" references an unknown or unsupported route "${routeId}".`);
    if (!servicesById.has(serviceId)) errors.push(`trips.txt: trip "${id}" references a service "${serviceId}" missing from calendar.txt/calendar_dates.txt.`);
    if (id.length > 120) errors.push(`trips.txt: trip_id "${id}" exceeds 120 characters.`);
    if (serviceId.length > 100) errors.push(`trips.txt: service_id "${serviceId}" exceeds 100 characters.`);
    const headsign = value(row, 'trip_headsign');
    if (headsign.length > 200) errors.push(`trips.txt: trip "${id}" has a headsign longer than 200 characters.`);
    if (directionId && directionId !== '0' && directionId !== '1') errors.push(`trips.txt: trip "${id}" has unsupported direction_id "${directionId}"; expected 0 or 1.`);
    const tripTimes = stopTimesByTrip.get(id) ?? [];
    if (tripTimes.length < 2) errors.push(`Trip "${id}" must have at least two stop_times.`);
    tripTimes.sort((left, right) => left.sequence - right.sequence);
    for (let index = 1; index < tripTimes.length; index += 1) {
      if (tripTimes[index].sequence <= tripTimes[index - 1].sequence) errors.push(`Trip "${id}" has a non-increasing stop_sequence.`);
    }
    if (routeModes.has(routeId)) tripDetails.set(id, { row, mode: routeModes.get(routeId)! });
  }

  const directionGroups = new Map<string, Direction>();
  const trips: StagingData['trips'] = [];
  const stopTimes: StagingData['stopTimes'] = [];
  const stopModes = new Map<string, Set<TransportMode>>();
  for (const [tripId, { row, mode }] of tripDetails) {
    const routeId = value(row, 'route_id');
    const serviceId = value(row, 'service_id');
    const orderedTimes = (stopTimesByTrip.get(tripId) ?? []).sort((left, right) => left.sequence - right.sequence);
    const stopIds = orderedTimes.map(({ row: stopTime }) => value(stopTime, 'stop_id'));
    const gtfsDirectionId = value(row, 'direction_id') || null;
    const signature = `${gtfsDirectionId ?? 'unspecified'}|${stopIds.join('|')}`;
    const directionHash = createHash('sha256').update(signature).digest('hex').slice(0, 12);
    const directionCode = `${gtfsDirectionId ?? 'u'}-${directionHash}`;
    const groupKey = `${routeId}\u0000${directionCode}`;
    if (!directionGroups.has(groupKey)) {
      directionGroups.set(groupKey, {
        routeSourceId: routeId,
        sourceDirectionId: gtfsDirectionId,
        directionCode,
        name: value(row, 'trip_headsign') || `${routeId} direction ${gtfsDirectionId ?? 'unknown'}`,
        headsign: value(row, 'trip_headsign') || null,
        mode,
        shapeSourceIds: [],
        stops: orderedTimes.map(({ row: stopTime, sequence }) => ({ stopSourceId: value(stopTime, 'stop_id'), sequence })),
      });
    }
    const direction = directionGroups.get(groupKey)!;
    const shapeSourceId = value(row, 'shape_id') || null;
    trips.push({ sourceId: tripId, routeSourceId: routeId, serviceSourceId: serviceId, directionCode, headsign: value(row, 'trip_headsign') || null, shapeSourceId });
    if (shapeSourceId && !direction.shapeSourceIds.includes(shapeSourceId)) direction.shapeSourceIds.push(shapeSourceId);
    for (const { row: stopTime, sequence } of orderedTimes) {
      const stopId = value(stopTime, 'stop_id');
      stopTimes.push({ tripSourceId: tripId, stopSourceId: stopId, sequence, arrivalTime: value(stopTime, 'arrival_time') || null, departureTime: value(stopTime, 'departure_time') || null });
      const modes = stopModes.get(stopId) ?? new Set<TransportMode>();
      modes.add(mode);
      stopModes.set(stopId, modes);
    }
  }

  const aliasesByStopId = new Map<string, Array<{ value: string; normalizedValue: string; language: 'en' | 'hi' | 'und' }>>();
  for (let index = 0; index < getRows('stop_aliases.txt').length; index += 1) {
    const row = getRows('stop_aliases.txt')[index];
    const stopId = value(row, 'stop_id');
    const alias = value(row, 'alias');
    const language = value(row, 'language');
    if (!stopsById.has(stopId)) errors.push(`stop_aliases.txt record ${index + 2} references unknown stop_id "${stopId}".`);
    if (!alias || alias.length > 200) errors.push(`stop_aliases.txt record ${index + 2} has an empty or oversized alias.`);
    if (normalizeName(alias).length > 220) errors.push(`stop_aliases.txt record ${index + 2} normalized alias exceeds 220 characters.`);
    if (language !== 'en' && language !== 'hi' && language !== 'und') errors.push(`stop_aliases.txt record ${index + 2} language must be en, hi, or und.`);
    if (alias && (language === 'en' || language === 'hi' || language === 'und')) {
      const aliases = aliasesByStopId.get(stopId) ?? [];
      aliases.push({ value: alias, normalizedValue: normalizeName(alias), language });
      aliasesByStopId.set(stopId, aliases);
    }
  }

  const possibleDuplicateNames = new Map<string, string[]>();
  const normalizedStops = new Map<string, Stop>();
  for (const [id, row] of stopsById) {
    const name = value(row, 'stop_name');
    if (!name) {
      errors.push(`stops.txt: stop "${id}" has an empty stop_name.`);
      continue;
    }
    if (name.length > 200) errors.push(`stops.txt: stop "${id}" has a name longer than 200 characters.`);
    const latitude = parseFiniteNumber(value(row, 'stop_lat'), `stops.txt stop "${id}" stop_lat`, -90, 90, errors);
    const longitude = parseFiniteNumber(value(row, 'stop_lon'), `stops.txt stop "${id}" stop_lon`, -180, 180, errors);
    const normalizedName = normalizeName(name);
    if (normalizedName.length > 220) errors.push(`stops.txt: stop "${id}" has a normalized name longer than 220 characters.`);
    const modes = stopModes.get(id) ?? new Set<TransportMode>();
    const stopType: Stop['stopType'] = modes.size > 1 ? 'hub' : modes.has('metro') ? 'metro' : 'bus';
    const aliasesByValue = new Map<string, Stop['aliases'][number]>();
    for (const alias of aliasesByStopId.get(id) ?? []) aliasesByValue.set(`${alias.language}:${alias.normalizedValue}`, alias);
    const stopCode = value(row, 'stop_code');
    if (stopCode.length > 200) errors.push(`stops.txt: stop "${id}" has a stop_code longer than 200 characters.`);
    if (stopCode) {
      const normalizedValue = normalizeName(stopCode);
      aliasesByValue.set(`und:${normalizedValue}`, { value: stopCode, normalizedValue, language: 'und' });
    }
    const aliases = [...aliasesByValue.values()];
    normalizedStops.set(id, { sourceId: id, name, normalizedName, latitude, longitude, stopType, aliases, verificationStatus: 'unverified', publicationStatus: 'draft' });
    if (normalizedName) {
      const ids = possibleDuplicateNames.get(normalizedName) ?? [];
      ids.push(id);
      possibleDuplicateNames.set(normalizedName, ids);
    }
  }
  for (const [name, ids] of possibleDuplicateNames) {
    if (ids.length > 1) warnings.push(`Possible duplicate stop names share normalized value "${name}" (source IDs: ${ids.join(', ')}); records were not merged.`);
  }

  const calendarRows = getRows('calendar.txt');
  const calendarById = uniqueRows(calendarRows, 'service_id', 'calendar.txt', errors);
  for (const [id, row] of calendarById) {
    if (!validDate(value(row, 'start_date')) || !validDate(value(row, 'end_date')) || value(row, 'end_date') < value(row, 'start_date')) {
      errors.push(`calendar.txt: service "${id}" has an invalid date range.`);
    }
    for (const day of ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']) {
      if (!['0', '1'].includes(value(row, day))) errors.push(`calendar.txt: service "${id}" has invalid ${day}; expected 0 or 1.`);
    }
  }
  const calendarDateRows = getRows('calendar_dates.txt');
  const exceptions = new Set<string>();
  for (const row of calendarDateRows) {
    const serviceId = value(row, 'service_id');
    const date = value(row, 'date');
    const exceptionType = value(row, 'exception_type');
    if (!validDate(date)) errors.push(`calendar_dates.txt: invalid date "${date}".`);
    if (exceptionType !== '1' && exceptionType !== '2') errors.push(`calendar_dates.txt: invalid exception_type "${exceptionType}".`);
    if (calendarRows.length > 0 && !calendarById.has(serviceId)) errors.push(`calendar_dates.txt: unknown service_id "${serviceId}".`);
    const key = `${serviceId}\u0000${date}`;
    if (exceptions.has(key)) errors.push(`calendar_dates.txt: duplicate service/date exception for "${serviceId}" on ${date}.`);
    exceptions.add(key);
  }

  if (calendarRows.length === 0 && calendarDateRows.length > 0) {
    warnings.push('calendar.txt is absent; calendar_dates.txt exceptions are retained, but a maintainer must confirm service coverage before publication.');
  }
  if (getRows('stop_times.txt').some((row) => !value(row, 'arrival_time') || !value(row, 'departure_time'))) {
    warnings.push('Some stop times omit arrival or departure values. No times were invented.');
  }

  const shapesById = new Map<string, Array<{ latitude: number; longitude: number; sequence: number }>>();
  const shapeSequences = new Set<string>();
  for (let index = 0; index < getRows('shapes.txt').length; index += 1) {
    const row = getRows('shapes.txt')[index];
    const shapeId = value(row, 'shape_id');
    const sequence = Number(value(row, 'shape_pt_sequence'));
    if (!shapeId) errors.push(`shapes.txt record ${index + 2} has an empty shape_id.`);
    if (shapeId.length > 200) errors.push(`shapes.txt record ${index + 2} shape_id exceeds 200 characters.`);
    if (!Number.isInteger(sequence) || sequence < 1) errors.push(`shapes.txt record ${index + 2} has an invalid shape_pt_sequence.`);
    const latitude = parseFiniteNumber(value(row, 'shape_pt_lat'), `shapes.txt record ${index + 2} shape_pt_lat`, -90, 90, errors);
    const longitude = parseFiniteNumber(value(row, 'shape_pt_lon'), `shapes.txt record ${index + 2} shape_pt_lon`, -180, 180, errors);
    const key = `${shapeId}\u0000${sequence}`;
    if (shapeSequences.has(key)) errors.push(`shapes.txt has duplicate sequence ${sequence} for shape "${shapeId}".`);
    shapeSequences.add(key);
    const points = shapesById.get(shapeId) ?? [];
    points.push({ latitude, longitude, sequence });
    shapesById.set(shapeId, points);
  }
  for (const [tripId, { row }] of tripDetails) {
    const shapeId = value(row, 'shape_id');
    if (shapeId && !shapesById.has(shapeId)) errors.push(`Trip "${tripId}" references missing shape "${shapeId}".`);
  }
  const shapes = [...shapesById.entries()].map(([sourceId, points]) => ({
    sourceId,
    points: points.sort((left, right) => left.sequence - right.sequence),
  }));
  if (shapes.length === 0) warnings.push('shapes.txt is absent or empty; no road geometry was generated.');

  const transfers = getRows('transfers.txt');
  for (let index = 0; index < transfers.length; index += 1) {
    const row = transfers[index];
    const fromStopId = value(row, 'from_stop_id');
    const toStopId = value(row, 'to_stop_id');
    if (!stopsById.has(fromStopId)) errors.push(`transfers.txt record ${index + 2} references unknown from_stop_id "${fromStopId}".`);
    if (!stopsById.has(toStopId)) errors.push(`transfers.txt record ${index + 2} references unknown to_stop_id "${toStopId}".`);
    const transferType = value(row, 'transfer_type');
    if (transferType && !['0', '1', '2', '3', '4', '5'].includes(transferType)) errors.push(`transfers.txt record ${index + 2} has invalid transfer_type "${transferType}".`);
    const minTransferTime = value(row, 'min_transfer_time');
    if (minTransferTime && (!/^\d+$/.test(minTransferTime) || Number(minTransferTime) > 86400)) errors.push(`transfers.txt record ${index + 2} has invalid min_transfer_time.`);
  }

  const fareAttributes = getRows('fare_attributes.txt');
  const fareIds = uniqueRows(fareAttributes, 'fare_id', 'fare_attributes.txt', errors);
  for (const [fareId, row] of fareIds) {
    parseFiniteNumber(value(row, 'price'), `fare_attributes.txt fare "${fareId}" price`, 0, Number.MAX_SAFE_INTEGER, errors);
    if (!/^[A-Z]{3}$/.test(value(row, 'currency_type'))) errors.push(`fare_attributes.txt fare "${fareId}" must use a three-letter ISO currency code.`);
    if (!['0', '1'].includes(value(row, 'payment_method'))) errors.push(`fare_attributes.txt fare "${fareId}" has invalid payment_method.`);
  }
  const fareRules = getRows('fare_rules.txt');
  for (let index = 0; index < fareRules.length; index += 1) {
    const row = fareRules[index];
    const fareId = value(row, 'fare_id');
    if (fareAttributes.length > 0 && !fareIds.has(fareId)) errors.push(`fare_rules.txt record ${index + 2} references unknown fare_id "${fareId}".`);
    const routeId = value(row, 'route_id');
    if (routeId && !routesById.has(routeId)) errors.push(`fare_rules.txt record ${index + 2} references unknown route_id "${routeId}".`);
  }
  if (routes.length === 0 || normalizedStops.size === 0 || directionGroups.size === 0) {
    errors.push('The feed has no usable bus/metro routes, stops, and direction sequences.');
  }

  const services: StagingData['services'] = [
    ...calendarRows.map((row) => ({ ...row, recordType: 'calendar' })),
    ...calendarDateRows.map((row) => ({ ...row, recordType: 'calendar_exception' })),
  ];
  const report: ImportReport = {
    status: errors.length === 0 ? 'valid' : 'invalid',
    errors,
    warnings,
    counts: {
      stops: normalizedStops.size,
      routes: routes.length,
      directions: directionGroups.size,
      trips: trips.length,
      stopTimes: stopTimes.length,
      services: services.length,
      aliases: [...normalizedStops.values()].reduce((total, stop) => total + stop.aliases.length, 0),
      shapes: shapes.length,
      transfers: transfers.length,
      fareRecords: fareAttributes.length + fareRules.length,
    },
  };

  return {
    schema: 'raasta.gtfs-staging.v1',
    generatedAt: new Date().toISOString(),
    feed: { feedKey: meta.feedKey, sourceName: meta.sourceName, sourceUrl: meta.sourceUrl, license: meta.license, attribution: meta.attribution, sha256, verificationStatus: 'unverified', publicationStatus: 'draft' },
    stops: [...normalizedStops.values()],
    routes,
    directions: [...directionGroups.values()],
    services,
    trips,
    stopTimes,
    shapes,
    transfers,
    fareData: {
      attributes: fareAttributes,
      rules: fareRules,
      otherFiles: Object.fromEntries(['fare_products.txt', 'fare_leg_rules.txt', 'fare_media.txt', 'fare_transfer_rules.txt'].map((name) => [name, getRows(name)])),
    },
    agency: agencyRows,
    feedInfo: getRows('feed_info.txt'),
    report,
  };
}

async function main() {
  const meta = parseArgs(process.argv.slice(2));
  const archive = await readFile(meta.zipPath);
  if (archive.byteLength === 0 || archive.byteLength > MAX_ARCHIVE_BYTES) {
    throw new Error(`ZIP must be non-empty and no larger than ${MAX_ARCHIVE_BYTES} bytes.`);
  }

  const errors: string[] = new CappedDiagnostics(500);
  const warnings: string[] = new CappedDiagnostics(200);
  const files = unzipTextFiles(new Uint8Array(archive), errors);
  const sha256 = createHash('sha256').update(archive).digest('hex');
  const staging = buildStaging(files, meta, sha256, errors, warnings);
  console.log(JSON.stringify(staging.report, null, 2));
  if (staging.report.status !== 'valid') process.exitCode = 1;
  else {
    await mkdir(dirname(meta.outputPath), { recursive: true });
    await writeFile(meta.outputPath, `${JSON.stringify(staging, null, 2)}\n`, { flag: 'wx' });
    console.log(`Draft staging data written to ${meta.outputPath}. It is unverified and must not be published yet.`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'GTFS import failed.');
  process.exitCode = 1;
});

