export type DispatchUrgency = 'Urgente 30 min' | 'Hoy Mismo' | 'Coordinar Horario';

export interface PriceBreakdown {
  basePrice: number;
  urgencyDelta: number;
  zoneDelta: number;
  escrowFee: number;
  total: number;
}

const ZONE_SURCHARGE_ARS: Record<string, number> = {
  'Rosario (Centro)': 0,
  'Rosario (Pichincha)': 0,
  'Rosario (Fisherton)': 2500,
  Funes: 4500,
  'Roldán': 6000,
  'Granadero Baigorria': 3500,
};

const ZONE_ETA_OFFSET_MIN: Record<string, number> = {
  'Rosario (Centro)': 0,
  'Rosario (Pichincha)': 3,
  'Rosario (Fisherton)': 8,
  Funes: 14,
  'Roldán': 20,
  'Granadero Baigorria': 12,
};

const URGENCY_RATE: Record<DispatchUrgency, number> = {
  'Urgente 30 min': 0.15,
  'Hoy Mismo': 0,
  'Coordinar Horario': -0.05,
};

/**
 * Calculates a transparent, itemized service quote in ARS based on
 * trade base tariff, urgency tier, and Greater Rosario zone.
 */
export function calculateEstimatedPrice(
  basePrice: number,
  urgency: DispatchUrgency,
  zone: string
): PriceBreakdown {
  const safeBase = Math.max(0, Math.round(basePrice));
  const rate = URGENCY_RATE[urgency] ?? 0;
  // Round urgency delta to nearest $500 ARS for clean local pricing
  const urgencyDelta = Math.round((safeBase * rate) / 500) * 500;
  const zoneDelta = ZONE_SURCHARGE_ARS[zone] ?? 0;
  const escrowFee = 0;
  const total = Math.max(0, safeBase + urgencyDelta + zoneDelta + escrowFee);

  return {
    basePrice: safeBase,
    urgencyDelta,
    zoneDelta,
    escrowFee,
    total,
  };
}

/**
 * Estimates realistic specialist arrival time in minutes for Greater Rosario.
 */
export function calculateEstimatedEta(
  baseEtaMinutes: number,
  zone: string,
  urgency: DispatchUrgency
): number {
  const zoneOffset = ZONE_ETA_OFFSET_MIN[zone] ?? 6;
  const urgencyOffset = urgency === 'Urgente 30 min' ? 0 : urgency === 'Hoy Mismo' ? 15 : 30;
  return Math.max(5, Math.round(baseEtaMinutes + zoneOffset + urgencyOffset));
}

/**
 * Generates a 4-digit security door PIN, avoiding trivial repeating digits (e.g. 1111).
 */
export function generateSecurityPin(randomFn: () => number = Math.random): string {
  for (let attempt = 0; attempt < 10; attempt++) {
    const pin = Math.floor(1000 + randomFn() * 9000).toString();
    if (!/^(\d)\1{3}$/.test(pin)) {
      return pin;
    }
  }
  return '7482';
}

export function formatARS(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatElapsedTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60)
    .toString()
    .padStart(2, '0');
  const secs = (safe % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
