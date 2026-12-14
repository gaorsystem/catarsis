import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ChevronRight,
  KeyRound,
  Lock,
  Moon,
  QrCode,
  Rocket,
  ShieldCheck,
  Sun,
  Utensils,
} from 'lucide-react';
import { SalonSecurityConfig } from '../utils/tableSecurity';
import { PWAInstallButton } from './PWAInstallButton';
import { QrTableScannerModal } from './QrTableScannerModal';
import { StarWarsIntro } from './StarWarsIntro';

interface EntranceGateProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  introPhotoSrc?: string;
  showIntroInitially?: boolean;
  securityConfig: SalonSecurityConfig;
  qrErrorBanner?: string | null;
  onDismissQrError?: () => void;
  onSelectSalonTable: (mesaNumero: string) => void;
  onSelectDelivery: () => void;
  onLogoClick: () => void;
}

type SalonZona = 'Salón Principal' | 'Zona Cantina' | 'Terraza';

interface SalonTableInfo {
  numero: string;
  zona: SalonZona;
  capacidad: 4 | 6;
  ambiente: string;
}

const BACKDROP_IMG = '/src/assets/images/cantina_entrance_backdrop_1797276196900.jpg';
const SALON_AVATAR_IMG = '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.59.55_AM_f3ad85bd.jpeg';
const DELIVERY_AVATAR_IMG = '/src/assets/images/avatar_delivery_helmet_1797276196972.jpg';

const MESAS_SALON: SalonTableInfo[] = Array.from({ length: 16 }, (_, idx) => {
  const num = idx + 1;
  const zona: SalonZona =
    idx < 6 ? 'Salón Principal' : idx < 12 ? 'Zona Cantina' : 'Terraza';
  const capacidad: 4 | 6 = idx % 3 === 0 ? 6 : 4;
  const ambiente =
    zona === 'Salón Principal'
      ? 'Cerca a cocina'
      : zona === 'Zona Cantina'
        ? 'Frente a barra'
        : 'Aire libre';
  return {
    numero: String(num),
    zona,
    capacidad,
    ambiente,
  };
});

export function GalacticHelmetIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
      <path d="M5 4.5h3v2H5z" fill="currentColor" stroke="none" />
      <path d="M6.2 6.5v4.5" strokeLinecap="round" />
      <path d="M12 3.5a6.5 6.5 0 0 0-6.5 6.5v4.6c0 1.4.8 2.7 2 3.4l2.2 1.2V13h4.6v6.2l2.2-1.2c1.2-.7 2-2 2-3.4V10A6.5 6.5 0 0 0 12 3.5Z" />
      <path d="M6.6 10.6h10.8l-.9 2.3H13.4v6.6h-2.8v-6.6H7.5l-.9-2.3Z" fill="currentColor" fillOpacity="0.22" />
    </svg>
  );
}

/**
 * Ilustracion arquitectonica tactil de cada mesa con la paleta Star Wars del Intro (#FFE81F oro y #4BD5EE sable cyan).
 */
const DinerTableIllustration: React.FC<{
  mesa: SalonTableInfo;
}> = ({ mesa }) => {
  const padded = mesa.numero.padStart(2, '0');

  if (mesa.zona === 'Zona Cantina') {
    return (
      <div className="relative w-20 h-16 mx-auto flex items-center justify-center">
        <span className="absolute top-0.5 left-1/2 -translate-x-1/2 w-3.5 h-2 rounded-full bg-[#0284C7]/25 dark:bg-[#4BD5EE]/30 border border-[#0284C7]/45 dark:border-[#4BD5EE]/55" />
        <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-3.5 h-2 rounded-full bg-[#0284C7]/25 dark:bg-[#4BD5EE]/30 border border-[#0284C7]/45 dark:border-[#4BD5EE]/55" />
        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-2 h-3.5 rounded-full bg-[#0284C7]/25 dark:bg-[#4BD5EE]/30 border border-[#0284C7]/45 dark:border-[#4BD5EE]/55" />
        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 w-2 h-3.5 rounded-full bg-[#0284C7]/25 dark:bg-[#4BD5EE]/30 border border-[#0284C7]/45 dark:border-[#4BD5EE]/55" />
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#EAEFF8] to-[#D6E1F2] dark:from-[#121A2B] dark:to-[#080B14] border-2 border-[#0284C7]/60 dark:border-[#4BD5EE]/75 shadow-[0_0_14px_rgba(75,213,238,0.18)] flex items-center justify-center group-hover:scale-105 transition-transform">
          <span className="font-mono text-xs font-bold text-[#090C15] dark:text-[#4BD5EE] tabular-nums">
            {padded}
          </span>
        </div>
      </div>
    );
  }

  const isSix = mesa.capacidad === 6;
  const chairSpots = isSix ? [0, 1, 2] : [0, 1];
  const isTerraza = mesa.zona === 'Terraza';

  return (
    <div className="relative w-24 h-16 mx-auto flex items-center justify-center">
      <div className={`absolute top-1 ${isSix ? 'inset-x-3' : 'inset-x-5'} flex justify-between`}>
        {chairSpots.map((c) => (
          <span
            key={`t-${c}`}
            className={`w-4 h-2 rounded-t-md border ${
              isTerraza
                ? 'bg-[#0284C7]/20 dark:bg-[#38BDF8]/25 border-[#0284C7]/45 dark:border-[#38BDF8]/50'
                : 'bg-[#9A7400]/20 dark:bg-[#FFE81F]/25 border-[#9A7400]/45 dark:border-[#FFE81F]/50'
            }`}
          />
        ))}
      </div>

      <div className={`absolute bottom-1 ${isSix ? 'inset-x-3' : 'inset-x-5'} flex justify-between`}>
        {chairSpots.map((c) => (
          <span
            key={`b-${c}`}
            className={`w-4 h-2 rounded-b-md border ${
              isTerraza
                ? 'bg-[#0284C7]/20 dark:bg-[#38BDF8]/25 border-[#0284C7]/45 dark:border-[#38BDF8]/50'
                : 'bg-[#9A7400]/20 dark:bg-[#FFE81F]/25 border-[#9A7400]/45 dark:border-[#FFE81F]/50'
            }`}
          />
        ))}
      </div>

      <div
        className={`${isSix ? 'w-20' : 'w-16'} h-9 rounded-lg border-2 flex items-center justify-center group-hover:scale-105 transition-transform ${
          isTerraza
            ? 'bg-gradient-to-br from-[#EAEFF8] to-[#D8E3F2] dark:from-[#101827] dark:to-[#070B13] border-[#0284C7]/60 dark:border-[#38BDF8]/70 shadow-[0_0_12px_rgba(56,189,248,0.16)]'
            : 'bg-gradient-to-br from-[#F4F0DF] to-[#E6DEC0] dark:from-[#181612] dark:to-[#0B0D14] border-[#9A7400]/65 dark:border-[#FFE81F]/70 shadow-[0_0_12px_rgba(255,232,31,0.15)]'
        }`}
      >
        <span className="font-mono text-xs font-bold text-[#090C15] dark:text-[#FFE81F] tabular-nums">
          {padded}
        </span>
      </div>
    </div>
  );
};

export const EntranceGate: React.FC<EntranceGateProps> = ({
  theme,
  onToggleTheme,
  introPhotoSrc,
  showIntroInitially = true,
  securityConfig,
  qrErrorBanner,
  onDismissQrError,
  onSelectSalonTable,
  onSelectDelivery,
  onLogoClick,
}) => {
  const [introActive, setIntroActive] = useState(showIntroInitially);
  const [step, setStep] = useState<'mode' | 'table'>('mode');
  const [zoneFilter, setZoneFilter] = useState<'Todas' | SalonZona>('Salón Principal');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [pendingVerifyMesa, setPendingVerifyMesa] = useState<string | null>(null);

  const visibleTables = useMemo(() => {
    if (zoneFilter === 'Todas') return MESAS_SALON;
    return MESAS_SALON.filter((m) => m.zona === zoneFilter);
  }, [zoneFilter]);

  if (introActive) {
    return (
      <StarWarsIntro
        introPhotoSrc={introPhotoSrc}
        onFinish={() => setIntroActive(false)}
        onLogoClick={onLogoClick}
      />
    );
  }

  const handleTableCardClick = (mesaNum: string) => {
    if (securityConfig.requireTableVerification) {
      setPendingVerifyMesa(mesaNum);
      setScannerOpen(true);
      return;
    }
    onSelectSalonTable(mesaNum);
  };

  return (
    <div className="relative h-[100dvh] max-h-[100dvh] w-full max-w-full bg-[#F4F6FA] dark:bg-[#04050A] text-[#090C15] dark:text-[#F8F5EE] flex flex-col justify-between overflow-hidden transition-colors duration-200 pb-[env(safe-area-inset-bottom)]">
      {/* Fondo cinematografico coordinado con el Intro */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <img
          src={BACKDROP_IMG}
          alt="Cantina Catarsis Resto Bar"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-12 dark:opacity-28 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F4F6FA]/92 via-[#F4F6FA]/86 to-[#F4F6FA] dark:from-[#04050A]/86 dark:via-[#04050A]/74 dark:to-[#04050A]" />
      </div>

      {/* Header compacto */}
      <header className="relative z-10 shrink-0 px-4 sm:px-6 pt-[max(0.55rem,env(safe-area-inset-top))] pb-1.5 sm:py-3.5 max-w-6xl w-full mx-auto flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2 sm:gap-3 text-left focus:outline-none select-none min-h-[40px] shrink-0"
        >
          <GalacticHelmetIcon className="w-6 h-6 sm:w-7 sm:h-7 text-[#9A7400] dark:text-[#FFE81F] shrink-0" />
          <span className="font-display text-lg sm:text-2xl font-bold tracking-[0.14em] text-[#090C15] dark:text-[#FFE81F] whitespace-nowrap">
            CATARSIS
          </span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={() => setIntroActive(true)}
            className="min-h-[38px] px-2.5 sm:px-3 py-1 text-xs font-medium text-[#3B4659] dark:text-[#4BD5EE] border border-[#090C15]/15 dark:border-[#4BD5EE]/30 rounded-md hover:border-[#0284C7] dark:hover:border-[#4BD5EE] transition-colors whitespace-nowrap shrink-0"
          >
            <span className="sm:hidden">Intro</span>
            <span className="hidden sm:inline">Ver Intro</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] min-w-[38px] px-2.5 sm:px-3 py-1 text-xs font-medium bg-white/85 dark:bg-[#0E1320] text-[#090C15] dark:text-[#F8F5EE] border border-[#090C15]/15 dark:border-white/15 rounded-md hover:bg-white dark:hover:bg-[#151C2F] transition-colors whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#FFE81F] shrink-0" />
            ) : (
              <Moon className="w-4 h-4 text-[#0284C7] shrink-0" />
            )}
            <span className="hidden sm:inline">
              {theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}
            </span>
          </button>
        </div>
      </header>

      {step === 'mode' ? (
        <>
          <main className="relative z-10 flex-1 min-h-0 flex items-center justify-center px-4 sm:px-6 py-1.5 sm:py-3">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-4xl space-y-3.5 sm:space-y-6 text-center"
            >
              {qrErrorBanner && (
                <div className="max-w-xl mx-auto px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-[#19150A] border border-amber-300 dark:border-[#FFE81F]/40 text-xs text-amber-900 dark:text-[#FFE81F] flex items-center justify-between gap-2">
                  <span>{qrErrorBanner}</span>
                  {onDismissQrError && (
                    <button
                      type="button"
                      onClick={onDismissQrError}
                      className="font-semibold underline shrink-0"
                    >
                      Cerrar
                    </button>
                  )}
                </div>
              )}

              <div className="space-y-1 sm:space-y-2">
                <p className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#0284C7] dark:text-[#4BD5EE] font-semibold">
                  Catarsis Resto · Bar
                </p>
                <h1 className="font-display text-[clamp(1.5rem,5.5vw,2.8rem)] leading-tight font-semibold tracking-tight text-[#090C15] dark:text-[#F8F5EE] [text-wrap:balance]">
                  ¿Cómo deseas ordenar hoy?
                </h1>
                <p className="hidden sm:block text-sm text-[#4A5568] dark:text-[#A9B4C7] max-w-xl mx-auto">
                  Elige si estás disfrutando en nuestro salón o si enviamos tu pedido directo a tu domicilio.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-7 max-w-3xl mx-auto">
                {/* Perfil 1: En Salon */}
                <button
                  type="button"
                  onClick={() => setStep('table')}
                  className="group flex flex-row sm:flex-col items-stretch text-left bg-white dark:bg-[#0E1320]/95 border-2 border-[#090C15]/12 dark:border-white/12 hover:border-[#0284C7] dark:hover:border-[#FFE81F] rounded-2xl overflow-hidden transition-all duration-200 sm:hover:-translate-y-1 shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4BD5EE] min-h-[112px] sm:min-h-0"
                >
                  <div className="w-28 sm:w-full sm:aspect-[16/10] shrink-0 overflow-hidden relative bg-[#EAEFF7] dark:bg-[#090C15]">
                    <img
                      src={SALON_AVATAR_IMG}
                      alt="Pedir en Salón Catarsis con cascos galácticos"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-[#04050A]/85 via-[#04050A]/25 to-transparent" />
                    <div className="hidden sm:flex absolute bottom-3 left-4 items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#FFE81F]">
                      <Utensils className="w-3.5 h-3.5" />
                      Experiencia en Mesa · QR
                    </div>
                  </div>
                  <div className="p-3 sm:p-5 flex flex-col justify-center space-y-1">
                    <div className="flex sm:hidden items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#0284C7] dark:text-[#4BD5EE]">
                      <Utensils className="w-3 h-3" />
                      <span>En Mesa · QR</span>
                    </div>
                    <h2 className="font-display text-lg sm:text-2xl font-semibold text-[#090C15] dark:text-[#F8F5EE] group-hover:text-[#0284C7] dark:group-hover:text-[#FFE81F] transition-colors">
                      En Salón
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#A9B4C7] line-clamp-2 sm:line-clamp-none">
                      Escanea el QR de tu mesa o selecciónala para ordenar directo a cocina.
                    </p>
                  </div>
                </button>

                {/* Perfil 2: Delivery */}
                <button
                  type="button"
                  onClick={onSelectDelivery}
                  className="group flex flex-row sm:flex-col items-stretch text-left bg-white dark:bg-[#0E1320]/95 border-2 border-[#090C15]/12 dark:border-white/12 hover:border-[#0284C7] dark:hover:border-[#4BD5EE] rounded-2xl overflow-hidden transition-all duration-200 sm:hover:-translate-y-1 shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4BD5EE] min-h-[112px] sm:min-h-0"
                >
                  <div className="w-28 sm:w-full sm:aspect-[16/10] shrink-0 overflow-hidden relative bg-[#EAEFF7] dark:bg-[#090C15]">
                    <img
                      src={DELIVERY_AVATAR_IMG}
                      alt="Pedir Delivery Catarsis"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-[#04050A]/85 via-[#04050A]/25 to-transparent" />
                    <div className="hidden sm:flex absolute bottom-3 left-4 items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#4BD5EE]">
                      <Rocket className="w-3.5 h-3.5" />
                      Envío Express
                    </div>
                  </div>
                  <div className="p-3 sm:p-5 flex flex-col justify-center space-y-1">
                    <div className="flex sm:hidden items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#0284C7] dark:text-[#4BD5EE]">
                      <Rocket className="w-3 h-3" />
                      <span>Envío Express</span>
                    </div>
                    <h2 className="font-display text-lg sm:text-2xl font-semibold text-[#090C15] dark:text-[#F8F5EE] group-hover:text-[#0284C7] dark:group-hover:text-[#4BD5EE] transition-colors">
                      Delivery
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#A9B4C7] line-clamp-2 sm:line-clamp-none">
                      Arma tu pedido y registra tus datos de entrega al confirmar.
                    </p>
                  </div>
                </button>
              </div>

              <div className="flex justify-center pt-1">
                <PWAInstallButton hero />
              </div>
            </motion.div>
          </main>

          <footer className="relative z-10 shrink-0 px-4 sm:px-6 py-2 sm:py-3 text-center text-[11px] sm:text-xs text-[#64748B] dark:text-[#8E9BB0]">
            Catarsis Resto · Bar — Festival de Pastas & Coctelería
          </footer>
        </>
      ) : (
        /* Seleccion de Mesa 100% Movil-First coordinado con la paleta del Intro */
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex-1 min-h-0 flex flex-col max-w-5xl w-full mx-auto px-3.5 sm:px-6"
        >
          <div className="shrink-0 pb-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setStep('mode')}
                className="inline-flex items-center gap-1.5 min-h-[40px] pr-3 text-xs sm:text-sm font-semibold text-[#0284C7] dark:text-[#4BD5EE] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver
              </button>

              {securityConfig.requireTableVerification && (
                <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#0284C7] dark:text-[#4BD5EE]">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Verificación QR activa</span>
                </div>
              )}
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#090C15] dark:text-[#FFE81F] [text-wrap:balance]">
                ¿En qué mesa estás?
              </h1>
              <p className="text-xs sm:text-sm text-[#4A5568] dark:text-[#A9B4C7] mt-0.5">
                Toca tu mesa en el plano o escanea el código QR pegado sobre ella.
              </p>
            </div>

            {/* Segmentos interactivos por zona */}
            <div
              role="tablist"
              aria-label="Zonas del salón"
              className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#EAEFF7] dark:bg-[#090C15] border border-[#090C15]/10 dark:border-white/10"
            >
              {(
                [
                  { id: 'Salón Principal', label: 'Salón' },
                  { id: 'Zona Cantina', label: 'Cantina' },
                  { id: 'Terraza', label: 'Terraza' },
                  { id: 'Todas', label: 'Todas' },
                ] as const
              ).map((z) => {
                const active = zoneFilter === z.id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setZoneFilter(z.id)}
                    className={`min-h-[40px] px-2 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap truncate transition-all ${
                      active
                        ? 'bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] shadow-sm'
                        : 'text-[#4A5568] dark:text-[#A9B4C7] hover:text-[#090C15] dark:hover:text-white'
                    }`}
                  >
                    {z.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 pb-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {visibleTables.map((mesa) => (
                <button
                  key={mesa.numero}
                  type="button"
                  onClick={() => handleTableCardClick(mesa.numero)}
                  className="group relative flex flex-col justify-between p-3.5 sm:p-4 min-h-[136px] rounded-2xl bg-white/95 dark:bg-[#0E1320]/95 border border-[#090C15]/12 dark:border-white/12 hover:border-[#0284C7] dark:hover:border-[#FFE81F] active:scale-[0.98] shadow-sm hover:shadow-md text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4BD5EE]"
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="font-display text-base sm:text-lg font-semibold text-[#090C15] dark:text-[#F8F5EE] group-hover:text-[#0284C7] dark:group-hover:text-[#FFE81F] tabular-nums">
                      Mesa {mesa.numero}
                    </span>
                    {securityConfig.requireTableVerification ? (
                      <Lock
                        aria-hidden="true"
                        className="w-3.5 h-3.5 text-[#9A7400] dark:text-[#FFE81F] shrink-0 opacity-85"
                      />
                    ) : (
                      <ChevronRight
                        aria-hidden="true"
                        className="w-4 h-4 text-[#64748B] dark:text-[#4BD5EE] group-hover:translate-x-0.5 transition-transform shrink-0"
                      />
                    )}
                  </div>

                  <div className="my-1.5">
                    <DinerTableIllustration mesa={mesa} />
                  </div>

                  <div className="w-full pt-1.5 border-t border-[#090C15]/8 dark:border-white/10 flex items-center justify-between gap-1 text-[11px] text-[#4A5568] dark:text-[#A9B4C7]">
                    <span className="truncate">{mesa.ambiente}</span>
                    <span className="font-mono tabular-nums shrink-0 text-[#0284C7] dark:text-[#4BD5EE]">
                      {mesa.capacidad}p
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="shrink-0 pt-2 pb-2.5 border-t border-[#090C15]/10 dark:border-white/10 bg-[#F4F6FA]/92 dark:bg-[#04050A]/92 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPendingVerifyMesa(null);
                  setScannerOpen(true);
                }}
                className="flex-1 min-h-[48px] px-3.5 py-2.5 rounded-xl bg-[#090C15] dark:bg-[#FFE81F] text-[#FFE81F] dark:text-[#04050A] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition-transform whitespace-nowrap"
              >
                <QrCode className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                <span>Escanear QR de Mesa</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPendingVerifyMesa(visibleTables[0]?.numero || '1');
                  setScannerOpen(true);
                }}
                className="min-h-[48px] px-3 sm:px-4 py-2.5 rounded-xl border border-[#090C15]/15 dark:border-[#4BD5EE]/35 bg-white dark:bg-[#0E1320] text-[#090C15] dark:text-[#4BD5EE] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#EAEFF7] dark:hover:bg-[#151D30] transition-colors whitespace-nowrap shrink-0"
              >
                <KeyRound className="w-4 h-4 text-[#0284C7] dark:text-[#4BD5EE] shrink-0" />
                <span className="sm:hidden">Código</span>
                <span className="hidden sm:inline">Tengo código de mesa</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}

      <QrTableScannerModal
        open={scannerOpen}
        venueSeed={securityConfig.venueSeed}
        initialMesa={pendingVerifyMesa}
        onClose={() => setScannerOpen(false)}
        onVerifiedTable={(verifiedMesa) => {
          setScannerOpen(false);
          onSelectSalonTable(verifiedMesa);
        }}
      />
    </div>
  );
};
