import React, { useEffect, useMemo, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Phone,
  Plus,
  Printer,
  Receipt,
  Search,
  Smartphone,
  Trash2,
  Truck,
  UserPlus,
  Users,
  Utensils,
} from 'lucide-react';
import { SimPedido, StaffProfile, StaffRole } from '../ticketEngine';

interface CocinaPanelProps {
  orders: SimPedido[];
  onReprintTicket: (orderId: string) => void;
  onLoadSampleOrders?: () => void;
}

export const CocinaPanel: React.FC<CocinaPanelProps> = ({
  orders,
  onReprintTicket,
  onLoadSampleOrders,
}) => {
  if (orders.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-12 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Sin comandas impresas en Cocina / Barra
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Cada pedido confirmado se envía directo a la impresora térmica de 80 mm.
        </p>
        {onLoadSampleOrders && (
          <button
            type="button"
            onClick={onLoadSampleOrders}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-[#C89B54] text-white dark:text-slate-950 rounded-md hover:bg-slate-800"
          >
            <Plus className="w-3.5 h-3.5" />
            Cargar pedidos de ejemplo
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <span>
          Flujo directo a papel: las comandas se imprimen automáticamente en 80 mm para Cocina y Barra.
        </span>
        <span className="font-mono font-semibold text-slate-900 dark:text-slate-200 tabular-nums">
          Tickets recibidos: {orders.length}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-start">
        {orders.map((order) => {
          const cocinaItems = order.items.filter((i) => i.area_preparacion === 'cocina');
          const barraItems = order.items.filter((i) => i.area_preparacion === 'barra');

          return (
            <article
              key={order.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden flex flex-col"
            >
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      #{order.numero_pedido}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {order.tipo === 'delivery' ? 'DELIVERY' : `MESA ${order.mesa_numero || '1'}`}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                    {new Date(order.created_at).toLocaleTimeString()}
                  </p>
                </div>

                <span
                  className={`text-xs font-semibold whitespace-nowrap ${
                    order.impreso
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {order.impreso ? 'Ticket impreso' : 'En cola de impresión'}
                </span>
              </div>

              <div className="p-4 space-y-3 flex-1 text-xs">
                {cocinaItems.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <Utensils className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                      Cocina
                    </p>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md">
                      {cocinaItems.map((it) => (
                        <div key={it.id} className="p-2.5 space-y-0.5">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            <span className="font-mono tabular-nums mr-1.5">{it.cantidad}x</span>
                            {it.nombre}
                          </p>
                          {it.opciones.length > 0 && (
                            <p className="text-slate-600 dark:text-slate-400">
                              {it.opciones.map((o) => `${o.grupo}: ${o.valor}`).join(' · ')}
                            </p>
                          )}
                          {it.observaciones && (
                            <p className="text-amber-800 dark:text-amber-400 font-medium">
                              Obs: {it.observaciones}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {barraItems.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">Barra / Tragos</p>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md">
                      {barraItems.map((it) => (
                        <div key={it.id} className="p-2.5 space-y-0.5">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            <span className="font-mono tabular-nums mr-1.5">{it.cantidad}x</span>
                            {it.nombre}
                          </p>
                          {it.observaciones && (
                            <p className="text-amber-800 dark:text-amber-400 font-medium">
                              Obs: {it.observaciones}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {order.observaciones && (
                  <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-md p-2.5 text-amber-900 dark:text-amber-200">
                    <span className="font-semibold">Nota:</span> {order.observaciones}
                  </div>
                )}

                {order.tipo === 'delivery' && (
                  <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-md p-2.5 text-slate-700 dark:text-slate-300 space-y-0.5">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">Delivery:</p>
                    <p>
                      {order.datos_entrega.nombre} · {order.datos_entrega.telefono}
                    </p>
                    <p>{order.datos_entrega.direccion}</p>
                  </div>
                )}
              </div>

              <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <button
                  type="button"
                  onClick={() => onReprintTicket(order.id)}
                  className="w-full min-h-[38px] py-1.5 px-3 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Reimprimir ticket 80mm
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

interface MozoPanelProps {
  orders: SimPedido[];
  onMarkDelivered: (orderId: string) => void;
  onTakeOrderForTable: (mesaNumero: string) => void;
  onReprintTicket?: (orderId: string) => void;
}

interface MesaMeta {
  numero: string;
  zona: 'Salón Principal' | 'Zona Cantina' | 'Terraza';
  capacidad: 4 | 6;
}

const SALON_MESAS: MesaMeta[] = Array.from({ length: 12 }, (_, idx) => ({
  numero: String(idx + 1),
  zona: idx < 5 ? 'Salón Principal' : idx < 9 ? 'Zona Cantina' : 'Terraza',
  capacidad: idx % 3 === 0 ? 6 : 4,
}));

function formatElapsedMinutes(isoDate: string): string {
  const diffMin = Math.max(1, Math.round((Date.now() - new Date(isoDate).getTime()) / 60_000));
  return diffMin < 60 ? `${diffMin} min` : `${Math.floor(diffMin / 60)}h ${diffMin % 60}m`;
}

const TableTopDiagram: React.FC<{
  capacidad: 4 | 6;
  state: 'libre' | 'servir' | 'servido';
  numero: string;
}> = ({ capacidad, state, numero }) => {
  const fillClass =
    state === 'servir'
      ? 'bg-amber-500/20 border-amber-500 text-amber-800 dark:text-amber-300'
      : state === 'servido'
        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-800 dark:text-emerald-300'
        : 'bg-slate-200/70 dark:bg-slate-700/60 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300';

  const chairClass =
    state === 'servir'
      ? 'bg-amber-500'
      : state === 'servido'
        ? 'bg-emerald-500'
        : 'bg-slate-300 dark:bg-slate-600';

  if (capacidad === 6) {
    return (
      <div className="relative mx-auto w-24 h-14 flex items-center justify-center my-1">
        {/* Sillas superiores (3) e inferiores (3) */}
        <div className="absolute top-0 inset-x-3 flex justify-between">
          <span className={`w-3.5 h-1.5 rounded-full ${chairClass}`} />
          <span className={`w-3.5 h-1.5 rounded-full ${chairClass}`} />
          <span className={`w-3.5 h-1.5 rounded-full ${chairClass}`} />
        </div>
        <div className="absolute bottom-0 inset-x-3 flex justify-between">
          <span className={`w-3.5 h-1.5 rounded-full ${chairClass}`} />
          <span className={`w-3.5 h-1.5 rounded-full ${chairClass}`} />
          <span className={`w-3.5 h-1.5 rounded-full ${chairClass}`} />
        </div>
        <div
          className={`w-20 h-9 rounded-lg border-2 flex items-center justify-center font-mono text-xs font-bold tabular-nums ${fillClass}`}
        >
          M-{numero.padStart(2, '0')}
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-16 h-14 flex items-center justify-center my-1">
      {/* 4 sillas cardinales */}
      <span className={`absolute top-0 w-3.5 h-1.5 rounded-full ${chairClass}`} />
      <span className={`absolute bottom-0 w-3.5 h-1.5 rounded-full ${chairClass}`} />
      <span className={`absolute left-0.5 w-1.5 h-3.5 rounded-full ${chairClass}`} />
      <span className={`absolute right-0.5 w-1.5 h-3.5 rounded-full ${chairClass}`} />
      <div
        className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-mono text-xs font-bold tabular-nums ${fillClass}`}
      >
        M-{numero.padStart(2, '0')}
      </div>
    </div>
  );
};

export const MozoPanel: React.FC<MozoPanelProps> = ({
  orders,
  onMarkDelivered,
  onTakeOrderForTable,
  onReprintTicket,
}) => {
  const [zoneFilter, setZoneFilter] = useState<string>('Todas');
  const [statusFilter, setStatusFilter] = useState<'todas' | 'servir' | 'ocupadas' | 'libres'>('todas');
  const [selectedMesa, setSelectedMesa] = useState<string>(() => {
    const activeMesa = orders.find(
      (o) => o.tipo === 'mesa' && o.estadoCaja !== 'cobrado' && o.mesa_numero
    );
    return activeMesa?.mesa_numero || '4';
  });

  const tableSummaries = useMemo(() => {
    return SALON_MESAS.map((mesa) => {
      const tableOrders = orders.filter(
        (o) => o.tipo === 'mesa' && o.mesa_numero === mesa.numero && o.estadoCaja !== 'cobrado'
      );
      const unservedOrders = tableOrders.filter((o) => o.estadoMozo !== 'entregado');
      const state: 'libre' | 'servir' | 'servido' =
        unservedOrders.length > 0 ? 'servir' : tableOrders.length > 0 ? 'servido' : 'libre';
      const total = tableOrders.reduce((acc, o) => acc + o.total, 0);
      const oldestCreatedAt =
        tableOrders.length > 0
          ? tableOrders[tableOrders.length - 1].created_at
          : null;

      return {
        ...mesa,
        tableOrders,
        unservedOrders,
        state,
        total,
        oldestCreatedAt,
      };
    });
  }, [orders]);

  const occupiedCount = tableSummaries.filter((t) => t.state !== 'libre').length;
  const toServeCount = tableSummaries.filter((t) => t.state === 'servir').length;
  const servedActiveCount = tableSummaries.filter((t) => t.state === 'servido').length;
  const salonActiveTotal = tableSummaries.reduce((acc, t) => acc + t.total, 0);

  const visibleTables = useMemo(() => {
    return tableSummaries.filter((t) => {
      if (zoneFilter !== 'Todas' && t.zona !== zoneFilter) return false;
      if (statusFilter === 'servir' && t.state !== 'servir') return false;
      if (statusFilter === 'ocupadas' && t.state === 'libre') return false;
      if (statusFilter === 'libres' && t.state !== 'libre') return false;
      return true;
    });
  }, [tableSummaries, zoneFilter, statusFilter]);

  const selectedTable = useMemo(() => {
    return (
      tableSummaries.find((t) => t.numero === selectedMesa) ||
      visibleTables[0] ||
      tableSummaries[0]
    );
  }, [tableSummaries, visibleTables, selectedMesa]);

  const pendingDeliveries = useMemo(
    () => orders.filter((o) => o.tipo === 'delivery' && o.estadoMozo !== 'entregado'),
    [orders]
  );

  return (
    <div className="space-y-5">
      {/* Resumen rapido del salon */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Ocupación de salón</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {occupiedCount} / {SALON_MESAS.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Mesas por servir</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
            {toServeCount}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Servidas activas</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {servedActiveCount}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Consumo abierto</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#D4A85E] tabular-nums">
            S/ {salonActiveTotal.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Plano interactivo de mesas + Inspector de mesa */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Columna Izquierda: Plano del Salon */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Plano de Salón
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Toca una mesa para ver su consumo o marcarla como servida.
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  Por servir
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Servido
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                  Libre
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto max-w-full">
                {['Todas', 'Salón Principal', 'Zona Cantina', 'Terraza'].map((zone) => (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setZoneFilter(zone)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      zoneFilter === zone
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {zone}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-x-auto max-w-full">
                {(['todas', 'servir', 'ocupadas', 'libres'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      statusFilter === st
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {st === 'todas'
                      ? 'Todas'
                      : st === 'servir'
                        ? 'Por servir'
                        : st === 'ocupadas'
                          ? 'Ocupadas'
                          : 'Libres'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50/60 dark:bg-slate-950/40">
            {visibleTables.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                No hay mesas con el filtro seleccionado.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {visibleTables.map((mesa) => {
                  const isSelected = selectedTable?.numero === mesa.numero;
                  return (
                    <button
                      key={mesa.numero}
                      type="button"
                      onClick={() => setSelectedMesa(mesa.numero)}
                      className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between gap-2 min-h-[144px] ${
                        isSelected
                          ? 'ring-2 ring-slate-900 dark:ring-[#D4A85E] border-slate-900 dark:border-[#D4A85E] bg-white dark:bg-slate-900 shadow-sm'
                          : mesa.state === 'servir'
                            ? 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-300 dark:border-amber-800/80 hover:border-amber-400'
                            : mesa.state === 'servido'
                              ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/80 hover:border-emerald-400'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 w-full text-[11px]">
                        <span className="text-slate-500 dark:text-slate-400 truncate">
                          {mesa.zona === 'Salón Principal'
                            ? 'Principal'
                            : mesa.zona === 'Zona Cantina'
                              ? 'Cantina'
                              : 'Terraza'}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                          <Users className="w-3 h-3" />
                          {mesa.capacidad}
                        </span>
                      </div>

                      <TableTopDiagram
                        capacidad={mesa.capacidad}
                        state={mesa.state}
                        numero={mesa.numero}
                      />

                      <div className="w-full pt-1 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-1 text-[11px]">
                        {mesa.state === 'libre' ? (
                          <span className="text-slate-500 dark:text-slate-400 font-medium">
                            Disponible
                          </span>
                        ) : (
                          <>
                            <span
                              className={`font-semibold ${
                                mesa.state === 'servir'
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-emerald-700 dark:text-emerald-400'
                              }`}
                            >
                              {mesa.state === 'servir' ? 'Por servir' : 'Servido'}
                            </span>
                            <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                              S/ {mesa.total.toFixed(0)}
                            </span>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Columna Derecha: Inspector de Mesa Seleccionada */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {selectedTable.zona} · {selectedTable.capacidad} personas
              </p>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                Mesa {selectedTable.numero}
              </h3>
            </div>
            <span
              className={`text-xs font-semibold ${
                selectedTable.state === 'servir'
                  ? 'text-amber-700 dark:text-amber-400'
                  : selectedTable.state === 'servido'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {selectedTable.state === 'servir'
                ? 'Esperando entrega'
                : selectedTable.state === 'servido'
                  ? 'Servido en mesa'
                  : 'Mesa libre'}
            </span>
          </div>

          <div className="p-5 space-y-4">
            {selectedTable.tableOrders.length === 0 ? (
              <div className="py-6 text-center space-y-4">
                <TableTopDiagram
                  capacidad={selectedTable.capacidad}
                  state="libre"
                  numero={selectedTable.numero}
                />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Mesa {selectedTable.numero} disponible
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No tiene comandas activas. Abre la carta para tomar un pedido directo en esta mesa.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onTakeOrderForTable(selectedTable.numero)}
                  className="w-full min-h-[44px] px-4 py-2.5 text-xs font-semibold bg-slate-900 dark:bg-[#C89B54] text-white dark:text-slate-950 rounded-md hover:bg-slate-800 dark:hover:bg-[#D4A85E] inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Abrir Mesa {selectedTable.numero} y tomar pedido
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    {selectedTable.oldestCreatedAt
                      ? `Abierta hace ${formatElapsedMinutes(selectedTable.oldestCreatedAt)}`
                      : 'Activa'}
                  </span>
                  <span className="font-mono font-bold text-sm text-slate-900 dark:text-[#D4A85E] tabular-nums">
                    Total mesa: S/ {selectedTable.total.toFixed(2)}
                  </span>
                </div>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-0.5">
                  {selectedTable.tableOrders.map((ord) => {
                    const isServed = ord.estadoMozo === 'entregado';
                    return (
                      <div
                        key={ord.id}
                        className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden"
                      >
                        <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                            Comanda #{ord.numero_pedido} · {new Date(ord.created_at).toLocaleTimeString()}
                          </span>
                          <span
                            className={`font-semibold ${
                              isServed
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {isServed ? 'Servido' : 'Por servir'}
                          </span>
                        </div>

                        <div className="p-3.5 space-y-2 text-xs">
                          <ul className="space-y-1.5">
                            {ord.items.map((it) => (
                              <li key={it.id} className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                                    <span className="font-mono tabular-nums mr-1.5">{it.cantidad}x</span>
                                    {it.nombre}
                                  </p>
                                  {it.opciones.length > 0 && (
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                      {it.opciones.map((o) => o.valor).join(' · ')}
                                    </p>
                                  )}
                                  {it.observaciones && (
                                    <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                                      Obs: {it.observaciones}
                                    </p>
                                  )}
                                </div>
                                <span className="font-mono text-slate-700 dark:text-slate-300 tabular-nums shrink-0">
                                  S/ {(it.cantidad * it.precioUnitario).toFixed(2)}
                                </span>
                              </li>
                            ))}
                          </ul>

                          {ord.observaciones && (
                            <p className="text-[11px] bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded px-2.5 py-1.5 text-amber-900 dark:text-amber-200">
                              Nota: {ord.observaciones}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            {!isServed && (
                              <button
                                type="button"
                                onClick={() => onMarkDelivered(ord.id)}
                                className="flex-1 min-h-[40px] py-2 px-3 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-md inline-flex items-center justify-center gap-1.5 transition-colors"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                Marcar servido en mesa
                              </button>
                            )}
                            {onReprintTicket && (
                              <button
                                type="button"
                                onClick={() => onReprintTicket(ord.id)}
                                className="min-h-[40px] py-2 px-3 text-xs font-medium bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-md inline-flex items-center justify-center gap-1.5 transition-colors"
                                title="Ver / Reimprimir ticket térmico 80 mm"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                Ticket 80mm
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => onTakeOrderForTable(selectedTable.numero)}
                  className="w-full min-h-[44px] px-4 py-2.5 text-xs font-semibold bg-slate-900 dark:bg-[#C89B54] text-white dark:text-slate-950 rounded-md hover:bg-slate-800 dark:hover:bg-[#D4A85E] inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Agregar pedido a Mesa {selectedTable.numero}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Despacho rapido de Delivery si hay pedidos pendientes */}
      {pendingDeliveries.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <Truck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Despacho Delivery ({pendingDeliveries.length})
            </h3>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {pendingDeliveries.map((ord) => (
              <div
                key={ord.id}
                className="px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    <span className="font-mono tabular-nums mr-2">#{ord.numero_pedido}</span>
                    {ord.datos_entrega.nombre || 'Cliente'} · {ord.datos_entrega.direccion}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">
                    {ord.items.map((it) => `${it.cantidad}x ${it.nombre}`).join(' · ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onMarkDelivered(ord.id)}
                  className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-md inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Entregado a motorizado
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface CajaPanelProps {
  orders: SimPedido[];
  onCheckoutOrder: (
    orderId: string,
    payment: { metodoPagoCobro: string; montoRecibido: number; vuelto: number }
  ) => void;
  onReopenOrder: (orderId: string) => void;
  onReprintTicket: (orderId: string) => void;
  onLoadSampleOrders?: () => void;
}

const PAYMENT_METHODS = [
  { id: 'Efectivo', label: 'Efectivo', icon: Banknote },
  { id: 'Yape / Plin', label: 'Yape / Plin', icon: Smartphone },
  { id: 'Tarjeta POS', label: 'Tarjeta POS', icon: CreditCard },
  { id: 'Transferencia', label: 'Transferencia', icon: Receipt },
] as const;

export const CajaPanel: React.FC<CajaPanelProps> = ({
  orders,
  onCheckoutOrder,
  onReopenOrder,
  onReprintTicket,
  onLoadSampleOrders,
}) => {
  const [filterMode, setFilterMode] = useState<'pendiente' | 'cobrado' | 'todos'>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    () => orders.find((o) => o.estadoCaja !== 'cobrado')?.id || orders[0]?.id || null
  );
  const [paymentMethod, setPaymentMethod] = useState<string>('Efectivo');
  const [cashReceivedStr, setCashReceivedStr] = useState<string>('');
  const [checkoutMsg, setCheckoutMsg] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (filterMode === 'pendiente' && o.estadoCaja === 'cobrado') return false;
      if (filterMode === 'cobrado' && o.estadoCaja !== 'cobrado') return false;
      if (!q) return true;
      const matchNum = String(o.numero_pedido).includes(q);
      const matchMesa = o.mesa_numero && `mesa ${o.mesa_numero}`.includes(q);
      const matchClient = o.datos_entrega.nombre.toLowerCase().includes(q);
      const matchDelivery = o.tipo === 'delivery' && 'delivery'.includes(q);
      return matchNum || matchMesa || matchClient || matchDelivery;
    });
  }, [orders, filterMode, searchQuery]);

  const activeOrder = useMemo(() => {
    if (selectedOrderId) {
      const exact = orders.find((o) => o.id === selectedOrderId);
      if (exact) return exact;
    }
    return filteredOrders[0] || orders[0] || null;
  }, [orders, filteredOrders, selectedOrderId]);

  useEffect(() => {
    if (!activeOrder) return;
    setCheckoutMsg(null);
    if (activeOrder.estadoCaja === 'cobrado' && activeOrder.metodoPagoCobro) {
      setPaymentMethod(activeOrder.metodoPagoCobro);
      setCashReceivedStr(
        activeOrder.montoRecibido !== undefined
          ? String(activeOrder.montoRecibido)
          : String(activeOrder.total)
      );
    } else {
      const defaultMethod =
        activeOrder.tipo === 'delivery' && activeOrder.datos_entrega.metodo_pago
          ? activeOrder.datos_entrega.metodo_pago
          : 'Efectivo';
      setPaymentMethod(defaultMethod);
      setCashReceivedStr(String(activeOrder.total));
    }
  }, [activeOrder?.id, activeOrder?.estadoCaja]);

  const totalVendido = orders.reduce((acc, o) => acc + o.total, 0);
  const totalPendiente = orders
    .filter((o) => o.estadoCaja !== 'cobrado')
    .reduce((acc, o) => acc + o.total, 0);
  const totalEfectivo = orders
    .filter((o) => o.estadoCaja === 'cobrado' && o.metodoPagoCobro === 'Efectivo')
    .reduce((acc, o) => acc + o.total, 0);
  const totalDigital = orders
    .filter((o) => o.estadoCaja === 'cobrado' && o.metodoPagoCobro !== 'Efectivo')
    .reduce((acc, o) => acc + o.total, 0);

  const parsedCash = Number.parseFloat(cashReceivedStr);
  const cashReceived = Number.isFinite(parsedCash) ? parsedCash : 0;
  const isCash = paymentMethod === 'Efectivo';
  const vuelto = activeOrder ? Math.max(0, cashReceived - activeOrder.total) : 0;
  const faltante = activeOrder && isCash ? Math.max(0, activeOrder.total - cashReceived) : 0;

  const handleConfirmCobro = () => {
    if (!activeOrder) return;
    if (isCash && cashReceived < activeOrder.total) {
      setCheckoutMsg(`El efectivo recibido es menor al total (falta S/ ${faltante.toFixed(2)}).`);
      return;
    }
    const received = isCash ? cashReceived : activeOrder.total;
    const change = isCash ? Number((received - activeOrder.total).toFixed(2)) : 0;
    onCheckoutOrder(activeOrder.id, {
      metodoPagoCobro: paymentMethod,
      montoRecibido: received,
      vuelto: change,
    });
    setCheckoutMsg(
      isCash
        ? `Cobro registrado en Efectivo. Vuelto a entregar: S/ ${change.toFixed(2)}`
        : `Cobro registrado con ${paymentMethod}.`
    );
  };

  return (
    <div className="space-y-5">
      {/* KPIs de Caja POS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Por cobrar</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
            S/ {totalPendiente.toFixed(2)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Efectivo en caja</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            S/ {totalEfectivo.toFixed(2)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Yape / Tarjeta</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            S/ {totalDigital.toFixed(2)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Venta total ({orders.length})</p>
          <p className="mt-1 text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            S/ {totalVendido.toFixed(2)}
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-12 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Sin cuentas activas en Punto de Venta
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Los pedidos de Salón y Delivery aparecerán aquí para detallar su consumo y cobrar.
          </p>
          {onLoadSampleOrders && (
            <button
              type="button"
              onClick={onLoadSampleOrders}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-[#C89B54] text-white dark:text-slate-950 rounded-md hover:bg-slate-800"
            >
              <Plus className="w-3.5 h-3.5" />
              Cargar pedidos de ejemplo
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Columna Izquierda: Lista de Pedidos / Cuentas */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Cuentas y Pedidos POS
                </h2>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {(['todos', 'pendiente', 'cobrado'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilterMode(tab)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        filterMode === tab
                          ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {tab === 'todos' ? 'Todos' : tab === 'pendiente' ? 'Por cobrar' : 'Cobrados'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por #pedido, mesa o cliente..."
                  className="w-full pl-9 pr-3 py-2 text-base sm:text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[540px] overflow-y-auto">
              {filteredOrders.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  No hay pedidos que coincidan con el filtro.
                </div>
              ) : (
                filteredOrders.map((order) => {
                  const selected = activeOrder?.id === order.id;
                  const paid = order.estadoCaja === 'cobrado';
                  const itemCount = order.items.reduce((acc, it) => acc + it.cantidad, 0);

                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`w-full text-left px-4 py-3.5 transition-colors flex items-center justify-between gap-3 ${
                        selected
                          ? 'bg-slate-100 dark:bg-slate-800/90'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                            #{order.numero_pedido}
                          </span>
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {order.tipo === 'delivery' ? 'DELIVERY' : `MESA ${order.mesa_numero}`}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            · {itemCount} ítems · {new Date(order.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                          {order.tipo === 'delivery'
                            ? `${order.datos_entrega.nombre || 'Cliente'} — ${order.datos_entrega.direccion}`
                            : order.items.map((i) => `${i.cantidad}x ${i.nombre}`).join(', ')}
                        </p>
                      </div>

                      <div className="text-right shrink-0 space-y-0.5">
                        <p className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                          S/ {order.total.toFixed(2)}
                        </p>
                        <p
                          className={`text-[11px] font-semibold ${
                            paid
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {paid ? `Cobrado · ${order.metodoPagoCobro || 'Pagado'}` : 'Pendiente cobro'}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Columna Derecha: Terminal POS — Detalle de Consumo y Cobro */}
          {activeOrder && (
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Terminal de Cobro POS
                  </p>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    Pedido #{activeOrder.numero_pedido} ·{' '}
                    {activeOrder.tipo === 'delivery'
                      ? 'Delivery'
                      : `Mesa ${activeOrder.mesa_numero}`}
                  </h3>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    activeOrder.estadoCaja === 'cobrado'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {activeOrder.estadoCaja === 'cobrado' ? 'Cobrado' : 'Por cobrar'}
                </span>
              </div>

              <div className="p-5 space-y-5">
                {/* Datos delivery si aplica */}
                {activeOrder.tipo === 'delivery' && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-md text-xs space-y-1 text-slate-700 dark:text-slate-300">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      {activeOrder.datos_entrega.nombre || 'Cliente Delivery'}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3 h-3 text-slate-400" />
                      {activeOrder.datos_entrega.telefono}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{activeOrder.datos_entrega.direccion}</span>
                    </p>
                  </div>
                )}

                {/* Detalle completo del consumo */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span>Detalle del consumo</span>
                    <span className="tabular-nums">{activeOrder.items.length} líneas</span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md">
                    {activeOrder.items.map((item) => (
                      <div key={item.id} className="px-3 py-2.5 flex items-start justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-slate-100">
                            <span className="font-mono tabular-nums mr-1.5">{item.cantidad}x</span>
                            {item.nombre}
                          </p>
                          {item.opciones.length > 0 && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {item.opciones.map((o) => o.valor).join(' · ')}
                            </p>
                          )}
                          <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                            P.U. S/ {item.precioUnitario.toFixed(2)}
                          </p>
                        </div>
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums shrink-0">
                          S/ {(item.cantidad * item.precioUnitario).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total a pagar */}
                <div className="flex items-center justify-between py-3 border-y border-slate-200 dark:border-slate-800">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Total cuenta
                  </span>
                  <span className="font-mono text-2xl font-bold text-slate-900 dark:text-[#D4A85E] tabular-nums">
                    S/ {activeOrder.total.toFixed(2)}
                  </span>
                </div>

                {activeOrder.estadoCaja !== 'cobrado' ? (
                  <div className="space-y-4">
                    {/* Selector de Metodo de Pago */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Método de pago
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {PAYMENT_METHODS.map((pm) => {
                          const Icon = pm.icon;
                          const active = paymentMethod === pm.id;
                          return (
                            <button
                              key={pm.id}
                              type="button"
                              onClick={() => {
                                setPaymentMethod(pm.id);
                                setCheckoutMsg(null);
                              }}
                              className={`min-h-[42px] px-3 py-2 text-xs font-semibold rounded-md border inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                                active
                                  ? 'bg-slate-900 dark:bg-[#C89B54] text-white dark:text-slate-950 border-slate-900 dark:border-[#C89B54]'
                                  : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5 shrink-0" />
                              {pm.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Calculadora de Efectivo y Vuelto */}
                    {isCash && (
                      <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            Efectivo recibido (S/)
                          </label>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setCashReceivedStr(String(activeOrder.total))}
                              className="px-2 py-1 text-[11px] font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              Exacto
                            </button>
                            {[50, 100, 200].map((bill) => (
                              <button
                                key={bill}
                                type="button"
                                onClick={() => setCashReceivedStr(String(bill))}
                                className="px-2 py-1 text-[11px] font-mono font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800 tabular-nums"
                              >
                                {bill}
                              </button>
                            ))}
                          </div>
                        </div>

                        <input
                          type="number"
                          min="0"
                          step="0.50"
                          value={cashReceivedStr}
                          onChange={(e) => {
                            setCashReceivedStr(e.target.value);
                            setCheckoutMsg(null);
                          }}
                          className="w-full px-3 py-2 text-base font-mono font-semibold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md tabular-nums"
                        />

                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-600 dark:text-slate-400">
                            {faltante > 0 ? 'Falta por pagar:' : 'Vuelto a entregar:'}
                          </span>
                          <span
                            className={`font-mono text-base font-bold tabular-nums ${
                              faltante > 0
                                ? 'text-red-600 dark:text-red-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            S/ {(faltante > 0 ? faltante : vuelto).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    )}

                    {checkoutMsg && (
                      <p className="text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-md px-3 py-2">
                        {checkoutMsg}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={handleConfirmCobro}
                      className="w-full min-h-[46px] py-2.5 px-4 text-xs font-bold uppercase tracking-wider bg-emerald-700 hover:bg-emerald-800 text-white rounded-md transition-colors inline-flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Cobrar S/ {activeOrder.total.toFixed(2)}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-md text-xs space-y-1.5 text-emerald-900 dark:text-emerald-200">
                      <p className="font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                        Cuenta cobrada · {activeOrder.metodoPagoCobro || 'Pagado'}
                      </p>
                      {activeOrder.metodoPagoCobro === 'Efectivo' &&
                        activeOrder.montoRecibido !== undefined && (
                          <p className="font-mono tabular-nums">
                            Recibido: S/ {activeOrder.montoRecibido.toFixed(2)} · Vuelto: S/{' '}
                            {(activeOrder.vuelto || 0).toFixed(2)}
                          </p>
                        )}
                      {activeOrder.cobradoEn && (
                        <p className="text-[11px] opacity-80 tabular-nums">
                          Hora de cobro: {new Date(activeOrder.cobradoEn).toLocaleTimeString()}
                        </p>
                      )}
                    </div>

                    {checkoutMsg && (
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        {checkoutMsg}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onReprintTicket(activeOrder.id)}
                        className="min-h-[40px] px-3 py-2 text-xs font-medium bg-slate-900 dark:bg-[#C89B54] text-white dark:text-slate-950 rounded-md hover:bg-slate-800 inline-flex items-center justify-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Imprimir boleta
                      </button>
                      <button
                        type="button"
                        onClick={() => onReopenOrder(activeOrder.id)}
                        className="min-h-[40px] px-3 py-2 text-xs font-medium bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        Reabrir cuenta
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface RootProfilesPanelProps {
  profiles: StaffProfile[];
  onCreateProfile: (nombre: string, rol: StaffRole, pin: string) => string | null;
  onToggleProfileActive: (id: string) => void;
  onDeleteProfile: (id: string) => void;
}

export const RootProfilesPanel: React.FC<RootProfilesPanelProps> = ({
  profiles,
  onCreateProfile,
  onToggleProfileActive,
  onDeleteProfile,
}) => {
  const [nombre, setNombre] = useState('');
  const [rol, setRol] = useState<StaffRole>('mozo');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setError('Ingresa un nombre para el perfil.');
      return;
    }
    if (!/^\d{4}$/.test(pin.trim())) {
      setError('El PIN debe tener exactamente 4 dígitos numéricos.');
      return;
    }
    const err = onCreateProfile(nombre.trim(), rol, pin.trim());
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setNombre('');
    setPin('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-slate-700 dark:text-slate-300" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Crear perfil de acceso (PIN 4 dígitos)
          </h2>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Solo Root puede crear o desactivar perfiles. Al hacer 3 clics en el logo, cada usuario ingresa con su PIN
          de 4 dígitos y accede únicamente a su vista asignada.
        </p>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Nombre del colaborador o estación
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Mozo Turno Noche"
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Rol</label>
            <select
              value={rol}
              onChange={(e) => setRol(e.target.value as StaffRole)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
            >
              <option value="mozo">Mozo</option>
              <option value="cocina">Cocina</option>
              <option value="caja">Caja</option>
              <option value="root">Root (Admin total)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              PIN (4 dígitos)
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="0000"
              className="w-full px-3 py-2 text-sm font-mono tracking-widest bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
            />
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full py-2.5 px-4 text-xs font-semibold bg-slate-900 dark:bg-[#C89B54] text-white dark:text-slate-950 rounded-md hover:bg-slate-800 dark:hover:bg-[#D4A85E]"
        >
          Guardar Perfil
        </button>
      </form>

      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Perfiles activos creados por Root ({profiles.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="px-4 py-2.5 font-medium">Nombre</th>
                <th className="px-4 py-2.5 font-medium">Rol</th>
                <th className="px-4 py-2.5 font-medium">PIN</th>
                <th className="px-4 py-2.5 font-medium">Estado</th>
                <th className="px-4 py-2.5 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {profiles.map((prof) => (
                <tr key={prof.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">{prof.nombre}</td>
                  <td className="px-4 py-3 uppercase font-medium text-slate-700 dark:text-slate-300">
                    {prof.rol}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold tracking-widest text-slate-900 dark:text-[#D4A85E]">
                    {prof.pin}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        prof.activo
                          ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                          : 'text-slate-500 dark:text-slate-400'
                      }
                    >
                      {prof.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onToggleProfileActive(prof.id)}
                      className="px-2.5 py-1 text-xs border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      {prof.activo ? 'Desactivar' : 'Activar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProfile(prof.id)}
                      aria-label={`Eliminar ${prof.nombre}`}
                      className="p-1 text-slate-500 hover:text-red-600 inline-flex align-middle"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
