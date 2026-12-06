import React, { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Loader2, RefreshCw, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { usePageAi } from '../../context/PageAiContext';
import UserAiKeyQuickPrompt from '../UserAiKeyQuickPrompt';

function compressImageDataUrl(dataUrl: string, maxDimension = 1024): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('تعذر معالجة الصورة.'));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const jpegUrl = canvas.toDataURL('image/jpeg', 0.84);
      const base64 = jpegUrl.split(',')[1] || '';
      resolve({ base64, mimeType: 'image/jpeg', previewUrl: jpegUrl });
    };
    img.onerror = () => reject(new Error('تعذر قراءة الصورة المختارة.'));
    img.src = dataUrl;
  });
}

export default function CameraInspectionModal() {
  const {
    isCameraModalOpen,
    closeCameraModal,
    activeSpec,
    runCameraInspection,
    lastErrorCode,
  } = usePageAi();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [capturedBase64, setCapturedBase64] = useState<string>('');
  const [capturedMime, setCapturedMime] = useState<string>('image/jpeg');
  const [contextHint, setContextHint] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError('الكاميرا غير متوفرة في هذا المتصفح. يمكنك رفع صورة من الجهاز.');
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch {
      setCameraError('تعذر فتح الكاميرا أو تم رفض الإذن. يمكنك رفع صورة مباشرة للفحص.');
      setCameraActive(false);
    }
  };

  useEffect(() => {
    if (!isCameraModalOpen) {
      stopCamera();
      setCapturedPreview(null);
      setCapturedBase64('');
      setInspectError(null);
      setCameraError(null);
      return;
    }
    return () => {
      stopCamera();
    };
  }, [isCameraModalOpen]);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraActive]);

  const handleCaptureFrame = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 960;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const rawUrl = canvas.toDataURL('image/jpeg', 0.85);
    const compressed = await compressImageDataUrl(rawUrl, 1024);
    setCapturedPreview(compressed.previewUrl);
    setCapturedBase64(compressed.base64);
    setCapturedMime(compressed.mimeType);
    stopCamera();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setInspectError(null);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const compressed = await compressImageDataUrl(String(reader.result || ''), 1024);
        setCapturedPreview(compressed.previewUrl);
        setCapturedBase64(compressed.base64);
        setCapturedMime(compressed.mimeType);
        stopCamera();
      } catch (err: any) {
        setInspectError(err?.message || 'تعذر معالجة الصورة المختارة.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAnalyzeImage = async () => {
    if (!capturedBase64 || isAnalyzing) return;
    setIsAnalyzing(true);
    setInspectError(null);
    try {
      await runCameraInspection(capturedBase64, capturedMime, contextHint.trim() || undefined);
    } catch (err: any) {
      setInspectError(err?.message || 'تعذر فحص الصورة بالذكاء الاصطناعي.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <AnimatePresence>
      {isCameraModalOpen && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4" dir="rtl">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCameraModal}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-xl rounded-2xl bg-surface border border-outline-variant shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-outline-variant bg-surface-container-low">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-primary flex items-center gap-2">
                  <Camera size={18} className="shrink-0" />
                  <span>الفحص الذكي بالكاميرا والصور</span>
                </h3>
                <p className="text-xs text-secondary truncate mt-0.5">
                  {activeSpec.titleAr} · معاينة وتأكيد البيانات قبل الحفظ
                </p>
              </div>
              <button
                type="button"
                onClick={closeCameraModal}
                aria-label="إغلاق نافذة الكاميرا"
                className="p-2 rounded-xl hover:bg-surface-container text-secondary hover:text-primary transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {capturedPreview ? (
                <div className="rounded-xl border border-outline-variant overflow-hidden bg-black/5">
                  <img
                    src={capturedPreview}
                    alt="صورة العنصر المخبري الملتقطة"
                    className="w-full max-h-72 object-contain mx-auto bg-neutral-950"
                  />
                </div>
              ) : cameraActive ? (
                <div className="rounded-xl border border-outline-variant overflow-hidden bg-black relative">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    autoPlay
                    className="w-full max-h-72 object-cover"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-low/60 p-8 text-center space-y-3">
                  <Camera size={32} className="mx-auto text-primary/60" />
                  <p className="text-xs font-bold text-primary">
                    التقط صورة قارورة كاشف، زجاجية، أو جهاز مخبري لفحصه واستخراج حقوله
                  </p>
                  <p className="text-[11px] text-secondary">
                    سيتم عرض النتائج في شاشة معاينة وتأكيد قبل تعديل أي سجل.
                  </p>
                </div>
              )}

              {cameraError && (
                <div className="rounded-xl border border-amber-300 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs font-bold text-amber-900 dark:text-amber-200">
                  {cameraError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {!cameraActive && (
                  <button
                    type="button"
                    onClick={startCamera}
                    className="flex-1 min-h-[42px] px-4 py-2 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container text-xs font-bold text-primary flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Camera size={15} />
                    <span>{capturedPreview ? 'إعادة فتح الكاميرا' : 'تشغيل الكاميرا'}</span>
                  </button>
                )}

                {cameraActive && (
                  <button
                    type="button"
                    onClick={handleCaptureFrame}
                    className="flex-1 min-h-[42px] px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Camera size={15} />
                    <span>التقاط الصورة الآن</span>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 min-h-[42px] px-4 py-2 rounded-xl border border-outline-variant bg-surface hover:bg-surface-container text-xs font-bold text-primary flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <ImagePlus size={15} />
                  <span>رفع صورة من الجهاز</span>
                </button>

                {capturedPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setCapturedPreview(null);
                      setCapturedBase64('');
                    }}
                    className="min-h-[42px] px-3 py-2 rounded-xl border border-outline-variant text-xs font-bold text-secondary hover:text-primary flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <RefreshCw size={14} />
                    <span>مسح</span>
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-secondary mb-1.5">
                  ملاحظة اختيارية لتوجيه الفحص (مثال: تحقق من تاريخ الصلاحية أو سبب العطل)
                </label>
                <input
                  type="text"
                  value={contextHint}
                  onChange={(e) => setContextHint(e.target.value)}
                  placeholder="اختياري..."
                  className="w-full rounded-xl border border-outline-variant bg-surface px-3.5 py-2.5 text-xs text-primary focus:border-primary focus:outline-none"
                />
              </div>

              {inspectError && (
                <div className="space-y-2">
                  <div className="rounded-xl border border-rose-300 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 px-3.5 py-2.5 text-xs font-bold text-rose-800 dark:text-rose-200">
                    {inspectError}
                  </div>
                  <UserAiKeyQuickPrompt errorCode={lastErrorCode} />
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-outline-variant bg-surface-container-low flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeCameraModal}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-outline-variant text-xs font-bold text-secondary hover:text-primary whitespace-nowrap shrink-0"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={!capturedBase64 || isAnalyzing}
                onClick={handleAnalyzeImage}
                className="min-h-[40px] px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-bold hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                {isAnalyzing ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
                <span>{isAnalyzing ? 'جاري الفحص...' : 'تحليل الصورة وعرض المعاينة'}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
