import type { ThermalPrinter } from 'node-thermal-printer';
import {
  AreaPreparacion,
  DatosEntrega,
  ItemOpcion,
  Pedido,
  PedidoItem,
} from './types';

export const TICKET_WIDTH = 48;

export function wrapText(text: string, maxWidth: number, indent = ''): string[] {
  const clean = text.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return [];

  const effectiveWidth = Math.max(8, maxWidth - indent.length);
  const words = clean.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    if (word.length > effectiveWidth) {
      if (currentLine) {
        lines.push(`${indent}${currentLine}`);
        currentLine = '';
      }
      let remaining = word;
      while (remaining.length > effectiveWidth) {
        lines.push(`${indent}${remaining.slice(0, effectiveWidth)}`);
        remaining = remaining.slice(effectiveWidth);
      }
      currentLine = remaining;
    } else if (!currentLine) {
      currentLine = word;
    } else if (currentLine.length + 1 + word.length <= effectiveWidth) {
      currentLine += ` ${word}`;
    } else {
      lines.push(`${indent}${currentLine}`);
      currentLine = word;
    }
  }

  if (currentLine) {
    lines.push(`${indent}${currentLine}`);
  }

  return lines;
}

export function padColumns(left: string, right: string, width = TICKET_WIDTH): string {
  const l = left.trim();
  const r = right.trim();
  const spaceCount = width - l.length - r.length;
  if (spaceCount >= 1) {
    return `${l}${' '.repeat(spaceCount)}${r}`;
  }
  const availableLeft = Math.max(4, width - r.length - 1);
  return `${l.slice(0, availableLeft)} ${r}`;
}

export function centerLine(text: string, width = TICKET_WIDTH): string {
  const clean = text.trim();
  if (clean.length >= width) return clean.slice(0, width);
  const leftPad = Math.floor((width - clean.length) / 2);
  return `${' '.repeat(leftPad)}${clean}`;
}

export function resolveOrderNumber(pedido: Pedido): string {
  if (pedido.numero_pedido !== undefined && pedido.numero_pedido !== null && String(pedido.numero_pedido).trim() !== '') {
    return String(pedido.numero_pedido).trim();
  }
  if (pedido.numero !== undefined && pedido.numero !== null && String(pedido.numero).trim() !== '') {
    return String(pedido.numero).trim();
  }
  if (pedido.codigo && pedido.codigo.trim() !== '') {
    return pedido.codigo.trim();
  }
  return pedido.id.slice(0, 8).toUpperCase();
}

export function isDeliveryOrder(pedido: Pedido): boolean {
  if (pedido.es_delivery === true) return true;
  if (typeof pedido.tipo === 'string' && pedido.tipo.toLowerCase().includes('delivery')) {
    return true;
  }
  return false;
}

export function resolveHeaderBanner(pedido: Pedido): string {
  if (isDeliveryOrder(pedido)) {
    return 'DELIVERY';
  }
  const mesaVal = pedido.mesa_numero ?? pedido.mesa;
  if (mesaVal !== undefined && mesaVal !== null && String(mesaVal).trim() !== '') {
    const raw = String(mesaVal).trim().toUpperCase();
    return raw.startsWith('MESA') ? raw : `MESA ${raw}`;
  }
  if (typeof pedido.tipo === 'string' && pedido.tipo.toLowerCase().includes('llevar')) {
    return 'PARA LLEVAR';
  }
  return 'SALON';
}

export function formatHoraLocal(isoDate?: string | null): string {
  const date = isoDate ? new Date(isoDate) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const dd = String(safeDate.getDate()).padStart(2, '0');
  const mm = String(safeDate.getMonth() + 1).padStart(2, '0');
  const yyyy = safeDate.getFullYear();
  const hh = String(safeDate.getHours()).padStart(2, '0');
  const min = String(safeDate.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

export function formatOpciones(opciones: PedidoItem['opciones']): string[] {
  if (!opciones) return [];
  if (typeof opciones === 'string') {
    const trimmed = opciones.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      return formatOpciones(parsed);
    } catch {
      return trimmed.split(/[;\n]/).map((s) => s.trim()).filter(Boolean);
    }
  }

  if (Array.isArray(opciones)) {
    return opciones
      .map((op: ItemOpcion | string) => {
        if (typeof op === 'string') return op.trim();
        const grupo = op.grupo || op.nombre || op.name || op.label;
        const valor = op.valor || op.value || op.etiqueta;
        if (grupo && valor) return `${grupo}: ${valor}`;
        return String(valor || grupo || '').trim();
      })
      .filter(Boolean);
  }

  if (typeof opciones === 'object') {
    const lines: string[] = [];
    for (const [key, val] of Object.entries(opciones)) {
      if (Array.isArray(val)) {
        if (val.length > 0) lines.push(`${key}: ${val.join(', ')}`);
      } else if (val !== undefined && val !== null && String(val).trim() !== '') {
        lines.push(`${key}: ${String(val).trim()}`);
      }
    }
    return lines;
  }

  return [];
}

export function extractDatosEntrega(pedido: Pedido): DatosEntrega | null {
  if (!isDeliveryOrder(pedido)) return null;

  const nested = pedido.datos_entrega || {};
  const nombre = nested.nombre || pedido.cliente_nombre || null;
  const telefono = nested.telefono || pedido.cliente_telefono || null;
  const direccion = nested.direccion || pedido.direccion_entrega || pedido.direccion || null;
  const referencia = nested.referencia || pedido.referencia_entrega || pedido.referencia || null;
  const distrito = nested.distrito || null;
  const metodoPago = nested.metodo_pago || pedido.metodo_pago || null;
  const vueltoDe = nested.vuelto_de ?? null;

  if (!nombre && !telefono && !direccion && !referencia && !metodoPago) {
    return null;
  }

  return {
    nombre,
    telefono,
    direccion,
    referencia,
    distrito,
    metodo_pago: metodoPago,
    vuelto_de: vueltoDe,
  };
}

export function normalizeArea(rawArea?: string | null): AreaPreparacion {
  const clean = (rawArea || 'cocina').trim().toLowerCase();
  if (clean === 'barra' || clean === 'bar' || clean === 'tragos' || clean === 'bebidas') {
    return 'barra';
  }
  return 'cocina';
}

export interface TicketRenderInput {
  localNombre: string;
  localSubtitulo?: string;
  area: AreaPreparacion;
  pedido: Pedido;
  items: PedidoItem[];
  width?: number;
}

/**
 * Construye el comando ESC/POS directamente sobre la instancia de node-thermal-printer.
 */
export function buildEscPosTicket(printer: ThermalPrinter, input: TicketRenderInput): void {
  const width = input.width || TICKET_WIDTH;
  const sepEquals = '='.repeat(width);
  const sepDash = '-'.repeat(width);
  const numeroPedido = resolveOrderNumber(input.pedido);
  const banner = resolveHeaderBanner(input.pedido);
  const horaStr = formatHoraLocal(input.pedido.confirmado_en || input.pedido.created_at);
  const areaTag = input.area === 'barra' ? 'AREA: BARRA' : 'AREA: COCINA';

  printer.clear();

  // Encabezado del local
  printer.alignCenter();
  printer.bold(true);
  printer.println(input.localNombre.toUpperCase());
  printer.bold(false);
  if (input.localSubtitulo) {
    printer.println(input.localSubtitulo);
  }
  printer.println(sepEquals);

  // Banner principal en DOBLE TAMANO ("MESA N" o "DELIVERY")
  printer.newLine();
  printer.bold(true);
  printer.setTextSize(1, 1); // Doble ancho + doble alto (24 columnas efectivas)
  printer.println(banner);
  printer.setTextNormal();
  printer.bold(false);
  printer.newLine();

  printer.println(sepEquals);

  // Metadatos del pedido (48 columnas)
  printer.alignLeft();
  printer.bold(true);
  printer.println(padColumns(`PEDIDO #${numeroPedido}`, areaTag, width));
  printer.bold(false);
  printer.println(padColumns(`Fecha/Hora:`, horaStr, width));
  printer.println(sepDash);

  // Items de esta area
  for (const item of input.items) {
    const qty = Math.max(1, Number(item.cantidad) || 1);
    const titleLines = wrapText(`${qty}x ${item.nombre}`, width);
    printer.bold(true);
    for (const line of titleLines) {
      printer.println(line);
    }
    printer.bold(false);

    const opciones = formatOpciones(item.opciones);
    for (const op of opciones) {
      const opLines = wrapText(`+ ${op}`, width, '   ');
      for (const line of opLines) {
        printer.println(line);
      }
    }

    const itemObs = (item.observaciones || item.notas || '').trim();
    if (itemObs) {
      const obsLines = wrapText(`* Obs: ${itemObs}`, width, '   ');
      for (const line of obsLines) {
        printer.println(line);
      }
    }
  }

  // Observaciones generales del pedido
  const orderObs = (input.pedido.observaciones || input.pedido.notas || '').trim();
  if (orderObs) {
    printer.println(sepDash);
    printer.bold(true);
    printer.println('OBSERVACIONES DEL PEDIDO:');
    printer.bold(false);
    for (const line of wrapText(orderObs, width)) {
      printer.println(line);
    }
  }

  // Datos de entrega si es delivery
  const entrega = extractDatosEntrega(input.pedido);
  if (entrega) {
    printer.println(sepEquals);
    printer.bold(true);
    printer.println('DATOS DE ENTREGA (DELIVERY):');
    printer.bold(false);

    if (entrega.nombre) {
      for (const line of wrapText(`Cliente: ${entrega.nombre}`, width)) {
        printer.println(line);
      }
    }
    if (entrega.telefono) {
      for (const line of wrapText(`Tel: ${entrega.telefono}`, width)) {
        printer.println(line);
      }
    }
    if (entrega.direccion) {
      const dirFull = entrega.distrito ? `${entrega.direccion} (${entrega.distrito})` : entrega.direccion;
      for (const line of wrapText(`Dir: ${dirFull}`, width)) {
        printer.println(line);
      }
    }
    if (entrega.referencia) {
      for (const line of wrapText(`Ref: ${entrega.referencia}`, width)) {
        printer.println(line);
      }
    }
    if (entrega.metodo_pago) {
      const pagoStr = entrega.vuelto_de
        ? `${entrega.metodo_pago} (Paga con S/ ${entrega.vuelto_de})`
        : entrega.metodo_pago;
      for (const line of wrapText(`Pago: ${pagoStr}`, width)) {
        printer.println(line);
      }
    }
  }

  printer.println(sepEquals);
  printer.alignCenter();
  printer.println(`Impreso: ${formatHoraLocal()}`);
  printer.newLine();
  printer.newLine();
  printer.cut();
}

/**
 * Genera una vista previa exacta de 48 caracteres por linea para logs / modo dry-run.
 */
export function renderTicketPreview(input: TicketRenderInput): string {
  const width = input.width || TICKET_WIDTH;
  const sepEquals = '='.repeat(width);
  const sepDash = '-'.repeat(width);
  const numeroPedido = resolveOrderNumber(input.pedido);
  const banner = resolveHeaderBanner(input.pedido);
  const horaStr = formatHoraLocal(input.pedido.confirmado_en || input.pedido.created_at);
  const areaTag = input.area === 'barra' ? 'AREA: BARRA' : 'AREA: COCINA';

  const out: string[] = [];
  out.push(centerLine(input.localNombre.toUpperCase(), width));
  if (input.localSubtitulo) {
    out.push(centerLine(input.localSubtitulo, width));
  }
  out.push(sepEquals);
  out.push(centerLine(`[2x DOBLE TAMANO] ${banner}`, width));
  out.push(sepEquals);
  out.push(padColumns(`PEDIDO #${numeroPedido}`, areaTag, width));
  out.push(padColumns('Fecha/Hora:', horaStr, width));
  out.push(sepDash);

  for (const item of input.items) {
    const qty = Math.max(1, Number(item.cantidad) || 1);
    out.push(...wrapText(`${qty}x ${item.nombre}`, width));

    for (const op of formatOpciones(item.opciones)) {
      out.push(...wrapText(`+ ${op}`, width, '   '));
    }

    const itemObs = (item.observaciones || item.notas || '').trim();
    if (itemObs) {
      out.push(...wrapText(`* Obs: ${itemObs}`, width, '   '));
    }
  }

  const orderObs = (input.pedido.observaciones || input.pedido.notas || '').trim();
  if (orderObs) {
    out.push(sepDash);
    out.push('OBSERVACIONES DEL PEDIDO:');
    out.push(...wrapText(orderObs, width));
  }

  const entrega = extractDatosEntrega(input.pedido);
  if (entrega) {
    out.push(sepEquals);
    out.push('DATOS DE ENTREGA (DELIVERY):');
    if (entrega.nombre) out.push(...wrapText(`Cliente: ${entrega.nombre}`, width));
    if (entrega.telefono) out.push(...wrapText(`Tel: ${entrega.telefono}`, width));
    if (entrega.direccion) {
      const dirFull = entrega.distrito ? `${entrega.direccion} (${entrega.distrito})` : entrega.direccion;
      out.push(...wrapText(`Dir: ${dirFull}`, width));
    }
    if (entrega.referencia) out.push(...wrapText(`Ref: ${entrega.referencia}`, width));
    if (entrega.metodo_pago) {
      const pagoStr = entrega.vuelto_de
        ? `${entrega.metodo_pago} (Paga con S/ ${entrega.vuelto_de})`
        : entrega.metodo_pago;
      out.push(...wrapText(`Pago: ${pagoStr}`, width));
    }
  }

  out.push(sepEquals);
  out.push(centerLine(`Impreso: ${formatHoraLocal()}`, width));
  return out.join('\n');
}
