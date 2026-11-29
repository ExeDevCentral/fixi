import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEstimatedPrice,
  calculateEstimatedEta,
  generateSecurityPin,
  formatARS,
  formatElapsedTime,
  buildWhatsAppUrl,
} from '../src/lib/dispatch.ts';

describe('dispatch pricing & ETA domain logic', () => {
  it('computes base + 15% urgent surcharge in Rosario Centro with $0 zone delta', () => {
    const breakdown = calculateEstimatedPrice(28000, 'Urgente 30 min', 'Rosario (Centro)');
    assert.equal(breakdown.basePrice, 28000);
    assert.equal(breakdown.urgencyDelta, 4000); // 28000 * 0.15 = 4200 -> rounded to nearest 500 = 4000
    assert.equal(breakdown.zoneDelta, 0);
    assert.equal(breakdown.escrowFee, 0);
    assert.equal(breakdown.total, 32000);
  });

  it('applies scheduled discount (-5%) and suburban zone surcharge for Funes', () => {
    const breakdown = calculateEstimatedPrice(30000, 'Coordinar Horario', 'Funes');
    assert.equal(breakdown.urgencyDelta, -1500);
    assert.equal(breakdown.zoneDelta, 4500);
    assert.equal(breakdown.total, 33000);
  });

  it('computes realistic ETA adjustments per zone and urgency', () => {
    assert.equal(calculateEstimatedEta(14, 'Rosario (Centro)', 'Urgente 30 min'), 14);
    assert.equal(calculateEstimatedEta(14, 'Funes', 'Urgente 30 min'), 28);
    assert.equal(calculateEstimatedEta(14, 'Roldán', 'Hoy Mismo'), 49);
  });

  it('generates valid 4-digit security PINs avoiding repeated digits', () => {
    // Sequence that first produces 1111 (0.0124 -> 1111) then 7482
    let calls = 0;
    const pin = generateSecurityPin(() => {
      calls += 1;
      return calls === 1 ? 0.0124 : 0.7203;
    });
    assert.match(pin, /^\d{4}$/);
    assert.notEqual(pin, '1111');
  });

  it('formats elapsed time cleanly in MM:SS', () => {
    assert.equal(formatElapsedTime(0), '00:00');
    assert.equal(formatElapsedTime(65), '01:05');
    assert.equal(formatElapsedTime(-10), '00:00');
  });

  it('sanitizes phone numbers and encodes WhatsApp URLs', () => {
    const url = buildWhatsAppUrl('+54 (341) 598-2104', 'Hola Fixi');
    assert.equal(url, 'https://wa.me/543415982104?text=Hola%20Fixi');
  });

  it('formats ARS currency without decimals', () => {
    const formatted = formatARS(32500);
    assert.ok(formatted.includes('32.500') || formatted.includes('32,500'));
  });
});
