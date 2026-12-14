import {
  PASTA_SALSAS,
  PROTEINAS_ADICIONALES,
  SimPedidoItem,
  TRAGOS_CARTA,
} from '../ticketEngine';

export interface SalonSecurityConfig {
  requireTableVerification: boolean;
  venueSeed: string;
  cooldownSeconds: number;
}

const STORAGE_SECURITY_KEY = 'catarsis_salon_security_v1';
const STORAGE_LAST_ORDER_TS_KEY = 'catarsis_last_order_ts_v1';

function generateRandomSeed(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  for (let i = 0; i < bytes.length; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

export const DEFAULT_VENUE_SEED = 'CATARSIS2026';

export function loadSalonSecurityConfig(): SalonSecurityConfig {
  try {
    const raw = localStorage.getItem(STORAGE_SECURITY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SalonSecurityConfig>;
      if (parsed && typeof parsed.venueSeed === 'string' && parsed.venueSeed.length >= 6) {
        return {
          requireTableVerification:
            typeof parsed.requireTableVerification === 'boolean'
              ? parsed.requireTableVerification
              : true,
          venueSeed: parsed.venueSeed,
          cooldownSeconds:
            typeof parsed.cooldownSeconds === 'number' && parsed.cooldownSeconds >= 5
              ? parsed.cooldownSeconds
              : 15,
        };
      }
    }
  } catch {
    // ignore storage errors
  }

  const initial: SalonSecurityConfig = {
    requireTableVerification: true,
    venueSeed: DEFAULT_VENUE_SEED,
    cooldownSeconds: 15,
  };
  saveSalonSecurityConfig(initial);
  return initial;
}

export function saveSalonSecurityConfig(config: SalonSecurityConfig): void {
  try {
    localStorage.setItem(STORAGE_SECURITY_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function rotateSalonSeed(config: SalonSecurityConfig): SalonSecurityConfig {
  const updated: SalonSecurityConfig = {
    ...config,
    venueSeed: generateRandomSeed(),
  };
  saveSalonSecurityConfig(updated);
  return updated;
}

function hashStringFNV1a(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Codigo corto de 4 digitos impreso en el hablador de mesa para verificacion rapida.
 */
export function getTableShortCode(mesaNumero: string, venueSeed: string): string {
  const num = hashStringFNV1a(`CATARSIS|MESA:${mesaNumero}|SEED:${venueSeed}`);
  return String((num % 9000) + 1000);
}

/**
 * Token compacto incluido en el codigo QR fisico de cada mesa.
 */
export function getTableQrToken(mesaNumero: string, venueSeed: string): string {
  const h1 = hashStringFNV1a(`QR|${mesaNumero}|${venueSeed}`).toString(36).toUpperCase();
  const h2 = hashStringFNV1a(`${venueSeed}|M${mesaNumero}|V1`).toString(36).toUpperCase();
  return `${h1}${h2}`.slice(0, 8);
}

export function buildTableQrUrl(
  mesaNumero: string,
  venueSeed: string,
  origin?: string
): string {
  const base =
    origin || (typeof window !== 'undefined' ? window.location.origin : 'https://catarsis.app');
  const token = getTableQrToken(mesaNumero, venueSeed);
  return `${base}/?mesa=${encodeURIComponent(mesaNumero)}&token=${encodeURIComponent(token)}`;
}

export interface ParsedQrTableResult {
  valid: boolean;
  mesaNumero?: string;
  reason?: string;
}

/**
 * Valida tanto una URL completa (?mesa=4&token=...) como un payload estructurado CATARSIS:MESA:4:TOKEN
 */
export function parseAndVerifyQrPayload(
  rawText: string,
  venueSeed: string
): ParsedQrTableResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { valid: false, reason: 'Código QR vacío.' };
  }

  let mesa: string | null = null;
  let token: string | null = null;

  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.includes('?')) {
      const url = trimmed.startsWith('http')
        ? new URL(trimmed)
        : new URL(trimmed, 'https://catarsis.local');
      mesa = url.searchParams.get('mesa');
      token = url.searchParams.get('token');
    } else if (trimmed.toUpperCase().startsWith('CATARSIS:')) {
      const parts = trimmed.split(':');
      if (parts.length >= 3) {
        mesa = parts[1];
        token = parts[2];
      }
    }
  } catch {
    return { valid: false, reason: 'Formato de QR no reconocido.' };
  }

  if (!mesa || !/^\d{1,2}$/.test(mesa)) {
    return { valid: false, reason: 'Este código QR no corresponde a una mesa de Catarsis.' };
  }

  const mesaInt = Number(mesa);
  if (mesaInt < 1 || mesaInt > 12) {
    return { valid: false, reason: `La Mesa ${mesa} no existe en el salón.` };
  }

  const expected = getTableQrToken(String(mesaInt), venueSeed);
  if (!token || token.toUpperCase() !== expected) {
    return {
      valid: false,
      reason: 'El QR escaneado expiró o no coincide con los códigos vigentes del local.',
    };
  }

  return { valid: true, mesaNumero: String(mesaInt) };
}

export function verifyTableShortCode(
  mesaNumero: string,
  enteredCode: string,
  venueSeed: string
): boolean {
  const expected = getTableShortCode(mesaNumero, venueSeed);
  return enteredCode.trim() === expected;
}

/**
 * Control antispam: evita envios repetidos o automatizados desde el mismo dispositivo.
 */
export function checkOrderSubmissionCooldown(cooldownSeconds: number): {
  allowed: boolean;
  waitSeconds: number;
} {
  try {
    const raw = localStorage.getItem(STORAGE_LAST_ORDER_TS_KEY);
    if (!raw) return { allowed: true, waitSeconds: 0 };
    const lastTs = Number(raw);
    if (!Number.isFinite(lastTs)) return { allowed: true, waitSeconds: 0 };
    const elapsedSec = (Date.now() - lastTs) / 1000;
    if (elapsedSec < cooldownSeconds) {
      return {
        allowed: false,
        waitSeconds: Math.ceil(cooldownSeconds - elapsedSec),
      };
    }
  } catch {
    // ignore
  }
  return { allowed: true, waitSeconds: 0 };
}

export function markOrderSubmittedTimestamp(): void {
  try {
    localStorage.setItem(STORAGE_LAST_ORDER_TS_KEY, String(Date.now()));
  } catch {
    // ignore
  }
}

/**
 * Valida y recalcula precios reales contra la carta oficial antes de emitir ticket.
 */
export function sanitizeAndRecalculateOrderItems(items: SimPedidoItem[]): {
  items: SimPedidoItem[];
  total: number;
} {
  const sanitized = items
    .filter((it) => Number.isFinite(it.cantidad) && it.cantidad > 0 && it.cantidad <= 25)
    .map((it) => {
      let unitPrice = it.precioUnitario;

      if (it.area_preparacion === 'barra') {
        const trago = TRAGOS_CARTA.find((t) => t.nombre === it.nombre);
        if (trago) unitPrice = trago.precio;
      } else {
        const salsa = PASTA_SALSAS.find((s) =>
          it.nombre.toLowerCase().includes(s.nombre.replace('Pasta ', '').toLowerCase())
        );
        if (salsa) {
          const protOpt = it.opciones?.find((o) => o.grupo === 'Proteína');
          const prot = protOpt
            ? PROTEINAS_ADICIONALES.find((p) => protOpt.valor.includes(p.nombre))
            : undefined;
          unitPrice = salsa.precio + (prot?.precioExtra || 0);
        }
      }

      return {
        ...it,
        cantidad: Math.round(it.cantidad),
        precioUnitario: Math.max(1, unitPrice),
      };
    });

  const total = sanitized.reduce((sum, it) => sum + it.cantidad * it.precioUnitario, 0);
  return { items: sanitized, total };
}
