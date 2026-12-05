import { describe, expect, it } from 'vitest';
import {
  computeCadDerivedMetrics,
  computeSpectrumBins,
  projectLatLonToViewport,
  shouldAutoAdvance,
  validateGeoJsonFeatureCollection,
} from './spatial-media';

describe('spatial-media utilities', () => {
  it('validates GeoJSON FeatureCollection payloads and rejects malformed input', () => {
    const valid = JSON.stringify({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { name: 'node-ap.example.invalid' },
          geometry: { type: 'Point', coordinates: [121.47, 31.23] },
        },
      ],
    });
    expect(validateGeoJsonFeatureCollection(valid)).toEqual({
      ok: true,
      featureCount: 1,
      geometryTypes: ['Point'],
    });
    expect(
      validateGeoJsonFeatureCollection(
        JSON.stringify({
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              geometry: {
                type: 'LineString',
                coordinates: [
                  [121.47, 31.23, 12, 0],
                  [121.5, 31.25, 14, 100],
                ],
              },
            },
          ],
        }),
      ).ok,
    ).toBe(true);
    expect(validateGeoJsonFeatureCollection('{bad json').ok).toBe(false);
    expect(
      validateGeoJsonFeatureCollection(JSON.stringify({ type: 'Point' })).ok,
    ).toBe(false);
    expect(
      validateGeoJsonFeatureCollection(
        JSON.stringify({
          type: 'FeatureCollection',
          features: [
            {
              type: 'Feature',
              geometry: { type: 'Point', coordinates: [] },
            },
          ],
        }),
      ).ok,
    ).toBe(false);
  });

  it('projects clamped latitude and longitude inside viewport bounds', () => {
    const pt = projectLatLonToViewport(31.23, 121.47, 400, 200, 10);
    expect(pt.x).toBeGreaterThanOrEqual(10);
    expect(pt.x).toBeLessThanOrEqual(390);
    expect(pt.y).toBeGreaterThanOrEqual(10);
    expect(pt.y).toBeLessThanOrEqual(190);
  });

  it('computes parametric CAD volume, mass, and print duration', () => {
    const low = computeCadDerivedMetrics({
      lengthMm: 80,
      widthMm: 60,
      wallMm: 2,
      infillPct: 20,
    });
    const high = computeCadDerivedMetrics({
      lengthMm: 80,
      widthMm: 60,
      wallMm: 2,
      infillPct: 80,
    });
    expect(high.volumeCm3).toBeGreaterThan(low.volumeCm3);
    expect(high.massGrams).toBeGreaterThan(low.massGrams);
    expect(high.printMinutes).toBeGreaterThan(low.printMinutes);
  });

  it('computes bounded spectrum bins and shifts with gain', () => {
    const lowGain = computeSpectrumBins(433.9, -10, 12);
    const highGain = computeSpectrumBins(433.9, 10, 12);
    expect(lowGain).toHaveLength(12);
    expect(highGain.every((v) => v >= 6 && v <= 100)).toBe(true);
    const avgLow = lowGain.reduce((a, b) => a + b, 0) / lowGain.length;
    const avgHigh = highGain.reduce((a, b) => a + b, 0) / highGain.length;
    expect(avgHigh).toBeGreaterThan(avgLow);
  });

  it('disables auto-advance when prefers-reduced-motion is active', () => {
    expect(shouldAutoAdvance(true, false)).toBe(true);
    expect(shouldAutoAdvance(true, true)).toBe(false);
    expect(shouldAutoAdvance(false, false)).toBe(false);
  });
});
