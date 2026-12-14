import React, { useState } from 'react';
import { Check, Copy, Printer } from 'lucide-react';
import { AreaPreparacion, buildTicketBlocks, SimPedido } from '../ticketEngine';

interface ThermalTicketViewProps {
  localNombre: string;
  area: AreaPreparacion;
  pedido: SimPedido;
  printerOnline: boolean;
}

export const ThermalTicketView: React.FC<ThermalTicketViewProps> = ({
  localNombre,
  area,
  pedido,
  printerOnline,
}) => {
  const [copied, setCopied] = useState(false);
  const items = pedido.items.filter((i) => i.area_preparacion === area);

  if (items.length === 0) {
    return (
      <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-lg bg-slate-50/70 dark:bg-slate-900/50 p-6 text-center">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Sin items para impresora de {area === 'cocina' ? 'Cocina' : 'Barra'}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Agrega al menos un item con area_preparacion = "{area}" para generar este ticket.
        </p>
      </div>
    );
  }

  const blocks = buildTicketBlocks(localNombre, area, pedido);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(blocks.plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted iframes
    }
  };

  return (
    <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
        <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
          <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            Impresora {area === 'cocina' ? 'Cocina' : 'Barra'}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-500 dark:text-slate-400">80 mm / 48 cols</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              printerOnline
                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                : 'text-red-700 dark:text-red-400 font-medium'
            }
          >
            {printerOnline ? 'En linea' : 'Desconectada'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copiado' : 'Copiar texto'}
        </button>
      </div>

      <div className="p-4 bg-slate-100/80 dark:bg-slate-950/70 flex justify-center overflow-x-auto">
        <div
          className="bg-[#FFFDF8] text-slate-900 border border-slate-300 shadow-sm px-4 py-5 font-mono text-[11.5px] leading-[1.45] select-text"
          style={{ width: 'calc(48ch + 2.2rem)', minWidth: 'calc(48ch + 2.2rem)' }}
        >
          <pre className="whitespace-pre m-0 font-mono">{blocks.headerLines.join('\n')}</pre>
          <div className="my-2 text-center font-bold text-[22px] leading-tight tracking-wide text-slate-950">
            {blocks.banner}
          </div>
          <pre className="whitespace-pre m-0 font-mono">{blocks.metaLines.join('\n')}</pre>
          <pre className="whitespace-pre m-0 font-mono font-medium">{blocks.bodyLines.join('\n')}</pre>
          <pre className="whitespace-pre m-0 font-mono text-slate-700">{blocks.footerLines.join('\n')}</pre>
        </div>
      </div>
    </div>
  );
};
