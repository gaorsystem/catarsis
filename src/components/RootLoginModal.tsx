import React, { useCallback, useEffect, useState } from 'react';
import { Delete, Lock, X } from 'lucide-react';
import { StaffProfile } from '../ticketEngine';

interface RootLoginModalProps {
  open: boolean;
  profiles: StaffProfile[];
  onClose: () => void;
  onAuthenticated: (profile: StaffProfile) => void;
}

export const RootLoginModal: React.FC<RootLoginModalProps> = ({
  open,
  profiles,
  onClose,
  onAuthenticated,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const tryAuthenticate = useCallback(
    (candidatePin: string) => {
      if (candidatePin.length !== 4) return;
      const match = profiles.find((p) => p.activo && p.pin === candidatePin);
      if (!match) {
        setError('PIN incorrecto o perfil deshabilitado.');
        setPin('');
        return;
      }
      setError(null);
      setPin('');
      onAuthenticated(match);
    },
    [onAuthenticated, profiles]
  );

  const appendDigit = useCallback(
    (digit: string) => {
      if (pin.length >= 4) return;
      const next = `${pin}${digit}`;
      setError(null);
      setPin(next);
      if (next.length === 4) {
        setTimeout(() => tryAuthenticate(next), 120);
      }
    },
    [pin, tryAuthenticate]
  );

  const handleBackspace = useCallback(() => {
    setError(null);
    setPin((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, appendDigit, handleBackspace, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:px-4">
      <div className="w-full sm:max-w-sm bg-white dark:bg-[#0E1320] text-[#090C15] dark:text-[#F8F5EE] rounded-t-3xl sm:rounded-2xl border border-[#090C15]/15 dark:border-[#4BD5EE]/25 shadow-2xl overflow-hidden pb-[env(safe-area-inset-bottom)]">
        <div className="w-10 h-1.5 bg-[#090C15]/15 dark:bg-white/20 rounded-full mx-auto mt-3 sm:hidden" />
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-[#090C15]/10 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-[#0284C7] dark:text-[#4BD5EE]" />
            <h2 className="text-sm font-semibold">Control de Acceso</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setPin('');
              setError(null);
              onClose();
            }}
            aria-label="Cerrar"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-md hover:bg-slate-100 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 sm:space-y-6">
          <div className="text-center space-y-2">
            <p className="text-xs text-[#4A5568] dark:text-[#A9B4C7]">
              Ingresa tu PIN de 4 dígitos asignado por Root
            </p>

            {/* 4 indicadores de digitos */}
            <div className="flex items-center justify-center gap-4 py-3">
              {[0, 1, 2, 3].map((idx) => {
                const filled = idx < pin.length;
                return (
                  <div
                    key={idx}
                    className={`w-4 h-4 rounded-full border-2 transition-all ${
                      filled
                        ? 'bg-[#090C15] dark:bg-[#FFE81F] border-[#090C15] dark:border-[#FFE81F] scale-110'
                        : 'border-[#090C15]/25 dark:border-[#4BD5EE]/40 bg-transparent'
                    }`}
                  />
                );
              })}
            </div>

            {error && (
              <p className="text-xs font-medium text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-md px-3 py-1.5">
                {error}
              </p>
            )}
          </div>

          {/* Teclado numerico tactil */}
          <div className="grid grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => appendDigit(digit)}
                className="h-12 text-lg font-semibold font-mono rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setPin('');
                setError(null);
              }}
              className="h-12 text-xs font-medium rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Limpiar
            </button>

            <button
              type="button"
              onClick={() => appendDigit('0')}
              className="h-12 text-lg font-semibold font-mono rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95 transition-all"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Borrar último dígito"
              className="h-12 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
