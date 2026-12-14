import React, { useState } from 'react';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  hero?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  hero = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // En modo app nativa instalada (standalone), ocultamos el boton automaticamente
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {hero ? (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Instalar aplicación móvil Catarsis"
          className="inline-flex items-center justify-center gap-2.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1A1614] dark:bg-[#191613] text-[#F7F3EC] border border-[#8B6225]/45 dark:border-[#D4A85E]/50 hover:border-[#D4A85E] hover:bg-[#27211D] dark:hover:bg-[#241E19] shadow-lg transition-all text-xs sm:text-sm font-semibold whitespace-nowrap"
        >
          <img
            src="/pwa-192x192.png"
            alt="Casco Catarsis"
            className="w-6 h-6 rounded-md object-cover border border-[#D4A85E]/50 shrink-0"
          />
          <span>Instalar App en Móvil</span>
          <Download className="w-4 h-4 text-[#D4A85E] shrink-0" />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          aria-label="Instalar aplicación móvil Catarsis"
          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-[#1A1614] dark:bg-[#C89B54] text-[#F7F3EC] dark:text-[#141210] hover:bg-[#312A25] dark:hover:bg-[#D4A85E] transition-colors whitespace-nowrap shrink-0"
        >
          <img
            src="/pwa-192x192.png"
            alt=""
            className="w-4 h-4 rounded object-cover shrink-0"
          />
          <span className="hidden sm:inline">{compact ? 'Instalar App' : 'Instalar en Móvil'}</span>
          <span className="sm:hidden">App</span>
        </button>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#FFFDF9] dark:bg-[#171513] text-[#1A1614] dark:text-[#F7F3EC] border border-[#1A1614]/15 dark:border-white/15 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl space-y-5 text-left">
            <div className="w-10 h-1.5 bg-[#1A1614]/15 dark:bg-white/20 rounded-full mx-auto sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <img
                  src="/pwa-192x192.png"
                  alt="Icono App Catarsis Casco Galáctico"
                  className="w-14 h-14 rounded-2xl object-cover border border-[#D4A85E]/50 shadow-md shrink-0"
                />
                <div>
                  <h3 className="font-display text-lg font-semibold leading-tight">
                    Instalar Catarsis en tu Móvil
                  </h3>
                  <p className="text-xs text-[#574E45] dark:text-[#ACA395] mt-0.5">
                    Acceso directo con icono galáctico · Pantalla completa 100% app
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar"
                className="p-2 rounded-md hover:bg-[#1A1614]/5 dark:hover:bg-white/10 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-sm text-[#574E45] dark:text-[#D7CFC0] space-y-2.5 bg-[#F7F3EC] dark:bg-white/5 p-4 rounded-xl border border-[#1A1614]/10 dark:border-white/10">
                <li className="flex items-start gap-2.5">
                  <Share className="w-4 h-4 text-[#8B6225] dark:text-[#D4A85E] shrink-0 mt-0.5" />
                  <span>
                    1. Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Smartphone className="w-4 h-4 text-[#8B6225] dark:text-[#D4A85E] shrink-0 mt-0.5" />
                  <span>
                    2. Desliza y elige <strong>Agregar a inicio</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Download className="w-4 h-4 text-[#8B6225] dark:text-[#D4A85E] shrink-0 mt-0.5" />
                  <span>
                    3. Toca <strong>Agregar</strong> y ábrela desde tu pantalla como app nativa.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="text-sm text-[#574E45] dark:text-[#D7CFC0] space-y-2.5 bg-[#F7F3EC] dark:bg-white/5 p-4 rounded-xl border border-[#1A1614]/10 dark:border-white/10">
                <li className="flex items-start gap-2.5">
                  <MoreVertical className="w-4 h-4 text-[#8B6225] dark:text-[#D4A85E] shrink-0 mt-0.5" />
                  <span>
                    1. Abre el menú <strong>⋮</strong> de Chrome / Edge (arriba a la derecha).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Smartphone className="w-4 h-4 text-[#8B6225] dark:text-[#D4A85E] shrink-0 mt-0.5" />
                  <span>
                    2. Elige <strong>Instalar aplicación</strong> o{' '}
                    <strong>Agregar a pantalla principal</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Download className="w-4 h-4 text-[#8B6225] dark:text-[#D4A85E] shrink-0 mt-0.5" />
                  <span>
                    3. Se guardará el casco de <strong>Catarsis</strong> en tu inicio para abrir sin barra de navegador.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] py-2.5 rounded-lg text-xs font-semibold bg-[#1A1614] dark:bg-[#C89B54] text-[#F7F3EC] dark:text-[#141210]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
