import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Printer, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  buildTableQrUrl,
  getTableShortCode,
  SalonSecurityConfig,
} from '../utils/tableSecurity';

interface RootTableSecurityPanelProps {
  config: SalonSecurityConfig;
  onUpdateConfig: (next: SalonSecurityConfig) => void;
  onRotateSeed: () => void;
}

const TABLES = Array.from({ length: 12 }, (_, idx) => String(idx + 1));

export const RootTableSecurityPanel: React.FC<RootTableSecurityPanelProps> = ({
  config,
  onUpdateConfig,
  onRotateSeed,
}) => {
  const [qrImages, setQrImages] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const generateAll = async () => {
      const entries = await Promise.all(
        TABLES.map(async (mesa) => {
          const url = buildTableQrUrl(mesa, config.venueSeed);
          const dataUrl = await QRCode.toDataURL(url, {
            width: 240,
            margin: 1,
            color: {
              dark: '#141210',
              light: '#FFFFFF',
            },
          });
          return [mesa, dataUrl] as const;
        })
      );
      if (active) {
        setQrImages(Object.fromEntries(entries));
      }
    };
    generateAll();
    return () => {
      active = false;
    };
  }, [config.venueSeed]);

  return (
    <div className="space-y-6">
      {/* Control de seguridad anti-pedidos falsos */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2">
              {config.requireTableVerification ? (
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              )}
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Seguridad en Salón y Códigos QR de Mesas
              </h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Evita pedidos falsos o bromas desde fuera del local: cuando está activo, el cliente debe{' '}
              <strong>escanear el QR físico de su mesa</strong> o ingresar el{' '}
              <strong>código rotativo de 4 dígitos</strong> impreso en la mesa. Si alguien toma foto a un QR y lo usa desde su casa otro día, puedes rotar todos los códigos con un clic.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateConfig({
                  ...config,
                  requireTableVerification: !config.requireTableVerification,
                })
              }
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                config.requireTableVerification
                  ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                  : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
              }`}
            >
              {config.requireTableVerification
                ? 'Verificación QR / PIN: ACTIVA'
                : 'Verificación desactivada (Libre)'}
            </button>

            <button
              type="button"
              onClick={onRotateSeed}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] hover:opacity-90"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Rotar QRs y Códigos
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir tarjetas QR
            </button>
          </div>
        </div>

        {/* Reglas activas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              1. QR firmado + código rotativo
            </p>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              Semilla activa: <span className="font-mono font-semibold">{config.venueSeed}</span>. Solo los QR vigentes abren mesa sin clave.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              2. Límite anti-spam entre pedidos
            </p>
            <div className="flex items-center justify-between gap-2 mt-1">
              <span className="text-slate-600 dark:text-slate-400">Espera por dispositivo:</span>
              <select
                value={config.cooldownSeconds}
                onChange={(e) =>
                  onUpdateConfig({ ...config, cooldownSeconds: Number(e.target.value) })
                }
                className="px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
              >
                <option value={10}>10 seg</option>
                <option value={15}>15 seg</option>
                <option value={30}>30 seg</option>
                <option value={60}>60 seg</option>
              </select>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              3. Precios íntegros + filtro en Caja
            </p>
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              Cada envío recalcula precios reales de carta y exige confirmación explícita del total.
            </p>
          </div>
        </div>
      </div>

      {/* Cuadricula de QRs para las 12 mesas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {TABLES.map((mesa) => {
          const code = getTableShortCode(mesa, config.venueSeed);
          const zona =
            Number(mesa) <= 5
              ? 'Salón Principal'
              : Number(mesa) <= 9
                ? 'Zona Cantina'
                : 'Terraza';

          return (
            <div
              key={mesa}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col items-center text-center space-y-2.5"
            >
              <div className="w-full flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900 dark:text-slate-100">Mesa {mesa}</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">{zona}</span>
              </div>

              <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-sm">
                {qrImages[mesa] ? (
                  <img
                    src={qrImages[mesa]}
                    alt={`QR Mesa ${mesa}`}
                    className="w-32 h-32 block"
                  />
                ) : (
                  <div className="w-32 h-32 bg-slate-100 animate-pulse rounded" />
                )}
              </div>

              <div className="w-full pt-1 border-t border-slate-100 dark:border-slate-800">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Código de Mesa
                </p>
                <p className="font-mono text-base font-bold tracking-[0.2em] text-[#090C15] dark:text-[#FFE81F]">
                  {code}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
