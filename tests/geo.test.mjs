import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateDistanceKm, providerDistanceKm } from '../src/lib/geo.ts';

describe('geo utilities', () => {
  it('returns 0 km for identical coordinates', () => {
    const d = calculateDistanceKm(-32.9442, -60.6505, -32.9442, -60.6505);
    assert.equal(d, 0);
  });

  it('computes accurate distance between Rosario Centro and Funes (~15-17 km)', () => {
    // Monumento a la Bandera (-32.9477, -60.6305) to Funes Centro (-32.9158, -60.8104)
    const d = calculateDistanceKm(-32.9477, -60.6305, -32.9158, -60.8104);
    assert.ok(d >= 16 && d <= 18.5, `Expected ~17.2 km, got ${d}`);
  });

  it('uses provider direct coordinates over zone fallback', () => {
    const provider = {
      id: 'p-1',
      nombre: 'Test Electricista',
      telefono: '3415000000',
      categoria_id: 'cat-1',
      zona_id: 'z-1',
      latitud: -32.9442,
      longitud: -60.6505,
      zona: { id: 'z-1', nombre: 'Funes', slug: 'funes', provincia_id: 'pr-1', latitud: -32.9158, longitud: -60.8104 },
    };
    const d = providerDistanceKm(provider, -32.9442, -60.6505);
    assert.equal(d, 0);
  });

  it('falls back to zone coordinates when provider coordinates are missing', () => {
    const provider = {
      id: 'p-2',
      nombre: 'Plomero Funes',
      telefono: '3415000001',
      categoria_id: 'cat-2',
      zona_id: 'z-2',
      zona: { id: 'z-2', nombre: 'Funes', slug: 'funes', provincia_id: 'pr-1', latitud: -32.9158, longitud: -60.8104 },
    };
    const d = providerDistanceKm(provider, -32.9477, -60.6305);
    assert.ok(d !== null && d >= 16 && d <= 18.5);
  });

  it('returns null when neither provider nor zone has coordinates', () => {
    const provider = {
      id: 'p-3',
      nombre: 'Sin Coordenadas',
      telefono: '3415000002',
      categoria_id: 'cat-3',
      zona_id: 'z-3',
    };
    assert.equal(providerDistanceKm(provider, -32.9442, -60.6505), null);
  });
});
