import React, { useState, useEffect, useRef } from 'react';
import { AircraftDesign } from '../../types/game';
import { soundFx } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { Plane, Award, CheckCircle2, Play, RefreshCw, ShieldCheck, Zap, Compass } from 'lucide-react';

interface FlightTestSimulatorProps {
  design: AircraftDesign;
  onGrantCertification: (score: number) => void;
}

export const FlightTestSimulator: React.FC<FlightTestSimulatorProps> = ({ design, onGrantCertification }) => {
  const [testPhase, setTestPhase] = useState<'idle' | 'takeoff' | 'cruise' | 'landing' | 'certified'>('idle');
  const [testProgress, setTestProgress] = useState<number>(0);
  const [currentSpeedKts, setCurrentSpeedKts] = useState<number>(0);
  const [currentAltitudeFt, setCurrentAltitudeFt] = useState<number>(0);
  const [engineN1Percent, setEngineN1Percent] = useState<number>(0);
  const [gForce, setGForce] = useState<number>(1.0);
  const [vibrationLevel, setVibrationLevel] = useState<number>(0.1);
  const [passedLog, setPassedLog] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const v1 = Math.round((design.stallSpeedKnots || 125) * 1.15);
  const vr = Math.round(v1 * 1.08);
  const v2 = Math.round(vr * 1.12);
  const cruiseSpeedKts = Math.round((design.cruiseMach || 0.78) * 580);
  const targetAltitude = design.cruiseAltitude || 36000;

  // Run automated flight test sequence
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (testPhase === 'takeoff') {
      soundFx.playJetEngine();
      interval = setInterval(() => {
        setTestProgress((prev) => {
          const next = prev + 2;
          // Speed up to V2 and climb
          const targetSpd = Math.min(250, (next / 33) * v2);
          setCurrentSpeedKts(Math.round(targetSpd));
          setEngineN1Percent(Math.min(100, Math.round(next * 3)));
          if (next > 15) {
            setCurrentAltitudeFt(Math.round(((next - 15) / 18) * 3500));
            setGForce(1.2 + Math.sin(next * 0.5) * 0.1);
          }
          if (next >= 33) {
            setTestPhase('cruise');
            setPassedLog((log) => [...log, `✔ 離陸性能試験クリア (V1: ${v1}kt, VR: ${vr}kt, 離陸滑走完了)`]);
            soundFx.playSuccess();
          }
          return next;
        });
      }, 100);
    } else if (testPhase === 'cruise') {
      interval = setInterval(() => {
        setTestProgress((prev) => {
          const next = prev + 2;
          const cruiseRatio = (next - 33) / 34;
          setCurrentSpeedKts(Math.round(250 + cruiseRatio * (cruiseSpeedKts - 250)));
          setCurrentAltitudeFt(Math.round(3500 + cruiseRatio * (targetAltitude - 3500)));
          setGForce(1.0 + (Math.random() - 0.5) * 0.05);
          setVibrationLevel(0.05 + Math.random() * 0.05);

          if (next >= 67) {
            setTestPhase('landing');
            setPassedLog((log) => [...log, `✔ 高高度フラッター・操縦安定性試験クリア (Mach ${design.cruiseMach}, FL${targetAltitude / 100})`]);
            soundFx.playSuccess();
          }
          return next;
        });
      }, 100);
    } else if (testPhase === 'landing') {
      interval = setInterval(() => {
        setTestProgress((prev) => {
          const next = prev + 2;
          const landRatio = (100 - next) / 33;
          setCurrentSpeedKts(Math.round((design.stallSpeedKnots || 120) * 1.25 * Math.max(0, landRatio)));
          setCurrentAltitudeFt(Math.round(targetAltitude * 0.1 * Math.max(0, landRatio)));
          setEngineN1Percent(Math.round(30 * landRatio));
          if (next > 90) {
            setGForce(1.15); // Touchdown
          }

          if (next >= 100) {
            setTestPhase('certified');
            const finalScore = Math.min(99, Math.max(78, Math.round((design.reliabilityRating || 80) * 0.6 + (design.liftToDragRatio || 18) * 2.2)));
            setPassedLog((log) => [...log, `✔ 限界横風進入・逆噴射制動試験クリア (合格スコア: ${finalScore}/100)`]);
            confetti({
              particleCount: 120,
              spread: 80,
              origin: { y: 0.6 },
            });
            soundFx.playSuccess();
            onGrantCertification(finalScore);
          }
          return next;
        });
      }, 100);
    }

    return () => clearInterval(interval);
  }, [testPhase, design, v1, vr, v2, cruiseSpeedKts, targetAltitude, onGrantCertification]);

  // Visual Flight Test Sky / Runway Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let cloudOffset = 0;

    const render = () => {
      cloudOffset += testPhase !== 'idle' && testPhase !== 'certified' ? 3 : 0.5;
      const width = canvas.width;
      const height = canvas.height;

      // Sky Gradient based on altitude
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      if (currentAltitudeFt > 25000) {
        skyGrad.addColorStop(0, '#020617'); // near space black/navy
        skyGrad.addColorStop(1, '#0369a1');
      } else {
        skyGrad.addColorStop(0, '#0284c7');
        skyGrad.addColorStop(1, '#bae6fd');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Ground or Clouds
      if (currentAltitudeFt < 2000) {
        // Runway & Green Fields
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(0, height * 0.7, width, height * 0.3);
        // Runway centerline
        ctx.fillStyle = '#f8fafc';
        for (let i = 0; i < width; i += 60) {
          const rx = (i - cloudOffset * 4) % (width + 60);
          ctx.fillRect(rx, height * 0.82, 35, 6);
        }
      } else {
        // High Altitude Clouds
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        for (let c = 0; c < 5; c++) {
          const cx = ((c * 220 - cloudOffset * 2) % (width + 200)) - 100;
          ctx.beginPath();
          ctx.arc(cx, height * 0.75 + (c % 3) * 15, 60, 0, Math.PI * 2);
          ctx.arc(cx + 40, height * 0.72 + (c % 3) * 15, 75, 0, Math.PI * 2);
          ctx.arc(cx + 90, height * 0.76 + (c % 3) * 15, 50, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Airplane Silhouette in Flight
      const planeY = currentAltitudeFt < 500
        ? height * 0.78
        : height * 0.5 - (currentAltitudeFt / targetAltitude) * (height * 0.3);
      const pitchAngle = testPhase === 'takeoff' ? -0.18 : testPhase === 'landing' ? 0.08 : 0;

      ctx.save();
      ctx.translate(width * 0.45, planeY);
      ctx.rotate(pitchAngle);

      // Fuselage & Wing silhouette
      ctx.fillStyle = design.liveryColorPrimary || '#0284c7';
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-45, -8, 90, 16, 8);
      ctx.fill();
      ctx.stroke();

      // Wing
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(25, -28);
      ctx.lineTo(38, -28);
      ctx.lineTo(5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tail
      ctx.fillStyle = design.liveryColorPrimary || '#0284c7';
      ctx.beginPath();
      ctx.moveTo(30, -8);
      ctx.lineTo(44, -26);
      ctx.lineTo(52, -26);
      ctx.lineTo(42, -8);
      ctx.closePath();
      ctx.fill();

      // Jet exhaust contrail
      if (testPhase !== 'idle' && engineN1Percent > 40) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(-55, 2, 6 + Math.random() * 4, 0, Math.PI * 2);
        ctx.arc(-80, 2, 12 + Math.random() * 6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [testPhase, currentAltitudeFt, engineN1Percent, targetAltitude, design]);

  const handleStartFlightTest = () => {
    setPassedLog([]);
    setTestProgress(0);
    setTestPhase('takeoff');
  };

  return (
    <div id="flight-test-simulator" className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl p-4 md:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Plane className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              実機飛行試験 & 型式証明取得 (Flight Testing & Type Certification)
              {design.testFlightPassed && (
                <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <ShieldCheck className="w-3.5 h-3.5" /> JCAB/FAA 型式証明(TC)交付済
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              プロトタイプ実機による離陸、限界高高度巡航、悪天候着陸の実証試験を行い、型式証明(TC)を取得します。
            </p>
          </div>
        </div>

        {testPhase === 'idle' || testPhase === 'certified' ? (
          <button
            id="btn-start-flight-test"
            onClick={handleStartFlightTest}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-semibold rounded-lg shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all active:scale-95"
          >
            <Play className="w-4 h-4 fill-current" />
            {design.testFlightPassed ? '飛行試験を再実施' : '実機テスト飛行プログラム開始'}
          </button>
        ) : (
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/60 px-3 py-1.5 rounded-lg border border-emerald-800">
            <RefreshCw className="w-4 h-4 animate-spin" />
            試験フェーズ進行中: {testProgress}%
          </div>
        )}
      </div>

      {/* Flight Canvas Visualizer */}
      <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
        <canvas
          ref={canvasRef}
          width={800}
          height={320}
          className="w-full h-[240px] md:h-[300px] block"
        />

        {/* Cockpit HUD Gauges */}
        <div className="absolute top-3 right-3 bg-slate-900/85 backdrop-blur-md px-4 py-3 rounded-lg border border-slate-700/60 font-mono text-xs space-y-2 min-w-[200px]">
          <div className="flex justify-between items-center text-slate-300">
            <span>対気速度 (Airspeed):</span>
            <strong className="text-sky-300 text-sm">{currentSpeedKts} kts</strong>
          </div>
          <div className="flex justify-between items-center text-slate-300">
            <span>飛行高度 (Altitude):</span>
            <strong className="text-emerald-300 text-sm">{currentAltitudeFt.toLocaleString()} ft</strong>
          </div>
          <div className="flex justify-between items-center text-slate-300">
            <span>エンジン推力 (N1):</span>
            <strong className="text-amber-300">{engineN1Percent}%</strong>
          </div>
          <div className="flex justify-between items-center text-slate-300">
            <span>加速度 (G-Meter):</span>
            <strong className="text-white">{gForce.toFixed(2)} G</strong>
          </div>
          <div className="flex justify-between items-center text-slate-300 pt-1 border-t border-slate-800">
            <span>機体振動指数:</span>
            <span className={vibrationLevel < 0.15 ? 'text-emerald-400' : 'text-amber-400'}>
              {vibrationLevel < 0.15 ? 'NORMAL (低)' : 'SLIGHT BUFFET'}
            </span>
          </div>
        </div>

        {/* Phase progress tabs over canvas */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 bg-slate-900/90 backdrop-blur-md p-2 rounded-lg border border-slate-800 text-xs">
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded ${testPhase === 'takeoff' ? 'bg-sky-600 text-white font-bold' : 'text-slate-400'}`}>
            <Zap className="w-3.5 h-3.5" /> 1. 離陸限界試験
          </div>
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded ${testPhase === 'cruise' ? 'bg-sky-600 text-white font-bold' : 'text-slate-400'}`}>
            <Compass className="w-3.5 h-3.5" /> 2. 高高度安定性
          </div>
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded ${testPhase === 'landing' ? 'bg-sky-600 text-white font-bold' : 'text-slate-400'}`}>
            <Plane className="w-3.5 h-3.5" /> 3. 極限着陸制動
          </div>
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded ${testPhase === 'certified' ? 'bg-emerald-600 text-white font-bold' : 'text-slate-400'}`}>
            <Award className="w-3.5 h-3.5" /> 4. 型式証明(TC)交付
          </div>
        </div>
      </div>

      {/* Flight Log & Certification Certificate Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Realtime Log */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
          <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-sky-400" /> テストフライト審査ログ
          </h4>
          <div className="space-y-1.5 text-xs font-mono">
            {passedLog.length === 0 ? (
              <p className="text-slate-500 italic">「テスト飛行開始」ボタンを押して審査を開始してください。</p>
            ) : (
              passedLog.map((log, idx) => (
                <div key={idx} className="text-emerald-300 bg-emerald-950/30 p-1.5 rounded border border-emerald-900/40">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Certificate Display */}
        <div className={`p-4 rounded-xl border flex flex-col justify-center items-center text-center transition-all ${
          design.testFlightPassed
            ? 'bg-gradient-to-br from-amber-950/40 to-slate-900 border-amber-500/50 shadow-lg shadow-amber-500/10'
            : 'bg-slate-950/60 border-slate-800 text-slate-500'
        }`}>
          <Award className={`w-10 h-10 mb-2 ${design.testFlightPassed ? 'text-amber-400 animate-pulse' : 'text-slate-600'}`} />
          <h4 className={`text-sm font-bold ${design.testFlightPassed ? 'text-amber-200' : 'text-slate-400'}`}>
            航空局 耐空証明 / 型式証明 (Type Certificate)
          </h4>
          <p className="text-xs mt-1 text-slate-400 max-w-xs">
            {design.testFlightPassed
              ? `機体名称「${design.name}」は厳正な型式審査に合格し、商用旅客運航および量産ラインでの製造認可を取得しました。`
              : '飛行試験を全項目クリアすることで、工場ラインでの量産とエアラインへの納入が可能になります。'}
          </p>
          {design.testFlightPassed && (
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 text-amber-300 rounded-full text-xs font-mono font-bold border border-amber-500/30">
              認証スコア: {design.certificationScore || 90}/100点
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
