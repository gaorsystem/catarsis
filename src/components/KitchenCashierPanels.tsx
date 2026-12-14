import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Phone,
  Plus,
  Trash2,
  Truck,
  User,
  UserPlus,
  Utensils,
} from 'lucide-react';
import { SimPedido, StaffProfile, StaffRole } from '../ticketEngine';

interface CocinaPanelProps {
  orders: SimPedido[];
  onUpdateCocinaStatus: (orderId: string, nextStatus: 'pendiente' | 'preparando' | 'listo') => void;
}

export const CocinaPanel: React.FC<CocinaPanelProps> = ({
  orders,
  onUpdateCocinaStatus,
}) => {
  if (orders.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-12 text-center">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Sin comandas pendientes en Cocina / Barra
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Los pedidos confirmados desde Salón o Delivery aparecerán aquí al instante.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-start">
      {orders.map((order) => {
        const status = order.estadoCocina || 'pendiente';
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
                className={`text-xs font-semibold ${
                  status === 'listo'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : status === 'preparando'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {status === 'listo' ? 'Listo' : status === 'preparando' ? 'En preparación' : 'Pendiente'}
              </span>
            </div>

            <div className="p-4 space-y-4 flex-1 text-xs">
              {cocinaItems.length > 0 && (
                <div className="space-y-2">
                  <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    Cocina
                  </p>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md">
                    {cocinaItems.map((it) => (
                      <div key={it.id} className="p-2.5 space-y-1">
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
                <div className="space-y-2">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">Barra / Tragos</p>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md">
                    {barraItems.map((it) => (
                      <div key={it.id} className="p-2.5 space-y-1">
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
                  <span className="font-semibold">Nota general:</span> {order.observaciones}
                </div>
              )}

              {order.tipo === 'delivery' && (
                <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-md p-2.5 text-slate-700 dark:text-slate-300 space-y-0.5">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">Entrega Delivery:</p>
                  <p>
                    {order.datos_entrega.nombre} · {order.datos_entrega.telefono}
                  </p>
                  <p>{order.datos_entrega.direccion}</p>
                </div>
              )}
            </div>

            <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center gap-2">
              {status === 'pendiente' && (
                <button
                  type="button"
                  onClick={() => onUpdateCocinaStatus(order.id, 'preparando')}
                  className="flex-1 py-2 px-3 text-xs font-semibold bg-amber-600 text-white rounded-md hover:bg-amber-700 inline-flex items-center justify-center gap-1.5"
                >
                  <Clock className="w-3.5 h-3.5" />
                  Iniciar preparación
                </button>
              )}
              {status === 'preparando' && (
                <button
                  type="button"
                  onClick={() => onUpdateCocinaStatus(order.id, 'listo')}
                  className="flex-1 py-2 px-3 text-xs font-semibold bg-emerald-700 text-white rounded-md hover:bg-emerald-800 inline-flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Marcar Listo
                </button>
              )}
              {status === 'listo' && (
                <button
                  type="button"
                  onClick={() => onUpdateCocinaStatus(order.id, 'pendiente')}
                  className="flex-1 py-2 px-3 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Reabrir comanda
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
};

interface MozoPanelProps {
  orders: SimPedido[];
  onMarkDelivered: (orderId: string) => void;
  onTakeOrderForTable: (mesaNumero: string) => void;
}

export const MozoPanel: React.FC<MozoPanelProps> = ({
  orders,
  onMarkDelivered,
  onTakeOrderForTable,
}) => {
  const mesas = Array.from({ length: 16 }, (_, i) => String(i + 1));
  const readyOrders = orders.filter(
    (o) => o.estadoCocina === 'listo' && o.estadoMozo !== 'entregado'
  );

  return (
    <div className="space-y-6">
      {/* Comandas listas para entregar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Listos en Cocina / Barra para servir ({readyOrders.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Confirma cuando entregues los platos o tragos en mesa.
            </p>
          </div>
        </div>

        {readyOrders.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
            No hay pedidos marcados como listos pendientes de entrega.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {readyOrders.map((ord) => (
              <div
                key={ord.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-0.5 text-xs">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    <span className="font-mono tabular-nums mr-2">#{ord.numero_pedido}</span>
                    {ord.tipo === 'delivery' ? 'DELIVERY (Listo para despacho)' : `MESA ${ord.mesa_numero}`}
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">
                    {ord.items.map((it) => `${it.cantidad}x ${it.nombre}`).join(' · ')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onMarkDelivered(ord.id)}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-700 text-white rounded-md hover:bg-emerald-800 whitespace-nowrap"
                >
                  Entregado
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mapa de mesas para el Mozo */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Mapa de Salón — Atención de Mozo
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Visualiza el estado por mesa o abre la carta directamente para tomar un pedido en mesa.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {mesas.map((num) => {
            const tableOrders = orders.filter(
              (o) => o.tipo === 'mesa' && o.mesa_numero === num && o.estadoCaja !== 'cobrado'
            );
            const hasReady = tableOrders.some(
              (o) => o.estadoCocina === 'listo' && o.estadoMozo !== 'entregado'
            );
            const totalMesa = tableOrders.reduce((acc, o) => acc + o.total, 0);

            return (
              <div
                key={num}
                className={`p-4 rounded-lg border flex flex-col justify-between gap-3 ${
                  hasReady
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                    : tableOrders.length > 0
                      ? 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-300 dark:border-amber-800'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                      Mesa {num}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        hasReady
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : tableOrders.length > 0
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {hasReady
                        ? 'Listo servir'
                        : tableOrders.length > 0
                          ? `${tableOrders.length} orden(es)`
                          : 'Libre'}
                    </span>
                  </div>
                  {tableOrders.length > 0 && (
                    <p className="mt-1 text-xs font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                      Consumo: S/ {totalMesa.toFixed(2)}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onTakeOrderForTable(num)}
                  className="w-full py-1.5 px-2.5 text-xs font-medium bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Tomar pedido
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface CajaPanelProps {
  orders: SimPedido[];
  onToggleCajaPaid: (orderId: string) => void;
}

export const CajaPanel: React.FC<CajaPanelProps> = ({ orders, onToggleCajaPaid }) => {
  const totalVendido = orders.reduce((acc, o) => acc + o.total, 0);
  const totalCobrado = orders
    .filter((o) => o.estadoCaja === 'cobrado')
    .reduce((acc, o) => acc + o.total, 0);
  const totalDelivery = orders.filter((o) => o.tipo === 'delivery').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Pedidos en Caja</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {orders.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Pedidos Delivery</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {totalDelivery}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Cobrado</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            S/ {totalCobrado.toFixed(2)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total acumulado</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            S/ {totalVendido.toFixed(2)}
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-12 text-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Sin pedidos registrados en Caja
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Cuando un cliente o mozo confirme un pedido aparecerá aquí con su detalle y total.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-medium">Pedido</th>
                  <th className="px-4 py-3 font-medium">Modalidad</th>
                  <th className="px-4 py-3 font-medium">Cliente / Entrega</th>
                  <th className="px-4 py-3 font-medium">Detalle</th>
                  <th className="px-4 py-3 font-medium text-right">Total</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {orders.map((order) => {
                  const paid = order.estadoCaja === 'cobrado';
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 align-top">
                      <td className="px-4 py-3.5 font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                        #{order.numero_pedido}
                        <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                          {new Date(order.created_at).toLocaleTimeString()}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {order.tipo === 'delivery' ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-800 dark:text-amber-400">
                            <Truck className="w-3.5 h-3.5" />
                            DELIVERY
                          </span>
                        ) : (
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            MESA {order.mesa_numero || '1'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300 min-w-[220px]">
                        {order.tipo === 'delivery' ? (
                          <div className="space-y-0.5">
                            <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                              <User className="w-3 h-3 text-slate-500" />
                              {order.datos_entrega.nombre || 'Sin nombre'}
                            </p>
                            <p className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-slate-500" />
                              {order.datos_entrega.telefono || 'Sin teléfono'}
                            </p>
                            <p className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                              <span>{order.datos_entrega.direccion || 'Sin dirección'}</span>
                            </p>
                            <p className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                              <CreditCard className="w-3 h-3 text-slate-500" />
                              {order.datos_entrega.metodo_pago}
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-500 dark:text-slate-400">
                            Consumo en salón · Mesa {order.mesa_numero}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300 min-w-[180px]">
                        <ul className="space-y-0.5">
                          {order.items.map((it) => (
                            <li key={it.id}>
                              <span className="font-mono tabular-nums">{it.cantidad}x</span> {it.nombre}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                        S/ {order.total.toFixed(2)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div
                          className={
                            paid
                              ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                              : 'text-amber-700 dark:text-amber-400 font-semibold'
                          }
                        >
                          {paid ? 'Cobrado' : 'Pendiente cobro'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {order.impreso ? 'Ticket impreso' : 'En cola impresión'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onToggleCajaPaid(order.id)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                            paid
                              ? 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                              : 'bg-slate-900 dark:bg-[#C89B54] text-white dark:text-slate-950 border-slate-900 dark:border-[#C89B54] hover:bg-slate-800'
                          }`}
                        >
                          {paid ? 'Marcar pendiente' : 'Registrar cobro'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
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
