import React, { useRef, useEffect, useState } from 'react';
import { AircraftDesign } from '../../types/game';
import { Eye, Layers, RotateCcw, Sparkles } from 'lucide-react';

interface AircraftCadViewerProps {
  design: Partial<AircraftDesign>;
  onChangeLivery?: (primary: string, secondary: string) => void;
}

export const AircraftCadViewer: React.FC<AircraftCadViewerProps> = ({ design }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [viewMode, setViewMode] = useState<'top' | 'side' | 'isometric'>('isometric');
  const [showWireframe, setShowWireframe] = useState<boolean>(false);
  const [rotationAngle, setRotationAngle] = useState<number>(35);
  const [isRotating, setIsRotating] = useState<boolean>(true);

  // Extract dimensions
  const length = design.fuselageLength || 36;
  const diameter = design.fuselageDiameter || 3.8;
  const wingspan = design.wingspan || 34;
  const sweep = design.sweepAngle || 26;
  const winglet = design.wingletType || 'none';
  const engineType = design.engineType || 'turbofan_high';
  const engineCount = design.engineCount || 2;
  const enginePos = design.enginePosition || 'underwing';
  const tailType = design.tailType || 'conventional';
  const colorPrimary = design.liveryColorPrimary || '#0284c7';
  const colorSecondary = design.liveryColorSecondary || '#ffffff';

  // Animation loop for rotation & turbine fan spin
  useEffect(() => {
    let animId: number;
    let fanAngle = 0;

    const render = () => {
      fanAngle += 0.15;
      if (isRotating && viewMode === 'isometric') {
        setRotationAngle((prev) => (prev + 0.3) % 360);
      }

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;

      // Clear & Background Blueprint Grid
      ctx.fillStyle = '#0f172a'; // Deep aerospace navy
      ctx.fillRect(0, 0, width, height);

      // Blueprint subtle grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      const gridSize = 25;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Compass / Scale indicator in corner
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(20, height - 35, 100, 15);
      ctx.fillStyle = '#64748b';
      ctx.font = '10px monospace';
      ctx.fillText('SCALE: 10m', 24, height - 23);

      const scale = Math.min(width, height) / (Math.max(length, wingspan) * 1.5);

      if (viewMode === 'top') {
        drawTopView(ctx, cx, cy, scale, fanAngle);
      } else if (viewMode === 'side') {
        drawSideView(ctx, cx, cy, scale, fanAngle);
      } else {
        drawIsometricView(ctx, cx, cy, scale, rotationAngle, fanAngle);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [viewMode, isRotating, rotationAngle, length, diameter, wingspan, sweep, winglet, engineType, engineCount, enginePos, tailType, colorPrimary, colorSecondary, showWireframe]);

  // Top View Drawing Function
  const drawTopView = (ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, fanAngle: number) => {
    ctx.save();
    ctx.translate(cx, cy);

    const sLength = length * scale;
    const sDiam = diameter * scale;
    const sSpan = wingspan * scale;
    const sweepRad = (sweep * Math.PI) / 180;

    // 1. Wings
    const wingChordRoot = sLength * 0.22;
    const wingChordTip = wingChordRoot * 0.35;
    const wingAttachY = sLength * 0.05; // slightly forward of center

    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = showWireframe ? '#38bdf8' : '#475569';
    ctx.lineWidth = 2;

    // Right Wing
    ctx.beginPath();
    ctx.moveTo(sDiam * 0.45, wingAttachY - wingChordRoot * 0.5);
    const tipXRight = sSpan * 0.5;
    const tipYRight = wingAttachY - wingChordRoot * 0.5 + Math.tan(sweepRad) * (sSpan * 0.5);
    ctx.lineTo(tipXRight, tipYRight);
    ctx.lineTo(tipXRight, tipYRight + wingChordTip);
    ctx.lineTo(sDiam * 0.45, wingAttachY + wingChordRoot * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Left Wing
    ctx.beginPath();
    ctx.moveTo(-sDiam * 0.45, wingAttachY - wingChordRoot * 0.5);
    const tipXLeft = -sSpan * 0.5;
    const tipYLeft = wingAttachY - wingChordRoot * 0.5 + Math.tan(sweepRad) * (sSpan * 0.5);
    ctx.lineTo(tipXLeft, tipYLeft);
    ctx.lineTo(tipXLeft, tipYLeft + wingChordTip);
    ctx.lineTo(-sDiam * 0.45, wingAttachY + wingChordRoot * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Winglets
    if (winglet !== 'none') {
      ctx.fillStyle = colorPrimary;
      ctx.fillRect(tipXRight - 2, tipYRight, 5, wingChordTip);
      ctx.fillRect(tipXLeft - 3, tipYLeft, 5, wingChordTip);
    }

    // 2. Horizontal Stabilizers (Tail Wings)
    const tailSpan = sSpan * 0.38;
    const tailRoot = sLength * 0.12;
    const tailTip = tailRoot * 0.4;
    const tailY = sLength * 0.42;

    ctx.fillStyle = '#94a3b8';
    // Right Tailplane
    ctx.beginPath();
    ctx.moveTo(sDiam * 0.2, tailY);
    ctx.lineTo(tailSpan * 0.5, tailY + Math.tan(sweepRad) * (tailSpan * 0.5));
    ctx.lineTo(tailSpan * 0.5, tailY + Math.tan(sweepRad) * (tailSpan * 0.5) + tailTip);
    ctx.lineTo(sDiam * 0.2, tailY + tailRoot);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Left Tailplane
    ctx.beginPath();
    ctx.moveTo(-sDiam * 0.2, tailY);
    ctx.lineTo(-tailSpan * 0.5, tailY + Math.tan(sweepRad) * (tailSpan * 0.5));
    ctx.lineTo(-tailSpan * 0.5, tailY + Math.tan(sweepRad) * (tailSpan * 0.5) + tailTip);
    ctx.lineTo(-sDiam * 0.2, tailY + tailRoot);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Engines
    const engineLen = sLength * 0.14;
    const engineWidth = sDiam * 0.45;
    const drawEngine = (ex: number, ey: number) => {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#64748b';
      ctx.beginPath();
      ctx.roundRect(ex - engineWidth / 2, ey - engineLen / 2, engineWidth, engineLen, 6);
      ctx.fill();
      ctx.stroke();

      // Intake spinner
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ex, ey - engineLen / 2 + 4, engineWidth * 0.35, 0, Math.PI * 2);
      ctx.fill();
      // Fan blades
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1;
      for (let b = 0; b < 6; b++) {
        const bAng = fanAngle + (b * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(ex, ey - engineLen / 2 + 4);
        ctx.lineTo(ex + Math.cos(bAng) * (engineWidth * 0.3), ey - engineLen / 2 + 4 + Math.sin(bAng) * (engineWidth * 0.3));
        ctx.stroke();
      }
    };

    if (enginePos === 'underwing' || enginePos === 'wing_turboprop') {
      const engX = sSpan * 0.24;
      const engY = wingAttachY + Math.tan(sweepRad) * engX - 5;
      drawEngine(engX, engY);
      drawEngine(-engX, engY);
      if (engineCount === 4) {
        const engX2 = sSpan * 0.38;
        const engY2 = wingAttachY + Math.tan(sweepRad) * engX2 - 5;
        drawEngine(engX2, engY2);
        drawEngine(-engX2, engY2);
      }
    } else {
      // Rear fuselage engines
      const engY = sLength * 0.35;
      drawEngine(sDiam * 0.65, engY);
      drawEngine(-sDiam * 0.65, engY);
    }

    // 4. Fuselage Main Body
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = showWireframe ? '#38bdf8' : '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    // Nose cone
    ctx.moveTo(0, -sLength * 0.5);
    ctx.bezierCurveTo(sDiam * 0.5, -sLength * 0.45, sDiam * 0.5, -sLength * 0.3, sDiam * 0.5, 0);
    // Body to tail taper
    ctx.lineTo(sDiam * 0.5, sLength * 0.35);
    ctx.bezierCurveTo(sDiam * 0.45, sLength * 0.45, sDiam * 0.15, sLength * 0.49, 0, sLength * 0.5);
    ctx.bezierCurveTo(-sDiam * 0.15, sLength * 0.49, -sDiam * 0.45, sLength * 0.45, -sDiam * 0.5, sLength * 0.35);
    ctx.lineTo(-sDiam * 0.5, 0);
    ctx.bezierCurveTo(-sDiam * 0.5, -sLength * 0.3, -sDiam * 0.5, -sLength * 0.45, 0, -sLength * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Livery Stripe on Fuselage
    ctx.fillStyle = colorPrimary;
    ctx.beginPath();
    ctx.ellipse(0, -sLength * 0.1, sDiam * 0.35, sLength * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cockpit Windows
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(0, -sLength * 0.42, sDiam * 0.25, Math.PI * 1.1, Math.PI * 1.9);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0369a1';
    ctx.stroke();

    // Cabin Windows rows
    ctx.fillStyle = '#0369a1';
    const numWindows = Math.min(24, Math.floor(length * 0.6));
    const winSpacing = (sLength * 0.55) / numWindows;
    for (let w = 0; w < numWindows; w++) {
      const winY = -sLength * 0.25 + w * winSpacing;
      ctx.fillRect(sDiam * 0.42, winY, 2, 3);
      ctx.fillRect(-sDiam * 0.42 - 2, winY, 2, 3);
    }

    ctx.restore();
  };

  // Side View Drawing Function
  const drawSideView = (ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, fanAngle: number) => {
    ctx.save();
    ctx.translate(cx, cy);

    const sLength = length * scale;
    const sDiam = diameter * scale;
    const sSpan = wingspan * scale;

    // 1. Vertical Stabilizer (Fin)
    const finHeight = sSpan * 0.25;
    const finRoot = sLength * 0.2;
    const finTip = finRoot * 0.35;
    const finX = sLength * 0.35;

    ctx.fillStyle = colorPrimary;
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(finX, -sDiam * 0.4);
    ctx.lineTo(finX + finRoot * 0.4, -sDiam * 0.4 - finHeight);
    ctx.lineTo(finX + finRoot * 0.4 + finTip, -sDiam * 0.4 - finHeight);
    ctx.lineTo(finX + finRoot, -sDiam * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tail Logo Circle
    ctx.fillStyle = colorSecondary;
    ctx.beginPath();
    ctx.arc(finX + finRoot * 0.45, -sDiam * 0.4 - finHeight * 0.5, finHeight * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // T-Tail horizontal wing on top
    if (tailType === 't_tail') {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(finX + finRoot * 0.3, -sDiam * 0.4 - finHeight - 3, finTip * 1.4, 6);
    }

    // 2. Fuselage Side
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = showWireframe ? '#38bdf8' : '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    // Nose tip
    ctx.moveTo(-sLength * 0.5, 0);
    ctx.bezierCurveTo(-sLength * 0.45, -sDiam * 0.5, -sLength * 0.3, -sDiam * 0.5, 0, -sDiam * 0.5);
    ctx.lineTo(sLength * 0.35, -sDiam * 0.5);
    ctx.bezierCurveTo(sLength * 0.45, -sDiam * 0.4, sLength * 0.49, -sDiam * 0.1, sLength * 0.5, 0);
    // Belly
    ctx.bezierCurveTo(sLength * 0.45, sDiam * 0.3, sLength * 0.35, sDiam * 0.5, 0, sDiam * 0.5);
    ctx.lineTo(-sLength * 0.35, sDiam * 0.5);
    ctx.bezierCurveTo(-sLength * 0.45, sDiam * 0.45, -sLength * 0.48, sDiam * 0.2, -sLength * 0.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Livery Belly Color
    ctx.fillStyle = colorPrimary;
    ctx.beginPath();
    ctx.moveTo(-sLength * 0.4, sDiam * 0.1);
    ctx.lineTo(sLength * 0.4, sDiam * 0.1);
    ctx.bezierCurveTo(sLength * 0.45, sDiam * 0.3, sLength * 0.35, sDiam * 0.5, 0, sDiam * 0.5);
    ctx.lineTo(-sLength * 0.35, sDiam * 0.5);
    ctx.bezierCurveTo(-sLength * 0.45, sDiam * 0.45, -sLength * 0.48, sDiam * 0.2, -sLength * 0.4, sDiam * 0.1);
    ctx.closePath();
    ctx.fill();

    // Cockpit Windows
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-sLength * 0.45, -sDiam * 0.2);
    ctx.lineTo(-sLength * 0.40, -sDiam * 0.32);
    ctx.lineTo(-sLength * 0.37, -sDiam * 0.32);
    ctx.lineTo(-sLength * 0.40, -sDiam * 0.18);
    ctx.closePath();
    ctx.fill();

    // Cabin Windows
    ctx.fillStyle = '#0284c7';
    const numWindows = Math.min(22, Math.floor(length * 0.55));
    const winSpacing = (sLength * 0.65) / numWindows;
    for (let w = 0; w < numWindows; w++) {
      const winX = -sLength * 0.32 + w * winSpacing;
      ctx.beginPath();
      ctx.arc(winX, -sDiam * 0.15, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Passenger Door
    ctx.strokeStyle = '#64748b';
    ctx.strokeRect(-sLength * 0.35, -sDiam * 0.35, 7, sDiam * 0.65);
    ctx.strokeRect(sLength * 0.25, -sDiam * 0.35, 7, sDiam * 0.65);

    // 3. Engine Nacelle & Pylon
    const engLen = sLength * 0.15;
    const engHeight = sDiam * 0.45;
    const engX = enginePos === 'underwing' ? -sLength * 0.05 : sLength * 0.28;
    const engY = enginePos === 'underwing' ? sDiam * 0.45 : -sDiam * 0.1;

    ctx.fillStyle = '#475569';
    ctx.fillRect(engX, engY - 4, engLen, 6); // pylon
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.roundRect(engX - 5, engY, engLen, engHeight, 6);
    ctx.fill();
    ctx.stroke();

    // 4. Landing Gear
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    // Nose gear
    ctx.beginPath();
    ctx.moveTo(-sLength * 0.38, sDiam * 0.45);
    ctx.lineTo(-sLength * 0.38, sDiam * 0.45 + 18);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-sLength * 0.38, sDiam * 0.45 + 20, 5, 0, Math.PI * 2);
    ctx.fill();

    // Main gear
    ctx.beginPath();
    ctx.moveTo(sLength * 0.05, sDiam * 0.45);
    ctx.lineTo(sLength * 0.05, sDiam * 0.45 + 22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sLength * 0.03, sDiam * 0.45 + 24, 6, 0, Math.PI * 2);
    ctx.arc(sLength * 0.07, sDiam * 0.45 + 24, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  // Isometric 3D Rendering Function
  const drawIsometricView = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    scale: number,
    angleDeg: number,
    fanAngle: number
  ) => {
    ctx.save();
    ctx.translate(cx, cy);

    const rad = (angleDeg * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);

    const sLength = length * scale * 1.1;
    const sDiam = diameter * scale * 1.1;
    const sSpan = wingspan * scale * 1.1;
    const sweepRad = (sweep * Math.PI) / 180;

    // 3D projection helper
    const project = (x: number, y: number, z: number) => {
      // Rotate around Y axis
      const rx = x * cosA - z * sinA;
      const rz = x * sinA + z * cosA;
      // Isometric tilt (pitch ~25 deg)
      const px = rx;
      const py = y * 0.85 - rz * 0.45;
      return { px, py, depth: rz };
    };

    // Shadow on ground
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    const groundY = 50;
    ctx.ellipse(0, groundY, sSpan * 0.45, sLength * 0.25, -rad * 0.3, 0, Math.PI * 2);
    ctx.fill();

    // 1. Wings
    const wingY = 0;
    const wingRootChord = sLength * 0.22;
    const wingTipChord = wingRootChord * 0.35;

    // Right Wing 3D Points
    const rw1 = project(sDiam * 0.4, wingY, -wingRootChord * 0.5);
    const rw2 = project(sSpan * 0.5, wingY - Math.tan(sweepRad) * 4, sSpan * 0.5 * Math.tan(sweepRad) - wingRootChord * 0.5);
    const rw3 = project(sSpan * 0.5, wingY - Math.tan(sweepRad) * 4, sSpan * 0.5 * Math.tan(sweepRad) - wingRootChord * 0.5 + wingTipChord);
    const rw4 = project(sDiam * 0.4, wingY, wingRootChord * 0.5);

    // Left Wing 3D Points
    const lw1 = project(-sDiam * 0.4, wingY, -wingRootChord * 0.5);
    const lw2 = project(-sSpan * 0.5, wingY - Math.tan(sweepRad) * 4, sSpan * 0.5 * Math.tan(sweepRad) - wingRootChord * 0.5);
    const lw3 = project(-sSpan * 0.5, wingY - Math.tan(sweepRad) * 4, sSpan * 0.5 * Math.tan(sweepRad) - wingRootChord * 0.5 + wingTipChord);
    const lw4 = project(-sDiam * 0.4, wingY, wingRootChord * 0.5);

    // Draw Left Wing
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = showWireframe ? '#38bdf8' : '#334155';
    ctx.beginPath();
    ctx.moveTo(lw1.px, lw1.py);
    ctx.lineTo(lw2.px, lw2.py);
    ctx.lineTo(lw3.px, lw3.py);
    ctx.lineTo(lw4.px, lw4.py);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw Right Wing
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(rw1.px, rw1.py);
    ctx.lineTo(rw2.px, rw2.py);
    ctx.lineTo(rw3.px, rw3.py);
    ctx.lineTo(rw4.px, rw4.py);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Winglet tips
    if (winglet !== 'none') {
      const rwTipTop = project(sSpan * 0.5 + 2, wingY - 14, sSpan * 0.5 * Math.tan(sweepRad) - wingRootChord * 0.5);
      ctx.fillStyle = colorPrimary;
      ctx.beginPath();
      ctx.moveTo(rw2.px, rw2.py);
      ctx.lineTo(rwTipTop.px, rwTipTop.py);
      ctx.lineTo(rw3.px, rw3.py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 2. Engines 3D Cylinders
    const drawEngine3D = (ex: number, ey: number, ez: number) => {
      const eCenter = project(ex, ey, ez);
      const eFront = project(ex, ey, ez - sLength * 0.08);
      const eBack = project(ex, ey, ez + sLength * 0.08);

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#475569';
      ctx.beginPath();
      ctx.ellipse(eFront.px, eFront.py, sDiam * 0.22, sDiam * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Nacelle body
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(eFront.px - sDiam * 0.2, eFront.py);
      ctx.lineTo(eBack.px - sDiam * 0.18, eBack.py);
      ctx.lineTo(eBack.px + sDiam * 0.18, eBack.py);
      ctx.lineTo(eFront.px + sDiam * 0.2, eFront.py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    if (enginePos === 'underwing') {
      const engX = sSpan * 0.22;
      const engZ = engX * Math.tan(sweepRad) - 5;
      drawEngine3D(engX, sDiam * 0.4, engZ);
      drawEngine3D(-engX, sDiam * 0.4, engZ);
    }

    // 3. Fuselage 3D Cylinder / Segments
    const segments = 16;
    const noseZ = -sLength * 0.5;
    const tailZ = sLength * 0.5;

    for (let i = 0; i < segments; i++) {
      const z1 = noseZ + (i / segments) * sLength;
      const z2 = noseZ + ((i + 1) / segments) * sLength;

      // Profile radius based on Z position
      const getRad = (z: number) => {
        const norm = (z - noseZ) / sLength;
        if (norm < 0.2) return (norm / 0.2) * (sDiam * 0.5);
        if (norm > 0.75) return (1 - (norm - 0.75) / 0.25) * (sDiam * 0.5);
        return sDiam * 0.5;
      };

      const r1 = getRad(z1);
      const r2 = getRad(z2);

      const p1Top = project(0, -r1, z1);
      const p1Bottom = project(0, r1, z1);
      const p1Right = project(r1, 0, z1);
      const p1Left = project(-r1, 0, z1);

      const p2Top = project(0, -r2, z2);
      const p2Bottom = project(0, r2, z2);
      const p2Right = project(r2, 0, z2);
      const p2Left = project(-r2, 0, z2);

      // Fuselage upper shaded surface
      const grad = ctx.createLinearGradient(p1Left.px, p1Top.py, p1Right.px, p1Bottom.py);
      grad.addColorStop(0, '#f1f5f9');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(1, '#94a3b8');

      ctx.fillStyle = grad;
      ctx.strokeStyle = showWireframe ? '#0ea5e9' : 'rgba(255,255,255,0.05)';
      ctx.beginPath();
      ctx.moveTo(p1Left.px, p1Left.py);
      ctx.lineTo(p1Top.px, p1Top.py);
      ctx.lineTo(p2Top.px, p2Top.py);
      ctx.lineTo(p2Left.px, p2Left.py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(p1Top.px, p1Top.py);
      ctx.lineTo(p1Right.px, p1Right.py);
      ctx.lineTo(p2Right.px, p2Right.py);
      ctx.lineTo(p2Top.px, p2Top.py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 4. Tail Vertical Fin
    const finHeight = sSpan * 0.22;
    const finBottom = project(0, -sDiam * 0.4, sLength * 0.35);
    const finTop = project(0, -sDiam * 0.4 - finHeight, sLength * 0.44);
    const finBack = project(0, -sDiam * 0.2, sLength * 0.48);

    ctx.fillStyle = colorPrimary;
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(finBottom.px, finBottom.py);
    ctx.lineTo(finTop.px, finTop.py);
    ctx.lineTo(finTop.px + 10, finTop.py);
    ctx.lineTo(finBack.px, finBack.py);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  return (
    <div id="aircraft-cad-viewer" className="relative w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl flex flex-col">
      {/* Header controls overlay */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 bg-slate-900/80 backdrop-blur-md px-3 py-2 rounded-lg border border-slate-700/60">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-sky-500/20 text-sky-400 font-mono text-xs font-semibold">
            <Layers className="w-3.5 h-3.5" /> CAD 3D/2D ビューア
          </span>
          <span className="text-slate-300 text-xs font-medium hidden sm:inline">
            {design.name || '機体名称未定'} ({design.category?.toUpperCase() || 'NARROWBODY'})
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="bg-slate-800 p-0.5 rounded-lg flex items-center border border-slate-700">
            <button
              id="btn-cad-view-iso"
              onClick={() => setViewMode('isometric')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                viewMode === 'isometric' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              3D パース
            </button>
            <button
              id="btn-cad-view-top"
              onClick={() => setViewMode('top')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                viewMode === 'top' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              上面図 (Top)
            </button>
            <button
              id="btn-cad-view-side"
              onClick={() => setViewMode('side')}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                viewMode === 'side' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              側面図 (Side)
            </button>
          </div>

          <button
            id="btn-cad-wireframe-toggle"
            onClick={() => setShowWireframe(!showWireframe)}
            title="ワイヤーフレーム表示切替"
            className={`p-1.5 rounded-lg border text-xs transition-colors ${
              showWireframe
                ? 'bg-sky-500/30 border-sky-400 text-sky-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-4 h-4" />
          </button>

          {viewMode === 'isometric' && (
            <button
              id="btn-cad-rotation-toggle"
              onClick={() => setIsRotating(!isRotating)}
              title="自動回転"
              className={`p-1.5 rounded-lg border text-xs transition-colors ${
                isRotating
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Canvas View */}
      <canvas
        ref={canvasRef}
        width={780}
        height={440}
        className="w-full h-[360px] md:h-[420px] cursor-grab active:cursor-grabbing block"
      />

      {/* Footer Quick Spec Bar */}
      <div className="bg-slate-900/90 border-t border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between text-xs text-slate-400 font-mono">
        <div className="flex items-center gap-4">
          <span>全長: <strong className="text-slate-200">{length}m</strong></span>
          <span>翼幅: <strong className="text-slate-200">{wingspan}m</strong></span>
          <span>胴体径: <strong className="text-slate-200">{diameter}m</strong></span>
          <span>後退角: <strong className="text-slate-200">{sweep}°</strong></span>
        </div>
        <div className="flex items-center gap-3">
          <span>推進: <strong className="text-sky-300">{engineType.toUpperCase()} × {engineCount}</strong></span>
          <span>翼端: <strong className="text-emerald-300">{winglet.toUpperCase()}</strong></span>
        </div>
      </div>
    </div>
  );
};
