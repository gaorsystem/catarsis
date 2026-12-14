import React, { useMemo, useState } from 'react';
import { LogOut, Moon, RefreshCw, Sun, Wifi, WifiOff } from 'lucide-react';
import { SimPedido, SimQueuedJob, StaffProfile, StaffRole } from '../ticketEngine';
import { SalonSecurityConfig } from '../utils/tableSecurity';
import { EnvConfigPanel } from './EnvConfigPanel';
import {
  CajaPanel,
  CocinaPanel,
  MozoPanel,
  RootProfilesPanel,
} from './KitchenCashierPanels';
import { RootTableSecurityPanel } from './RootTableSecurityPanel';
import { ThermalTicketView } from './ThermalTicketView';
import { WindowsPm2Guide } from './WindowsPm2Guide';

export interface RootLogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'ok';
  message: string;
}

interface RootDashboardProps {
  profile: StaffProfile;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  profiles: StaffProfile[];
  onCreateProfile: (nombre: string, rol: StaffRole, pin: string) => string | null;
  onToggleProfileActive: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  localNombre: string;
  onLocalNombreChange: (val: string) => void;
  introPhotoSrc: string;
  onIntroPhotoChange: (val: string) => void;
  internetOnline: boolean;
  onToggleInternet: () => void;
  cocinaOnline: boolean;
  onToggleCocina: () => void;
  barraOnline: boolean;
  onToggleBarra: () => void;
  orders: SimPedido[];
  queueJobs: Record<string, SimQueuedJob>;
  logs: RootLogEntry[];
  onFlushQueue: () => void;
  onReprintTicket: (orderId: string) => void;
  onMarkMozoDelivered: (orderId: string) => void;
  onTakeOrderForTable: (mesaNumero: string) => void;
  onCheckoutOrder: (
    orderId: string,
    payment: { metodoPagoCobro: string; montoRecibido: number; vuelto: number }
  ) => void;
  onReopenOrder: (orderId: string) => void;
  onLoadSampleOrders?: () => void;
  securityConfig: SalonSecurityConfig;
  onUpdateSecurityConfig: (next: SalonSecurityConfig) => void;
  onRotateSecuritySeed: () => void;
  onBackToStorefront: () => void;
  onLogout: () => void;
}

type PanelTab =
  | 'cocina'
  | 'mozo'
  | 'caja'
  | 'seguridad'
  | 'perfiles'
  | 'tickets'
  | 'cola'
  | 'env'
  | 'guia';

export const RootDashboard: React.FC<RootDashboardProps> = ({
  profile,
  theme,
  onToggleTheme,
  profiles,
  onCreateProfile,
  onToggleProfileActive,
  onDeleteProfile,
  localNombre,
  onLocalNombreChange,
  introPhotoSrc,
  onIntroPhotoChange,
  internetOnline,
  onToggleInternet,
  cocinaOnline,
  onToggleCocina,
  barraOnline,
  onToggleBarra,
  orders,
  queueJobs,
  logs,
  onFlushQueue,
  onReprintTicket,
  onMarkMozoDelivered,
  onTakeOrderForTable,
  onCheckoutOrder,
  onReopenOrder,
  onLoadSampleOrders,
  securityConfig,
  onUpdateSecurityConfig,
  onRotateSecuritySeed,
  onBackToStorefront,
  onLogout,
}) => {
  const role = profile.rol;
  const defaultTab: PanelTab =
    role === 'caja' ? 'caja' : role === 'mozo' ? 'mozo' : 'cocina';
  const [activeTab, setActiveTab] = useState<PanelTab>(defaultTab);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const queueList = useMemo(() => Object.values(queueJobs), [queueJobs]);
  const selectedOrder = useMemo(() => {
    if (selectedOrderId) {
      const match = orders.find((o) => o.id === selectedOrderId);
      if (match) return match;
    }
    return orders[0] || null;
  }, [orders, selectedOrderId]);

  const jsonQueuePreview = useMemo(() => {
    return JSON.stringify(
      {
        version: 1,
        updatedAt: new Date().toISOString(),
        jobs: queueJobs,
      },
      null,
      2
    );
  }, [queueJobs]);

  const tabClass = (tab: PanelTab) =>
    `px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
      activeTab === tab
        ? 'bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A]'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10'
    }`;

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden bg-[#F4F6FA] dark:bg-[#04050A] text-[#090C15] dark:text-[#F8F5EE] flex flex-col transition-colors duration-200 pb-[env(safe-area-inset-bottom)]">
      <header className="bg-white dark:bg-[#090C15] border-b border-slate-200 dark:border-[#4BD5EE]/15 px-4 sm:px-6 pt-[max(0.85rem,env(safe-area-inset-top))] pb-3 sm:py-4">
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-3 sm:gap-6">
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap min-w-0 max-w-full">
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
              Catarsis · {profile.nombre}
            </span>
            <nav className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
              {(role === 'cocina' || role === 'root') && (
                <button type="button" onClick={() => setActiveTab('cocina')} className={tabClass('cocina')}>
                  Cocina / Barra ({orders.length})
                </button>
              )}
              {(role === 'mozo' || role === 'root') && (
                <button type="button" onClick={() => setActiveTab('mozo')} className={tabClass('mozo')}>
                  Mozo / Mesas
                </button>
              )}
              {(role === 'caja' || role === 'root') && (
                <button type="button" onClick={() => setActiveTab('caja')} className={tabClass('caja')}>
                  Caja ({orders.length})
                </button>
              )}
              {role === 'root' && (
                <>
                  <button type="button" onClick={() => setActiveTab('seguridad')} className={tabClass('seguridad')}>
                    QR y Seguridad
                  </button>
                  <button type="button" onClick={() => setActiveTab('perfiles')} className={tabClass('perfiles')}>
                    Perfiles y PINs ({profiles.length})
                  </button>
                  <button type="button" onClick={() => setActiveTab('tickets')} className={tabClass('tickets')}>
                    Tickets ESC/POS
                  </button>
                  <button type="button" onClick={() => setActiveTab('cola')} className={tabClass('cola')}>
                    Cola JSON ({queueList.length})
                  </button>
                  <button type="button" onClick={() => setActiveTab('env')} className={tabClass('env')}>
                    Configuración .env
                  </button>
                  <button type="button" onClick={() => setActiveTab('guia')} className={tabClass('guia')}>
                    Windows + PM2
                  </button>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Cambiar tema claro u oscuro"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-[#D4A85E]" /> : <Moon className="w-3.5 h-3.5" />}
              {theme === 'dark' ? 'Claro' : 'Oscuro'}
            </button>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              Carta Cliente
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-red-700 rounded-md hover:bg-slate-800 dark:hover:bg-red-800 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>

      {role === 'root' && (
        <div className="bg-white dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 px-6 py-3">
          <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                Agente de Impresión 80 mm (48 cols)
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Pedidos: {orders.length}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Cola JSON: {queueList.length}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onToggleInternet}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  internetOnline
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800'
                }`}
              >
                {internetOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                Internet: {internetOnline ? 'Conectado' : 'Cortado'}
              </button>
              <button
                type="button"
                onClick={onToggleCocina}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  cocinaOnline
                    ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                    : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800'
                }`}
              >
                Impresora Cocina: {cocinaOnline ? 'En línea' : 'Desconectada'}
              </button>
              <button
                type="button"
                onClick={onToggleBarra}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  barraOnline
                    ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                    : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800'
                }`}
              >
                Impresora Barra: {barraOnline ? 'En línea' : 'Desconectada'}
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
        {activeTab === 'cocina' && (
          <CocinaPanel
            orders={orders}
            onReprintTicket={onReprintTicket}
            onLoadSampleOrders={onLoadSampleOrders}
          />
        )}

        {activeTab === 'mozo' && (
          <MozoPanel
            orders={orders}
            onMarkDelivered={onMarkMozoDelivered}
            onTakeOrderForTable={onTakeOrderForTable}
            onReprintTicket={onReprintTicket}
          />
        )}

        {activeTab === 'caja' && (
          <CajaPanel
            orders={orders}
            onCheckoutOrder={onCheckoutOrder}
            onReopenOrder={onReopenOrder}
            onReprintTicket={onReprintTicket}
            onLoadSampleOrders={onLoadSampleOrders}
          />
        )}

        {role === 'root' && activeTab === 'seguridad' && (
          <RootTableSecurityPanel
            config={securityConfig}
            onUpdateConfig={onUpdateSecurityConfig}
            onRotateSeed={onRotateSecuritySeed}
          />
        )}

        {role === 'root' && activeTab === 'perfiles' && (
          <RootProfilesPanel
            profiles={profiles}
            onCreateProfile={onCreateProfile}
            onToggleProfileActive={onToggleProfileActive}
            onDeleteProfile={onDeleteProfile}
          />
        )}

        {role === 'root' && activeTab === 'tickets' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">Pedidos recibidos</span>
              </div>
              {orders.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  Aún no hay pedidos confirmados.
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[540px] overflow-y-auto">
                  {orders.map((ord) => {
                    const active = selectedOrder?.id === ord.id;
                    return (
                      <button
                        key={ord.id}
                        type="button"
                        onClick={() => setSelectedOrderId(ord.id)}
                        className={`w-full text-left px-4 py-3 transition-colors ${
                          active
                            ? 'bg-slate-100 dark:bg-slate-800'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100">
                          <span className="font-mono tabular-nums">
                            Pedido #{ord.numero_pedido} ·{' '}
                            {ord.tipo === 'delivery' ? 'DELIVERY' : `MESA ${ord.mesa_numero}`}
                          </span>
                          <span
                            className={
                              ord.impreso
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }
                          >
                            {ord.impreso ? 'impreso=true' : 'En cola'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {ord.items.length} ítem(s) · S/ {ord.total.toFixed(2)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-8 space-y-6">
              {selectedOrder ? (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                  <ThermalTicketView
                    localNombre={localNombre}
                    area="cocina"
                    pedido={selectedOrder}
                    printerOnline={cocinaOnline}
                  />
                  <ThermalTicketView
                    localNombre={localNombre}
                    area="barra"
                    pedido={selectedOrder}
                    printerOnline={barraOnline}
                  />
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Aún no hay pedidos para mostrar tickets.
                </div>
              )}

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Registro del Agente
                  </span>
                  <button
                    type="button"
                    onClick={onFlushQueue}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Reintentar cola ({queueList.length})
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 font-mono text-xs">
                  {logs.map((entry) => (
                    <div key={entry.id} className="px-4 py-2 flex items-start gap-3">
                      <span className="text-slate-400 shrink-0 tabular-nums">{entry.timestamp}</span>
                      <span
                        className={
                          entry.level === 'error'
                            ? 'text-red-700 dark:text-red-400'
                            : entry.level === 'warn'
                              ? 'text-amber-700 dark:text-amber-400'
                              : entry.level === 'ok'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-slate-700 dark:text-slate-300'
                        }
                      >
                        {entry.message}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {role === 'root' && activeTab === 'cola' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Cola local (cola-impresion.json)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Respaldo automático ante fallos de red o impresora.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onFlushQueue}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 dark:bg-[#C89B54] dark:text-slate-950 rounded-md hover:bg-slate-800"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Procesar cola
                </button>
              </div>
              {queueList.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
                  La cola local está vacía.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Pedido</th>
                        <th className="px-4 py-2.5 font-medium">Destino</th>
                        <th className="px-4 py-2.5 font-medium">Áreas</th>
                        <th className="px-4 py-2.5 font-medium text-right">Intentos</th>
                        <th className="px-4 py-2.5 font-medium">Error</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {queueList.map((job) => (
                        <tr key={job.pedidoId}>
                          <td className="px-4 py-3 font-mono font-semibold tabular-nums">#{job.numeroDisplay}</td>
                          <td className="px-4 py-3">{job.tipoBanner}</td>
                          <td className="px-4 py-3">
                            {job.areas.cocina.required && (
                              <span className="mr-2">Cocina: {job.areas.cocina.printed ? 'OK' : 'Pend.'}</span>
                            )}
                            {job.areas.barra.required && (
                              <span>Barra: {job.areas.barra.printed ? 'OK' : 'Pend.'}</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums">{job.attempts}</td>
                          <td className="px-4 py-3 text-amber-700 dark:text-amber-400">
                            {job.awaitingAck ? 'Esperando ACK Supabase' : job.lastError || 'En espera'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-slate-900 text-slate-100 border border-slate-800 rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-mono text-slate-300">data/cola-impresion.json</span>
                <span className="text-xs text-slate-400 tabular-nums">{queueList.length} pendiente(s)</span>
              </div>
              <pre className="p-4 text-xs font-mono leading-relaxed overflow-auto max-h-[500px] text-slate-200">
                {jsonQueuePreview}
              </pre>
            </div>
          </div>
        )}

        {role === 'root' && activeTab === 'env' && (
          <EnvConfigPanel
            localNombre={localNombre}
            onLocalNombreChange={onLocalNombreChange}
            introPhotoSrc={introPhotoSrc}
            onIntroPhotoChange={onIntroPhotoChange}
          />
        )}

        {role === 'root' && activeTab === 'guia' && <WindowsPm2Guide />}
      </main>
    </div>
  );
};
