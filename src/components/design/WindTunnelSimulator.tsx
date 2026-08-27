import React, { useRef, useEffect, useState } from 'react';
import { AircraftDesign } from '../../types/game';
import { soundFx } from '../../utils/audio';
import { Wind, Gauge, AlertTriangle, CheckCircle2, Play, Flame } from 'lucide-react';

interface WindTunnelSimulatorProps {
  design: AircraftDesign;
  onPassWindTunnel: () => void;
}

interface SmokeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  layer: number; // initial vertical position
}

export const WindTunnelSimulator: React.FC<WindTunnelSimulatorProps> = ({ design, onPassWindTunnel }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [aoa, setAoa] = useState<number>(4.5); // Angle of attack in degrees
  const [machSpeed, setMachSpeed] = useState<number>(design.cruiseMach || 0.78);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [testCompleted, setTestCompleted] = useState<boolean>(design.windTunnelPassed);

  // Aerodynamic calculations based on AoA and design
  const baseLd = design.liftToDragRatio || 18.5;
  const isStalled = aoa > 14.5 || aoa < -4.0;
  
  // Calculate dynamic CL, CD, LD
  // CL = 2 * PI * (aoa + 2) * (aoa > 15 ? stall drop)
  const aoaRad = (aoa * Math.PI) / 180;
  let dynamicCL = Math.sin(aoaRad + 0.05) * 6.2;
  if (aoa > 14.5) {
    dynamicCL = Math.max(0.4, dynamicCL * Math.exp(-(aoa - 14.5) * 0.25));
  }
  const dynamicCD = 0.02 + (dynamicCL * dynamicCL) / (Math.PI * (design.aspectRatio || 9.5) * 0.82) + (isStalled ? (aoa - 14.5) * 0.08 : 0);
  const dynamicLD = dynamicCD > 0.001 ? Math.max(0, dynamicCL / dynamicCD) : 0;
  const liftForceKn = Math.round(dynamicCL * 0.5 * 1.225 * Math.pow(machSpeed * 340, 2) * (design.wingArea || 120) * 0.001);
  const dragForceKn = Math.round(dynamicCD * 0.5 * 1.225 * Math.pow(machSpeed * 340, 2) * (design.wingArea || 120) * 0.001);

  // Particle stream system
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particles: SmokeParticle[] = [];
    const numStreamlines = 24;

    for (let i = 0; i < 180; i++) {
      const layer = Math.floor(Math.random() * numStreamlines);
      particles.push({
        x: Math.random() * canvas.width,
        y: 60 + layer * ((canvas.height - 120) / numStreamlines),
        vx: 8 + machSpeed * 10,
        vy: 0,
        life: Math.random() * 100,
        maxLife: 100,
        layer,
      });
    }

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const cx = width * 0.45;
      const cy = height * 0.5;

      // Dark futuristic wind tunnel chamber
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, width, height);

      // Wind tunnel walls & grid
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.strokeRect(10, 10, width - 20, height - 20);

      // Streamlines emitters
      const streamSpacing = (height - 100) / numStreamlines;

      // Draw Airfoil Section in center
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((-aoa * Math.PI) / 180); // tilt airfoil

      const chord = 220;
      const maxThick = chord * 0.14; // 14% thickness NACA 4-digit profile

      // Draw Airfoil
      ctx.beginPath();
      // Leading edge
      ctx.moveTo(-chord * 0.5, 0);
      // Upper suction surface
      ctx.bezierCurveTo(
        -chord * 0.35, -maxThick * 1.3,
        chord * 0.1, -maxThick * 1.1,
        chord * 0.5, 0
      );
      // Lower pressure surface
      ctx.bezierCurveTo(
        chord * 0.1, maxThick * 0.4,
        -chord * 0.35, maxThick * 0.5,
        -chord * 0.5, 0
      );
      ctx.closePath();

      // Pressure gradient fill (Bernoulli Effect)
      const pressGrad = ctx.createLinearGradient(0, -maxThick * 1.4, 0, maxThick * 0.8);
      if (isStalled) {
        pressGrad.addColorStop(0, 'rgba(239, 68, 68, 0.9)'); // stall red
        pressGrad.addColorStop(1, 'rgba(100, 116, 139, 0.8)');
      } else {
        pressGrad.addColorStop(0, 'rgba(14, 165, 233, 0.9)'); // low pressure blue
        pressGrad.addColorStop(0.5, 'rgba(248, 250, 252, 0.95)');
        pressGrad.addColorStop(1, 'rgba(249, 115, 22, 0.9)'); // high pressure orange
      }
      ctx.fillStyle = pressGrad;
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Chord reference line
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(-chord * 0.55, 0);
      ctx.lineTo(chord * 0.55, 0);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.restore();

      // Particle simulation
      particles.forEach((p) => {
        // Compute deflection from airfoil
        const relX = p.x - cx;
        const relY = p.y - cy;
        // Rotate into airfoil frame
        const localX = relX * Math.cos((aoa * Math.PI) / 180) + relY * Math.sin((aoa * Math.PI) / 180);
        const localY = -relX * Math.sin((aoa * Math.PI) / 180) + relY * Math.cos((aoa * Math.PI) / 180);

        const currentSpeed = (6 + machSpeed * 14);
        p.vx = currentSpeed;

        // Flow deflection around body
        if (Math.abs(localX) < chord * 0.6) {
          const proximity = Math.max(0.1, Math.abs(localY) / 35);
          if (localY < 0) {
            // Upper surface flow accelerates
            p.vx = currentSpeed * (1 + 0.5 / proximity);
            p.vy = -aoa * 0.15;
            if (isStalled && localX > 0) {
              // Turbulent vortex separation behind stall
              p.vy += (Math.random() - 0.5) * 12;
              p.vx *= 0.5;
            }
          } else {
            // Lower surface flow
            p.vx = currentSpeed * 0.85;
            p.vy = aoa * 0.1;
          }
        } else {
          // Relax back to horizontal stream
          p.vy *= 0.92;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.life++;

        // Reset if out of bounds
        if (p.x > width || p.life > p.maxLife || p.y < 10 || p.y > height - 10) {
          p.x = 20;
          p.y = 50 + p.layer * streamSpacing + (Math.random() - 0.5) * 6;
          p.vx = currentSpeed;
          p.vy = 0;
          p.life = 0;
        }

        // Draw smoke particle trail
        ctx.fillStyle = isStalled && p.x > cx
          ? 'rgba(239, 68, 68, 0.7)'
          : p.y < cy
          ? 'rgba(56, 189, 248, 0.65)'
          : 'rgba(251, 146, 60, 0.65)';

        ctx.beginPath();
        ctx.arc(p.x, p.y, isStalled && p.x > cx ? 2.5 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [aoa, machSpeed, isStalled, design]);

  const handleRunEvaluation = () => {
    soundFx.playWindTunnel();
    setTimeout(() => {
      soundFx.playSuccess();
      setTestCompleted(true);
      onPassWindTunnel();
    }, 1200);
  };

  return (
    <div id="wind-tunnel-simulator" className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl p-4 md:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30">
            <Wind className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              先端風洞実験ラボ (Wind Tunnel Aero Lab)
              {testCompleted ? (
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 風洞試験合格済
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  <AlertTriangle className="w-3.5 h-3.5" /> 認定試験未完了
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              迎角(AoA)と流速(Mach)を変化させ、剥離渦や揚抗比(L/D)、失速限界をリアルタイム計測します。
            </p>
          </div>
        </div>

        <button
          id="btn-run-wind-tunnel-eval"
          onClick={handleRunEvaluation}
          className="px-4 py-2.5 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white text-sm font-semibold rounded-lg shadow-lg shadow-sky-600/30 flex items-center gap-2 transition-all active:scale-95"
        >
          <Play className="w-4 h-4 fill-current" />
          風洞データ解析・認証実行
        </button>
      </div>

      {/* Main Wind Tunnel Visual Canvas */}
      <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
        <canvas
          ref={canvasRef}
          width={800}
          height={380}
          className="w-full h-[280px] md:h-[360px] block"
        />

        {/* Realtime Telemetry HUD overlay */}
        <div className="absolute top-3 left-3 bg-slate-900/85 backdrop-blur-md px-3.5 py-2.5 rounded-lg border border-slate-700/60 font-mono text-xs space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">揚力係数 (CL):</span>
            <strong className="text-sky-300">{dynamicCL.toFixed(3)}</strong>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">抗力係数 (CD):</span>
            <strong className="text-amber-300">{dynamicCD.toFixed(4)}</strong>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-slate-400">揚抗比 (L/D):</span>
            <strong className={`font-bold ${dynamicLD > 15 ? 'text-emerald-400' : 'text-slate-200'}`}>
              {dynamicLD.toFixed(1)}
            </strong>
          </div>
          <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-800">
            <span className="text-slate-400">総揚力:</span>
            <span className="text-white">{liftForceKn.toLocaleString()} kN</span>
          </div>
        </div>

        {/* Stall Warning Banner */}
        {isStalled && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-600/90 text-white px-4 py-1.5 rounded-full font-bold text-xs flex items-center gap-2 animate-bounce shadow-xl">
            <AlertTriangle className="w-4 h-4" />
            STALL WARNING: 気流剥離発生 (臨界迎角超過)
          </div>
        )}
      </div>

      {/* Interactive Controls & Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-slate-300 font-medium flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-sky-400" /> 翼迎え角 (Angle of Attack: α)
            </span>
            <strong className={`font-mono ${isStalled ? 'text-red-400' : 'text-sky-300'}`}>{aoa.toFixed(1)}°</strong>
          </div>
          <input
            id="slider-wind-tunnel-aoa"
            type="range"
            min={-4}
            max={22}
            step={0.5}
            value={aoa}
            onChange={(e) => {
              setAoa(parseFloat(e.target.value));
              soundFx.playClick();
            }}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>-4° (降下)</span>
            <span>0° (中立)</span>
            <span>+4.5° (最適巡航)</span>
            <span className="text-red-400">+15° (失速臨界)</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-slate-300 font-medium flex items-center gap-1.5">
              <Wind className="w-4 h-4 text-emerald-400" /> 流入速度 (Test Speed: Mach)
            </span>
            <strong className="font-mono text-emerald-300">Mach {machSpeed.toFixed(2)}</strong>
          </div>
          <input
            id="slider-wind-tunnel-mach"
            type="range"
            min={0.2}
            max={1.8}
            step={0.02}
            value={machSpeed}
            onChange={(e) => {
              setMachSpeed(parseFloat(e.target.value));
              soundFx.playClick();
            }}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>M0.20 (離着陸)</span>
            <span>M0.78 (亜音速巡航)</span>
            <span>M1.0 (音速突破)</span>
            <span>M1.80 (超音速)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
