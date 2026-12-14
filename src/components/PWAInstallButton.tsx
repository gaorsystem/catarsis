import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Instalar aplicación Catarsis"
        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-md bg-[#1A1614] dark:bg-[#C89B54] text-[#F7F3EC] dark:text-[#141210] hover:bg-[#312A25] dark:hover:bg-[#D4A85E] transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{compact ? 'Instalar' : 'Instalar App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Instalar en iPhone o iPad"
          className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-md border border-[#1A1614]/20 dark:border-white/15 bg-white/80 dark:bg-white/10 text-[#1A1614] dark:text-[#F7F3EC] hover:bg-white dark:hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
        >
          <Share className="w-3.5 h-3.5 text-[#8B6225] dark:text-[#D4A85E] shrink-0" />
          <span>{compact ? 'Instalar' : 'Instalar iOS'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4">
            <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-[#FFFDF9] dark:bg-[#171513] text-[#1A1614] dark:text-[#F7F3EC] border border-[#1A1614]/15 dark:border-white/15 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl space-y-4">
              <div className="w-10 h-1.5 bg-[#1A1614]/15 dark:bg-white/20 rounded-full mx-auto sm:hidden" />
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">Instalar en iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar"
                  className="p-2 rounded-md hover:bg-[#1A1614]/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-sm text-[#574E45] dark:text-[#D7CFC0] space-y-2 list-decimal list-inside">
                <li>
                  Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.
                </li>
                <li>
                  Desliza y selecciona <strong>Agregar a inicio</strong>.
                </li>
                <li>
                  Confirma <strong>Agregar</strong> para abrir Catarsis en pantalla completa.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] py-2.5 rounded-lg text-xs font-semibold bg-[#1A1614] dark:bg-[#C89B54] text-[#F7F3EC] dark:text-[#141210]"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
