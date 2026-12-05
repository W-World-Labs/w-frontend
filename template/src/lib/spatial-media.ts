export type GeoJsonValidationResult =
  | { ok: true; featureCount: number; geometryTypes: string[] }
  | { ok: false; error: string };

function isPosition(val: unknown): boolean {
  return (
    Array.isArray(val) &&
    val.length >= 2 &&
    val.length <= 3 &&
    val.every((n) => typeof n === 'number' && Number.isFinite(n))
  );
}

function isValidGeometryCoordinates(type: string, coords: unknown): boolean {
  if (type === 'Point') return isPosition(coords);
  if (type === 'MultiPoint') {
    return (
      Array.isArray(coords) && coords.length >= 1 && coords.every(isPosition)
    );
  }
  if (type === 'LineString') {
    return (
      Array.isArray(coords) && coords.length >= 2 && coords.every(isPosition)
    );
  }
  if (type === 'Polygon' || type === 'MultiLineString') {
    return (
      Array.isArray(coords) &&
      coords.length >= 1 &&
      coords.every(
        (ring) =>
          Array.isArray(ring) &&
          ring.length >= (type === 'Polygon' ? 4 : 2) &&
          ring.every(isPosition),
      )
    );
  }
  if (type === 'MultiPolygon') {
    return (
      Array.isArray(coords) &&
      coords.length >= 1 &&
      coords.every(
        (poly) =>
          Array.isArray(poly) &&
          poly.length >= 1 &&
          poly.every(
            (ring) =>
              Array.isArray(ring) && ring.length >= 4 && ring.every(isPosition),
          ),
      )
    );
  }
  return false;
}

export function validateGeoJsonFeatureCollection(
  raw: string,
): GeoJsonValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Empty GeoJSON payload' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax' };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Root must be a JSON object' };
  }
  const obj = parsed as Record<string, unknown>;
  if (obj.type !== 'FeatureCollection' || !Array.isArray(obj.features)) {
    return {
      ok: false,
      error: 'Expected FeatureCollection with a features array',
    };
  }
  const types = new Set<string>();
  for (const feat of obj.features) {
    if (!feat || typeof feat !== 'object') {
      return { ok: false, error: 'Each feature must be an object' };
    }
    const geom = (feat as Record<string, unknown>).geometry as
      Record<string, unknown> | undefined;
    if (
      !geom ||
      typeof geom.type !== 'string' ||
      !isValidGeometryCoordinates(geom.type, geom.coordinates)
    ) {
      return {
        ok: false,
        error: 'Invalid geometry type or coordinate structure',
      };
    }
    types.add(geom.type);
  }
  return {
    ok: true,
    featureCount: obj.features.length,
    geometryTypes: Array.from(types),
  };
}

export function projectLatLonToViewport(
  lat: number,
  lon: number,
  width: number,
  height: number,
  padding = 18,
): { x: number; y: number } {
  const clampedLat = Math.max(-85, Math.min(85, lat));
  const clampedLon = Math.max(-180, Math.min(180, lon));
  const innerW = Math.max(1, width - padding * 2);
  const innerH = Math.max(1, height - padding * 2);
  const x = padding + ((clampedLon + 180) / 360) * innerW;
  const y = padding + ((85 - clampedLat) / 170) * innerH;
  return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
}

export interface CadParams {
  lengthMm: number;
  widthMm: number;
  wallMm: number;
  infillPct: number;
}

export interface CadDerivedMetrics {
  volumeCm3: number;
  massGrams: number;
  printMinutes: number;
}

export function computeCadDerivedMetrics(params: CadParams): CadDerivedMetrics {
  const length = Math.max(10, params.lengthMm);
  const width = Math.max(10, params.widthMm);
  const wall = Math.max(1, Math.min(12, params.wallMm));
  const infill = Math.max(5, Math.min(100, params.infillPct));
  const shellMm3 = 2 * (length + width) * wall * 24;
  const coreMm3 = Math.max(0, (length - wall * 2) * (width - wall * 2) * 24);
  const effectiveMm3 = shellMm3 + coreMm3 * (infill / 100);
  const volumeCm3 = Number((effectiveMm3 / 1000).toFixed(1));
  const massGrams = Number((volumeCm3 * 1.24).toFixed(1));
  const printMinutes = Math.max(12, Math.round(volumeCm3 * 1.45));
  return { volumeCm3, massGrams, printMinutes };
}

export function computeSpectrumBins(
  centerFreqMhz: number,
  gainDb: number,
  binCount = 16,
): number[] {
  const count = Math.max(4, Math.min(64, Math.floor(binCount)));
  const gainOffset = Math.max(-20, Math.min(20, gainDb)) * 1.4;
  const freqSeed = Math.abs(Math.round(centerFreqMhz * 10));
  return Array.from({ length: count }, (_, i) => {
    const wave =
      Math.sin((i + (freqSeed % 11)) * 0.65) * 26 +
      Math.cos((i * 1.3 + (freqSeed % 7)) * 0.4) * 14;
    const raw = Math.round(48 + wave + gainOffset);
    return Math.max(6, Math.min(100, raw));
  });
}

export function shouldAutoAdvance(
  playing: boolean,
  reducedMotion: boolean,
): boolean {
  return playing && !reducedMotion;
}
