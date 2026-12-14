import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Compass, Moon, Navigation, Rocket, Sun, Utensils } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { StarWarsIntro } from './StarWarsIntro';

interface EntranceGateProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  introPhotoSrc?: string;
  showIntroInitially?: boolean;
  onSelectSalonTable: (mesaNumero: string) => void;
  onSelectDelivery: () => void;
  onLogoClick: () => void;
}

const BACKDROP_IMG = '/src/assets/images/cantina_entrance_backdrop_1797276196900.jpg';
const SALON_AVATAR_IMG = '/assets/aistudio/WhatsApp_Image_2026-12-12_at_10.59.55_AM_f3ad85bd.jpeg';
const DELIVERY_AVATAR_IMG = '/src/assets/images/avatar_delivery_helmet_1797276196972.jpg';

const MESAS_SALON = Array.from({ length: 16 }, (_, idx) => ({
  numero: String(idx + 1),
  zona: idx < 6 ? 'Salón Principal' : idx < 12 ? 'Zona Cantina' : 'Terraza',
  capacidad: idx % 3 === 0 ? 6 : 4,
}));

export function GalacticHelmetIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
      <path d="M12 3a7 7 0 0 0-7 7v4.5c0 1.4.8 2.6 2 3.2L9 19v2h6v-2l2-1.3c1.2-.6 2-1.8 2-3.2V10a7 7 0 0 0-7-7Z" />
      <path d="M7.5 11.5h9l-1 2.2H8.5l-1-2.2Z" />
      <path d="M12 13.7V19" />
    </svg>
  );
}

export const EntranceGate: React.FC<EntranceGateProps> = ({
  theme,
  onToggleTheme,
  introPhotoSrc,
  showIntroInitially = true,
  onSelectSalonTable,
  onSelectDelivery,
  onLogoClick,
}) => {
  const [introActive, setIntroActive] = useState(showIntroInitially);
  const [step, setStep] = useState<'mode' | 'table'>('mode');

  if (introActive) {
    return (
      <StarWarsIntro
        introPhotoSrc={introPhotoSrc}
        onFinish={() => setIntroActive(false)}
        onLogoClick={onLogoClick}
      />
    );
  }

  return (
    <div className="relative h-[100dvh] max-h-[100dvh] w-full max-w-full bg-[#F7F3EC] dark:bg-[#0B0A09] text-[#1A1614] dark:text-[#F7F3EC] flex flex-col justify-between overflow-hidden transition-colors duration-200 pb-[env(safe-area-inset-bottom)]">
      {/* Fondo cinematografico sutil */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <img
          src={BACKDROP_IMG}
          alt="Cantina Catarsis Resto Bar"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-15 dark:opacity-35 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F7F3EC]/90 via-[#F7F3EC]/85 to-[#F7F3EC] dark:from-[#0B0A09]/85 dark:via-[#0B0A09]/70 dark:to-[#0B0A09]" />
      </div>

      {/* Header compacto */}
      <header className="relative z-10 shrink-0 px-4 sm:px-6 pt-[max(0.65rem,env(safe-area-inset-top))] pb-2 sm:py-4 max-w-6xl w-full mx-auto flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2 sm:gap-3 text-left focus:outline-none select-none min-h-[40px] shrink-0"
        >
          <GalacticHelmetIcon className="w-6 h-6 sm:w-7 sm:h-7 text-[#8B6225] dark:text-[#D4A85E] shrink-0" />
          <span className="font-display text-lg sm:text-2xl font-semibold tracking-wider text-[#1A1614] dark:text-[#F7F3EC] whitespace-nowrap">
            CATARSIS
          </span>
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={() => setIntroActive(true)}
            className="min-h-[38px] px-2.5 sm:px-3 py-1 text-xs font-medium text-[#574E45] dark:text-[#D7CFC0] border border-[#1A1614]/15 dark:border-white/15 rounded-md hover:border-[#8B6225] dark:hover:border-[#D4A85E] transition-colors whitespace-nowrap shrink-0"
          >
            <span className="sm:hidden">Intro</span>
            <span className="hidden sm:inline">Ver Intro</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] min-w-[38px] px-2.5 sm:px-3 py-1 text-xs font-medium bg-white/80 dark:bg-white/10 text-[#1A1614] dark:text-[#F7F3EC] border border-[#1A1614]/15 dark:border-white/15 rounded-md hover:bg-white dark:hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#D4A85E] shrink-0" />
            ) : (
              <Moon className="w-4 h-4 text-[#8B6225] shrink-0" />
            )}
            <span className="hidden sm:inline">
              {theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}
            </span>
          </button>
        </div>
      </header>

      {/* Selector 100% ajustado a una sola pantalla sin scroll */}
      <main className="relative z-10 flex-1 min-h-0 flex items-center justify-center px-4 sm:px-6 py-2 sm:py-4">
        {step === 'mode' ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-4xl space-y-4 sm:space-y-8 text-center"
          >
            <div className="space-y-1.5 sm:space-y-2.5">
              <p className="text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#8B6225] dark:text-[#D4A85E] font-semibold">
                Catarsis Resto · Bar
              </p>
              <h1 className="font-display text-[clamp(1.6rem,6vw,3rem)] leading-tight font-semibold tracking-tight text-[#1A1614] dark:text-[#F7F3EC] [text-wrap:balance]">
                ¿Cómo deseas ordenar hoy?
              </h1>
              <p className="hidden sm:block text-sm sm:text-base text-[#574E45] dark:text-[#D7CFC0] max-w-xl mx-auto">
                Elige si estás disfrutando en nuestro salón o si enviamos tu pedido directo a tu domicilio.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-8 max-w-3xl mx-auto">
              {/* Perfil 1: En Salon (horizontal compacto en movil, vertical en escritorio) */}
              <button
                type="button"
                onClick={() => setStep('table')}
                className="group flex flex-row sm:flex-col items-stretch text-left bg-[#FFFDF9] dark:bg-[#161311]/95 border-2 border-[#1A1614]/15 dark:border-white/15 hover:border-[#8B6225] dark:hover:border-[#D4A85E] rounded-2xl overflow-hidden transition-all duration-200 sm:hover:-translate-y-1 shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A85E] min-h-[124px] sm:min-h-0"
              >
                <div className="w-32 sm:w-full sm:aspect-[4/3] shrink-0 overflow-hidden relative bg-[#EAE3D5] dark:bg-[#1E1A17]">
                  <img
                    src={SALON_AVATAR_IMG}
                    alt="Pedir en Salón Catarsis con cascos galácticos"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="hidden sm:flex absolute bottom-3 left-4 items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D4A85E]">
                    <Utensils className="w-3.5 h-3.5" />
                    Experiencia en Mesa
                  </div>
                </div>
                <div className="p-3.5 sm:p-6 flex flex-col justify-center space-y-1">
                  <div className="flex sm:hidden items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#8B6225] dark:text-[#D4A85E]">
                    <Utensils className="w-3 h-3" />
                    <span>En Mesa</span>
                  </div>
                  <h2 className="font-display text-lg sm:text-2xl font-semibold text-[#1A1614] dark:text-[#F7F3EC] group-hover:text-[#8B6225] dark:group-hover:text-[#D4A85E] transition-colors">
                    En Salón
                  </h2>
                  <p className="text-xs sm:text-sm text-[#574E45] dark:text-[#BFB6A7] line-clamp-2 sm:line-clamp-none">
                    Elige tu mesa y ordena tus pastas y cocteles directo a cocina y barra.
                  </p>
                </div>
              </button>

              {/* Perfil 2: Delivery */}
              <button
                type="button"
                onClick={onSelectDelivery}
                className="group flex flex-row sm:flex-col items-stretch text-left bg-[#FFFDF9] dark:bg-[#161311]/95 border-2 border-[#1A1614]/15 dark:border-white/15 hover:border-[#8B6225] dark:hover:border-[#D4A85E] rounded-2xl overflow-hidden transition-all duration-200 sm:hover:-translate-y-1 shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A85E] min-h-[124px] sm:min-h-0"
              >
                <div className="w-32 sm:w-full sm:aspect-[4/3] shrink-0 overflow-hidden relative bg-[#EAE3D5] dark:bg-[#1E1A17]">
                  <img
                    src={DELIVERY_AVATAR_IMG}
                    alt="Pedir Delivery Catarsis"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="hidden sm:flex absolute bottom-3 left-4 items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D4A85E]">
                    <Rocket className="w-3.5 h-3.5" />
                    Envío Express
                  </div>
                </div>
                <div className="p-3.5 sm:p-6 flex flex-col justify-center space-y-1">
                  <div className="flex sm:hidden items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#8B6225] dark:text-[#D4A85E]">
                    <Rocket className="w-3 h-3" />
                    <span>Envío Express</span>
                  </div>
                  <h2 className="font-display text-lg sm:text-2xl font-semibold text-[#1A1614] dark:text-[#F7F3EC] group-hover:text-[#8B6225] dark:group-hover:text-[#D4A85E] transition-colors">
                    Delivery
                  </h2>
                  <p className="text-xs sm:text-sm text-[#574E45] dark:text-[#BFB6A7] line-clamp-2 sm:line-clamp-none">
                    Arma tu pedido y registra tus datos de entrega al confirmar.
                  </p>
                </div>
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="w-full max-w-4xl bg-[#FFFDF9] dark:bg-[#161311]/95 border border-[#1A1614]/15 dark:border-white/15 rounded-2xl p-4 sm:p-7 space-y-4 sm:space-y-5 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1A1614]/10 dark:border-white/10 pb-3 sm:pb-4">
              <div>
                <button
                  type="button"
                  onClick={() => setStep('mode')}
                  className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-semibold text-[#8B6225] dark:text-[#D4A85E] hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Volver
                </button>
                <h2 className="font-display text-xl sm:text-3xl font-semibold text-[#1A1614] dark:text-[#F7F3EC]">
                  Selecciona tu Mesa en Salón
                </h2>
              </div>
              <div className="hidden sm:flex items-center gap-2 text-xs text-[#574E45] dark:text-[#D7CFC0]">
                <Compass className="w-4 h-4 text-[#8B6225] dark:text-[#D4A85E]" />
                <span>Salón Catarsis · 16 Mesas</span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
              {MESAS_SALON.map((mesa) => (
                <button
                  key={mesa.numero}
                  type="button"
                  onClick={() => onSelectSalonTable(mesa.numero)}
                  className="group p-2 sm:p-4 min-h-[58px] sm:min-h-[82px] rounded-xl bg-[#F7F3EC] dark:bg-white/5 border border-[#1A1614]/15 dark:border-white/15 hover:border-[#8B6225] dark:hover:border-[#D4A85E] hover:bg-[#EFE8DA] dark:hover:bg-[#C89B54]/15 text-center sm:text-left transition-all duration-150 flex flex-col justify-center"
                >
                  <div className="flex items-center justify-center sm:justify-between gap-1">
                    <span className="font-display text-sm sm:text-xl font-semibold text-[#1A1614] dark:text-[#F7F3EC] group-hover:text-[#8B6225] dark:group-hover:text-[#D4A85E] tabular-nums">
                      <span className="sm:hidden">M{mesa.numero}</span>
                      <span className="hidden sm:inline">Mesa {mesa.numero}</span>
                    </span>
                    <Navigation className="hidden sm:block w-3.5 h-3.5 text-[#7D7368] dark:text-[#ACA395] group-hover:text-[#8B6225] dark:group-hover:text-[#D4A85E] shrink-0" />
                  </div>
                  <p className="mt-0.5 text-[10px] sm:text-xs text-[#574E45] dark:text-[#ACA395] truncate">
                    {mesa.zona}
                  </p>
                  <p className="hidden sm:block mt-0.5 text-[11px] text-[#7D7368] dark:text-[#8E8578] tabular-nums">
                    {mesa.capacidad} personas
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="relative z-10 shrink-0 px-4 sm:px-6 py-2.5 sm:py-3.5 text-center text-[11px] sm:text-xs text-[#7D7368] dark:text-[#8E8578]">
        Catarsis Resto · Bar — Festival de Pastas & Coctelería
      </footer>
    </div>
  );
};
