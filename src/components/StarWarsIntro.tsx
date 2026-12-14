import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { JediCorridorCanvas } from './JediCorridorCanvas';

interface StarWarsIntroProps {
  introPhotoSrc?: string;
  onFinish: () => void;
  onLogoClick: () => void;
}

export const DEFAULT_INTRO_PHOTO = '';

const CANTINA_BACKDROP_PHOTO = '/src/assets/images/cantina_entrance_backdrop_1797276196900.jpg';

interface StarParticle {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
}

export const StarWarsIntro: React.FC<StarWarsIntroProps> = ({
  introPhotoSrc,
  onFinish,
  onLogoClick,
}) => {
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const [customImgFailed, setCustomImgFailed] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const customPhoto = introPhotoSrc && introPhotoSrc.trim().length > 0 ? introPhotoSrc : '';

  useEffect(() => {
    setCustomImgFailed(false);
  }, [customPhoto]);

  // Progreso fluido de entrada (0% -> 100% en 5.8s)
  useEffect(() => {
    const start = performance.now();
    const totalMs = 5800;
    let rafId = 0;

    const updateProgress = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      progressRef.current = pct;
      setProgress(pct);
      if (elapsed >= totalMs) {
        onFinish();
        return;
      }
      rafId = window.requestAnimationFrame(updateProgress);
    };

    rafId = window.requestAnimationFrame(updateProgress);
    return () => window.cancelAnimationFrame(rafId);
  }, [onFinish]);

  // Campo estelar ligero en Canvas 2D
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const starCount = width < 640 ? 80 : 140;
    const stars: StarParticle[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.3 + Math.random() * 0.9,
      size: 0.7 + Math.random() * 1.3,
      alpha: 0.35 + Math.random() * 0.65,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const drawStars = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!reducedMotion) {
          s.x -= 0.16 * s.z;
          if (s.x < 0) {
            s.x = width;
            s.y = Math.random() * height;
          }
        }
        ctx.fillStyle =
          i % 9 === 0 ? `rgba(75, 213, 238, ${s.alpha})` : `rgba(248, 245, 238, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawStars);
      }
    };

    drawStars();
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const roundedPct = Math.round(progress);
  const statusText =
    roundedPct < 45
      ? 'Preparando la cantina...'
      : roundedPct < 88
        ? 'Encendiendo la barra...'
        : 'Listo para ordenar';

  return (
    <div className="relative h-[100dvh] max-h-[100dvh] w-full max-w-full bg-[#04050A] text-[#F7F3EC] flex flex-col justify-between overflow-hidden select-none">
      {/* Fondo cinematografico real de la cantina */}
      {!backdropFailed && (
        <motion.img
          src={CANTINA_BACKDROP_PHOTO}
          alt="Cantina Galáctica Catarsis"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          initial={{ scale: 1.07, opacity: 0.16 }}
          animate={{ scale: 1, opacity: 0.28 }}
          transition={{ duration: 5.5, ease: 'easeOut' }}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      )}

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Scrim de alto contraste para la tipografia hero */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#04050A]/82 via-[#04050A]/62 to-[#04050A]/95 pointer-events-none"
      />

      {/* Prologo galactico superior */}
      <header className="relative z-10 shrink-0 pt-[max(1.25rem,env(safe-area-inset-top))] px-5 text-center">
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="text-xs sm:text-sm tracking-[0.14em] sm:tracking-[0.22em] text-[#4BD5EE] font-medium"
        >
          Hace muy poco, en una cantina no muy lejana...
        </motion.p>
      </header>

      {/* Bloque Hero central limpio (3 clics abren acceso staff oculto) */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-5">
        <motion.button
          type="button"
          onClick={onLogoClick}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          aria-label="Catarsis Cantina"
          className="group flex flex-col items-center text-center focus:outline-none cursor-pointer"
        >
          {customPhoto && !customImgFailed && (
            <div className="mb-4 w-[clamp(5.5rem,16dvh,8rem)] h-[clamp(5.5rem,16dvh,8rem)] rounded-xl overflow-hidden border border-[#FFE81F]/55 bg-[#0A0A0F] shadow-[0_0_32px_rgba(255,232,31,0.2)]">
              <img
                src={customPhoto}
                alt="Emblema Catarsis"
                referrerPolicy="no-referrer"
                onError={() => setCustomImgFailed(true)}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="w-16 h-px bg-gradient-to-r from-transparent via-[#FFE81F]/75 to-transparent mb-3.5" />

          <h1 className="font-display text-[clamp(2.75rem,11vw,5.25rem)] leading-none font-bold text-[#FFE81F] tracking-[0.18em] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]">
            CATARSIS
          </h1>

          <p className="mt-2.5 text-xs sm:text-sm uppercase tracking-[0.24em] text-[#F4D58D]">
            Resto · Bar · Pastas &amp; Coctelería
          </p>

          <div className="w-24 h-px bg-gradient-to-r from-transparent via-[#4BD5EE]/65 to-transparent mt-3.5" />
        </motion.button>
      </main>

      {/* Corredor inferior con Jedi de cuerpo completo caminando sobre la barra de carga */}
      <footer className="relative z-10 shrink-0 px-4 sm:px-8 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col items-center">
        <div className="w-full max-w-xl space-y-2.5">
          <div className="relative w-full">
            <div className="w-full h-[128px] sm:h-[152px] -mb-3">
              <JediCorridorCanvas progressRef={progressRef} />
            </div>

            {/* Barra de carga luminosa tipo sable laser */}
            <div className="relative h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#FFFFFF] shadow-[0_0_16px_rgba(56,189,248,0.85)]"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div
              aria-hidden="true"
              className="absolute bottom-[-3px] w-4 h-4 rounded-full bg-[#38BDF8]/65 blur-[4px] pointer-events-none"
              style={{
                left: `${progress}%`,
                transform: 'translateX(-50%)',
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-2.5 text-xs font-mono text-[#D7CFC0] tabular-nums">
              <span className="text-[#4BD5EE]">{statusText}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#F7F3EC] font-semibold">{roundedPct}%</span>
            </div>

            <button
              type="button"
              onClick={onFinish}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2 text-xs font-semibold tracking-wider uppercase text-[#090B10] bg-[#FFE81F] hover:bg-[#FFF05A] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Entrar
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
