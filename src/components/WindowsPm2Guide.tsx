import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

const WINDOWS_COMMANDS = `cd C:\\ruta\\a\\agente-impresion
npm install
npm run build
copy .env.example .env

# Probar el formato de ticket 80mm (48 caracteres)
npm run test:ticket

# Instalar PM2 globalmente (PowerShell como Administrador)
npm install -g pm2 pm2-windows-startup
pm2-startup install

# Iniciar el agente en segundo plano y guardar autoarranque
pm2 start ecosystem.config.cjs
pm2 save
pm2 logs agente-impresion-catarsis`;

const SQL_SNIPPET = `alter publication supabase_realtime add table public.pedidos;

-- Columnas esperadas en public.pedidos:
--   id (uuid), numero_pedido (int/text), tipo ('mesa'|'delivery'),
--   mesa_numero (text), observaciones (text),
--   confirmado (boolean), impreso (boolean), impreso_en (timestamptz),
--   cliente_nombre, cliente_telefono, direccion_entrega, referencia_entrega, metodo_pago

-- Columnas esperadas en public.pedido_items:
--   id (uuid), pedido_id (uuid), nombre (text), cantidad (int),
--   area_preparacion ('cocina'|'barra'), opciones (jsonb), observaciones (text)`;

export const WindowsPm2Guide: React.FC = () => {
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const copyText = async (text: string, which: 'cmd' | 'sql') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'cmd') {
        setCopiedCmd(true);
        setTimeout(() => setCopiedCmd(false), 1800);
      } else {
        setCopiedSql(true);
        setTimeout(() => setCopiedSql(false), 1800);
      }
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Despliegue en Windows con PM2</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            El código fuente completo, configuración de PM2 y documentación están listos en la carpeta{' '}
            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">agente-impresion/</code>.
          </p>
        </div>

        <ol className="space-y-3 text-sm text-slate-700 dark:text-slate-300 list-decimal pl-5">
          <li>
            Instala <strong>Node.js LTS (v20 o v22)</strong> en la PC de caja con Windows 10/11.
          </li>
          <li>
            Para impresoras <strong>Red (IP:9100)</strong>, asigna IP fija en el router (ejemplo{' '}
            <code className="text-xs font-mono">192.168.1.100:9100</code> para Cocina y{' '}
            <code className="text-xs font-mono">192.168.1.101:9100</code> para Barra).
          </li>
          <li>
            Para impresoras <strong>USB</strong>, compártelas en Propiedades de impresora de Windows (por ejemplo{' '}
            <code className="text-xs font-mono">ImpresoraCocina</code>) y usa{' '}
            <code className="text-xs font-mono">\\localhost\ImpresoraCocina</code> en el{' '}
            <code className="text-xs font-mono">.env</code> sin necesidad de compilar drivers C++.
          </li>
          <li>
            Inicia con <code className="text-xs font-mono">pm2 start ecosystem.config.cjs</code> y guarda la lista con{' '}
            <code className="text-xs font-mono">pm2 save</code> para que arranque solo si se reinicia Windows.
          </li>
        </ol>

        <div className="bg-slate-900 text-slate-100 rounded-lg overflow-hidden border border-slate-800">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800">
            <span className="text-xs font-mono text-slate-300">PowerShell (Administrador)</span>
            <button
              type="button"
              onClick={() => copyText(WINDOWS_COMMANDS, 'cmd')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-slate-800 text-slate-100 border border-slate-700 rounded hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              {copiedCmd ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCmd ? 'Copiado' : 'Copiar comandos'}
            </button>
          </div>
          <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200">{WINDOWS_COMMANDS}</pre>
        </div>
      </div>

      <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Estructura del proyecto y esquema Supabase
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Archivos incluidos en{' '}
            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">agente-impresion/</code> y
            requisitos en Postgres.
          </p>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-md divide-y divide-slate-200 dark:divide-slate-800 text-xs">
          <div className="px-3.5 py-2.5 flex justify-between gap-4">
            <span className="font-mono font-medium text-slate-900 dark:text-slate-100">src/agent.ts</span>
            <span className="text-slate-600 dark:text-slate-400 text-right">
              Realtime, reintentos, reconexión y ruteo Cocina/Barra
            </span>
          </div>
          <div className="px-3.5 py-2.5 flex justify-between gap-4">
            <span className="font-mono font-medium text-slate-900 dark:text-slate-100">src/ticketFormatter.ts</span>
            <span className="text-slate-600 dark:text-slate-400 text-right">
              ESC/POS 80 mm (48 cols), doble tamaño y wrap de texto
            </span>
          </div>
          <div className="px-3.5 py-2.5 flex justify-between gap-4">
            <span className="font-mono font-medium text-slate-900 dark:text-slate-100">src/printerManager.ts</span>
            <span className="text-slate-600 dark:text-slate-400 text-right">
              node-thermal-printer por Red (IP:9100) o USB
            </span>
          </div>
          <div className="px-3.5 py-2.5 flex justify-between gap-4">
            <span className="font-mono font-medium text-slate-900 dark:text-slate-100">src/localQueue.ts</span>
            <span className="text-slate-600 dark:text-slate-400 text-right">
              Cola atómica en data/cola-impresion.json sin duplicados
            </span>
          </div>
          <div className="px-3.5 py-2.5 flex justify-between gap-4">
            <span className="font-mono font-medium text-slate-900 dark:text-slate-100">ecosystem.config.cjs</span>
            <span className="text-slate-600 dark:text-slate-400 text-right">
              Configuración PM2 lista para Windows
            </span>
          </div>
        </div>

        <div className="bg-slate-900 text-slate-100 rounded-lg overflow-hidden border border-slate-800">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800">
            <span className="text-xs font-mono text-slate-300">supabase_schema_ejemplo.sql</span>
            <button
              type="button"
              onClick={() => copyText(SQL_SNIPPET, 'sql')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-slate-800 text-slate-100 border border-slate-700 rounded hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSql ? 'Copiado' : 'Copiar SQL'}
            </button>
          </div>
          <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200">{SQL_SNIPPET}</pre>
        </div>
      </div>
    </div>
  );
};
