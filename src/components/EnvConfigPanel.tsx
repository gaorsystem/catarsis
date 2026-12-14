import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, Upload } from 'lucide-react';
import { DEFAULT_INTRO_PHOTO } from './StarWarsIntro';

interface EnvConfigPanelProps {
  localNombre: string;
  onLocalNombreChange: (val: string) => void;
  introPhotoSrc: string;
  onIntroPhotoChange: (val: string) => void;
}

export const EnvConfigPanel: React.FC<EnvConfigPanelProps> = ({
  localNombre,
  onLocalNombreChange,
  introPhotoSrc,
  onIntroPhotoChange,
}) => {
  const [supabaseUrl, setSupabaseUrl] = useState('https://tu-proyecto.supabase.co');
  const [dryRun, setDryRun] = useState(false);

  const [cocinaMode, setCocinaMode] = useState<'network' | 'usb'>('network');
  const [cocinaIp, setCocinaIp] = useState('192.168.1.100');
  const [cocinaPort, setCocinaPort] = useState('9100');
  const [cocinaUsb, setCocinaUsb] = useState('\\\\localhost\\ImpresoraCocina');

  const [barraMode, setBarraMode] = useState<'network' | 'usb'>('usb');
  const [barraIp, setBarraIp] = useState('192.168.1.101');
  const [barraPort, setBarraPort] = useState('9100');
  const [barraUsb, setBarraUsb] = useState('\\\\localhost\\ImpresoraBarra');

  const [copied, setCopied] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onIntroPhotoChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const envContent = useMemo(() => {
    return `# Configuracion generada para agente-impresion/.env
LOCAL_NOMBRE=${localNombre}
LOCAL_SUBTITULO=Comanda de Preparacion
PRINT_DRY_RUN=${dryRun}

# Supabase (coloca tu SERVICE_ROLE_KEY real en el servidor local)
SUPABASE_URL=${supabaseUrl}
SUPABASE_KEY=PEGAR_TU_SUPABASE_SERVICE_ROLE_KEY
SUPABASE_PEDIDOS_TABLE=pedidos
SUPABASE_ITEMS_TABLE=pedido_items

# Impresion ESC/POS 80 mm (48 caracteres)
PRINTER_TYPE=EPSON
PRINTER_CHARSET=PC858_EURO
PRINTER_WIDTH=48
PRINTER_TIMEOUT_MS=5000

# Impresora Cocina (area_preparacion = "cocina")
COCINA_ENABLED=true
COCINA_MODE=${cocinaMode}
COCINA_IP=${cocinaIp}
COCINA_PORT=${cocinaPort}
COCINA_USB_INTERFACE=${cocinaUsb}

# Impresora Barra (area_preparacion = "barra")
BARRA_ENABLED=true
BARRA_MODE=${barraMode}
BARRA_IP=${barraIp}
BARRA_PORT=${barraPort}
BARRA_USB_INTERFACE=${barraUsb}

# Cola local offline y reconexion
QUEUE_FILE_PATH=./data/cola-impresion.json
POLL_INTERVAL_MS=15000
MAX_RETRIES=6
RETRY_BASE_DELAY_MS=2500
RECONNECT_INTERVAL_MS=10000`;
  }, [
    localNombre,
    dryRun,
    supabaseUrl,
    cocinaMode,
    cocinaIp,
    cocinaPort,
    cocinaUsb,
    barraMode,
    barraIp,
    barraPort,
    barraUsb,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(envContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 sm:p-6 space-y-6">
        <div className="pb-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Imagen / Casco del Intro
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Puedes subir una foto real o PNG de tu Jedi para que avance sobre la barra de carga del intro.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {introPhotoSrc ? (
              <img
                src={introPhotoSrc}
                alt="Vista previa foto del intro"
                className="w-16 h-16 rounded-full object-cover border border-slate-300 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-slate-900 text-[#D4A85E] border border-[#D4A85E]/50 flex items-center justify-center text-xs font-semibold shrink-0">
                Base
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-semibold bg-slate-900 dark:bg-[#C89B54] text-white dark:text-slate-950 rounded-md cursor-pointer hover:bg-slate-800">
                <Upload className="w-3.5 h-3.5" />
                Subir foto Jedi
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
              {introPhotoSrc && introPhotoSrc !== DEFAULT_INTRO_PHOTO && (
                <button
                  type="button"
                  onClick={() => onIntroPhotoChange(DEFAULT_INTRO_PHOTO)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restaurar base
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Parámetros del agente (.env)</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Configura las rutas de red (IP:9100) o USB de Windows para Cocina y Barra y copia el archivo hacia{' '}
            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">agente-impresion/.env</code>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Nombre del local en cabecera
            </label>
            <input
              type="text"
              value={localNombre}
              onChange={(e) => onLocalNombreChange(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">SUPABASE_URL</label>
            <input
              type="text"
              value={supabaseUrl}
              onChange={(e) => setSupabaseUrl(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900/15"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Impresora Cocina</h3>
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md">
              <button
                type="button"
                onClick={() => setCocinaMode('network')}
                className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  cocinaMode === 'network'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Red IP:9100
              </button>
              <button
                type="button"
                onClick={() => setCocinaMode('usb')}
                className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  cocinaMode === 'usb'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                USB Windows
              </button>
            </div>
          </div>

          {cocinaMode === 'network' ? (
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">IP Impresora Cocina</label>
                <input
                  type="text"
                  value={cocinaIp}
                  onChange={(e) => setCocinaIp(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Puerto</label>
                <input
                  type="text"
                  value={cocinaPort}
                  onChange={(e) => setCocinaPort(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                Interfaz USB (UNC compartida o puerto COM)
              </label>
              <input
                type="text"
                value={cocinaUsb}
                onChange={(e) => setCocinaUsb(e.target.value)}
                className="w-full px-3 py-1.5 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
              />
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Impresora Barra</h3>
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md">
              <button
                type="button"
                onClick={() => setBarraMode('network')}
                className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  barraMode === 'network'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Red IP:9100
              </button>
              <button
                type="button"
                onClick={() => setBarraMode('usb')}
                className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  barraMode === 'usb'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                USB Windows
              </button>
            </div>
          </div>

          {barraMode === 'network' ? (
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">IP Impresora Barra</label>
                <input
                  type="text"
                  value={barraIp}
                  onChange={(e) => setBarraIp(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Puerto</label>
                <input
                  type="text"
                  value={barraPort}
                  onChange={(e) => setBarraPort(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                Interfaz USB (UNC compartida o puerto COM)
              </label>
              <input
                type="text"
                value={barraUsb}
                onChange={(e) => setBarraUsb(e.target.value)}
                className="w-full px-3 py-1.5 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-md"
              />
            </div>
          )}
        </div>

        <label className="flex items-center gap-2.5 pt-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={dryRun}
            onChange={(e) => setDryRun(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-slate-900"
          />
          <span>Activar PRINT_DRY_RUN=true (solo probar en consola sin impresora fisica)</span>
        </label>
      </div>

      <div className="lg:col-span-6 bg-slate-900 text-slate-100 border border-slate-800 rounded-lg overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <span className="text-xs font-mono text-slate-300">agente-impresion/.env</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 text-slate-100 border border-slate-700 rounded hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copiado' : 'Copiar .env'}
          </button>
        </div>
        <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200">{envContent}</pre>
      </div>
    </div>
  );
};
