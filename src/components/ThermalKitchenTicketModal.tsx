import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Printer,
  UtensilsCrossed,
  X,
  Compass,
} from 'lucide-react';
import { SimPedido, formatTicketHour } from '../ticketEngine';
import { getTableShortCode } from '../utils/tableSecurity';

interface ThermalKitchenTicketModalProps {
  order: SimPedido | null;
  onClose: () => void;
  localNombre?: string;
  venueSeed?: string;
  onReturnToSalon?: () => void;
  isStaff?: boolean;
}

export const ThermalKitchenTicketModal: React.FC<ThermalKitchenTicketModalProps> = ({
  order,
  onClose,
  localNombre = 'Catarsis Restaurante & Coctelería',
  venueSeed = 'CATARSIS2026',
  onReturnToSalon,
  isStaff = false,
}) => {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const horaFormatted = formatTicketHour(order.created_at);
  const pinSeguridad =
    order.tipo === 'mesa' && order.mesa_numero
      ? getTableShortCode(order.mesa_numero, venueSeed)
      : '9999';

  const isTable = order.tipo === 'mesa';
  const bannerText = isTable ? `MESA ${order.mesa_numero || '1'}` : 'DELIVERY';

  // Generador de texto plano ESC/POS estándar de 48 columnas (80 mm)
  const generatePlainTextComanda = () => {
    const sepEq = '='.repeat(48);
    const sepDash = '-'.repeat(48);
    const lines = [
      sepEq,
      localNombre.toUpperCase().padStart(Math.floor((48 + localNombre.length) / 2)).padEnd(48),
      'COMANDA DE COCINA (80 MM)'.padStart(36).padEnd(48),
      sepEq,
      `>>> ${bannerText} <<<`.padStart(Math.floor((48 + bannerText.length + 8) / 2)).padEnd(48),
      sepEq,
      `PEDIDO: #${order.numero_pedido}`.padEnd(24) + `HORA: ${horaFormatted.split(' ')[1]}`.padStart(24),
      `FECHA:  ${horaFormatted.split(' ')[0]}`.padEnd(24) + `TIPO: ${order.tipo.toUpperCase()}`.padStart(24),
      sepDash,
      'CANT  DESCRIPCIÓN                         TOTAL',
      sepDash,
    ];

    order.items.forEach((it) => {
      const priceStr = `S/ ${(it.cantidad * it.precioUnitario).toFixed(2)}`;
      const cantDesc = `${it.cantidad}x ${it.nombre}`;
      const spaceCount = Math.max(1, 48 - cantDesc.length - priceStr.length);
      lines.push(`${cantDesc}${' '.repeat(spaceCount)}${priceStr}`);

      it.opciones.forEach((op) => {
        lines.push(`   + ${op.grupo}: ${op.valor}`);
      });
      if (it.observaciones) {
        lines.push(`   * Obs: ${it.observaciones}`);
      }
    });

    lines.push(sepDash);
    lines.push(`TOTAL COMANDA:${`S/ ${order.total.toFixed(2)}`.padStart(34)}`);

    if (order.observaciones && order.observaciones.trim()) {
      lines.push(sepEq);
      lines.push('OBSERVACIONES DE COCINA:');
      lines.push(`«${order.observaciones.trim()}»`);
    }

    if (order.tipo === 'delivery') {
      lines.push(sepEq);
      lines.push('DATOS DE ENTREGA (DELIVERY):');
      lines.push(`Cliente:   ${order.datos_entrega.nombre}`);
      lines.push(`Teléfono:  ${order.datos_entrega.telefono}`);
      lines.push(`Dirección: ${order.datos_entrega.direccion}`);
      if (order.datos_entrega.referencia) {
        lines.push(`Ref:       ${order.datos_entrega.referencia}`);
      }
      lines.push(`Pago:      ${order.datos_entrega.metodo_pago}`);
    }

    lines.push(sepEq);
    lines.push('  [✓] CONFORMIDAD REGISTRADA POR EL CLIENTE  ');
    lines.push('     (SIN DERECHO A RECLAMO POSTERIOR)      ');
    lines.push('ESTADO: TRANSMITIDO A COCINA / IMPRESORA 80MM');
    if (isTable) {
      lines.push(`PIN MESA: #${pinSeguridad} · SEED: ${venueSeed}`);
    }
    lines.push(sepEq);
    lines.push('              *** FIN DE TICKET ***             ');

    return lines.join('\n');
  };

  const handleCopy = () => {
    const text = generatePlainTextComanda();
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
    >
      <div className="w-full max-w-md my-auto flex flex-col items-center space-y-3.5">
        {/* Banner Superior de Estado de Envío */}
        <div className="w-full bg-[#0E1320] border border-[#4BD5EE]/40 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider font-bold text-emerald-400">
                ¡Pedido Confirmado!
              </p>
              <h2 id="ticket-modal-title" className="text-sm font-bold text-white">
                Ticket 80 mm Enviado a Cocina
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar comanda"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#A9B4C7] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Representación Física del Ticket Térmico de 80 mm */}
        <div className="w-full flex justify-center">
          <div
            id="thermal-ticket-80mm-print-root"
            className="w-full max-w-[340px] bg-[#FFFDF7] text-[#111111] shadow-2xl relative select-text font-mono text-[11px] sm:text-xs leading-tight border border-[#D5CFB8]"
            style={{
              filter: 'drop-shadow(0 15px 30px rgba(0,0,0,0.5))',
            }}
          >
            {/* Corte superior en zigzag */}
            <div
              className="w-full h-2.5 bg-[#FFFDF7]"
              style={{
                clipPath:
                  'polygon(0% 100%, 2.5% 0%, 5% 100%, 7.5% 0%, 10% 100%, 12.5% 0%, 15% 100%, 17.5% 0%, 20% 100%, 22.5% 0%, 25% 100%, 27.5% 0%, 30% 100%, 32.5% 0%, 35% 100%, 37.5% 0%, 40% 100%, 42.5% 0%, 45% 100%, 47.5% 0%, 50% 100%, 52.5% 0%, 55% 100%, 57.5% 0%, 60% 100%, 62.5% 0%, 65% 100%, 67.5% 0%, 70% 100%, 72.5% 0%, 75% 100%, 77.5% 0%, 80% 100%, 82.5% 0%, 85% 100%, 87.5% 0%, 90% 100%, 92.5% 0%, 95% 100%, 97.5% 0%, 100% 100%)',
              }}
            />

            <div className="p-4 sm:p-5 space-y-2">
              {/* Encabezado */}
              <div className="text-center space-y-0.5 border-b border-dashed border-[#222] pb-2">
                <p className="font-extrabold uppercase tracking-wide text-xs">
                  {localNombre}
                </p>
                <p className="text-[10px] uppercase font-bold text-slate-700">
                  Comanda de Cocina / 80 mm
                </p>
              </div>

              {/* Banner Destacado Mesa / Delivery */}
              <div className="py-1.5 px-2 bg-[#222] text-[#FFFDF7] text-center rounded-sm">
                <p className="font-black text-sm tracking-widest uppercase">
                  {bannerText}
                </p>
              </div>

              {/* Metadatos */}
              <div className="text-[10px] space-y-0.5 border-b border-dashed border-[#222] pb-2">
                <div className="flex justify-between">
                  <span className="font-bold">PEDIDO #{order.numero_pedido}</span>
                  <span>{horaFormatted}</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>CANAL: {isTable ? 'MESA (QR/MÓVIL)' : 'DELIVERY'}</span>
                  <span className="font-bold text-black">FORMATO: 80 MM</span>
                </div>
              </div>

              {/* Lista de Ítems */}
              <div className="space-y-2 py-1 border-b border-dashed border-[#222]">
                <div className="flex justify-between text-[10px] font-bold border-b border-slate-300 pb-1">
                  <span>CANT / DESCRIPCIÓN</span>
                  <span>IMPORTE</span>
                </div>

                {order.items.map((it) => (
                  <div key={it.id} className="space-y-0.5">
                    <div className="flex justify-between items-start gap-1">
                      <span className="font-bold">
                        {it.cantidad}x {it.nombre}
                      </span>
                      <span className="font-bold tabular-nums shrink-0">
                        S/ {(it.cantidad * it.precioUnitario).toFixed(2)}
                      </span>
                    </div>
                    {it.opciones.length > 0 && (
                      <p className="text-[9.5px] text-slate-700 pl-3">
                        {it.opciones.map((o) => `+ ${o.grupo}: ${o.valor}`).join(' ')}
                      </p>
                    )}
                    {it.observaciones && (
                      <p className="text-[9.5px] font-bold text-slate-900 pl-3">
                        * Obs: {it.observaciones}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="flex justify-between items-center text-xs font-black py-1 border-b border-dashed border-[#222]">
                <span>TOTAL COMANDA:</span>
                <span className="text-sm tabular-nums">S/ {order.total.toFixed(2)}</span>
              </div>

              {/* Observaciones generales */}
              {order.observaciones && order.observaciones.trim() && (
                <div className="text-[10px] border-b border-dashed border-[#222] pb-1.5">
                  <p className="font-bold">OBSERVACIONES:</p>
                  <p className="italic">{order.observaciones.trim()}</p>
                </div>
              )}

              {/* Datos Delivery si aplica */}
              {order.tipo === 'delivery' && (
                <div className="text-[9.5px] border-b border-dashed border-[#222] pb-1.5 space-y-0.5">
                  <p className="font-bold">DATOS DE ENTREGA:</p>
                  <p>Cli: {order.datos_entrega.nombre}</p>
                  <p>Tel: {order.datos_entrega.telefono}</p>
                  <p>Dir: {order.datos_entrega.direccion}</p>
                  <p>Pago: {order.datos_entrega.metodo_pago}</p>
                </div>
              )}

              {/* Sello de Conformidad Aceptada */}
              <div className="p-2 bg-amber-50 border border-amber-300 rounded text-center space-y-0.5 text-[9px] leading-tight">
                <p className="font-black text-amber-950 uppercase">
                  ✓ CONFORMIDAD REGISTRADA POR EL CLIENTE
                </p>
                <p className="text-amber-900 font-semibold">
                  (SIN DERECHO A RECLAMO NI CANCELACIONES)
                </p>
                <p className="text-slate-600">
                  Impresora: Térmica 80mm · Despachado a Cocina
                </p>
                {isTable && (
                  <p className="font-mono font-bold text-slate-800">
                    PIN #{pinSeguridad} · SEED {venueSeed}
                  </p>
                )}
              </div>

              {/* Gráfico simulado de código de barras / corte térmico */}
              <div className="text-center pt-1 space-y-1">
                <div className="font-mono text-[9px] tracking-[0.25em] text-slate-600 select-none">
                  ||| | |||| | ||| || |||| ||| |
                </div>
                <p className="text-[8.5px] text-slate-500 uppercase tracking-widest">
                  *** TICKET DE COCINA 80 MM ***
                </p>
              </div>
            </div>

            {/* Corte inferior en zigzag */}
            <div
              className="w-full h-2.5 bg-[#FFFDF7]"
              style={{
                clipPath:
                  'polygon(0% 0%, 2.5% 100%, 5% 0%, 7.5% 100%, 10% 0%, 12.5% 100%, 15% 0%, 17.5% 100%, 20% 0%, 22.5% 100%, 25% 0%, 27.5% 100%, 30% 0%, 32.5% 100%, 35% 0%, 37.5% 100%, 40% 0%, 42.5% 100%, 45% 0%, 47.5% 100%, 50% 0%, 52.5% 100%, 55% 0%, 57.5% 100%, 60% 0%, 62.5% 100%, 65% 0%, 67.5% 100%, 70% 0%, 72.5% 100%, 75% 0%, 77.5% 100%, 80% 0%, 82.5% 100%, 85% 0%, 87.5% 100%, 90% 0%, 92.5% 100%, 95% 0%, 97.5% 100%, 100% 0%)',
              }}
            />
          </div>
        </div>

        {/* Barra de Acciones del Ticket */}
        <div className="w-full flex flex-col gap-2 pt-1 print:hidden">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 py-3 px-4 text-xs font-bold bg-[#FFE81F] text-[#04050A] rounded-xl hover:bg-[#F2DD1D] shadow-[0_0_15px_rgba(255,232,31,0.25)] transition-all inline-flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Imprimir Ticket 80mm
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="py-3 px-4 text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/20 rounded-xl transition-colors inline-flex items-center justify-center gap-2"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? '¡Copiado!' : 'Copiar'}
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 text-xs font-semibold bg-[#0E1320] text-[#D1D9E6] hover:text-white border border-white/15 rounded-xl hover:bg-white/5 transition-colors"
            >
              Seguir en la Carta
            </button>

            {isStaff && onReturnToSalon && (
              <button
                type="button"
                onClick={onReturnToSalon}
                className="py-2.5 px-4 text-xs font-semibold bg-[#4BD5EE]/15 text-[#4BD5EE] border border-[#4BD5EE]/40 rounded-xl hover:bg-[#4BD5EE]/25 transition-colors inline-flex items-center gap-1.5"
              >
                <Compass className="w-3.5 h-3.5" />
                Plano de Salón
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
