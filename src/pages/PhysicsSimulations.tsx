import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Activity,
  ArrowLeft,
  Compass,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Zap,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useRegisterPageAi } from '../context/PageAiContext';
import { cn } from '../lib/utils';

type PhysicsDomain = 'ohm' | 'pendulum' | 'optics';
type CircuitTopology = 'single' | 'series' | 'parallel';
type OpticsMode = 'lens' | 'refraction';

const GRAVITY_PRESETS = [
  { label: 'الأرض', g: 9.81 },
  { label: 'القمر', g: 1.62 },
  { label: 'المريخ', g: 3.72 },
  { label: 'المشتري', g: 24.79 },
];

const OPTICAL_MEDIA = [
  { label: 'الهواء / الفراغ', n: 1.0 },
  { label: 'الماء', n: 1.33 },
  { label: 'الزجاج العادي', n: 1.5 },
  { label: 'الألماس', n: 2.42 },
];

export default function PhysicsSimulations() {
  const navigate = useNavigate();
  const [domain, setDomain] = useState<PhysicsDomain>('ohm');

  // --- Domain 1: Ohm's Law & DC Circuit ---
  const [voltage, setVoltage] = useState<number>(12);
  const [r1, setR1] = useState<number>(100);
  const [r2, setR2] = useState<number>(100);
  const [topology, setTopology] = useState<CircuitTopology>('single');
  const [switchClosed, setSwitchClosed] = useState<boolean>(true);

  const circuitMetrics = useMemo(() => {
    const rEq =
      topology === 'single'
        ? r1
        : topology === 'series'
          ? r1 + r2
          : (r1 * r2) / Math.max(1, r1 + r2);
    const currentAmps = switchClosed ? voltage / rEq : 0;
    const currentMa = currentAmps * 1000;
    const powerWatts = voltage * currentAmps;

    const u1 = switchClosed ? (topology === 'series' ? currentAmps * r1 : voltage) : 0;
    const u2 = switchClosed
      ? topology === 'series'
        ? currentAmps * r2
        : topology === 'parallel'
          ? voltage
          : 0
      : 0;
    const i1Ma = switchClosed ? (u1 / r1) * 1000 : 0;
    const i2Ma = switchClosed && topology !== 'single' ? (u2 / r2) * 1000 : 0;

    return {
      rEq: Number(rEq.toFixed(2)),
      currentAmps: Number(currentAmps.toFixed(4)),
      currentMa: Number(currentMa.toFixed(1)),
      powerWatts: Number(powerWatts.toFixed(3)),
      u1: Number(u1.toFixed(2)),
      u2: Number(u2.toFixed(2)),
      i1Ma: Number(i1Ma.toFixed(1)),
      i2Ma: Number(i2Ma.toFixed(1)),
    };
  }, [r1, r2, switchClosed, topology, voltage]);

  const ohmChartData = useMemo(() => {
    const pts: Array<{ iMa: number; u: number }> = [];
    for (let v = 0; v <= 24; v += 3) {
      pts.push({
        iMa: Number(((v / circuitMetrics.rEq) * 1000).toFixed(1)),
        u: v,
      });
    }
    return pts;
  }, [circuitMetrics.rEq]);

  // --- Domain 2: Simple Pendulum ---
  const [pendulumLength, setPendulumLength] = useState<number>(1.0); // meters
  const [gravity, setGravity] = useState<number>(9.81);
  const [initialAngleDeg, setInitialAngleDeg] = useState<number>(20);
  const [withDamping, setWithDamping] = useState<boolean>(false);
  const [pendulumRunning, setPendulumRunning] = useState<boolean>(false);
  const [simTime, setSimTime] = useState<number>(0);
  const [pendulumHistory, setPendulumHistory] = useState<Array<{ t: number; theta: number }>>([]);
  const pendulumRafRef = useRef<number>(0);

  const omega = useMemo(() => Math.sqrt(gravity / Math.max(0.1, pendulumLength)), [gravity, pendulumLength]);
  const periodSec = useMemo(() => (2 * Math.PI) / omega, [omega]);
  const freqHz = useMemo(() => 1 / periodSec, [periodSec]);

  const computeThetaAt = (t: number) => {
    const damp = withDamping ? Math.exp(-0.08 * t) : 1;
    return initialAngleDeg * damp * Math.cos(omega * t);
  };

  const currentThetaDeg = computeThetaAt(simTime);
  const currentOmegaRadPerSec = useMemo(() => {
    const theta0Rad = (initialAngleDeg * Math.PI) / 180;
    const damp = withDamping ? Math.exp(-0.08 * simTime) : 1;
    return -theta0Rad * omega * damp * Math.sin(omega * simTime);
  }, [initialAngleDeg, omega, simTime, withDamping]);
  const currentSpeed = Math.abs(pendulumLength * currentOmegaRadPerSec);

  const simTimeRef = useRef<number>(0);

  const resetPendulum = () => {
    setPendulumRunning(false);
    simTimeRef.current = 0;
    setSimTime(0);
    setPendulumHistory([]);
    if (pendulumRafRef.current) cancelAnimationFrame(pendulumRafRef.current);
  };

  useEffect(() => {
    if (!pendulumRunning || domain !== 'pendulum') {
      if (pendulumRafRef.current) cancelAnimationFrame(pendulumRafRef.current);
      return;
    }

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const nextT = simTimeRef.current + dt;
      simTimeRef.current = nextT;
      setSimTime(nextT);
      const thetaVal = Number(
        (
          initialAngleDeg *
          (withDamping ? Math.exp(-0.08 * nextT) : 1) *
          Math.cos(omega * nextT)
        ).toFixed(2)
      );
      setPendulumHistory((hist) => {
        const updated = [...hist, { t: Number(nextT.toFixed(2)), theta: thetaVal }];
        return updated.length > 90 ? updated.slice(-90) : updated;
      });
      pendulumRafRef.current = requestAnimationFrame(tick);
    };

    pendulumRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (pendulumRafRef.current) cancelAnimationFrame(pendulumRafRef.current);
    };
  }, [domain, initialAngleDeg, omega, pendulumRunning, withDamping]);

  // --- Domain 3: Optics (Thin Lens & Snell Refraction) ---
  const [opticsMode, setOpticsMode] = useState<OpticsMode>('lens');
  const [focalCm, setFocalCm] = useState<number>(15);
  const [objectDistCm, setObjectDistCm] = useState<number>(30);
  const [objectHeightCm, setObjectHeightCm] = useState<number>(4);

  const [n1, setN1] = useState<number>(1.0);
  const [n2, setN2] = useState<number>(1.5);
  const [incidenceDeg, setIncidenceDeg] = useState<number>(35);

  const lensMetrics = useMemo(() => {
    if (Math.abs(objectDistCm - focalCm) < 0.05) {
      return {
        atFocalPoint: true,
        diCm: null as number | null,
        gamma: null as number | null,
        imageHeightCm: null as number | null,
        natureAr: 'الصورة تتشكل في اللانهاية (الأشعة المنكسرة متوازية)',
      };
    }
    const diCm = (objectDistCm * focalCm) / (objectDistCm - focalCm);
    const gamma = -diCm / objectDistCm;
    const imageHeightCm = objectHeightCm * gamma;
    const isReal = diCm > 0;
    const isInverted = gamma < 0;
    const sizeNote = Math.abs(gamma) > 1.02 ? 'مكبرة' : Math.abs(gamma) < 0.98 ? 'مصغرة' : 'مساوية للجسم';
    return {
      atFocalPoint: false,
      diCm: Number(diCm.toFixed(2)),
      gamma: Number(gamma.toFixed(2)),
      imageHeightCm: Number(imageHeightCm.toFixed(2)),
      natureAr: `${isReal ? 'صورة حقيقية' : 'صورة وهمية (تقديرية)'} · ${isInverted ? 'مقلوبة' : 'معتدلة'} · ${sizeNote}`,
    };
  }, [focalCm, objectDistCm, objectHeightCm]);

  const refractionMetrics = useMemo(() => {
    const sinI1 = Math.sin((incidenceDeg * Math.PI) / 180);
    const sinI2 = (n1 / n2) * sinI1;
    const totalInternalReflection = sinI2 > 1;
    const refractedDeg = totalInternalReflection
      ? null
      : Number(((Math.asin(sinI2) * 180) / Math.PI).toFixed(1));
    const criticalAngleDeg =
      n1 > n2 ? Number(((Math.asin(n2 / n1) * 180) / Math.PI).toFixed(1)) : null;
    const deviationDeg =
      refractedDeg !== null ? Number(Math.abs(incidenceDeg - refractedDeg).toFixed(1)) : null;
    return {
      totalInternalReflection,
      refractedDeg,
      criticalAngleDeg,
      deviationDeg,
    };
  }, [incidenceDeg, n1, n2]);

  useRegisterPageAi({
    pageId: 'physics-simulations',
    titleAr: 'مختبر المحاكاة الفيزيائية التفاعلي',
    supportsStemTutor: true,
    stemState: useMemo(
      () => ({
        activeDomain: domain,
        ohmCircuit:
          domain === 'ohm'
            ? { voltage, r1, r2, topology, switchClosed, ...circuitMetrics }
            : undefined,
        pendulum:
          domain === 'pendulum'
            ? {
                lengthM: pendulumLength,
                gravity,
                periodSec: Number(periodSec.toFixed(3)),
                freqHz: Number(freqHz.toFixed(3)),
              }
            : undefined,
        optics:
          domain === 'optics'
            ? opticsMode === 'lens'
              ? { opticsMode, focalCm, objectDistCm, ...lensMetrics }
              : { opticsMode, n1, n2, incidenceDeg, ...refractionMetrics }
            : undefined,
      }),
      [
        circuitMetrics,
        domain,
        focalCm,
        freqHz,
        gravity,
        incidenceDeg,
        lensMetrics,
        n1,
        n2,
        objectDistCm,
        opticsMode,
        pendulumLength,
        periodSec,
        r1,
        r2,
        refractionMetrics,
        switchClosed,
        topology,
        voltage,
      ]
    ),
  });

  // Pendulum coordinates for SVG (pivot at x=160, y=28)
  const ropePx = 75 + (pendulumLength / 2.5) * 115;
  const thetaRad = (currentThetaDeg * Math.PI) / 180;
  const bobX = 160 + ropePx * Math.sin(thetaRad);
  const bobY = 28 + ropePx * Math.cos(thetaRad);

  // Ray optics mapping (lens at x=240, y=130; 1cm ≈ 3.2px clamped cleanly)
  const pxPerCm = 3.1;
  const lensX = 240;
  const axisY = 135;
  const objX = lensX - objectDistCm * pxPerCm;
  const objTopY = axisY - objectHeightCm * 11;
  const clampedDi = lensMetrics.diCm !== null ? Math.max(-75, Math.min(75, lensMetrics.diCm)) : 75;
  const imgX = lensX + clampedDi * pxPerCm;
  const clampedImgH =
    lensMetrics.imageHeightCm !== null
      ? Math.max(-10, Math.min(10, lensMetrics.imageHeightCm))
      : 0;
  const imgTopY = axisY - clampedImgH * 11;

  // Refraction SVG geometry (center at x=220, y=135)
  const i1Rad = (incidenceDeg * Math.PI) / 180;
  const rayLen = 110;
  const incStartX = 220 - rayLen * Math.sin(i1Rad);
  const incStartY = 135 - rayLen * Math.cos(i1Rad);
  const reflEndX = 220 + rayLen * Math.sin(i1Rad);
  const reflEndY = 135 - rayLen * Math.cos(i1Rad);
  const i2Rad =
    refractionMetrics.refractedDeg !== null ? (refractionMetrics.refractedDeg * Math.PI) / 180 : 0;
  const refrEndX = 220 + rayLen * Math.sin(i2Rad);
  const refrEndY = 135 + rayLen * Math.cos(i2Rad);

  return (
    <div className="min-h-screen bg-surface rtl font-sans pb-16" dir="rtl">
      <Helmet>
        <title>مختبر المحاكاة الفيزيائية | الأرضية الرقمية</title>
      </Helmet>

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-outline/10 bg-surface/90 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="الرجوع"
            className="p-2 hover:bg-surface-container-high rounded-full transition-colors cursor-pointer"
          >
            <ArrowLeft size={20} className="text-on-surface-variant rotate-180" />
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-black text-primary flex items-center gap-2">
              <Zap size={22} className="text-amber-500" />
              <span>مختبر المحاكاة الفيزيائية التفاعلي</span>
            </h1>
            <p className="text-xs text-on-surface/65">
              تجارب الكهرباء (قانون أوم)، الميكانيك (النواس البسيط)، والبصريات (العدسات وانكسار الضوء)
            </p>
          </div>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-surface-container-low border border-outline/10">
          {(
            [
              { id: 'ohm', label: 'الكهرباء (قانون أوم)', icon: Zap },
              { id: 'pendulum', label: 'الميكانيك (النواس)', icon: Activity },
              { id: 'optics', label: 'البصريات (العدسات والانكسار)', icon: Compass },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDomain(tab.id)}
                className={cn(
                  'px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap',
                  domain === tab.id
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface/75 hover:text-primary'
                )}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {/* ==================== 1. OHM'S LAW & DC CIRCUIT ==================== */}
        {domain === 'ohm' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Controls */}
            <aside className="lg:col-span-4 bg-surface-container-lowest rounded-3xl border border-outline/15 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-outline/10 pb-3">
                <h2 className="text-sm font-black text-primary">معاملات الدارة الكهربائية</h2>
                <button
                  type="button"
                  onClick={() => setSwitchClosed((s) => !s)}
                  className={cn(
                    'px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border',
                    switchClosed
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                  )}
                >
                  {switchClosed ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                  <span>{switchClosed ? 'القاطعة K مغلقة' : 'القاطعة K مفتوحة'}</span>
                </button>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-on-surface/75 block">نوع تركيب النواقل الأومية:</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'single', label: 'مقاومة واحدة' },
                      { id: 'series', label: 'على التسلسل' },
                      { id: 'parallel', label: 'على التفرع' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTopology(item.id)}
                      className={cn(
                        'py-2 px-2 rounded-xl text-[11px] font-bold border cursor-pointer transition-colors',
                        topology === item.id
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low border-outline/15 text-primary'
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="block space-y-1 text-xs font-bold text-primary">
                <div className="flex justify-between">
                  <span>توتر المولد (U)</span>
                  <span className="font-mono" dir="ltr">
                    {voltage.toFixed(1)} V
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={24}
                  step={0.5}
                  value={voltage}
                  onChange={(e) => setVoltage(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-primary">
                <div className="flex justify-between">
                  <span>المقاومة R₁</span>
                  <span className="font-mono" dir="ltr">
                    {r1} Ω
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={250}
                  step={5}
                  value={r1}
                  onChange={(e) => setR1(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </label>

              {topology !== 'single' && (
                <label className="block space-y-1 text-xs font-bold text-primary">
                  <div className="flex justify-between">
                    <span>المقاومة R₂</span>
                    <span className="font-mono" dir="ltr">
                      {r2} Ω
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={250}
                    step={5}
                    value={r2}
                    onChange={(e) => setR2(Number(e.target.value))}
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                </label>
              )}

              {/* Multimeter Telemetry */}
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <div className="p-3 rounded-2xl bg-slate-950 text-white border border-slate-800">
                  <div className="text-[11px] text-slate-400">شدة التيار (I)</div>
                  <div className="text-lg font-black font-mono text-emerald-400 mt-0.5" dir="ltr">
                    {circuitMetrics.currentMa} mA
                  </div>
                  <div className="text-[10px] font-mono text-slate-400" dir="ltr">
                    {circuitMetrics.currentAmps} A
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-950 text-white border border-slate-800">
                  <div className="text-[11px] text-slate-400">المقاومة المكافئة Rₑq</div>
                  <div className="text-lg font-black font-mono text-amber-300 mt-0.5" dir="ltr">
                    {circuitMetrics.rEq} Ω
                  </div>
                  <div className="text-[10px] font-mono text-slate-400" dir="ltr">
                    P = {circuitMetrics.powerWatts} W
                  </div>
                </div>
              </div>

              {topology !== 'single' && (
                <div className="p-3 rounded-2xl bg-surface-container-low border border-outline/10 text-xs space-y-1">
                  <div className="font-bold text-primary">توزع التوتر والتيار في الفروع:</div>
                  <div className="font-mono text-[11px] text-on-surface/80" dir="ltr">
                    R₁: U₁ = {circuitMetrics.u1} V · I₁ = {circuitMetrics.i1Ma} mA
                  </div>
                  <div className="font-mono text-[11px] text-on-surface/80" dir="ltr">
                    R₂: U₂ = {circuitMetrics.u2} V · I₂ = {circuitMetrics.i2Ma} mA
                  </div>
                </div>
              )}
            </aside>

            {/* Circuit Schematic + U=f(I) Graph */}
            <div className="lg:col-span-8 space-y-6">
              {/* Interactive Circuit SVG */}
              <div className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-black text-primary">مخطط الدارة الكهربائية النظامي</h2>
                  <span className="text-xs font-mono text-primary bg-primary/10 px-2.5 py-1 rounded-lg">
                    U = Rₑq · I
                  </span>
                </div>

                <div className="w-full h-[250px] bg-slate-950 rounded-2xl p-3" dir="ltr">
                  <svg viewBox="0 0 520 220" className="w-full h-full">
                    {/* Main Circuit Loop */}
                    <rect
                      x={70}
                      y={42}
                      width={380}
                      height={140}
                      rx={14}
                      fill="none"
                      stroke={switchClosed && voltage > 0 ? '#38bdf8' : '#475569'}
                      strokeWidth={3.5}
                    />

                    {/* DC Generator on Left Edge */}
                    <rect x={42} y={82} width={56} height={58} rx={10} fill="#0f172a" stroke="#f59e0b" strokeWidth={2.5} />
                    <text x={70} y={108} textAnchor="middle" fill="#fbbf24" fontSize="13" fontWeight="bold">
                      + G -
                    </text>
                    <text x={70} y={128} textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="monospace">
                      {voltage.toFixed(1)}V
                    </text>

                    {/* Switch K on Top Wire */}
                    <rect x={160} y={24} width={72} height={34} fill="#020617" />
                    <circle cx={166} cy={42} r={4.5} fill="#cbd5e1" />
                    <circle cx={226} cy={42} r={4.5} fill="#cbd5e1" />
                    <line
                      x1={166}
                      y1={42}
                      x2={224}
                      y2={switchClosed ? 42 : 20}
                      stroke={switchClosed ? '#10b981' : '#f43f5e'}
                      strokeWidth={3.5}
                      strokeLinecap="round"
                    />
                    <text x={196} y={18} textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="bold">
                      K
                    </text>

                    {/* Ammeter on Right Wire */}
                    <circle cx={450} cy={112} r={22} fill="#0f172a" stroke="#10b981" strokeWidth={2.5} />
                    <text x={450} y={110} textAnchor="middle" fill="#34d399" fontSize="12" fontWeight="bold">
                      A
                    </text>
                    <text x={450} y={124} textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace">
                      {circuitMetrics.currentMa}mA
                    </text>

                    {/* Resistors on Bottom Wire */}
                    {topology === 'single' && (
                      <g transform="translate(260, 182)">
                        <rect x={-52} y={-14} width={104} height={28} rx={4} fill="#1e293b" stroke="#818cf8" strokeWidth={2.5} />
                        <text x={0} y={4} textAnchor="middle" fill="#e0e7ff" fontSize="12" fontFamily="monospace">
                          R₁ = {r1}Ω
                        </text>
                      </g>
                    )}

                    {topology === 'series' && (
                      <g>
                        <g transform="translate(200, 182)">
                          <rect x={-44} y={-14} width={88} height={28} rx={4} fill="#1e293b" stroke="#818cf8" strokeWidth={2.5} />
                          <text x={0} y={4} textAnchor="middle" fill="#e0e7ff" fontSize="11" fontFamily="monospace">
                            R₁ {r1}Ω
                          </text>
                        </g>
                        <g transform="translate(320, 182)">
                          <rect x={-44} y={-14} width={88} height={28} rx={4} fill="#1e293b" stroke="#38bdf8" strokeWidth={2.5} />
                          <text x={0} y={4} textAnchor="middle" fill="#e0e7ff" fontSize="11" fontFamily="monospace">
                            R₂ {r2}Ω
                          </text>
                        </g>
                      </g>
                    )}

                    {topology === 'parallel' && (
                      <g>
                        <rect
                          x={195}
                          y={152}
                          width={140}
                          height={54}
                          rx={6}
                          fill="#020617"
                          stroke={switchClosed && voltage > 0 ? '#38bdf8' : '#475569'}
                          strokeWidth={2.5}
                        />
                        <g transform="translate(265, 152)">
                          <rect x={-42} y={-12} width={84} height={24} rx={4} fill="#1e293b" stroke="#818cf8" strokeWidth={2} />
                          <text x={0} y={4} textAnchor="middle" fill="#e0e7ff" fontSize="11" fontFamily="monospace">
                            R₁ {r1}Ω
                          </text>
                        </g>
                        <g transform="translate(265, 206)">
                          <rect x={-42} y={-12} width={84} height={24} rx={4} fill="#1e293b" stroke="#38bdf8" strokeWidth={2} />
                          <text x={0} y={4} textAnchor="middle" fill="#e0e7ff" fontSize="11" fontFamily="monospace">
                            R₂ {r2}Ω
                          </text>
                        </g>
                      </g>
                    )}

                    {/* Voltmeter Lamp Indicator */}
                    <circle cx={340} cy={42} r={14} fill={switchClosed && voltage > 0 ? '#fef08a' : '#1e293b'} fillOpacity={Math.min(1, 0.25 + (voltage / 24) * 0.75)} stroke="#facc15" strokeWidth={2} />
                    <text x={340} y={46} textAnchor="middle" fill={switchClosed && voltage > 0 ? '#713f12' : '#94a3b8'} fontSize="10" fontWeight="bold">
                      V
                    </text>
                  </svg>
                </div>
              </div>

              {/* Characteristic U = f(I) Graph */}
              <div className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-black text-primary">
                    المنحنى المميز للناقل الأومي U = f(I)
                  </h2>
                  <span className="text-xs text-on-surface/65 font-mono" dir="ltr">
                    Slope = Rₑq = {circuitMetrics.rEq} Ω
                  </span>
                </div>
                <div className="h-[240px] w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={ohmChartData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="iMa"
                        type="number"
                        domain={[0, 'auto']}
                        label={{ value: 'I (mA)', position: 'insideBottomRight', offset: -5 }}
                      />
                      <YAxis
                        domain={[0, 26]}
                        label={{ value: 'U (V)', angle: -90, position: 'insideLeft' }}
                      />
                      <Tooltip />
                      <Line
                        type="linear"
                        dataKey="u"
                        stroke="#6366f1"
                        strokeWidth={3}
                        dot={false}
                        isAnimationActive={false}
                      />
                      {switchClosed && (
                        <ReferenceDot
                          x={circuitMetrics.currentMa}
                          y={voltage}
                          r={6}
                          fill="#f59e0b"
                          stroke="#ffffff"
                          strokeWidth={2}
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. SIMPLE PENDULUM MECHANICS ==================== */}
        {domain === 'pendulum' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <aside className="lg:col-span-4 bg-surface-container-lowest rounded-3xl border border-outline/15 p-5 shadow-sm space-y-4">
              <h2 className="text-sm font-black text-primary border-b border-outline/10 pb-2.5">
                إعدادات النواس البسيط والجاذبية
              </h2>

              <div className="flex flex-wrap gap-1.5">
                {GRAVITY_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setGravity(p.g)}
                    className={cn(
                      'px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer',
                      Math.abs(gravity - p.g) < 0.05
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low border-outline/15 text-primary'
                    )}
                  >
                    {p.label} ({p.g})
                  </button>
                ))}
              </div>

              <label className="block space-y-1 text-xs font-bold text-primary">
                <div className="flex justify-between">
                  <span>طول الخيط (L)</span>
                  <span className="font-mono" dir="ltr">
                    {pendulumLength.toFixed(2)} m
                  </span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={2.5}
                  step={0.05}
                  value={pendulumLength}
                  onChange={(e) => setPendulumLength(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-primary">
                <div className="flex justify-between">
                  <span>شدة الجاذبية (g)</span>
                  <span className="font-mono" dir="ltr">
                    {gravity.toFixed(2)} m/s²
                  </span>
                </div>
                <input
                  type="range"
                  min={1.5}
                  max={25}
                  step={0.1}
                  value={gravity}
                  onChange={(e) => setGravity(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-primary">
                <div className="flex justify-between">
                  <span>الزاوية الابتدائية (θ₀)</span>
                  <span className="font-mono" dir="ltr">
                    {initialAngleDeg}°
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={45}
                  step={1}
                  value={initialAngleDeg}
                  onChange={(e) => {
                    setInitialAngleDeg(Number(e.target.value));
                    if (!pendulumRunning) {
                      simTimeRef.current = 0;
                      setSimTime(0);
                    }
                  }}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low cursor-pointer">
                <span className="text-xs font-bold text-primary">تضمين احتكاك الهواء (تخامد)</span>
                <input
                  type="checkbox"
                  checked={withDamping}
                  onChange={(e) => setWithDamping(e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
              </label>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPendulumRunning((r) => !r)}
                  className={cn(
                    'py-3 rounded-2xl font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer text-white',
                    pendulumRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-primary hover:bg-primary/90'
                  )}
                >
                  {pendulumRunning ? <Pause size={15} /> : <Play size={15} />}
                  <span>{pendulumRunning ? 'إيقاف مؤقت' : 'بدء التأرجح'}</span>
                </button>
                <button
                  type="button"
                  onClick={resetPendulum}
                  className="py-3 rounded-2xl font-black text-xs flex items-center justify-center gap-1.5 bg-surface-container-low text-primary hover:bg-surface-container cursor-pointer"
                >
                  <RotateCcw size={15} />
                  <span>إعادة ضبط</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-center">
                <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20">
                  <div className="text-[11px] text-on-surface/70">الدور الذاتي T₀</div>
                  <div className="text-lg font-black font-mono text-primary mt-0.5" dir="ltr">
                    {periodSec.toFixed(3)} s
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                  <div className="text-[11px] text-on-surface/70">التواتر f = 1/T₀</div>
                  <div className="text-lg font-black font-mono text-primary mt-0.5" dir="ltr">
                    {freqHz.toFixed(3)} Hz
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-surface-container-low border border-outline/10">
                  <div className="text-[11px] text-on-surface/70">الزاوية اللحظية θ</div>
                  <div className="text-base font-black font-mono text-primary mt-0.5" dir="ltr">
                    {currentThetaDeg.toFixed(1)}°
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-surface-container-low border border-outline/10">
                  <div className="text-[11px] text-on-surface/70">السرعة اللحظية v</div>
                  <div className="text-base font-black font-mono text-primary mt-0.5" dir="ltr">
                    {currentSpeed.toFixed(2)} m/s
                  </div>
                </div>
              </div>
            </aside>

            <div className="lg:col-span-8 space-y-6">
              {/* Pendulum Animation Viewport */}
              <div className="bg-slate-950 rounded-3xl border border-slate-800 p-5 flex flex-col items-center">
                <div className="w-full flex items-center justify-between text-xs text-slate-300 font-mono mb-2">
                  <span>t = {simTime.toFixed(2)} s</span>
                  <span>T₀ = 2π·√(L/g)</span>
                </div>
                <svg viewBox="0 0 320 230" className="w-full max-w-md h-[230px]">
                  <line x1={80} y1={28} x2={240} y2={28} stroke="#475569" strokeWidth={5} strokeLinecap="round" />
                  <line x1={160} y1={28} x2={160} y2={215} stroke="#334155" strokeWidth={1.5} strokeDasharray="4 4" />
                  <line x1={160} y1={28} x2={bobX} y2={bobY} stroke="#e2e8f0" strokeWidth={2.5} />
                  <circle cx={160} cy={28} r={5} fill="#94a3b8" />
                  <circle cx={bobX} cy={bobY} r={16} fill="#38bdf8" stroke="#ffffff" strokeWidth={2} />
                </svg>
              </div>

              {/* Angle vs Time Plot */}
              <div className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-5 shadow-sm">
                <h2 className="text-sm font-black text-primary mb-3">
                  مخطط الاهتزاز الجيبي θ = f(t)
                </h2>
                <div className="h-[220px] w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={pendulumHistory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="t" />
                      <YAxis domain={[-initialAngleDeg - 5, initialAngleDeg + 5]} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="theta"
                        stroke="#10b981"
                        strokeWidth={2.5}
                        dot={false}
                        isAnimationActive={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 3. OPTICS: CONVERGING LENS & SNELL-DESCARTES ==================== */}
        {domain === 'optics' && (
          <div className="space-y-6">
            <div className="inline-flex p-1 rounded-xl bg-surface-container-low border border-outline/15">
              <button
                type="button"
                onClick={() => setOpticsMode('lens')}
                className={cn(
                  'px-4 py-2 rounded-lg text-xs font-bold cursor-pointer',
                  opticsMode === 'lens' ? 'bg-primary text-on-primary' : 'text-primary'
                )}
              >
                العدسة الرقيقة المقربة (الخيال والتكبير)
              </button>
              <button
                type="button"
                onClick={() => setOpticsMode('refraction')}
                className={cn(
                  'px-4 py-2 rounded-lg text-xs font-bold cursor-pointer',
                  opticsMode === 'refraction' ? 'bg-primary text-on-primary' : 'text-primary'
                )}
              >
                قانونا سنيل-ديكارت للانكسار والانعكاس الكلي
              </button>
            </div>

            {opticsMode === 'lens' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <aside className="lg:col-span-4 bg-surface-container-lowest rounded-3xl border border-outline/15 p-5 shadow-sm space-y-4">
                  <h2 className="text-sm font-black text-primary border-b border-outline/10 pb-2">
                    معادلة التوافق للعدسة الرقيقة
                  </h2>

                  <label className="block space-y-1 text-xs font-bold text-primary">
                    <div className="flex justify-between">
                      <span>البعد المحرقي (f = OF&apos;)</span>
                      <span className="font-mono" dir="ltr">
                        {focalCm} cm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={6}
                      max={30}
                      value={focalCm}
                      onChange={(e) => setFocalCm(Number(e.target.value))}
                      className="w-full accent-primary cursor-pointer"
                    />
                  </label>

                  <label className="block space-y-1 text-xs font-bold text-primary">
                    <div className="flex justify-between">
                      <span>بعد الجسم (dₒ = OA)</span>
                      <span className="font-mono" dir="ltr">
                        {objectDistCm} cm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={70}
                      value={objectDistCm}
                      onChange={(e) => setObjectDistCm(Number(e.target.value))}
                      className="w-full accent-indigo-500 cursor-pointer"
                    />
                  </label>

                  <label className="block space-y-1 text-xs font-bold text-primary">
                    <div className="flex justify-between">
                      <span>طول الجسم (AB)</span>
                      <span className="font-mono" dir="ltr">
                        {objectHeightCm} cm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={6}
                      step={0.5}
                      value={objectHeightCm}
                      onChange={(e) => setObjectHeightCm(Number(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                  </label>

                  <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 space-y-2 text-xs">
                    <div className="font-black text-primary flex items-center gap-1.5">
                      <Sparkles size={14} className="text-indigo-600" />
                      <span>خصائص الخيال المتشكل A&apos;B&apos;</span>
                    </div>
                    <p className="font-bold text-on-surface/85">{lensMetrics.natureAr}</p>
                    {!lensMetrics.atFocalPoint && (
                      <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]" dir="ltr">
                        <span>OA&apos; = {lensMetrics.diCm} cm</span>
                        <span>γ = {lensMetrics.gamma}</span>
                      </div>
                    )}
                  </div>
                </aside>

                <div className="lg:col-span-8 bg-slate-950 rounded-3xl border border-slate-800 p-5 flex flex-col justify-center" dir="ltr">
                  <svg viewBox="0 0 480 270" className="w-full h-[300px]">
                    {/* Principal Optical Axis */}
                    <line x1={15} y1={axisY} x2={465} y2={axisY} stroke="#64748b" strokeWidth={1.5} strokeDasharray="5 4" />
                    {/* Converging Lens */}
                    <line x1={lensX} y1={25} x2={lensX} y2={245} stroke="#38bdf8" strokeWidth={3} />
                    <path d={`M${lensX - 7},34 L${lensX},22 L${lensX + 7},34 M${lensX - 7},236 L${lensX},248 L${lensX + 7},236`} fill="none" stroke="#38bdf8" strokeWidth={2.5} />
                    <text x={lensX + 6} y={axisY + 14} fill="#94a3b8" fontSize="11">
                      O
                    </text>

                    {/* Focal Points F and F' */}
                    <circle cx={lensX - focalCm * pxPerCm} cy={axisY} r={3.5} fill="#fbbf24" />
                    <text x={lensX - focalCm * pxPerCm - 4} y={axisY + 16} fill="#fbbf24" fontSize="11">
                      F
                    </text>
                    <circle cx={lensX + focalCm * pxPerCm} cy={axisY} r={3.5} fill="#fbbf24" />
                    <text x={lensX + focalCm * pxPerCm - 4} y={axisY + 16} fill="#fbbf24" fontSize="11">
                      F&apos;
                    </text>

                    {/* Object Arrow AB */}
                    <line x1={objX} y1={axisY} x2={objX} y2={objTopY} stroke="#10b981" strokeWidth={3.5} />
                    <polygon points={`${objX},${objTopY - 4} ${objX - 5},${objTopY + 6} ${objX + 5},${objTopY + 6}`} fill="#10b981" />
                    <text x={objX - 6} y={axisY + 15} fill="#34d399" fontSize="11">
                      A
                    </text>
                    <text x={objX - 6} y={objTopY - 8} fill="#34d399" fontSize="11">
                      B
                    </text>

                    {/* Principal Rays */}
                    {/* Ray 1: Parallel to axis, then through F' */}
                    <line x1={objX} y1={objTopY} x2={lensX} y2={objTopY} stroke="#f59e0b" strokeWidth={1.8} />
                    {!lensMetrics.atFocalPoint && (
                      <>
                        <line x1={lensX} y1={objTopY} x2={465} y2={objTopY + ((465 - lensX) / (focalCm * pxPerCm)) * (axisY - objTopY)} stroke="#f59e0b" strokeWidth={1.8} />
                        {/* Virtual backward extension if image is virtual */}
                        {lensMetrics.diCm! < 0 && (
                          <line x1={lensX} y1={objTopY} x2={imgX} y2={imgTopY} stroke="#f59e0b" strokeWidth={1.4} strokeDasharray="4 4" />
                        )}
                      </>
                    )}

                    {/* Ray 2: Straight through optical center O */}
                    <line x1={objX} y1={objTopY} x2={465} y2={axisY + ((465 - lensX) / (lensX - objX)) * (axisY - objTopY)} stroke="#a78bfa" strokeWidth={1.8} />
                    {!lensMetrics.atFocalPoint && lensMetrics.diCm! < 0 && (
                      <line x1={objX} y1={objTopY} x2={imgX} y2={imgTopY} stroke="#a78bfa" strokeWidth={1.4} strokeDasharray="4 4" />
                    )}

                    {/* Formed Image A'B' */}
                    {!lensMetrics.atFocalPoint && lensMetrics.diCm !== null && Math.abs(lensMetrics.diCm) <= 78 && (
                      <g>
                        <line
                          x1={imgX}
                          y1={axisY}
                          x2={imgX}
                          y2={imgTopY}
                          stroke="#f43f5e"
                          strokeWidth={3.5}
                          strokeDasharray={lensMetrics.diCm < 0 ? '4 3' : undefined}
                        />
                        <text x={imgX + 5} y={axisY + 15} fill="#fb7185" fontSize="11">
                          A&apos;
                        </text>
                        <text x={imgX + 5} y={imgTopY} fill="#fb7185" fontSize="11">
                          B&apos;
                        </text>
                      </g>
                    )}
                  </svg>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <aside className="lg:col-span-4 bg-surface-container-lowest rounded-3xl border border-outline/15 p-5 shadow-sm space-y-4">
                  <h2 className="text-sm font-black text-primary border-b border-outline/10 pb-2">
                    قانونا الانكسار: n₁·sin(i₁) = n₂·sin(i₂)
                  </h2>

                  <label className="block space-y-1 text-xs font-bold text-primary">
                    <span>الوسط الأول (الوارد) n₁</span>
                    <select
                      value={n1}
                      onChange={(e) => setN1(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15"
                    >
                      {OPTICAL_MEDIA.map((m) => (
                        <option key={`n1-${m.label}`} value={m.n}>
                          {m.label} (n = {m.n.toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1 text-xs font-bold text-primary">
                    <span>الوسط الثاني (الكاسر) n₂</span>
                    <select
                      value={n2}
                      onChange={(e) => setN2(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15"
                    >
                      {OPTICAL_MEDIA.map((m) => (
                        <option key={`n2-${m.label}`} value={m.n}>
                          {m.label} (n = {m.n.toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1 text-xs font-bold text-primary">
                    <div className="flex justify-between">
                      <span>زاوية الورود (i₁)</span>
                      <span className="font-mono" dir="ltr">
                        {incidenceDeg}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={88}
                      value={incidenceDeg}
                      onChange={(e) => setIncidenceDeg(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </label>

                  <div
                    className={cn(
                      'p-4 rounded-2xl border space-y-1 text-xs',
                      refractionMetrics.totalInternalReflection
                        ? 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300'
                        : 'bg-sky-500/10 border-sky-500/25 text-primary'
                    )}
                  >
                    {refractionMetrics.totalInternalReflection ? (
                      <>
                        <div className="font-black">ظاهرة الانعكاس الكلي الداخلي!</div>
                        <p>
                          زاوية الورود ({incidenceDeg}°) أكبر من الزاوية الحدية ({refractionMetrics.criticalAngleDeg}°)، لذا ينعكس الشعاع كلياً داخل الوسط الأول.
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="font-black">
                          زاوية الانكسار (i₂):{' '}
                          <span className="font-mono text-base">{refractionMetrics.refractedDeg}°</span>
                        </div>
                        <p>زاوية الانحراف |D| = {refractionMetrics.deviationDeg}°</p>
                        {refractionMetrics.criticalAngleDeg !== null && (
                          <p>الزاوية الحدية (iₗ) = {refractionMetrics.criticalAngleDeg}°</p>
                        )}
                      </>
                    )}
                  </div>
                </aside>

                <div className="lg:col-span-8 bg-slate-950 rounded-3xl border border-slate-800 p-5 flex items-center justify-center" dir="ltr">
                  <svg viewBox="0 0 440 270" className="w-full h-[300px]">
                    {/* Upper Medium 1 & Lower Medium 2 */}
                    <rect x={0} y={0} width={440} height={135} fill="#0f172a" />
                    <rect x={0} y={135} width={440} height={135} fill="#082f49" fillOpacity={0.75} />
                    {/* Interface Diopter */}
                    <line x1={20} y1={135} x2={420} y2={135} stroke="#38bdf8" strokeWidth={2} />
                    {/* Normal Line */}
                    <line x1={220} y1={15} x2={220} y2={255} stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4 4" />

                    {/* Incident Ray */}
                    <line x1={incStartX} y1={incStartY} x2={220} y2={135} stroke="#facc15" strokeWidth={3.2} />
                    {/* Reflected Ray */}
                    <line
                      x1={220}
                      y1={135}
                      x2={reflEndX}
                      y2={reflEndY}
                      stroke={refractionMetrics.totalInternalReflection ? '#f43f5e' : '#facc15'}
                      strokeOpacity={refractionMetrics.totalInternalReflection ? 1 : 0.35}
                      strokeWidth={refractionMetrics.totalInternalReflection ? 3.2 : 1.8}
                      strokeDasharray={refractionMetrics.totalInternalReflection ? undefined : '4 4'}
                    />
                    {/* Refracted Ray */}
                    {!refractionMetrics.totalInternalReflection && (
                      <line x1={220} y1={135} x2={refrEndX} y2={refrEndY} stroke="#34d399" strokeWidth={3.2} />
                    )}

                    <text x={24} y={32} fill="#cbd5e1" fontSize="12" fontFamily="monospace">
                      n₁ = {n1.toFixed(2)} | i₁ = {incidenceDeg}°
                    </text>
                    <text x={24} y={248} fill="#7dd3fc" fontSize="12" fontFamily="monospace">
                      n₂ = {n2.toFixed(2)} |{' '}
                      {refractionMetrics.totalInternalReflection
                        ? 'Total Internal Reflection'
                        : `i₂ = ${refractionMetrics.refractedDeg}°`}
                    </text>
                  </svg>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
