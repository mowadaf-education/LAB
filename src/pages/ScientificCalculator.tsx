import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft,
  Atom,
  Beaker,
  Calculator,
  Copy,
  Delete,
  FlaskConical,
  History,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useRegisterPageAi } from '../context/PageAiContext';
import { cn } from '../lib/utils';

type AngleUnit = 'deg' | 'rad';
type CalcTab = 'calc' | 'chemistry' | 'constants';
type UnitCategory = 'mass' | 'volume' | 'pressure' | 'temperature' | 'energy';

interface HistoryEntry {
  id: string;
  expr: string;
  result: string;
  angleUnit: AngleUnit;
}

const LAB_REAGENT_PRESETS = [
  { name: 'هيدروكسيد الصوديوم (NaOH)', molarMass: 40.0 },
  { name: 'كلوريد الصوديوم (NaCl)', molarMass: 58.44 },
  { name: 'برمنغنات البوتاسيوم (KMnO4)', molarMass: 158.03 },
  { name: 'أوكسالات الصوديوم (Na2C2O4)', molarMass: 134.0 },
  { name: 'كبريتات النحاس المائية (CuSO4·5H2O)', molarMass: 249.68 },
  { name: 'الغلوكوز (C6H12O6)', molarMass: 180.16 },
  { name: 'حمض الأكساليك (H2C2O4·2H2O)', molarMass: 126.07 },
];

const SCIENTIFIC_CONSTANTS = [
  { symbol: 'Nₐ', nameAr: 'ثابت أفوغادرو', value: 6.02214076e23, unit: 'mol⁻¹' },
  { symbol: 'R', nameAr: 'ثابت الغازات المثالية', value: 8.3144626, unit: 'J·mol⁻¹·K⁻¹' },
  { symbol: 'g', nameAr: 'تسارع الجاذبية الأرضية', value: 9.81, unit: 'm·s⁻²' },
  { symbol: 'c', nameAr: 'سرعة الضوء في الفراغ', value: 2.99792458e8, unit: 'm·s⁻¹' },
  { symbol: 'h', nameAr: 'ثابت بلانك', value: 6.62607015e-34, unit: 'J·s' },
  { symbol: 'e', nameAr: 'الشحنة العنصرية', value: 1.60217663e-19, unit: 'C' },
  { symbol: 'F', nameAr: 'ثابت فاراداي', value: 96485.332, unit: 'C·mol⁻¹' },
  { symbol: 'Vₘ', nameAr: 'الحجم المولي النظامي (CNTP)', value: 22.4, unit: 'L·mol⁻¹' },
];

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n) || n > 170) {
    throw new Error('عامل غير صالح');
  }
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: string }
  | { type: 'paren'; value: '(' | ')' };

function tokenize(raw: string): Token[] {
  const s = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/\s+/g, '');

  const tokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if ((ch >= '0' && ch <= '9') || ch === '.') {
      let numStr = '';
      while (i < s.length && ((s[i] >= '0' && s[i] <= '9') || s[i] === '.')) {
        numStr += s[i++];
      }
      if (i < s.length && (s[i] === 'e' || s[i] === 'E')) {
        const nextCh = s[i + 1];
        if ((nextCh >= '0' && nextCh <= '9') || nextCh === '+' || nextCh === '-') {
          numStr += s[i++];
          if (s[i] === '+' || s[i] === '-') numStr += s[i++];
          while (i < s.length && s[i] >= '0' && s[i] <= '9') {
            numStr += s[i++];
          }
        }
      }
      const parsed = Number(numStr);
      if (Number.isNaN(parsed)) throw new Error('رقم غير صالح');
      tokens.push({ type: 'num', value: parsed });
      continue;
    }

    if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z')) {
      let ident = '';
      while (
        i < s.length &&
        ((s[i] >= 'a' && s[i] <= 'z') ||
          (s[i] >= 'A' && s[i] <= 'Z') ||
          (s[i] >= '0' && s[i] <= '9'))
      ) {
        ident += s[i++].toLowerCase();
      }
      tokens.push({ type: 'ident', value: ident });
      continue;
    }

    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i++;
      continue;
    }

    if ('+-*/^%!'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    throw new Error(`رمز غير مدعوم: ${ch}`);
  }

  return tokens;
}

export function evaluateScientificExpression(
  expression: string,
  angleUnit: AngleUnit,
  ansValue: number
): number {
  const tokens = tokenize(expression);
  if (tokens.length === 0) throw new Error('تعبير فارغ');
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const toRad = (v: number) => (angleUnit === 'deg' ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (angleUnit === 'deg' ? (v * 180) / Math.PI : v);

  function parseExpression(): number {
    let left = parseTerm();
    while (peek()?.type === 'op' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = consume().value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek()?.type === 'op' && (peek()!.value === '*' || peek()!.value === '/' || peek()!.value === '%')) {
      const op = consume().value;
      const right = parsePower();
      if (op === '*') left *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('لا يمكن القسمة على صفر');
        left /= right;
      } else {
        left %= right;
      }
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek()?.type === 'op' && peek()!.value === '^') {
      consume();
      const exponent = parsePower();
      return Math.pow(base, exponent);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = consume().value;
      const val = parseUnary();
      return op === '-' ? -val : val;
    }
    return parsePostfix();
  }

  function parsePostfix(): number {
    let val = parsePrimary();
    while (peek()?.type === 'op' && peek()!.value === '!') {
      consume();
      val = factorial(val);
    }
    return val;
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error('صيغة غير مكتملة');

    if (tok.type === 'num') {
      consume();
      return tok.value;
    }

    if (tok.type === 'paren' && tok.value === '(') {
      consume();
      const val = parseExpression();
      const close = consume();
      if (!close || close.type !== 'paren' || close.value !== ')') {
        throw new Error('قوس مغلق مفقود');
      }
      return val;
    }

    if (tok.type === 'ident') {
      consume();
      const name = tok.value;
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      if (name === 'ans') return ansValue;

      // Function call expecting (...) or unary primary
      let arg: number;
      if (peek()?.type === 'paren' && peek()!.value === '(') {
        consume();
        arg = parseExpression();
        const close = consume();
        if (!close || close.type !== 'paren' || close.value !== ')') {
          throw new Error('قوس مغلق مفقود للدالة');
        }
      } else {
        arg = parseUnary();
      }

      switch (name) {
        case 'sin':
          return Math.sin(toRad(arg));
        case 'cos':
          return Math.cos(toRad(arg));
        case 'tan':
          return Math.tan(toRad(arg));
        case 'asin':
          return fromRad(Math.asin(arg));
        case 'acos':
          return fromRad(Math.acos(arg));
        case 'atan':
          return fromRad(Math.atan(arg));
        case 'sqrt':
          if (arg < 0) throw new Error('جذر عدد سالب غير حقيقي');
          return Math.sqrt(arg);
        case 'log':
          if (arg <= 0) throw new Error('لوغاريتم غير معرف');
          return Math.log10(arg);
        case 'ln':
          if (arg <= 0) throw new Error('اللوغاريتم النيبيري غير معرف');
          return Math.log(arg);
        case 'abs':
          return Math.abs(arg);
        case 'exp':
          return Math.exp(arg);
        default:
          throw new Error(`دالة غير معروفة: ${name}`);
      }
    }

    throw new Error('صيغة رياضية غير صالحة');
  }

  const result = parseExpression();
  if (pos < tokens.length) throw new Error('رموز إضافية غير متوقعة');
  if (!Number.isFinite(result)) throw new Error('نتيجة خارج النطاق');
  return result;
}

function formatCalcNumber(num: number): string {
  if (Math.abs(num) < 1e-12) return '0';
  if (Math.abs(num) >= 1e10 || Math.abs(num) < 1e-5) {
    return num.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return Number(num.toPrecision(12)).toString();
}

const UNIT_CONVERSIONS: Record<
  UnitCategory,
  { label: string; units: Array<{ key: string; label: string; factorToBase: number }> }
> = {
  mass: {
    label: 'الكتلة (Mass)',
    units: [
      { key: 'mg', label: 'ميليغرام (mg)', factorToBase: 0.001 },
      { key: 'g', label: 'غرام (g)', factorToBase: 1 },
      { key: 'kg', label: 'كيلوغرام (kg)', factorToBase: 1000 },
    ],
  },
  volume: {
    label: 'الحجم (Volume)',
    units: [
      { key: 'ml', label: 'ميليلتر (mL / cm³)', factorToBase: 0.001 },
      { key: 'l', label: 'لتر (L / dm³)', factorToBase: 1 },
      { key: 'm3', label: 'متر مكعب (m³)', factorToBase: 1000 },
    ],
  },
  pressure: {
    label: 'الضغط (Pressure)',
    units: [
      { key: 'pa', label: 'باسكال (Pa)', factorToBase: 1 },
      { key: 'hpa', label: 'هكتوباسكال (hPa)', factorToBase: 100 },
      { key: 'bar', label: 'بار (bar)', factorToBase: 100000 },
      { key: 'atm', label: 'ضغط جوي (atm)', factorToBase: 101325 },
    ],
  },
  temperature: {
    label: 'درجة الحرارة (Temperature)',
    units: [
      { key: 'c', label: 'سيلسيوس (°C)', factorToBase: 1 },
      { key: 'k', label: 'كلفن (K)', factorToBase: 1 },
    ],
  },
  energy: {
    label: 'الطاقة (Energy)',
    units: [
      { key: 'j', label: 'جول (J)', factorToBase: 1 },
      { key: 'kj', label: 'كيلوجول (kJ)', factorToBase: 1000 },
      { key: 'cal', label: 'سعرة (cal)', factorToBase: 4.184 },
      { key: 'ev', label: 'إلكترون-فولط (eV)', factorToBase: 1.60217663e-19 },
    ],
  },
};

export default function ScientificCalculator() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<CalcTab>('calc');

  // Calculator state
  const [expr, setExpr] = useState('');
  const [displayResult, setDisplayResult] = useState('0');
  const [calcError, setCalcError] = useState<string | null>(null);
  const [angleUnit, setAngleUnit] = useState<AngleUnit>('deg');
  const [ansValue, setAnsValue] = useState(0);
  const [memoryValue, setMemoryValue] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copiedFlag, setCopiedFlag] = useState(false);

  // Chemistry Prep State: C1 * V1 = C2 * V2
  const [c1, setC1] = useState('1.0');
  const [c2, setC2] = useState('0.1');
  const [v2Ml, setV2Ml] = useState('250');

  // Molar preparation state: m = C * V(L) * M
  const [selectedMolarMass, setSelectedMolarMass] = useState('40.0');
  const [targetMolarity, setTargetMolarity] = useState('0.5');
  const [prepVolumeMl, setPrepVolumeMl] = useState('500');
  const [phInput, setPhInput] = useState('7.0');

  // Unit converter state
  const [unitCategory, setUnitCategory] = useState<UnitCategory>('mass');
  const [unitInputValue, setUnitInputValue] = useState('100');
  const [fromUnit, setFromUnit] = useState('g');
  const [toUnit, setToUnit] = useState('kg');

  const appendToken = useCallback((token: string) => {
    setCalcError(null);
    setExpr((prev) => `${prev}${token}`);
  }, []);

  const handleEvaluate = useCallback(() => {
    const clean = expr.trim();
    if (!clean) return;
    try {
      const val = evaluateScientificExpression(clean, angleUnit, ansValue);
      const formatted = formatCalcNumber(val);
      setDisplayResult(formatted);
      setAnsValue(val);
      setCalcError(null);
      setHistory((prev) => [
        { id: `${Date.now()}`, expr: clean, result: formatted, angleUnit },
        ...prev.slice(0, 14),
      ]);
    } catch (err: any) {
      setCalcError(err?.message || 'خطأ في العملية الحسابية');
    }
  }, [expr, angleUnit, ansValue]);

  const handleClear = useCallback(() => {
    setExpr('');
    setDisplayResult('0');
    setCalcError(null);
  }, []);

  const handleBackspace = useCallback(() => {
    setCalcError(null);
    setExpr((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    if (activeTab !== 'calc') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        handleClear();
      } else if (/^[0-9+\-*/^().%]$/.test(e.key)) {
        appendToken(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, handleEvaluate, handleBackspace, handleClear, appendToken]);

  const dilutionResult = useMemo(() => {
    const nc1 = parseFloat(c1);
    const nc2 = parseFloat(c2);
    const nv2 = parseFloat(v2Ml);
    if (!nc1 || nc1 <= 0 || Number.isNaN(nc2) || Number.isNaN(nv2) || nc2 < 0 || nv2 <= 0) {
      return null;
    }
    const v1 = (nc2 * nv2) / nc1;
    const waterToAdd = Math.max(0, nv2 - v1);
    return {
      v1: v1.toFixed(2),
      waterToAdd: waterToAdd.toFixed(2),
      overConcentration: nc2 > nc1,
    };
  }, [c1, c2, v2Ml]);

  const molarMassResult = useMemo(() => {
    const M = parseFloat(selectedMolarMass);
    const C = parseFloat(targetMolarity);
    const Vml = parseFloat(prepVolumeMl);
    if (Number.isNaN(M) || Number.isNaN(C) || Number.isNaN(Vml) || M <= 0 || C < 0 || Vml <= 0) {
      return null;
    }
    const moles = C * (Vml / 1000);
    const grams = moles * M;
    return {
      moles: moles.toFixed(4),
      grams: grams.toFixed(3),
    };
  }, [selectedMolarMass, targetMolarity, prepVolumeMl]);

  const phMetrics = useMemo(() => {
    const ph = parseFloat(phInput);
    if (Number.isNaN(ph) || ph < 0 || ph > 14) return null;
    const poh = 14 - ph;
    const h3o = Math.pow(10, -ph);
    const oh = Math.pow(10, -poh);
    return {
      poh: poh.toFixed(2),
      h3o: h3o.toExponential(3),
      oh: oh.toExponential(3),
      nature: ph < 6.8 ? 'وسط حمضي' : ph > 7.2 ? 'وسط قاعدي / أساسي' : 'وسط معتدل',
    };
  }, [phInput]);

  const unitConvertedValue = useMemo(() => {
    const val = parseFloat(unitInputValue);
    if (Number.isNaN(val)) return '—';
    if (unitCategory === 'temperature') {
      if (fromUnit === toUnit) return formatCalcNumber(val);
      if (fromUnit === 'c' && toUnit === 'k') return formatCalcNumber(val + 273.15);
      if (fromUnit === 'k' && toUnit === 'c') return formatCalcNumber(val - 273.15);
    }
    const cat = UNIT_CONVERSIONS[unitCategory];
    const fromDef = cat.units.find((u) => u.key === fromUnit);
    const toDef = cat.units.find((u) => u.key === toUnit);
    if (!fromDef || !toDef) return '—';
    const inBase = val * fromDef.factorToBase;
    return formatCalcNumber(inBase / toDef.factorToBase);
  }, [unitCategory, unitInputValue, fromUnit, toUnit]);

  useRegisterPageAi({
    pageId: 'scientific-calculator',
    titleAr: 'الآلة الحاسبة العلمية ومساعد التحضير المخبري',
    supportsStemTutor: true,
    stemState: useMemo(
      () => ({
        activeTab,
        expression: expr,
        result: displayResult,
        angleUnit,
        dilutionTarget: dilutionResult,
        molarMassPrep: molarMassResult,
      }),
      [activeTab, expr, displayResult, angleUnit, dilutionResult, molarMassResult]
    ),
  });

  const calcButtons: Array<{ label: string; insert: string; kind: 'fn' | 'num' | 'op' | 'const' }> = [
    { label: 'sin', insert: 'sin(', kind: 'fn' },
    { label: 'cos', insert: 'cos(', kind: 'fn' },
    { label: 'tan', insert: 'tan(', kind: 'fn' },
    { label: 'log', insert: 'log(', kind: 'fn' },
    { label: 'ln', insert: 'ln(', kind: 'fn' },

    { label: 'asin', insert: 'asin(', kind: 'fn' },
    { label: 'acos', insert: 'acos(', kind: 'fn' },
    { label: 'atan', insert: 'atan(', kind: 'fn' },
    { label: '√x', insert: 'sqrt(', kind: 'fn' },
    { label: 'x²', insert: '^2', kind: 'op' },

    { label: '7', insert: '7', kind: 'num' },
    { label: '8', insert: '8', kind: 'num' },
    { label: '9', insert: '9', kind: 'num' },
    { label: '(', insert: '(', kind: 'op' },
    { label: ')', insert: ')', kind: 'op' },

    { label: '4', insert: '4', kind: 'num' },
    { label: '5', insert: '5', kind: 'num' },
    { label: '6', insert: '6', kind: 'num' },
    { label: '×', insert: '×', kind: 'op' },
    { label: '÷', insert: '÷', kind: 'op' },

    { label: '1', insert: '1', kind: 'num' },
    { label: '2', insert: '2', kind: 'num' },
    { label: '3', insert: '3', kind: 'num' },
    { label: '+', insert: '+', kind: 'op' },
    { label: '−', insert: '-', kind: 'op' },

    { label: '0', insert: '0', kind: 'num' },
    { label: '.', insert: '.', kind: 'num' },
    { label: 'π', insert: 'pi', kind: 'const' },
    { label: 'x^y', insert: '^', kind: 'op' },
    { label: 'n!', insert: '!', kind: 'op' },

    { label: 'e', insert: 'e', kind: 'const' },
    { label: '10^x', insert: '10^', kind: 'fn' },
    { label: 'Ans', insert: 'ans', kind: 'const' },
    { label: '%', insert: '%', kind: 'op' },
    { label: '|x|', insert: 'abs(', kind: 'fn' },
  ];

  return (
    <div className="min-h-screen bg-surface rtl font-sans pb-16" dir="rtl">
      <Helmet>
        <title>الآلة الحاسبة العلمية ومخبر التحضير | الأرضية الرقمية</title>
      </Helmet>

      {/* Top Header */}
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
              <Calculator size={22} className="text-indigo-500" />
              <span>الآلة الحاسبة العلمية ومساعد التحضير المخبري</span>
            </h1>
            <p className="text-xs text-on-surface/65">
              حسابات علمية (DEG/RAD)، تحضير وتمديد المحاليل الكيميائية، والثوابت الفيزيائية والتحويلات
            </p>
          </div>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-surface-container-low border border-outline/10">
          {(
            [
              { id: 'calc', label: 'الحاسبة العلمية', icon: Calculator },
              { id: 'chemistry', label: 'حسابات المحاليل والـ pH', icon: FlaskConical },
              { id: 'constants', label: 'الثوابت والتحويلات', icon: Atom },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  'px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap',
                  activeTab === t.id
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface/75 hover:text-primary'
                )}
              >
                <Icon size={14} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6">
        {activeTab === 'calc' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Calculator Body */}
            <div className="lg:col-span-2 bg-surface-container-lowest rounded-3xl border border-outline/15 p-5 sm:p-6 shadow-sm space-y-5">
              {/* Screen */}
              <div className="bg-slate-950 text-white rounded-2xl p-5 border border-slate-800 space-y-2" dir="ltr">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAngleUnit((u) => (u === 'deg' ? 'rad' : 'deg'))}
                      className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-400/30 hover:bg-indigo-500/30 cursor-pointer"
                    >
                      {angleUnit.toUpperCase()}
                    </button>
                    {memoryValue !== 0 && (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                        M: {formatCalcNumber(memoryValue)}
                      </span>
                    )}
                  </div>
                  <span>Ans = {formatCalcNumber(ansValue)}</span>
                </div>

                <input
                  type="text"
                  value={expr}
                  onChange={(e) => {
                    setCalcError(null);
                    setExpr(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleEvaluate();
                    }
                  }}
                  placeholder="0"
                  aria-label="صيغة الحساب العلمي"
                  className="w-full bg-transparent text-left text-lg sm:text-xl font-mono text-slate-300 outline-none placeholder:text-slate-600"
                />

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(displayResult);
                      setCopiedFlag(true);
                      setTimeout(() => setCopiedFlag(false), 1500);
                    }}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Copy size={13} />
                    <span>{copiedFlag ? 'تم النسخ' : 'نسخ'}</span>
                  </button>
                  <div className="text-2xl sm:text-3xl font-black font-mono text-emerald-300 truncate">
                    {calcError ? (
                      <span className="text-sm text-rose-400">{calcError}</span>
                    ) : (
                      displayResult
                    )}
                  </div>
                </div>
              </div>

              {/* Memory & Control Bar */}
              <div className="grid grid-cols-6 gap-2" dir="ltr">
                {[
                  { label: 'MC', fn: () => setMemoryValue(0) },
                  { label: 'MR', fn: () => appendToken(formatCalcNumber(memoryValue)) },
                  {
                    label: 'M+',
                    fn: () => {
                      const v = parseFloat(displayResult);
                      if (!Number.isNaN(v)) setMemoryValue((m) => m + v);
                    },
                  },
                  {
                    label: 'M-',
                    fn: () => {
                      const v = parseFloat(displayResult);
                      if (!Number.isNaN(v)) setMemoryValue((m) => m - v);
                    },
                  },
                  { label: 'DEL', fn: handleBackspace },
                  { label: 'AC', fn: handleClear },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={btn.fn}
                    className={cn(
                      'py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1',
                      btn.label === 'AC'
                        ? 'bg-error/15 text-error hover:bg-error hover:text-white'
                        : btn.label === 'DEL'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 hover:bg-amber-500 hover:text-white'
                          : 'bg-surface-container-low text-primary hover:bg-primary/10'
                    )}
                  >
                    {btn.label === 'DEL' && <Delete size={14} />}
                    <span>{btn.label}</span>
                  </button>
                ))}
              </div>

              {/* Keypad */}
              <div className="grid grid-cols-5 gap-2" dir="ltr">
                {calcButtons.map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => appendToken(btn.insert)}
                    className={cn(
                      'py-3 rounded-xl font-bold text-sm transition-all active:scale-95 cursor-pointer border',
                      btn.kind === 'num'
                        ? 'bg-surface border-outline/15 text-primary hover:bg-surface-container-low font-mono text-base'
                        : btn.kind === 'op'
                          ? 'bg-primary/10 border-primary/20 text-primary hover:bg-primary/20 font-mono'
                          : btn.kind === 'const'
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
                            : 'bg-surface-container-low border-outline/10 text-on-surface/85 hover:bg-surface-container'
                    )}
                  >
                    {btn.label}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleEvaluate}
                  className="col-span-5 py-3.5 rounded-2xl bg-primary text-on-primary font-black text-base hover:bg-primary/90 transition-colors cursor-pointer shadow-sm"
                >
                  = حساب النتيجة (Enter)
                </button>
              </div>
            </div>

            {/* History Tape */}
            <aside className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-5 shadow-sm flex flex-col max-h-[640px]">
              <div className="flex items-center justify-between pb-3 border-b border-outline/10">
                <h2 className="text-sm font-black text-primary flex items-center gap-2">
                  <History size={16} />
                  <span>سجل العمليات الحسابية</span>
                </h2>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="text-xs font-bold text-on-surface/60 hover:text-error flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw size={13} />
                    <span>مسح</span>
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto pt-3 space-y-2">
                {history.length === 0 ? (
                  <div className="text-center py-12 text-xs text-on-surface/55 space-y-2">
                    <Sparkles size={28} className="mx-auto opacity-40" />
                    <p>ستظهر نتائج حساباتك هنا للرجوع إليها أو إعادة إدراجها بنقرة واحدة.</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setExpr(item.result)}
                      className="w-full text-left p-3 rounded-xl bg-surface-container-low/60 hover:bg-primary/10 border border-outline/10 transition-colors cursor-pointer space-y-1"
                      dir="ltr"
                    >
                      <div className="text-xs font-mono text-on-surface/65 truncate">
                        {item.expr} <span className="text-[10px]">({item.angleUnit})</span>
                      </div>
                      <div className="text-sm font-black font-mono text-primary">= {item.result}</div>
                    </button>
                  ))
                )}
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'chemistry' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Solution Dilution C1V1 = C2V2 */}
            <section className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center">
                  <Beaker size={20} />
                </div>
                <div>
                  <h2 className="text-base font-black text-primary">حاسبة التمديد (قانون التخفيف)</h2>
                  <p className="text-xs text-on-surface/65 font-mono">C₁ · V₁ = C₂ · V₂</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-bold text-primary">
                  <span>تركيز المحلول الأم C₁ (mol/L)</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={c1}
                    onChange={(e) => setC1(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 font-mono"
                    dir="ltr"
                  />
                </label>
                <label className="space-y-1 text-xs font-bold text-primary">
                  <span>التركيز المطلوب C₂ (mol/L)</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={c2}
                    onChange={(e) => setC2(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 font-mono"
                    dir="ltr"
                  />
                </label>
                <label className="space-y-1 text-xs font-bold text-primary">
                  <span>الحجم النهائي V₂ (mL)</span>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    value={v2Ml}
                    onChange={(e) => setV2Ml(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 font-mono"
                    dir="ltr"
                  />
                </label>
              </div>

              {dilutionResult ? (
                <div
                  className={cn(
                    'p-4 rounded-2xl border space-y-1',
                    dilutionResult.overConcentration
                      ? 'bg-error/10 border-error/25 text-error'
                      : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-200'
                  )}
                >
                  {dilutionResult.overConcentration ? (
                    <p className="text-xs font-bold">
                      لا يمكن تحضير تركيز أعلى من المحلول الأم عن طريق التمديد (C₂ &gt; C₁).
                    </p>
                  ) : (
                    <>
                      <p className="text-sm font-black">
                        الحجم الواجب أخذه من المحلول الأم (V₁):{' '}
                        <span className="font-mono text-lg">{dilutionResult.v1} mL</span>
                      </p>
                      <p className="text-xs font-medium">
                        أضف إليه{' '}
                        <span className="font-mono font-bold">{dilutionResult.waterToAdd} mL</span>{' '}
                        من الماء المقطر في حوجلة عيارية حتى علامة {v2Ml} mL.
                      </p>
                    </>
                  )}
                </div>
              ) : null}
            </section>

            {/* Molar Mass Prep */}
            <section className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <FlaskConical size={20} />
                </div>
                <div>
                  <h2 className="text-base font-black text-primary">تحضير محلول من مادة صلبة</h2>
                  <p className="text-xs text-on-surface/65 font-mono">m = C · V · M</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {LAB_REAGENT_PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setSelectedMolarMass(String(p.molarMass))}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-primary/10 text-primary border border-outline/10 cursor-pointer"
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1 text-xs font-bold text-primary">
                  <span>الكتلة المولية M (g/mol)</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    value={selectedMolarMass}
                    onChange={(e) => setSelectedMolarMass(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 font-mono"
                    dir="ltr"
                  />
                </label>
                <label className="space-y-1 text-xs font-bold text-primary">
                  <span>التركيز المولي C (mol/L)</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={targetMolarity}
                    onChange={(e) => setTargetMolarity(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 font-mono"
                    dir="ltr"
                  />
                </label>
                <label className="space-y-1 text-xs font-bold text-primary">
                  <span>الحجم المطلوب V (mL)</span>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    value={prepVolumeMl}
                    onChange={(e) => setPrepVolumeMl(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 font-mono"
                    dir="ltr"
                  />
                </label>
              </div>

              {molarMassResult && (
                <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 space-y-1 text-primary">
                  <p className="text-sm font-black">
                    الكتلة الواجب وزنها (m):{' '}
                    <span className="font-mono text-lg">{molarMassResult.grams} g</span>
                  </p>
                  <p className="text-xs font-medium">
                    كمية المادة اللازمة: <span className="font-mono font-bold">{molarMassResult.moles} mol</span>
                  </p>
                </div>
              )}
            </section>

            {/* pH / Hydronium Calculator */}
            <section className="lg:col-span-2 bg-surface-container-lowest rounded-3xl border border-outline/15 p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-black text-primary">حاسبة درجة الحموضة (pH ↔ [H₃O⁺] ↔ pOH)</h2>
                  <p className="text-xs text-on-surface/65">عند الدرجة 25°C (Ke = 10⁻¹⁴)</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-primary">قيمة pH:</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="14"
                    value={phInput}
                    onChange={(e) => setPhInput(e.target.value)}
                    className="w-28 px-3 py-2 rounded-xl bg-surface-container-low border border-outline/15 font-mono font-black text-center"
                    dir="ltr"
                  />
                </div>
              </div>

              {phMetrics && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline/10">
                    <div className="text-xs text-on-surface/65">تصنيف المحلول</div>
                    <div className="text-sm font-black text-primary mt-1">{phMetrics.nature}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline/10">
                    <div className="text-xs text-on-surface/65">قيمة pOH</div>
                    <div className="text-base font-black font-mono text-primary mt-1">{phMetrics.poh}</div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline/10">
                    <div className="text-xs text-on-surface/65">[H₃O⁺] (mol/L)</div>
                    <div className="text-sm font-black font-mono text-primary mt-1" dir="ltr">
                      {phMetrics.h3o}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline/10">
                    <div className="text-xs text-on-surface/65">[HO⁻] (mol/L)</div>
                    <div className="text-sm font-black font-mono text-primary mt-1" dir="ltr">
                      {phMetrics.oh}
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'constants' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Unit Converter */}
            <section className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-6 shadow-sm space-y-4">
              <h2 className="text-base font-black text-primary">محول الوحدات المخبرية والفيزيائية</h2>

              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(UNIT_CONVERSIONS) as UnitCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setUnitCategory(cat);
                      setFromUnit(UNIT_CONVERSIONS[cat].units[0].key);
                      setToUnit(UNIT_CONVERSIONS[cat].units[1]?.key || UNIT_CONVERSIONS[cat].units[0].key);
                    }}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer',
                      unitCategory === cat
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low border-outline/10 text-primary hover:border-primary/40'
                    )}
                  >
                    {UNIT_CONVERSIONS[cat].label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="number"
                  value={unitInputValue}
                  onChange={(e) => setUnitInputValue(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 font-mono font-bold"
                  dir="ltr"
                />
                <select
                  value={fromUnit}
                  onChange={(e) => setFromUnit(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold"
                >
                  {UNIT_CONVERSIONS[unitCategory].units.map((u) => (
                    <option key={u.key} value={u.key}>
                      من: {u.label}
                    </option>
                  ))}
                </select>
                <select
                  value={toUnit}
                  onChange={(e) => setToUnit(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline/15 text-xs font-bold"
                >
                  {UNIT_CONVERSIONS[unitCategory].units.map((u) => (
                    <option key={u.key} value={u.key}>
                      إلى: {u.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-between">
                <span className="text-xs font-bold text-primary">النتيجة المحولة:</span>
                <span className="text-2xl font-black font-mono text-primary" dir="ltr">
                  {unitConvertedValue}
                </span>
              </div>
            </section>

            {/* Physical & Chemical Constants */}
            <section className="bg-surface-container-lowest rounded-3xl border border-outline/15 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-black text-primary">الثوابت الفيزيائية والكيميائية المعتمدة</h2>
                <span className="text-[11px] text-on-surface/60">انقر للإدراج في الحاسبة</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SCIENTIFIC_CONSTANTS.map((item) => (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => {
                      appendToken(String(item.value));
                      setActiveTab('calc');
                    }}
                    className="p-3.5 rounded-2xl bg-surface-container-low/70 hover:bg-primary/10 border border-outline/10 text-start transition-colors cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-black text-primary">
                        {item.nameAr} ({item.symbol})
                      </div>
                      <div className="text-xs font-mono text-on-surface/75 mt-0.5" dir="ltr">
                        {item.value.toExponential(4)} {item.unit}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-primary px-2 py-1 rounded-lg bg-primary/10 shrink-0">
                      إدراج
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
