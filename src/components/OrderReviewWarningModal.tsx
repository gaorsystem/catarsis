import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  MapPin,
  Utensils,
  X,
} from 'lucide-react';
import { SimDatosEntrega, SimPedidoItem } from '../ticketEngine';

interface OrderReviewWarningModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  items: SimPedidoItem[];
  servicioTipo: 'mesa' | 'delivery';
  mesaNumero: string;
  datosEntrega: SimDatosEntrega;
  observaciones: string;
  total: number;
}

export const OrderReviewWarningModal: React.FC<OrderReviewWarningModalProps> = ({
  open,
  onClose,
  onConfirm,
  items,
  servicioTipo,
  mesaNumero,
  datosEntrega,
  observaciones,
  total,
}) => {
  const [conformeChecked, setConformeChecked] = useState(false);

  if (!open) return null;

  const totalItemsCount = items.reduce((acc, it) => acc + it.cantidad, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-order-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
    >
      <div className="w-full max-w-lg my-auto bg-[#0E1320] text-[#F8F5EE] border-2 border-[#FFE81F]/70 rounded-2xl shadow-[0_0_40px_rgba(255,232,31,0.22)] overflow-hidden flex flex-col">
        {/* Cabecera de Alerta */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#181612] via-[#211E15] to-[#181612] border-b border-[#FFE81F]/35 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FFE81F]/15 border border-[#FFE81F]/60 flex items-center justify-center text-[#FFE81F] shrink-0 shadow-[0_0_12px_rgba(255,232,31,0.3)]">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#FFE81F]">
                Paso Obligatorio
              </p>
              <h2
                id="review-order-title"
                className="text-base sm:text-lg font-bold text-white leading-tight"
              >
                Revisión de Pedido y Conformidad
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar y volver a editar"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#A9B4C7] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mensaje de Advertencia Legal y Operativa */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[calc(85dvh-180px)] overflow-y-auto text-xs sm:text-sm">
          <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/50 text-amber-200 space-y-2">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#FFE81F] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-white text-xs sm:text-sm uppercase tracking-wide">
                  ⚠️ Revise bien su pedido antes de enviar
                </p>
                <p className="text-xs text-amber-100/90 leading-relaxed">
                  Por favor, verifique detalladamente sus platos, cantidades, términos y notas.
                  Al dar su <strong className="text-[#FFE81F] underline">CONFORMIDAD</strong>,
                  el pedido se enviará de inmediato a los fogones de cocina y{' '}
                  <strong className="text-white">YA NO HAY DERECHO A RECLAMO NI MODIFICACIONES</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* Resumen del Destino */}
          <div className="p-3 bg-[#04050A] rounded-xl border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#4BD5EE]/15 text-[#4BD5EE] border border-[#4BD5EE]/40 flex items-center justify-center shrink-0">
                {servicioTipo === 'mesa' ? <Utensils className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-[10px] text-[#A9B4C7] uppercase font-semibold">Destino de atención</p>
                <p className="font-bold text-sm text-white">
                  {servicioTipo === 'mesa' ? `Mesa ${mesaNumero} (Salón)` : 'Servicio Delivery'}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md bg-[#FFE81F]/15 text-[#FFE81F] border border-[#FFE81F]/40">
              {totalItemsCount} {totalItemsCount === 1 ? 'producto' : 'productos'}
            </span>
          </div>

          {servicioTipo === 'delivery' && (
            <div className="p-3 bg-[#04050A] rounded-xl border border-white/10 text-xs space-y-1 text-[#D1D9E6]">
              <p className="text-[10px] uppercase font-bold text-[#4BD5EE]">Datos de Envío</p>
              <p><strong className="text-white">Cliente:</strong> {datosEntrega.nombre}</p>
              <p><strong className="text-white">Teléfono:</strong> {datosEntrega.telefono}</p>
              <p><strong className="text-white">Dirección:</strong> {datosEntrega.direccion}</p>
              {datosEntrega.referencia && (
                <p><strong className="text-white">Referencia:</strong> {datosEntrega.referencia}</p>
              )}
            </div>
          )}

          {/* Lista Detallada de Platos/Tragos */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#A9B4C7] font-semibold uppercase px-1">
              <span>Detalle de Consumo</span>
              <span>Subtotal</span>
            </div>

            <div className="bg-[#04050A] border border-white/10 rounded-xl divide-y divide-white/10 overflow-hidden">
              {items.map((item) => (
                <div key={item.id} className="p-3 flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="font-bold text-xs sm:text-sm text-white">
                      <span className="text-[#FFE81F] font-mono mr-1.5">{item.cantidad}x</span>
                      {item.nombre}
                    </p>
                    {item.opciones.length > 0 && (
                      <p className="text-[11px] text-[#A9B4C7]">
                        {item.opciones.map((o) => `${o.grupo}: ${o.valor}`).join(' · ')}
                      </p>
                    )}
                    {item.observaciones && (
                      <p className="text-[11px] text-amber-300 font-medium">
                        * Nota: {item.observaciones}
                      </p>
                    )}
                  </div>
                  <span className="font-mono font-bold text-xs sm:text-sm text-white tabular-nums shrink-0">
                    S/ {(item.cantidad * item.precioUnitario).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Observaciones generales */}
          {observaciones && observaciones.trim() && (
            <div className="p-3 bg-[#04050A] rounded-xl border border-white/10 text-xs text-[#D1D9E6]">
              <p className="text-[10px] uppercase font-bold text-[#FFE81F] mb-1">
                Indicaciones especiales para cocina
              </p>
              <p className="italic text-slate-200">«{observaciones.trim()}»</p>
            </div>
          )}

          {/* Total */}
          <div className="p-3.5 bg-gradient-to-r from-[#101827] to-[#0A0D15] rounded-xl border border-[#4BD5EE]/30 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-[#A9B4C7] uppercase font-semibold">Total a Pagar</p>
              <p className="text-xs text-[#D1D9E6]">Precios de carta incluidos</p>
            </div>
            <span className="font-mono text-2xl font-black text-[#FFE81F] tabular-nums">
              S/ {total.toFixed(2)}
            </span>
          </div>

          {/* Checkbox de Conformidad Estricta */}
          <label
            className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
              conformeChecked
                ? 'bg-[#FFE81F]/15 border-[#FFE81F] text-white shadow-[0_0_15px_rgba(255,232,31,0.15)]'
                : 'bg-[#04050A] border-white/15 text-[#D1D9E6] hover:border-white/30'
            }`}
          >
            <input
              type="checkbox"
              checked={conformeChecked}
              onChange={(e) => setConformeChecked(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-[#FFE81F] text-[#FFE81F] accent-[#FFE81F] cursor-pointer"
            />
            <span className="text-xs leading-relaxed select-none">
              <strong className="text-[#FFE81F] block sm:inline font-bold">
                Declaro mi conformidad total:{' '}
              </strong>
              He revisado minuciosamente los platos y datos de mi pedido. Entiendo y acepto que una vez enviado a cocina{' '}
              <strong className="underline text-white">no hay derecho a reclamo ni cancelaciones</strong>.
            </span>
          </label>
        </div>

        {/* Botones de Acción */}
        <div className="p-4 sm:p-5 bg-[#090C15] border-t border-white/10 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-3 text-xs sm:text-sm font-semibold text-[#D1D9E6] hover:text-white bg-white/5 hover:bg-white/10 border border-white/15 rounded-xl transition-colors inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Modificar Pedido
          </button>

          <button
            type="button"
            disabled={!conformeChecked}
            onClick={() => {
              if (conformeChecked) {
                onConfirm();
              }
            }}
            className={`flex-1 px-4 py-3 text-xs sm:text-sm font-bold rounded-xl transition-all inline-flex items-center justify-center gap-2 ${
              conformeChecked
                ? 'bg-[#FFE81F] hover:bg-[#F2DD1D] text-[#04050A] shadow-[0_0_20px_rgba(255,232,31,0.35)] cursor-pointer active:scale-[0.99]'
                : 'bg-white/10 text-white/40 border border-white/10 cursor-not-allowed'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {conformeChecked
              ? 'Dar Conforme y Enviar a Cocina'
              : 'Marque la casilla para confirmar'}
          </button>
        </div>
      </div>
    </div>
  );
};
