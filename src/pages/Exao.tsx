import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Cable,
  Check,
  Download,
  FileSpreadsheet,
  Pause,
  Play,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useRegisterPageAi } from '../context/PageAiContext';
import { cn } from '../lib/utils';

type ExperimentMode = 'rc_charge' | 'titration' | 'kinematics' | 'csv_import' | 'web_serial';

interface DataPoint {
  x: number;
  y: number;
}

interface SerialPortLike {
  readable: ReadableStream<Uint8Array> | null;
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
}

interface WebSerialNavigator {
  serial?: {
    requestPort: () => Promise<SerialPortLike>;
  };
}

function parseExaoCsvText(rawText: string): {
  points: DataPoint[];
  xLabel?: string;
  yLabel?: string;
} {
  const lines = rawText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { points: [] };
  }

  let xLabel: string | undefined;
  let yLabel: string | undefined;
  const points: DataPoint[] = [];

  lines.forEach((line, index) => {
    const delimiter = line.includes(';') ? ';' : ',';
    const parts = line.split(delimiter).map((part) => part.trim().replace(/^"|"$/g, ''));
    if (parts.length < 2) return;

    const xVal = Number(parts[0].replace(',', '.'));
    const yVal = Number(parts[1].replace(',', '.'));

    if (index === 0 && (Number.isNaN(xVal) || Number.isNaN(yVal))) {
      xLabel = parts[0] || undefined;
      yLabel = parts[1] || undefined;
      return;
    }

    if (Number.isFinite(xVal) && Number.isFinite(yVal)) {
      points.push({ x: Number(xVal.toFixed(4)), y: Number(yVal.toFixed(4)) });
    }
  });

  return { points, xLabel, yLabel };
}

function downloadUtf8Csv(filename: string, csvBody: string) {
  const blob = new Blob(['\ufeff', csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

const BUILTIN_EXPERIMENTS = {
  rc_charge: {
    name: 'شحن مكثفة (RC)',
    xLabel: 'الزمن (s)',
    yLabel: 'التوتر (V)',
    color: '#8b5cf6',
    maxX: 5,
    maxY: 12,
    generatePoint: (t: number) => ({
      x: Number(t.toFixed(2)),
      y: Number((10 * (1 - Math.exp(-t / 1))).toFixed(2)),
    }),
  },
  titration: {
    name: 'معايرة حمض-أساس',
    xLabel: 'الحجم (mL)',
    yLabel: 'pH',
    color: '#ec4899',
    maxX: 25,
    maxY: 14,
    generatePoint: (v: number) => {
      const vEq = 10;
      const ph = 7 + 5 * Math.atan(v - vEq);
      return {
        x: Number(v.toFixed(1)),
        y: Number(Math.max(0, Math.min(14, ph)).toFixed(2)),
      };
    },
  },
  kinematics: {
    name: 'السقوط الحر (السرعة)',
    xLabel: 'الزمن (s)',
    yLabel: 'السرعة (m/s)',
    color: '#10b981',
    maxX: 3,
    maxY: 30,
    generatePoint: (t: number) => ({
      x: Number(t.toFixed(2)),
      y: Number((9.8 * t).toFixed(2)),
    }),
  },
} as const;

export default function Exao() {
  const navigate = useNavigate();
  const [activeMode, setActiveMode] = useState<ExperimentMode>('rc_charge');
  const [isPlaying, setIsPlaying] = useState(false);
  const [data, setData] = useState<DataPoint[]>([]);
  const [time, setTime] = useState(0);

  // CSV Import state
  const [importedLabels, setImportedLabels] = useState<{
    name: string;
    xLabel: string;
    yLabel: string;
  }>({
    name: 'بيانات مستوردة (CSV)',
    xLabel: 'المتغير X',
    yLabel: 'القياس Y',
  });
  const [ioNotice, setIoNotice] = useState<string | null>(null);
  const [ioError, setIoError] = useState<string | null>(null);

  // Web Serial state
  const [baudRate, setBaudRate] = useState<9600 | 115200>(9600);
  const [serialConnected, setSerialConnected] = useState(false);

  const animationRef = useRef<number>(0);
  const timeRef = useRef<number>(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const serialPortRef = useRef<SerialPortLike | null>(null);
  const serialReaderRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const serialActiveRef = useRef<boolean>(false);

  const serialSupported = typeof navigator !== 'undefined' && 'serial' in navigator;

  const isBuiltinMode =
    activeMode === 'rc_charge' || activeMode === 'titration' || activeMode === 'kinematics';

  const currentExpMeta = useMemo(() => {
    if (isBuiltinMode) {
      const cfg = BUILTIN_EXPERIMENTS[activeMode];
      return {
        name: cfg.name,
        xLabel: cfg.xLabel,
        yLabel: cfg.yLabel,
        color: cfg.color,
        maxX: cfg.maxX,
        maxY: cfg.maxY,
      };
    }

    if (activeMode === 'csv_import') {
      return {
        name: importedLabels.name,
        xLabel: importedLabels.xLabel,
        yLabel: importedLabels.yLabel,
        color: '#0ea5e9',
        maxX: undefined,
        maxY: undefined,
      };
    }

    return {
      name: 'استقبال مباشر عبر المنفذ التسلسلي (Web Serial)',
      xLabel: 'الزمن (s)',
      yLabel: 'إشارة المستشعر',
      color: '#f59e0b',
      maxX: undefined,
      maxY: undefined,
    };
  }, [activeMode, importedLabels, isBuiltinMode]);

  const disconnectSerial = useCallback(async () => {
    serialActiveRef.current = false;
    try {
      if (serialReaderRef.current) {
        await serialReaderRef.current.cancel();
        serialReaderRef.current.releaseLock();
        serialReaderRef.current = null;
      }
    } catch {
      // Ignore cleanup errors during disconnect
    }
    try {
      if (serialPortRef.current) {
        await serialPortRef.current.close();
        serialPortRef.current = null;
      }
    } catch {
      // Ignore close errors
    }
    setSerialConnected(false);
  }, []);

  const resetExperiment = useCallback(() => {
    setIsPlaying(false);
    timeRef.current = 0;
    setTime(0);
    setData([]);
    setIoError(null);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
  }, []);

  const handleSelectMode = useCallback(
    (nextMode: ExperimentMode) => {
      if (nextMode !== 'web_serial' && serialConnected) {
        void disconnectSerial();
      }
      setActiveMode(nextMode);
      setIsPlaying(false);
      timeRef.current = 0;
      setTime(0);
      if (nextMode !== 'csv_import') {
        setData([]);
      }
      setIoError(null);
      setIoNotice(null);
    },
    [disconnectSerial, serialConnected]
  );

  // Built-in simulation loop (React 19 StrictMode safe)
  useEffect(() => {
    if (!isPlaying || !isBuiltinMode) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      return;
    }

    const expConfig = BUILTIN_EXPERIMENTS[activeMode];
    let lastTimestamp = performance.now();

    const step = (timestamp: number) => {
      const delta = Math.min(0.08, (timestamp - lastTimestamp) / 1000);
      lastTimestamp = timestamp;

      const nextTime = timeRef.current + (activeMode === 'titration' ? delta * 5 : delta);
      if (nextTime >= expConfig.maxX) {
        timeRef.current = expConfig.maxX;
        setTime(expConfig.maxX);
        setData((prevData) => {
          const finalPoint = expConfig.generatePoint(expConfig.maxX);
          const lastX = prevData[prevData.length - 1]?.x;
          return lastX === finalPoint.x ? prevData : [...prevData, finalPoint];
        });
        setIsPlaying(false);
        return;
      }

      timeRef.current = nextTime;
      setTime(nextTime);
      const newPoint = expConfig.generatePoint(nextTime);
      setData((prevData) => {
        if (
          prevData.length === 0 ||
          newPoint.x - prevData[prevData.length - 1].x > expConfig.maxX / 100
        ) {
          return [...prevData, newPoint];
        }
        return prevData;
      });

      animationRef.current = requestAnimationFrame(step);
    };

    animationRef.current = requestAnimationFrame(step);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [activeMode, isBuiltinMode, isPlaying]);

  useEffect(() => {
    return () => {
      void disconnectSerial();
    };
  }, [disconnectSerial]);

  const handleCsvFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIoError(null);
    setIoNotice(null);
    try {
      const content = await file.text();
      const parsed = parseExaoCsvText(content);
      if (parsed.points.length < 2) {
        setIoError('الملف لا يحتوي على عمودين رقميين كافيين (مطلوب نقطتان على الأقل بصيغة X,Y).');
        return;
      }
      setImportedLabels({
        name: file.name,
        xLabel: parsed.xLabel || 'المتغير X',
        yLabel: parsed.yLabel || 'القياس Y',
      });
      setActiveMode('csv_import');
      setIsPlaying(false);
      setData(parsed.points);
      setTime(parsed.points[parsed.points.length - 1].x);
      setIoNotice(`تم استيراد ${parsed.points.length} نقطة قياس بنجاح من ${file.name}.`);
    } catch {
      setIoError('تعذر قراءة ملف CSV. تأكد من أن الترميز UTF-8 والفاصل هو فاصلة أو فاصلة منقوطة.');
    }
  };

  const handleConnectWebSerial = async () => {
    setIoError(null);
    setIoNotice(null);
    const nav = navigator as unknown as WebSerialNavigator;
    if (!nav.serial) {
      setIoError('متصفحك الحالي لا يدعم واجهة Web Serial API (استخدم Chrome أو Edge عبر HTTPS).');
      return;
    }

    try {
      const port = await nav.serial.requestPort();
      await port.open({ baudRate });
      if (!port.readable) {
        throw new Error('المنفذ التسلسلي غير قابل للقراءة.');
      }

      serialPortRef.current = port;
      serialActiveRef.current = true;
      setActiveMode('web_serial');
      setIsPlaying(false);
      setData([]);
      timeRef.current = 0;
      setTime(0);
      setSerialConnected(true);
      setIoNotice(`متصل بالمنفذ التسلسلي بسرعة ${baudRate} baud — جاهز لاستقبال القراءات.`);

      const reader = port.readable.getReader();
      serialReaderRef.current = reader;
      const decoder = new TextDecoder();
      const startedAt = performance.now();
      let lineBuffer = '';

      while (serialActiveRef.current) {
        const { value, done } = await reader.read();
        if (done) break;
        if (!value) continue;

        lineBuffer += decoder.decode(value, { stream: true });
        const lines = lineBuffer.split(/\r?\n/);
        lineBuffer = lines.pop() ?? '';

        const incomingPoints: DataPoint[] = [];
        for (const rawLine of lines) {
          const clean = rawLine.trim();
          if (!clean) continue;
          const sep = clean.includes(';') ? ';' : ',';
          const parts = clean.split(sep).map((s) => Number(s.trim()));

          if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
            incomingPoints.push({ x: Number(parts[0].toFixed(3)), y: Number(parts[1].toFixed(3)) });
          } else if (parts.length === 1 && Number.isFinite(parts[0])) {
            const elapsedSec = Number(((performance.now() - startedAt) / 1000).toFixed(2));
            incomingPoints.push({ x: elapsedSec, y: Number(parts[0].toFixed(3)) });
          }
        }

        if (incomingPoints.length > 0) {
          const latest = incomingPoints[incomingPoints.length - 1];
          timeRef.current = latest.x;
          setTime(latest.x);
          setData((prev) => [...prev, ...incomingPoints].slice(-300));
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.toLowerCase().includes('no port selected')) {
        setIoError(`تعذر الاتصال بالمنفذ التسلسلي: ${msg}`);
      }
      await disconnectSerial();
    }
  };

  const handleExportCsv = () => {
    if (data.length === 0) return;
    const header = `${currentExpMeta.xLabel},${currentExpMeta.yLabel}`;
    const rows = data.map((pt) => `${pt.x},${pt.y}`);
    downloadUtf8Csv(`exao_${activeMode}_${new Date().toISOString().split('T')[0]}.csv`, [header, ...rows].join('\n'));
  };

  const handleDownloadSampleCsv = () => {
    const sampleRows = [
      'الزمن (s),التوتر Uc (V)',
      '0.0,0.00',
      '0.5,3.93',
      '1.0,6.32',
      '1.5,7.77',
      '2.0,8.65',
      '3.0,9.50',
      '4.0,9.82',
      '5.0,9.93',
    ].join('\n');
    downloadUtf8Csv('exao_sample_rc_curve.csv', sampleRows);
  };

  const summaryStats = useMemo(() => {
    if (data.length === 0) return null;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const pt of data) {
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
    }
    const first = data[0];
    const last = data[data.length - 1];
    const dx = last.x - first.x;
    const avgSlope = data.length >= 2 && Math.abs(dx) > 1e-9 ? (last.y - first.y) / dx : null;
    return {
      minY: Number(minY.toFixed(3)),
      maxY: Number(maxY.toFixed(3)),
      latestY: Number(last.y.toFixed(3)),
      avgSlope: avgSlope !== null ? Number(avgSlope.toFixed(3)) : null,
    };
  }, [data]);

  useRegisterPageAi({
    pageId: 'exao-lab',
    titleAr: 'التجريب المدعم بالحاسوب (EXAO)',
    supportsStemTutor: true,
    stemState: useMemo(
      () => ({
        activeMode,
        experimentName: currentExpMeta.name,
        xLabel: currentExpMeta.xLabel,
        yLabel: currentExpMeta.yLabel,
        isPlaying,
        serialConnected,
        currentX: Number(time.toFixed(2)),
        recordedPointsCount: data.length,
        summaryStats,
        latestPoints: data.slice(-5),
      }),
      [
        activeMode,
        currentExpMeta.name,
        currentExpMeta.xLabel,
        currentExpMeta.yLabel,
        data,
        isPlaying,
        serialConnected,
        summaryStats,
        time,
      ]
    ),
  });

  return (
    <div className="flex flex-col min-h-screen bg-surface rtl font-sans" dir="rtl">
      <Helmet>
        <title>التجريب المدعم بالحاسوب EXAO | الأرضية الرقمية</title>
      </Helmet>

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-outline/10 bg-surface/85 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="الرجوع"
            className="p-2 hover:bg-surface-container-high rounded-full transition-colors flex-shrink-0 cursor-pointer"
          >
            <ArrowLeft size={20} className="text-on-surface-variant rotate-180" />
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-black bg-gradient-to-l from-indigo-500 to-purple-500 bg-clip-text text-transparent flex items-center gap-2">
              <Activity size={22} className="text-indigo-500" />
              <span>التجريب المدعم بالحاسوب (EXAO)</span>
            </h1>
            <p className="text-xs text-on-surface/65">
              محاكاة منحنيات المعايرة والدارات، استيراد قياسات CSV، أو البث الحي من Arduino/المستشعرات عبر USB
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt"
            onChange={handleCsvFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/25 text-xs font-bold hover:bg-sky-500/20 flex items-center gap-1.5 cursor-pointer"
          >
            <Upload size={15} />
            <span>استيراد CSV</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSampleCsv}
            className="px-3 py-2 rounded-xl bg-surface-container-low text-primary border border-outline/15 text-xs font-bold hover:border-primary/40 flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet size={15} />
            <span>نموذج CSV</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar Controls */}
        <aside className="w-full lg:w-80 bg-surface-container-lowest border-l border-outline/10 p-5 flex flex-col gap-6">
          <div className="space-y-3">
            <h2 className="font-black text-primary text-sm border-b border-outline/10 pb-2">
              مصدر البيانات والتجربة
            </h2>
            <div className="flex flex-col gap-2">
              {(Object.keys(BUILTIN_EXPERIMENTS) as Array<keyof typeof BUILTIN_EXPERIMENTS>).map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectMode(key)}
                    className={cn(
                      'text-start p-3.5 rounded-2xl transition-all border font-bold text-xs flex justify-between items-center cursor-pointer',
                      activeMode === key
                        ? 'bg-indigo-500/10 border-indigo-500 text-indigo-700 dark:text-indigo-300'
                        : 'bg-surface border-outline/10 text-on-surface hover:bg-surface-container'
                    )}
                  >
                    <span>{BUILTIN_EXPERIMENTS[key].name}</span>
                    {activeMode === key && <Check size={16} className="text-indigo-500" />}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'text-start p-3.5 rounded-2xl transition-all border font-bold text-xs flex justify-between items-center cursor-pointer',
                  activeMode === 'csv_import'
                    ? 'bg-sky-500/10 border-sky-500 text-sky-700 dark:text-sky-300'
                    : 'bg-surface border-outline/10 text-on-surface hover:bg-surface-container'
                )}
              >
                <span>بيانات مستوردة من ملف (CSV)</span>
                <Upload size={15} className="text-sky-500" />
              </button>
            </div>
          </div>

          {/* Built-in Simulation Playback */}
          {isBuiltinMode && (
            <div className="space-y-3">
              <h2 className="font-black text-primary text-sm border-b border-outline/10 pb-2">
                التحكم في المحاكاة
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  disabled={time >= BUILTIN_EXPERIMENTS[activeMode].maxX}
                  className={cn(
                    'col-span-2 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer',
                    isPlaying
                      ? 'bg-amber-500 text-white hover:bg-amber-600'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700',
                    time >= BUILTIN_EXPERIMENTS[activeMode].maxX ? 'opacity-50 cursor-not-allowed' : ''
                  )}
                >
                  {isPlaying ? (
                    <>
                      <Pause fill="currentColor" size={18} /> إيقاف مؤقت
                    </>
                  ) : (
                    <>
                      <Play fill="currentColor" size={18} /> {data.length > 0 ? 'متابعة' : 'بدء القياس'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={resetExperiment}
                  className="py-2.5 bg-surface-container text-on-surface hover:bg-surface-container-high rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw size={15} />
                  <span>إعادة</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={data.length === 0}
                  className="py-2.5 bg-surface-container text-on-surface hover:bg-surface-container-high rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Download size={15} />
                  <span>تصدير CSV</span>
                </button>
              </div>
            </div>
          )}

          {/* Export / Reset for CSV or Serial */}
          {!isBuiltinMode && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={resetExperiment}
                className="py-2.5 bg-surface-container text-on-surface hover:bg-surface-container-high rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>مسح المنحنى</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={data.length === 0}
                className="py-2.5 bg-surface-container text-on-surface hover:bg-surface-container-high rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Download size={15} />
                <span>تصدير CSV</span>
              </button>
            </div>
          )}

          {/* Web Serial Live Sensor Box */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-primary flex items-center gap-1.5">
                <Cable size={15} className="text-amber-600" />
                <span>واجهة المستشعرات الحية (Web Serial)</span>
              </h3>
              <select
                value={baudRate}
                onChange={(e) => setBaudRate(Number(e.target.value) as 9600 | 115200)}
                disabled={serialConnected}
                aria-label="سرعة الاتصال التسلسلي"
                className="px-2 py-1 rounded-lg bg-surface border border-outline/15 text-[11px] font-mono"
              >
                <option value={9600}>9600</option>
                <option value={115200}>115200</option>
              </select>
            </div>

            {serialSupported ? (
              <button
                type="button"
                onClick={() => {
                  if (serialConnected) {
                    void disconnectSerial();
                  } else {
                    void handleConnectWebSerial();
                  }
                }}
                className={cn(
                  'w-full py-2.5 rounded-xl text-xs font-black transition-colors cursor-pointer text-white',
                  serialConnected
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                )}
              >
                {serialConnected ? 'قطع الاتصال التسلسلي' : 'ربط منفذ USB / Arduino'}
              </button>
            ) : (
              <p className="text-[11px] text-on-surface/75 leading-relaxed">
                متصفحك الحالي لا يدعم Web Serial. افتح المنصة عبر Chrome أو Edge لربط لاقط EXAO أو بطاقة Arduino مباشرة، أو استعمل استيراد CSV أعلاه.
              </p>
            )}
          </div>

          {/* Metrics Summary */}
          {summaryStats && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-indigo-500/10 text-primary p-4 rounded-2xl border border-indigo-500/20 space-y-3"
            >
              <h3 className="font-black text-xs flex items-center gap-1.5">
                <Activity size={15} className="text-indigo-500" />
                <span>ملخص القياسات ({data.length} نقطة)</span>
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-on-surface/65">{currentExpMeta.xLabel}</div>
                  <div className="font-black text-base font-mono" dir="ltr">
                    {time.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-on-surface/65">آخر {currentExpMeta.yLabel}</div>
                  <div className="font-black text-base font-mono" dir="ltr">
                    {summaryStats.latestY}
                  </div>
                </div>
                <div>
                  <div className="text-on-surface/65">الأدنى / الأقصى</div>
                  <div className="font-bold font-mono text-[11px]" dir="ltr">
                    {summaryStats.minY} → {summaryStats.maxY}
                  </div>
                </div>
                <div>
                  <div className="text-on-surface/65">الميل المتوسط (ΔY/ΔX)</div>
                  <div className="font-bold font-mono text-[11px]" dir="ltr">
                    {summaryStats.avgSlope !== null ? summaryStats.avgSlope : '—'}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </aside>

        {/* Main Chart Area */}
        <main className="flex-1 bg-surface-container-lowest p-4 md:p-8 flex flex-col gap-4">
          {(ioError || ioNotice) && (
            <div
              className={cn(
                'p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2',
                ioError
                  ? 'bg-error/10 border-error/25 text-error'
                  : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
              )}
            >
              <AlertCircle size={16} className="shrink-0" />
              <span>{ioError || ioNotice}</span>
            </div>
          )}

          <div className="flex-1 bg-surface rounded-[2rem] shadow-sm border border-outline/10 p-4 md:p-8 flex flex-col">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
              <div>
                <h2 className="text-xl font-black text-primary mb-1">{currentExpMeta.name}</h2>
                <p className="text-xs text-on-surface/65 font-medium">
                  تطور {currentExpMeta.yLabel} بدلالة {currentExpMeta.xLabel}
                </p>
              </div>
              {(isPlaying || serialConnected) && (
                <div className="flex items-center gap-2 text-error font-bold text-xs bg-error/10 px-3 py-1.5 rounded-full animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-error" />
                  <span>
                    {serialConnected ? 'استقبال القراءات من المنفذ التسلسلي...' : 'التقاط البيانات جارٍ...'}
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 w-full min-h-[380px]" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data}
                  margin={{ top: 20, right: 30, left: 20, bottom: 25 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="x"
                    type="number"
                    domain={
                      currentExpMeta.maxX !== undefined ? [0, currentExpMeta.maxX] : ['auto', 'auto']
                    }
                    label={{ value: currentExpMeta.xLabel, position: 'bottom', offset: 0 }}
                    stroke="#94a3b8"
                    tick={{ fill: '#64748b' }}
                  />
                  <YAxis
                    domain={
                      currentExpMeta.maxY !== undefined ? [0, currentExpMeta.maxY] : ['auto', 'auto']
                    }
                    label={{
                      value: currentExpMeta.yLabel,
                      angle: -90,
                      position: 'insideLeft',
                      offset: -5,
                    }}
                    stroke="#94a3b8"
                    tick={{ fill: '#64748b' }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '16px',
                      border: 'none',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                    }}
                    labelFormatter={(value) => `${currentExpMeta.xLabel}: ${value}`}
                  />

                  {activeMode === 'rc_charge' && (
                    <ReferenceLine
                      y={10}
                      stroke="#cbd5e1"
                      strokeDasharray="3 3"
                      label={{ position: 'top', value: 'E = 10V', fill: '#94a3b8' }}
                    />
                  )}
                  {activeMode === 'titration' && (
                    <ReferenceLine
                      x={10}
                      stroke="#cbd5e1"
                      strokeDasharray="3 3"
                      label={{ position: 'right', value: 'V_eq = 10mL', fill: '#94a3b8' }}
                    />
                  )}

                  <Line
                    type="monotone"
                    dataKey="y"
                    stroke={currentExpMeta.color}
                    strokeWidth={3.5}
                    dot={activeMode === 'csv_import'}
                    activeDot={{ r: 7, strokeWidth: 2, fill: '#fff', stroke: currentExpMeta.color }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
