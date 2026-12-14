import path from 'path';
import dotenv from 'dotenv';
import { AgentConfig, AreaPreparacion, PrinterAreaConfig, PrinterConnectionMode } from './types';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function parseBool(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined || value.trim() === '') return defaultValue;
  return ['1', 'true', 'yes', 'si', 'on'].includes(value.trim().toLowerCase());
}

function parseNumber(value: string | undefined, defaultValue: number): number {
  if (!value) return defaultValue;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultValue;
}

function buildPrinterConfig(area: AreaPreparacion): PrinterAreaConfig {
  const prefix = area.toUpperCase();
  const enabled = parseBool(process.env[`${prefix}_ENABLED`], true);
  const rawMode = (process.env[`${prefix}_MODE`] || 'network').trim().toLowerCase();
  const mode: PrinterConnectionMode = rawMode === 'usb' ? 'usb' : 'network';

  const ip = (process.env[`${prefix}_IP`] || (area === 'cocina' ? '192.168.1.100' : '192.168.1.101')).trim();
  const port = parseNumber(process.env[`${prefix}_PORT`], 9100);
  const usbInterface = (
    process.env[`${prefix}_USB_INTERFACE`] ||
    (area === 'cocina' ? '\\\\localhost\\ImpresoraCocina' : '\\\\localhost\\ImpresoraBarra')
  ).trim();

  const explicitInterface = process.env[`${prefix}_INTERFACE`]?.trim();
  const interfaceUri = explicitInterface
    ? explicitInterface
    : mode === 'network'
      ? `tcp://${ip}:${port}`
      : usbInterface;

  return {
    area,
    enabled,
    mode,
    interfaceUri,
    type: (process.env.PRINTER_TYPE || 'EPSON').trim().toUpperCase(),
    characterSet: (process.env.PRINTER_CHARSET || 'PC858_EURO').trim().toUpperCase(),
    width: parseNumber(process.env.PRINTER_WIDTH, 48),
    timeoutMs: parseNumber(process.env.PRINTER_TIMEOUT_MS, 5000),
  };
}

export function loadConfig(): AgentConfig {
  const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
  const supabaseKey = (process.env.SUPABASE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Faltan variables obligatorias en .env: SUPABASE_URL y SUPABASE_KEY (o SUPABASE_SERVICE_ROLE_KEY).'
    );
  }

  return {
    localNombre: (process.env.LOCAL_NOMBRE || 'CATARSIS RESTO - BAR').trim(),
    localSubtitulo: (process.env.LOCAL_SUBTITULO || '').trim(),
    dryRun: parseBool(process.env.PRINT_DRY_RUN, false),
    supabaseUrl,
    supabaseKey,
    pedidosTable: (process.env.SUPABASE_PEDIDOS_TABLE || 'pedidos').trim(),
    itemsTable: (process.env.SUPABASE_ITEMS_TABLE || 'pedido_items').trim(),
    queueFilePath: path.resolve(process.cwd(), process.env.QUEUE_FILE_PATH || './data/cola-impresion.json'),
    pollIntervalMs: parseNumber(process.env.POLL_INTERVAL_MS, 15000),
    maxRetries: parseNumber(process.env.MAX_RETRIES, 6),
    retryBaseDelayMs: parseNumber(process.env.RETRY_BASE_DELAY_MS, 2500),
    reconnectIntervalMs: parseNumber(process.env.RECONNECT_INTERVAL_MS, 10000),
    printers: {
      cocina: buildPrinterConfig('cocina'),
      barra: buildPrinterConfig('barra'),
    },
  };
}
