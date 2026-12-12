import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  RefreshCw,
  Sparkles,
  X,
  Beaker,
  ShieldAlert,
  Upload,
  PackageCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePageAi } from '../../context/PageAiContext';
import {
  inspectInventoryImageWithAI,
  InventoryImageInspectionResult,
} from '../../services/geminiService';
import { useFirestoreCollection } from '../../hooks/useFirestoreCollection';
import { normalizeArabicSortText } from '../../utils/glasswareSortUtils';
import { cn } from '../../lib/utils';

export interface RecognizedArObject {
  id: string;
  nameAr: string;
  nameFr: string;
  category: string;
  box: { x: number; y: number; width: number; height: number };
  status: string;
  capacity?: string;
  safetyNote?: string;
  matchedStockCount: number | null;
  matchedLocation?: string;
  inspection: InventoryImageInspectionResult;
}

export default function ArLabScannerModal() {
  const { isArScannerOpen, closeArScanner, openProposalPreview, activeSpec } = usePageAi();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [arObjects, setArObjects] = useState<RecognizedArObject[]>([]);
  const [selectedObject, setSelectedObject] = useState<RecognizedArObject | null>(null);

  // Real inventory cross-reference (cached by React Query)
  const { data: chemicals } = useFirestoreCollection<any>('chemicals');
  const { data: equipment } = useFirestoreCollection<any>('equipment');
  const { data: glassware } = useFirestoreCollection<any>('glassware_inventory');

  const inventoryIndex = useMemo(() => {
    const entries: Array<{
      name: string;
      frName: string;
      qty: number;
      location?: string;
      category: string;
    }> = [];

    (chemicals || []).forEach((c: any) =>
      entries.push({
        name: String(c.nameAr || c.name || ''),
        frName: String(c.nameEn || c.formula || ''),
        qty: Number(c.quantity) || 0,
        location: c.location || c.shelf,
        category: 'كاشف كيميائي',
      })
    );
    (glassware || []).forEach((g: any) =>
      entries.push({
        name: String(g.nameAr || ''),
        frName: String(g.designationFr || ''),
        qty: Number(g.quantity) || 0,
        location: g.location,
        category: 'زجاجيات',
      })
    );
    (equipment || []).forEach((e: any) =>
      entries.push({
        name: String(e.name || e.nameAr || ''),
        frName: String(e.nameFr || ''),
        qty: Number(e.availableQuantity ?? e.totalQuantity) || 1,
        location: e.location,
        category: 'وسائل وتجهيزات',
      })
    );
    return entries;
  }, [chemicals, equipment, glassware]);

  const findRealStockMatch = (nameAr: string, nameFr: string) => {
    const normAr = normalizeArabicSortText(nameAr);
    const normFr = nameFr.trim().toLowerCase();
    return inventoryIndex.find((entry) => {
      const eAr = normalizeArabicSortText(entry.name);
      const eFr = entry.frName.trim().toLowerCase();
      return (
        (normAr && eAr && (eAr.includes(normAr) || normAr.includes(eAr))) ||
        (normFr && eFr && (eFr.includes(normFr) || normFr.includes(eFr)))
      );
    });
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setUploadedPreviewUrl(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError('الكاميرا المباشرة غير متوفرة في هذا المتصفح. يمكنك رفع صورة للفحص الذكي.');
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch {
      setCameraError('تعذر تشغيل الكاميرا أو تم رفض الإذن. يمكنك رفع صورة من الجهاز.');
    }
  };

  useEffect(() => {
    if (isArScannerOpen) {
      startCamera();
    } else {
      stopCamera();
      setArObjects([]);
      setSelectedObject(null);
      setScanError(null);
      setUploadedPreviewUrl(null);
    }
    return () => {
      stopCamera();
    };
  }, [isArScannerOpen]);

  useEffect(() => {
    if (!isArScannerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeArScanner();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isArScannerOpen, closeArScanner]);

  const analyzeBase64Image = async (base64: string, mimeType: string) => {
    setIsScanning(true);
    setScanError(null);
    setArObjects([]);
    setSelectedObject(null);

    try {
      const aiResult = await inspectInventoryImageWithAI({
        imageBase64: base64,
        mimeType,
        pageTitle: activeSpec?.titleAr || 'ماسح الواقع المعزز AR',
        contextHint:
          'التعرف البصري على التجهيزات المخبرية والزجاجيات والكواشف مع تقدير الحالة وملاحظات السلامة.',
      });

      if (!aiResult?.detectedNameAr) {
        setScanError('لم يتمكن النظام من تمييز أي غرض مخبري واضح في الإطار. قرّب الكاميرا أو حسّن الإضاءة.');
        return;
      }

      const match = findRealStockMatch(aiResult.detectedNameAr, aiResult.detectedNameFr || '');
      const detected: RecognizedArObject = {
        id: `ar-${Date.now()}`,
        nameAr: aiResult.detectedNameAr,
        nameFr: aiResult.detectedNameFr || '',
        category: match?.category || 'عنصر مخبري مرصود',
        box: { x: 18, y: 18, width: 64, height: 60 },
        status: aiResult.conditionStatus || 'بحاجة معاينة',
        capacity: aiResult.suggestedQuantity || '1',
        safetyNote: aiResult.hazardNotes || aiResult.confidenceNote || 'يرجى التحقق من بيانات الصنف قبل الحفظ.',
        matchedStockCount: match ? match.qty : null,
        matchedLocation: match?.location || aiResult.suggestedLocation || undefined,
        inspection: aiResult,
      };
      setArObjects([detected]);
      setSelectedObject(detected);
    } catch (err: any) {
      setScanError(err?.message || 'تعذر تحليل الصورة عبر خدمة الذكاء الاصطناعي.');
    } finally {
      setIsScanning(false);
    }
  };

  const captureFrameAndScan = async () => {
    if (!videoRef.current || isScanning) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, video.videoWidth || 640);
    canvas.height = Math.max(1, video.videoHeight || 480);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const jpegUrl = canvas.toDataURL('image/jpeg', 0.85);
    const base64 = jpegUrl.split(',')[1] || '';
    await analyzeBase64Image(base64, 'image/jpeg');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    setCameraError(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      setUploadedPreviewUrl(dataUrl);
      const commaIdx = dataUrl.indexOf(',');
      const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : '';
      if (base64) {
        await analyzeBase64Image(base64, file.type || 'image/jpeg');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSendToProposal = () => {
    if (!selectedObject) return;
    const { inspection } = selectedObject;
    const fields =
      inspection.fields && inspection.fields.length > 0
        ? inspection.fields
        : [
            { key: 'nameAr', label: 'التسمية المقترحة', proposedValue: inspection.detectedNameAr },
            { key: 'nameFr', label: 'التسمية العلمية', proposedValue: inspection.detectedNameFr },
            { key: 'status', label: 'الحالة المرصودة', proposedValue: inspection.conditionStatus },
            { key: 'quantity', label: 'الكمية المقدرة', proposedValue: inspection.suggestedQuantity },
            { key: 'location', label: 'موقع التخزين المقترح', proposedValue: selectedObject.matchedLocation || inspection.suggestedLocation },
            { key: 'notes', label: 'ملاحظات السلامة والفحص', proposedValue: inspection.hazardNotes || inspection.confidenceNote },
          ];

    openProposalPreview(
      {
        title: `نتائج الفحص البصري — ${inspection.detectedNameAr}`,
        summary: inspection.confidenceNote || 'تحقق من الحقول المستخرجة وعدّلها قبل اعتمادها في المخزون.',
        targetType: 'form_fill',
        fields,
        draftText: `${inspection.detectedNameAr} (${inspection.detectedNameFr})\nالحالة: ${inspection.conditionStatus}`,
      },
      inspection
    );
    closeArScanner();
  };

  if (!isArScannerOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md" dir="rtl">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        >
          {/* Top Bar */}
          <div className="p-4 sm:p-5 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-emerald-600 text-white flex items-center justify-center shadow-lg">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="font-black text-white text-base sm:text-lg flex items-center gap-2">
                  <span>ماسح الفحص المخبري البصري</span>
                  <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded-md font-mono font-bold">
                    AR
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  التعرف البصري على الزجاجيات والكواشف ومطابقتها فوراً مع رصيد مخبرك الفعلي
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeArScanner}
              aria-label="إغلاق الماسح البصري"
              className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Viewport Surface */}
          <div className="relative flex-1 bg-black min-h-[340px] sm:min-h-[420px] overflow-hidden flex items-center justify-center">
            {uploadedPreviewUrl ? (
              <img
                src={uploadedPreviewUrl}
                alt="معاينة الصورة المرفوعة"
                className="w-full h-full object-contain max-h-[440px]"
              />
            ) : cameraError ? (
              <div className="text-center p-6 space-y-4 text-slate-300 max-w-md">
                <ShieldAlert className="w-11 h-11 text-amber-400 mx-auto" />
                <p className="text-sm font-bold text-slate-200">{cameraError}</p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors"
                >
                  <Upload size={15} />
                  <span>رفع صورة للفحص الذكي</span>
                </button>
              </div>
            ) : (
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            )}

            {/* Grid Scan Effect */}
            {isScanning && (
              <div className="absolute inset-0 bg-cyan-500/10 pointer-events-none flex items-center justify-center">
                <div className="w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#06b6d4] animate-pulse" />
              </div>
            )}

            {/* Detection Frame */}
            {arObjects.map((obj) => (
              <motion.button
                key={obj.id}
                type="button"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                onClick={() => setSelectedObject(obj)}
                style={{
                  left: `${obj.box.x}%`,
                  top: `${obj.box.y}%`,
                  width: `${obj.box.width}%`,
                  height: `${obj.box.height}%`,
                }}
                className={cn(
                  'absolute border-2 rounded-2xl p-3 flex flex-col justify-between transition-all cursor-pointer backdrop-blur-[1px]',
                  selectedObject?.id === obj.id
                    ? 'border-emerald-400 bg-emerald-500/15 shadow-[0_0_20px_rgba(52,211,153,0.4)]'
                    : 'border-cyan-400/80 bg-cyan-900/15'
                )}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold bg-slate-950/85 text-cyan-200 px-3 py-1.5 rounded-lg border border-cyan-500/30">
                  <span className="truncate">{obj.nameAr}</span>
                  <span className="text-emerald-300 tabular-nums shrink-0">
                    {obj.matchedStockCount !== null
                      ? `بالمخزن: ${obj.matchedStockCount}`
                      : 'جديد بالمخزن'}
                  </span>
                </div>

                <div className="self-end bg-emerald-500 text-slate-950 p-1.5 rounded-lg shadow-md">
                  <Beaker size={14} />
                </div>
              </motion.button>
            ))}

            {/* HUD Status */}
            {!cameraError && !uploadedPreviewUrl && (
              <div className="absolute top-4 right-4 left-4 flex items-center justify-between pointer-events-none">
                <div className="bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl text-xs font-bold text-cyan-300 border border-cyan-500/30 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>وجّه الكاميرا نحو الأداة أو القارورة ثم اضغط التقاط</span>
                </div>
              </div>
            )}
          </div>

          {scanError && (
            <div className="px-4 py-3 bg-rose-950/80 border-t border-rose-800 text-rose-200 text-xs font-bold flex items-center gap-2">
              <ShieldAlert size={15} className="shrink-0 text-rose-400" />
              <span>{scanError}</span>
            </div>
          )}

          {/* Selected AR Info Card Footer */}
          {selectedObject && (
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-black text-white text-base">{selectedObject.nameAr}</h4>
                  {selectedObject.nameFr && (
                    <span className="text-xs font-mono text-slate-400" dir="ltr">
                      ({selectedObject.nameFr})
                    </span>
                  )}
                  <span className="bg-emerald-500/15 text-emerald-300 text-xs px-2.5 py-0.5 rounded-md font-bold border border-emerald-500/30">
                    {selectedObject.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {selectedObject.safetyNote}
                  {selectedObject.matchedLocation ? ` · الموقع: ${selectedObject.matchedLocation}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-slate-300 font-bold bg-slate-800 px-3 py-2 rounded-xl border border-slate-700 tabular-nums">
                  {selectedObject.matchedStockCount !== null
                    ? `الرصيد المسجل: ${selectedObject.matchedStockCount}`
                    : `الكمية المقدرة: ${selectedObject.capacity}`}
                </span>
                <button
                  type="button"
                  onClick={handleSendToProposal}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-lg transition-all flex items-center gap-1.5"
                >
                  <PackageCheck size={15} />
                  <span>اعتماد ومعاينة البيانات</span>
                </button>
              </div>
            </div>
          )}

          {/* Action Bar */}
          <div className="p-4 bg-slate-950/90 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {!uploadedPreviewUrl && (
                <button
                  type="button"
                  onClick={captureFrameAndScan}
                  disabled={isScanning || cameraError !== null}
                  className="bg-gradient-to-r from-emerald-600 to-cyan-600 hover:opacity-90 text-white font-bold text-sm px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-lg transition-all disabled:opacity-50"
                >
                  {isScanning ? (
                    <>
                      <RefreshCw className="animate-spin" size={16} />
                      <span>جاري التحليل الذكي...</span>
                    </>
                  ) : (
                    <>
                      <Camera size={16} />
                      <span>التقاط وفحص الآن</span>
                    </>
                  )}
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isScanning}
                className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Upload size={15} />
                <span>رفع صورة من الجهاز</span>
              </button>

              {uploadedPreviewUrl && (
                <button
                  type="button"
                  onClick={startCamera}
                  className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                >
                  العودة للكاميرا
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={closeArScanner}
              className="text-slate-400 hover:text-white font-bold text-sm px-4 py-2 rounded-xl transition-colors"
            >
              إغلاق
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
