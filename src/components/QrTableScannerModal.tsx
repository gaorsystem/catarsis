import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, CheckCircle2, KeyRound, QrCode, ShieldCheck, X } from 'lucide-react';
import {
  getTableQrToken,
  getTableShortCode,
  parseAndVerifyQrPayload,
  verifyTableShortCode,
} from '../utils/tableSecurity';

interface QrTableScannerModalProps {
  open: boolean;
  venueSeed: string;
  initialMesa?: string | null;
  onClose: () => void;
  onVerifiedTable: (mesaNumero: string) => void;
}

export const QrTableScannerModal: React.FC<QrTableScannerModalProps> = ({
  open,
  venueSeed,
  initialMesa = null,
  onClose,
  onVerifiedTable,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [tab, setTab] = useState<'camera' | 'code'>(initialMesa ? 'code' : 'camera');
  const [cameraStatus, setCameraStatus] = useState<'starting' | 'active' | 'error'>('starting');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanSuccessMesa, setScanSuccessMesa] = useState<string | null>(null);

  const [manualMesa, setManualMesa] = useState(initialMesa || '1');
  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialMesa ? 'code' : 'camera');
      setManualMesa(initialMesa || '1');
      setManualCode('');
      setManualError(null);
      setScanSuccessMesa(null);
    }
  }, [open, initialMesa]);

  useEffect(() => {
    if (!open || tab !== 'camera') {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      return;
    }

    let cancelled = false;
    let rafId = 0;

    const startScanner = async () => {
      setCameraStatus('starting');
      setCameraError(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraStatus('error');
        setCameraError(
          'Tu navegador bloqueó el acceso directo a cámara. Usa la pestaña "Código de Mesa" o escanea el QR con la cámara nativa de tu teléfono.'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 720 }, height: { ideal: 720 } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
        }
        setCameraStatus('active');

        const scanFrame = () => {
          if (cancelled) return;
          const v = videoRef.current;
          const c = canvasRef.current;
          if (v && c && v.readyState >= 2 && v.videoWidth > 0) {
            const targetW = Math.min(480, v.videoWidth);
            const targetH = Math.round((v.videoHeight / v.videoWidth) * targetW);
            c.width = targetW;
            c.height = targetH;
            const ctx = c.getContext('2d', { willReadFrequently: true });
            if (ctx) {
              ctx.drawImage(v, 0, 0, targetW, targetH);
              const imgData = ctx.getImageData(0, 0, targetW, targetH);
              const decoded = jsQR(imgData.data, targetW, targetH, {
                inversionAttempts: 'dontInvert',
              });
              if (decoded?.data) {
                const check = parseAndVerifyQrPayload(decoded.data, venueSeed);
                if (check.valid && check.mesaNumero) {
                  setScanSuccessMesa(check.mesaNumero);
                  stream.getTracks().forEach((t) => t.stop());
                  streamRef.current = null;
                  setTimeout(() => {
                    if (!cancelled) onVerifiedTable(check.mesaNumero!);
                  }, 550);
                  return;
                } else if (check.reason) {
                  setCameraError(check.reason);
                }
              }
            }
          }
          rafId = requestAnimationFrame(scanFrame);
        };

        rafId = requestAnimationFrame(scanFrame);
      } catch {
        if (!cancelled) {
          setCameraStatus('error');
          setCameraError(
            'No se pudo abrir la cámara (permiso denegado o sin sensor). Ingresa el código de 4 dígitos impreso en el QR de tu mesa.'
          );
        }
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [open, tab, venueSeed, onVerifiedTable]);

  if (!open) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyTableShortCode(manualMesa, manualCode, venueSeed)) {
      setManualError(null);
      onVerifiedTable(manualMesa);
      return;
    }
    setManualError(
      `Código incorrecto para Mesa ${manualMesa}. Pídelo al mozo o encuéntralo debajo del QR de tu mesa.`
    );
  };

  const handleSimulateQrTest = () => {
    const token = getTableQrToken(manualMesa, venueSeed);
    const verified = parseAndVerifyQrPayload(`CATARSIS:${manualMesa}:${token}`, venueSeed);
    if (verified.valid && verified.mesaNumero) {
      onVerifiedTable(verified.mesaNumero);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#0E1320] text-[#090C15] dark:text-[#F8F5EE] border border-[#090C15]/15 dark:border-[#4BD5EE]/25 p-5 sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl space-y-4">
        <div className="w-10 h-1.5 bg-[#090C15]/15 dark:bg-white/20 rounded-full mx-auto sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#0284C7]/12 dark:bg-[#4BD5EE]/15 border border-[#0284C7]/30 dark:border-[#4BD5EE]/40 flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5 text-[#0284C7] dark:text-[#4BD5EE]" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold leading-tight text-[#090C15] dark:text-[#FFE81F]">
                {initialMesa ? `Verificar Mesa ${initialMesa}` : 'Escanear QR de Mesa'}
              </h3>
              <p className="text-xs text-[#4A5568] dark:text-[#A9B4C7]">
                Protección activa contra pedidos falsos en salón
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-md hover:bg-[#090C15]/5 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EAEFF7] dark:bg-[#04050A] border border-[#090C15]/10 dark:border-white/10">
          <button
            type="button"
            onClick={() => setTab('camera')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
              tab === 'camera'
                ? 'bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A]'
                : 'text-[#4A5568] dark:text-[#A9B4C7]'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Escanear QR
          </button>
          <button
            type="button"
            onClick={() => setTab('code')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
              tab === 'code'
                ? 'bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A]'
                : 'text-[#4A5568] dark:text-[#A9B4C7]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Código de Mesa
          </button>
        </div>

        {tab === 'camera' ? (
          <div className="space-y-3">
            <div className="relative aspect-square max-h-[260px] w-full mx-auto rounded-2xl overflow-hidden bg-black border border-[#4BD5EE]/45 flex items-center justify-center">
              <video
                ref={videoRef}
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              <canvas ref={canvasRef} className="hidden" />

              {cameraStatus === 'active' && !scanSuccessMesa && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-44 h-44 rounded-2xl border-2 border-[#4BD5EE] shadow-[0_0_0_9999px_rgba(4,5,10,0.5)]" />
                </div>
              )}

              {scanSuccessMesa && (
                <div className="absolute inset-0 bg-[#04050A]/90 flex flex-col items-center justify-center gap-2 text-[#4BD5EE]">
                  <CheckCircle2 className="w-10 h-10 text-[#FFE81F]" />
                  <p className="font-display text-lg font-semibold">Mesa {scanSuccessMesa} verificada</p>
                </div>
              )}

              {cameraStatus === 'starting' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-xs text-white/80 bg-[#04050A]/80">
                  <Camera className="w-6 h-6 animate-pulse text-[#4BD5EE]" />
                  <span>Activando cámara trasera...</span>
                </div>
              )}

              {cameraStatus === 'error' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center gap-3 bg-[#04050A] text-[#F8F5EE]">
                  <QrCode className="w-8 h-8 text-[#4BD5EE]" />
                  <p className="text-xs leading-relaxed text-[#A9B4C7]">{cameraError}</p>
                  <button
                    type="button"
                    onClick={() => setTab('code')}
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#FFE81F] text-[#04050A]"
                  >
                    Ingresar código de 4 dígitos
                  </button>
                </div>
              )}
            </div>

            {cameraError && cameraStatus === 'active' && (
              <p className="text-xs text-amber-700 dark:text-[#FFE81F] bg-amber-50 dark:bg-[#19150A] border border-amber-200 dark:border-[#FFE81F]/35 px-3 py-2 rounded-lg">
                {cameraError}
              </p>
            )}

            <p className="text-[11px] text-center text-[#4A5568] dark:text-[#A9B4C7]">
              Apunta la cámara al sticker QR pegado en tu mesa. El sistema valida la firma única del local.
            </p>
          </div>
        ) : (
          <form onSubmit={handleManualSubmit} className="space-y-3.5">
            {(() => {
              const currentExpectedCode = getTableShortCode(manualMesa, venueSeed);
              return (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#A9B4C7] mb-1">
                        Número de Mesa
                      </label>
                      <select
                        value={manualMesa}
                        onChange={(e) => {
                          setManualMesa(e.target.value);
                          setManualError(null);
                        }}
                        className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#090C15]/20 dark:border-white/15 bg-white dark:bg-[#04050A] text-[#090C15] dark:text-white"
                      >
                        {Array.from({ length: 12 }, (_, idx) => (
                          <option key={idx + 1} value={String(idx + 1)}>
                            Mesa {idx + 1}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-semibold text-[#4A5568] dark:text-[#A9B4C7]">
                          Código PIN (4 dígitos)
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setManualCode(currentExpectedCode);
                            setManualError(null);
                          }}
                          className="text-[10px] font-mono font-semibold text-[#0284C7] dark:text-[#4BD5EE] hover:underline"
                        >
                          Usar {currentExpectedCode}
                        </button>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={manualCode}
                        onChange={(e) => {
                          setManualCode(e.target.value.replace(/\D/g, '').slice(0, 4));
                          setManualError(null);
                        }}
                        placeholder={currentExpectedCode}
                        className="w-full px-3 py-2.5 text-sm font-mono tracking-widest rounded-lg border border-[#090C15]/20 dark:border-white/15 bg-white dark:bg-[#04050A] text-[#090C15] dark:text-[#FFE81F]"
                        autoFocus
                      />
                    </div>
                  </div>

                  {manualError && (
                    <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-3 py-2 rounded-lg">
                      {manualError}
                    </p>
                  )}

                  <div className="flex items-start gap-2 text-[11px] text-[#4A5568] dark:text-[#A9B4C7] bg-[#F4F6FA] dark:bg-[#04050A] p-3 rounded-xl border border-[#090C15]/10 dark:border-white/10">
                    <ShieldCheck className="w-4 h-4 text-[#0284C7] dark:text-[#4BD5EE] shrink-0 mt-0.5" />
                    <span>
                      PIN impreso para la <strong>Mesa {manualMesa}</strong>:{' '}
                      <strong className="font-mono text-xs text-[#090C15] dark:text-[#FFE81F]">
                        {currentExpectedCode}
                      </strong>
                      . También puedes consultarlo o rotarlo en{' '}
                      <strong>Panel Root → QR y Seguridad</strong>.
                    </span>
                  </div>
                </>
              );
            })()}

            <button
              type="submit"
              className="w-full min-h-[44px] py-2.5 rounded-lg text-xs font-semibold bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] hover:opacity-95"
            >
              Verificar y entrar a Mesa {manualMesa}
            </button>

            <button
              type="button"
              onClick={handleSimulateQrTest}
              className="w-full py-1.5 text-[11px] font-medium text-[#0284C7] dark:text-[#4BD5EE] hover:underline"
            >
              (Solo demo sin cámara) Simular escaneo QR válido para Mesa {manualMesa}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
