import React, { useEffect, useRef } from 'react';

interface JediCorridorCanvasProps {
  progressRef: React.MutableRefObject<number>;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

// Cinematica inversa de 2 huesos (cadera -> rodilla -> tobillo) sin deslizamiento
function solveTwoBoneIK(
  hipX: number,
  hipY: number,
  footX: number,
  footY: number,
  len1: number,
  len2: number,
  bendForward: number
): { kneeX: number; kneeY: number; ankleX: number; ankleY: number } {
  const dx = footX - hipX;
  const dy = footY - hipY;
  const maxReach = (len1 + len2) * 0.992;
  const minReach = Math.abs(len1 - len2) + 0.5;
  const dist = Math.max(minReach, Math.min(maxReach, Math.hypot(dx, dy)));

  const baseAngle = Math.atan2(dy, dx);
  const cosAngle = (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist);
  const clampedCos = Math.max(-1, Math.min(1, cosAngle));
  const bendAngle = Math.acos(clampedCos);

  const thighAngle = baseAngle - bendForward * bendAngle;
  const kneeX = hipX + Math.cos(thighAngle) * len1;
  const kneeY = hipY + Math.sin(thighAngle) * len1;

  const ankleX = hipX + (dx / (Math.hypot(dx, dy) || 1)) * dist;
  const ankleY = hipY + (dy / (Math.hypot(dx, dy) || 1)) * dist;

  return { kneeX, kneeY, ankleX, ankleY };
}

export const JediCorridorCanvas: React.FC<JediCorridorCanvasProps> = ({ progressRef }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || 520;
      height = rect.height || 148;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const embers: Ember[] = Array.from({ length: 26 }, () => ({
      x: Math.random() * 600,
      y: Math.random() * 140,
      vx: -0.25 - Math.random() * 0.45,
      vy: -0.15 - Math.random() * 0.35,
      size: 0.8 + Math.random() * 1.6,
      alpha: 0.2 + Math.random() * 0.55,
    }));

    const startTime = performance.now();
    let rafId = 0;

    const drawJediFigure = (
      x: number,
      floorY: number,
      scale: number,
      phase: number,
      timeSec: number,
      isReflection: boolean
    ) => {
      ctx.save();
      ctx.translate(x, floorY);
      if (isReflection) {
        ctx.scale(1, -0.32);
        ctx.globalAlpha = 0.28;
      }

      const bodyH = 104 * scale;
      const thighLen = 23 * scale;
      const shinLen = 22 * scale;
      const strideRadiusX = 16 * scale;
      const stepLiftY = 7.5 * scale;

      const bob = Math.abs(Math.cos(phase)) * -3.2 * scale;
      const hipX = -1 * scale;
      const hipY = -43 * scale + bob;
      const torsoLean = 2.8 * scale;
      const shoulderX = hipX + torsoLean;
      const shoulderY = hipY - 31 * scale;
      const headX = shoulderX + 2.2 * scale;
      const headY = shoulderY - 12 * scale;

      // Posicion realista de pies (arco eliptico en contacto con el suelo)
      const calcFoot = (p: number) => {
        const s = Math.sin(p);
        const c = Math.cos(p);
        const fx = s * strideRadiusX;
        const fy = c > 0 ? 0 : c * stepLiftY;
        const toePitch = c > 0 ? 0 : -s * 0.24;
        return { fx, fy, toePitch };
      };

      const backFootTarget = calcFoot(phase + Math.PI);
      const frontFootTarget = calcFoot(phase);

      const backIK = solveTwoBoneIK(
        hipX - 2 * scale,
        hipY,
        backFootTarget.fx - 2 * scale,
        backFootTarget.fy - 3 * scale,
        thighLen,
        shinLen,
        1
      );
      const frontIK = solveTwoBoneIK(
        hipX + 1.5 * scale,
        hipY,
        frontFootTarget.fx + 1.5 * scale,
        frontFootTarget.fy - 3 * scale,
        thighLen,
        shinLen,
        1
      );

      const drawLeg = (
        hx: number,
        hy: number,
        ik: ReturnType<typeof solveTwoBoneIK>,
        toePitch: number,
        isFront: boolean
      ) => {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Muslo cubierto por pantalon oscuro
        ctx.strokeStyle = isFront ? '#13161E' : '#0B0D13';
        ctx.lineWidth = 9.5 * scale;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(ik.kneeX, ik.kneeY);
        ctx.stroke();

        // Pantorrilla y bota alta Jedi
        ctx.strokeStyle = isFront ? '#191D28' : '#0E1118';
        ctx.lineWidth = 7.5 * scale;
        ctx.beginPath();
        ctx.moveTo(ik.kneeX, ik.kneeY);
        ctx.lineTo(ik.ankleX, ik.ankleY);
        ctx.stroke();

        // Bota con puntera hacia adelante
        ctx.save();
        ctx.translate(ik.ankleX, ik.ankleY);
        ctx.rotate(toePitch);
        ctx.fillStyle = isFront ? '#12151E' : '#0A0C12';
        ctx.beginPath();
        ctx.moveTo(-4 * scale, -2 * scale);
        ctx.lineTo(9.5 * scale, 0.5 * scale);
        ctx.lineTo(10.5 * scale, 3.2 * scale);
        ctx.lineTo(-4.5 * scale, 3.2 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Borde sutil de luz azul del sable sobre la pierna delantera
        if (isFront && !isReflection) {
          ctx.strokeStyle = 'rgba(75, 213, 238, 0.45)';
          ctx.lineWidth = 1.2 * scale;
          ctx.beginPath();
          ctx.moveTo(ik.kneeX + 3.2 * scale, ik.kneeY);
          ctx.lineTo(ik.ankleX + 2.8 * scale, ik.ankleY);
          ctx.stroke();
        }
        ctx.restore();
      };

      // 1. Capa Jedi larga con ondas dinamicas detras
      const wave1 = Math.sin(timeSec * 4.4) * 4.5 * scale;
      const wave2 = Math.sin(timeSec * 4.4 - 1.4) * 7 * scale;
      ctx.fillStyle = '#0A0B10';
      ctx.beginPath();
      ctx.moveTo(shoulderX - 5 * scale, shoulderY - 3 * scale);
      ctx.bezierCurveTo(
        shoulderX - 18 * scale,
        shoulderY + 20 * scale,
        hipX - 24 * scale + wave1,
        hipY + 12 * scale,
        hipX - 30 * scale + wave2,
        -4 * scale
      );
      ctx.lineTo(hipX - 7 * scale + wave1 * 0.4, -5 * scale);
      ctx.quadraticCurveTo(hipX - 4 * scale, hipY + 10 * scale, shoulderX + 2 * scale, shoulderY + 6 * scale);
      ctx.closePath();
      ctx.fill();

      // 2. Pierna trasera
      drawLeg(hipX - 2 * scale, hipY, backIK, backFootTarget.toePitch, false);

      // 3. Faldon trasero de tunica
      ctx.fillStyle = '#11141C';
      ctx.beginPath();
      ctx.moveTo(hipX - 9 * scale, hipY - 3 * scale);
      ctx.lineTo(hipX + 7 * scale, hipY - 2 * scale);
      ctx.lineTo(hipX + 10 * scale + backFootTarget.fx * 0.25, hipY + 23 * scale);
      ctx.lineTo(hipX - 14 * scale + wave1 * 0.35, hipY + 24 * scale);
      ctx.closePath();
      ctx.fill();

      // 4. Pierna delantera
      drawLeg(hipX + 1.5 * scale, hipY, frontIK, frontFootTarget.toePitch, true);

      // 5. Brazo trasero balanceandose
      const backArmSwing = Math.sin(phase) * 0.36;
      ctx.save();
      ctx.translate(shoulderX - 3 * scale, shoulderY + 3 * scale);
      ctx.rotate(backArmSwing);
      ctx.strokeStyle = '#0D0F16';
      ctx.lineWidth = 7 * scale;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-3 * scale, 16 * scale);
      ctx.lineTo(1 * scale, 29 * scale);
      ctx.stroke();
      ctx.restore();

      // 6. Torso con tunica y cinturon
      ctx.fillStyle = '#141720';
      ctx.beginPath();
      ctx.moveTo(shoulderX - 9 * scale, shoulderY);
      ctx.lineTo(shoulderX + 8.5 * scale, shoulderY + 1 * scale);
      ctx.lineTo(hipX + 8.5 * scale, hipY + 2 * scale);
      ctx.lineTo(hipX - 9 * scale, hipY + 2 * scale);
      ctx.closePath();
      ctx.fill();

      // Faldon frontal en movimiento
      ctx.fillStyle = '#161A24';
      ctx.beginPath();
      ctx.moveTo(hipX - 6 * scale, hipY);
      ctx.lineTo(hipX + 8 * scale, hipY);
      ctx.lineTo(hipX + 12 * scale + frontFootTarget.fx * 0.35, hipY + 22 * scale);
      ctx.lineTo(hipX - 8 * scale, hipY + 21 * scale);
      ctx.closePath();
      ctx.fill();

      // 7. Capucha y perfil dramatico iluminado al contraluz (sin ojos de caricatura)
      ctx.fillStyle = '#0B0D13';
      ctx.beginPath();
      ctx.moveTo(shoulderX - 8 * scale, shoulderY + 3 * scale);
      ctx.bezierCurveTo(
        headX - 15 * scale,
        headY + 6 * scale,
        headX - 13 * scale,
        headY - 14 * scale,
        headX + 1 * scale,
        headY - 14 * scale
      );
      ctx.bezierCurveTo(
        headX + 12 * scale,
        headY - 13 * scale,
        headX + 13 * scale,
        headY - 2 * scale,
        headX + 9 * scale,
        headY + 8 * scale
      );
      ctx.lineTo(shoulderX + 6 * scale, shoulderY + 4 * scale);
      ctx.closePath();
      ctx.fill();

      // Sutil perfil mandibular/nariz en sombra profunda iluminado por el sable
      if (!isReflection) {
        ctx.strokeStyle = 'rgba(75, 213, 238, 0.72)';
        ctx.lineWidth = 1.4 * scale;
        ctx.beginPath();
        ctx.moveTo(headX + 4 * scale, headY - 11.5 * scale);
        ctx.quadraticCurveTo(headX + 11 * scale, headY - 5 * scale, headX + 8.5 * scale, headY + 5 * scale);
        ctx.stroke();
      }

      // 8. Brazo delantero empuñando sable laser estilo corredor Mandalorian
      const saberArmSwing = Math.sin(phase) * 0.14;
      const elbowX = shoulderX + 6 * scale;
      const elbowY = shoulderY + 16 * scale + saberArmSwing * 10 * scale;
      const handX = elbowX + 11 * scale;
      const handY = elbowY + 7 * scale;

      ctx.strokeStyle = '#181C26';
      ctx.lineCap = 'round';
      ctx.lineWidth = 7.5 * scale;
      ctx.beginPath();
      ctx.moveTo(shoulderX + 4 * scale, shoulderY + 4 * scale);
      ctx.lineTo(elbowX, elbowY);
      ctx.lineTo(handX, handY);
      ctx.stroke();

      // Empuñadura metalica
      const saberAngle = -0.32 + Math.sin(phase) * 0.04;
      const hiltLen = 11 * scale;
      const bladeLen = 46 * scale;
      const emitterX = handX + Math.cos(saberAngle) * hiltLen;
      const emitterY = handY + Math.sin(saberAngle) * hiltLen;
      const tipX = emitterX + Math.cos(saberAngle) * bladeLen;
      const tipY = emitterY + Math.sin(saberAngle) * bladeLen;

      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 3.2 * scale;
      ctx.beginPath();
      ctx.moveTo(handX - Math.cos(saberAngle) * 3 * scale, handY - Math.sin(saberAngle) * 3 * scale);
      ctx.lineTo(emitterX, emitterY);
      ctx.stroke();

      // Iluminacion volumetrica del sable (halo + plasma + nucleo blanco)
      if (!isReflection) {
        const midBladeX = (emitterX + tipX) * 0.5;
        const midBladeY = (emitterY + tipY) * 0.5;
        const glowRadius = 56 * scale;
        const auraGrad = ctx.createRadialGradient(
          midBladeX,
          midBladeY,
          2,
          midBladeX,
          midBladeY,
          glowRadius
        );
        auraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
        auraGrad.addColorStop(0.45, 'rgba(14, 165, 233, 0.14)');
        auraGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(midBladeX, midBladeY, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Contraluz dorado/azul en la silueta de capa y hombro
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
        ctx.lineWidth = 1.4 * scale;
        ctx.beginPath();
        ctx.moveTo(shoulderX + 6 * scale, shoulderY + 2 * scale);
        ctx.lineTo(elbowX + 2 * scale, elbowY);
        ctx.lineTo(handX + 2 * scale, handY);
        ctx.stroke();
      }

      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 10 * scale;
      ctx.beginPath();
      ctx.moveTo(emitterX, emitterY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.lineWidth = 4.8 * scale;
      ctx.beginPath();
      ctx.moveTo(emitterX, emitterY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.1 * scale;
      ctx.beginPath();
      ctx.moveTo(emitterX, emitterY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.restore();

      // Contacto luminoso sutil bajo los pies
      if (!isReflection) {
        const footGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 32 * scale);
        footGlow.addColorStop(0, 'rgba(56, 189, 248, 0.48)');
        footGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = footGlow;
        ctx.beginPath();
        ctx.ellipse(0, 0, 32 * scale, 6 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      void bodyH;
      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const timeSec = (now - startTime) * 0.001;
      const pct = Math.max(0, Math.min(1, progressRef.current / 100));

      ctx.clearRect(0, 0, width, height);

      const padX = Math.max(32, width * 0.07);
      const walkX = padX + (width - padX * 2) * pct;
      const floorY = height - 18;
      const scale = Math.min(1.08, Math.max(0.76, height / 138));

      // Fase de caminata acoplada al avance horizontal (cero patinaje)
      const stridePhase = reducedMotion ? 0.4 : walkX * 0.085;

      // Chispas atmosfericas en la luz del sable
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        if (!reducedMotion) {
          e.x += e.vx;
          e.y += e.vy;
          if (e.x < 0 || e.y < 0) {
            e.x = walkX + (Math.random() - 0.3) * 80;
            e.y = floorY - Math.random() * 75;
          }
        }
        const distToJedi = Math.abs(e.x - walkX);
        const vis = Math.max(0, 1 - distToJedi / 130);
        if (vis > 0.05) {
          ctx.fillStyle = `rgba(125, 211, 252, ${e.alpha * vis})`;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Reflejo invertido sobre la pista metalica
      drawJediFigure(walkX, floorY + 2, scale, stridePhase, timeSec, true);

      // Figura Jedi principal
      drawJediFigure(walkX, floorY, scale, stridePhase, timeSec, false);

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [progressRef]);

  return <canvas ref={canvasRef} className="w-full h-full pointer-events-none block" aria-hidden="true" />;
};
