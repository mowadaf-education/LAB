import {
  Lock,
  Loader2,
  Mail,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Users,
  Chrome,
  Facebook,
  Database,
  History,
  FileUp,
  CloudUpload,
  Settings,
  AlertCircle,
  Shield,
  Globe,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from '../../firebase';
import { cn } from '../../lib/utils';

export interface PermissionFixResult {
  name: string;
  success: boolean;
  error?: string;
}

interface SystemTabProps {
  newPassword: string;
  setNewPassword: (value: string) => void;
  confirmPassword: string;
  setConfirmPassword: (value: string) => void;
  isResettingPassword: boolean;
  onResetPassword: () => void;
  isUpdatingPassword: boolean;
  passwordChangeSuccess: boolean;
  passwordChangeError: string | null;
  onUpdatePassword: () => void;
  onLinkAccount: (providerName: 'google' | 'facebook') => void;
  onUnlinkAccount: (providerId: string) => void;
  isImporting: boolean;
  onTriggerXlsImport: () => void;
  isFixingPermissions: boolean;
  fixResults: PermissionFixResult[];
  onFixPermissions: () => void;
  isCheckingConnection: boolean;
  connectionStatus: 'idle' | 'success' | 'error';
  onCheckConnection: () => void;
}

export default function SystemTab({
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  isResettingPassword,
  onResetPassword,
  isUpdatingPassword,
  passwordChangeSuccess,
  passwordChangeError,
  onUpdatePassword,
  onLinkAccount,
  onUnlinkAccount,
  isImporting,
  onTriggerXlsImport,
  isFixingPermissions,
  fixResults,
  onFixPermissions,
  isCheckingConnection,
  connectionStatus,
  onCheckConnection,
}: SystemTabProps) {
  const isGoogleLinked = auth.currentUser?.providerData.some((p) => p.providerId === 'google.com');
  const isFacebookLinked = auth.currentUser?.providerData.some((p) => p.providerId === 'facebook.com');

  return (
    <div className="space-y-12">
      <section>
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-black text-primary flex items-center gap-3">
            <Lock className="text-secondary" />
            أمان الحساب
          </h3>
          <button
            onClick={onResetPassword}
            disabled={isResettingPassword}
            className="text-sm font-bold text-primary hover:underline flex items-center gap-2"
          >
            {isResettingPassword ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />}
            إرسال رابط إعادة تعيين كلمة المرور
          </button>
        </div>
        <div className="bg-background p-8 rounded-[32px] border border-outline-variant/30">
          <p className="text-sm font-bold text-secondary mb-6">تغيير كلمة المرور الخاصة بك بانتظام يعزز أمان بياناتك.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-sm font-black text-secondary mr-2">كلمة المرور الجديدة</label>
              <input
                className="w-full bg-surface border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-black text-secondary mr-2">تأكيد كلمة المرور</label>
              <input
                className="w-full bg-surface border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center gap-6">
            <AnimatePresence>
              {passwordChangeSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full max-w-sm bg-green-50 text-green-700 p-4 rounded-2xl border border-green-100 flex items-center justify-center gap-2 font-bold text-sm"
                >
                  <CheckCircle2 size={18} />
                  تم تغيير كلمة المرور بنجاح
                </motion.div>
              )}
              {passwordChangeError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full max-w-sm bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 flex items-center justify-center gap-2 font-bold text-sm"
                >
                  <ShieldAlert size={18} />
                  {passwordChangeError}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={onUpdatePassword}
              disabled={isUpdatingPassword || !newPassword}
              className="flex items-center gap-4 px-12 py-5 bg-primary text-white rounded-3xl font-black shadow-[0_15px_40px_rgba(43,61,34,0.3)] hover:scale-[1.03] active:scale-[0.97] transition-all disabled:opacity-50"
            >
              {isUpdatingPassword ? <Loader2 size={24} className="animate-spin" /> : <ShieldCheck size={24} />}
              تحديث وحفظ كلمة المرور الجديدة
            </button>
          </div>
        </div>
      </section>

      <section className="pt-12 border-t border-outline-variant/20">
        <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
          <Users className="text-secondary" />
          ربط الحسابات
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Google */}
          <div className="bg-background p-6 rounded-3xl border border-outline-variant/30 flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 bg-surface rounded-2xl flex items-center justify-center shadow-sm">
              <Chrome className="text-[#4285F4]" size={24} />
            </div>
            <div>
              <h4 className="font-bold text-primary">Google</h4>
              <p className="text-xs text-secondary mt-1">{isGoogleLinked ? 'مرتبط بنجاح' : 'غير مرتبط'}</p>
            </div>
            {isGoogleLinked ? (
              <button
                onClick={() => onUnlinkAccount('google.com')}
                className="w-full py-2 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-all"
              >
                إلغاء الربط
              </button>
            ) : (
              <button
                onClick={() => onLinkAccount('google')}
                className="w-full py-2 bg-[#4285F4] text-white rounded-xl text-sm font-bold hover:bg-[#3367d6] transition-all"
              >
                ربط الحساب
              </button>
            )}
          </div>

          {/* Facebook */}
          <div className="bg-background p-6 rounded-3xl border border-outline-variant/30 flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 bg-surface rounded-2xl flex items-center justify-center shadow-sm">
              <Facebook className="text-[#1877F2]" size={24} />
            </div>
            <div>
              <h4 className="font-bold text-primary">Facebook</h4>
              <p className="text-xs text-secondary mt-1">{isFacebookLinked ? 'مرتبط بنجاح' : 'غير مرتبط'}</p>
            </div>
            {isFacebookLinked ? (
              <button
                onClick={() => onUnlinkAccount('facebook.com')}
                className="w-full py-2 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-all"
              >
                إلغاء الربط
              </button>
            ) : (
              <button
                onClick={() => onLinkAccount('facebook')}
                className="w-full py-2 bg-[#1877F2] text-white rounded-xl text-sm font-bold hover:bg-[#166fe5] transition-all"
              >
                ربط الحساب
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="pt-12 border-t border-outline-variant/20">
        <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
          <Database className="text-secondary" />
          قاعدة البيانات والنسخ الاحتياطي
        </h3>
        <div className="bg-primary text-white p-10 rounded-[40px] relative overflow-hidden group shadow-2xl">
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-surface/10 rounded-2xl backdrop-blur-md">
                    <History size={24} className="text-primary-fixed" />
                  </div>
                  <div>
                    <p className="text-xs font-black opacity-60 uppercase tracking-widest">آخر مزامنة</p>
                    <p className="text-lg font-bold">منذ 12 دقيقة (تلقائياً)</p>
                  </div>
                </div>
                <p className="text-sm opacity-70 max-w-md leading-relaxed">
                  يتم حفظ كافة التغييرات التي تجريها في السحابة بشكل فوري. يمكنك أيضاً إنشاء نسخة يدوية للتحميل.
                </p>
              </div>
              <div className="flex flex-col md:flex-row gap-4">
                <button
                  onClick={onTriggerXlsImport}
                  disabled={isImporting}
                  className="bg-surface/10 text-white px-8 py-5 rounded-[24px] font-black flex items-center gap-3 hover:bg-surface/20 transition-all shadow-xl hover:-translate-y-1 active:translate-y-0 disabled:opacity-50"
                >
                  {isImporting ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <FileUp size={24} />
                  )}
                  استيراد من XLS
                </button>
                <button className="bg-primary-fixed text-primary px-8 py-5 rounded-[24px] font-black flex items-center gap-3 hover:bg-surface transition-all shadow-xl hover:-translate-y-1 active:translate-y-0">
                  <CloudUpload size={24} />
                  تصدير نسخة احتياطية (.json)
                </button>
              </div>
            </div>
          </div>
          <Database className="absolute -bottom-12 -left-12 text-white/5 w-64 h-64 rotate-12 group-hover:rotate-0 transition-transform duration-1000" />
        </div>
      </section>

      <section className="pt-12 border-t border-outline-variant/20">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-black text-primary flex items-center gap-3">
            <ShieldAlert className="text-red-500" />
            مصحح الصلاحيات المتقدم
          </h3>

          <button
            onClick={onFixPermissions}
            disabled={isFixingPermissions}
            className="bg-red-500 text-white px-6 py-3 rounded-2xl font-bold shadow-lg hover:bg-red-600 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {isFixingPermissions ? <Loader2 size={18} className="animate-spin" /> : <Settings size={18} />}
            بدء فحص وإصلاح الصلاحيات
          </button>
        </div>

        <div className="bg-background p-8 rounded-[32px] border-2 border-red-100/50">
          <p className="text-sm font-bold text-secondary mb-6">
            سيقوم نظام الفحص بمحاولة كتابة بيانات تجريبية في المسارات المطلوبة للكشف عن أي عوائق في الصلاحيات.
          </p>

          <div className="space-y-4">
            {fixResults.map((res, i) => (
              <div
                key={i}
                className="flex items-center justify-between bg-surface p-4 rounded-2xl border border-outline-variant/20"
              >
                <div className="flex items-center gap-3">
                  {res.success ? (
                    <CheckCircle2 size={20} className="text-green-500" />
                  ) : (
                    <AlertCircle size={20} className="text-red-500" />
                  )}
                  <span className="font-bold text-primary">{res.name}</span>
                </div>
                {!res.success && (
                  <span className="text-[10px] bg-red-50 text-red-600 px-3 py-1 rounded-full font-mono">{res.error}</span>
                )}
                {res.success && (
                  <span className="text-[10px] bg-green-50 text-green-600 px-3 py-1 rounded-full font-bold">جاهز للعمل</span>
                )}
              </div>
            ))}
            {fixResults.length === 0 && !isFixingPermissions && (
              <div className="text-center py-6 opacity-30">
                <Shield size={48} className="mx-auto mb-2" />
                <p className="text-xs font-bold">اضغط على الزر أعلاه لبدء الاختبار</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="pt-12 border-t border-outline-variant/20">
        <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
          <Database className="text-secondary" />
          حالة الاتصال بقاعدة البيانات
        </h3>
        <div className="bg-background p-8 rounded-[32px] border-2 border-dashed border-outline-variant/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-right">
              <h4 className="text-lg font-black text-primary mb-1">اختبار الاتصال بـ Firestore</h4>
              <p className="text-sm text-secondary opacity-80">
                تأكد من أن قاعدة البيانات مفعلة وتعمل بشكل صحيح في Firebase Console.
              </p>
            </div>
            <button
              onClick={onCheckConnection}
              disabled={isCheckingConnection}
              className={cn(
                'px-8 py-4 rounded-2xl font-black transition-all flex items-center gap-3 shadow-lg active:scale-95',
                connectionStatus === 'success'
                  ? 'bg-green-600 text-white'
                  : connectionStatus === 'error'
                    ? 'bg-red-600 text-white'
                    : 'bg-primary text-white hover:opacity-90'
              )}
            >
              {isCheckingConnection ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  جاري الاختبار...
                </>
              ) : connectionStatus === 'success' ? (
                <>
                  <CheckCircle2 size={20} />
                  متصل بنجاح
                </>
              ) : connectionStatus === 'error' ? (
                <>
                  <AlertCircle size={20} />
                  فشل الاتصال
                </>
              ) : (
                <>
                  <Globe size={20} />
                  اختبار الآن
                </>
              )}
            </button>
          </div>
          {connectionStatus === 'error' && (
            <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-red-700 text-sm font-bold">
              <p className="mb-2">يبدو أن قاعدة البيانات غير مفعلة. يرجى اتباع الخطوات التالية:</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>
                  افتح{' '}
                  <a
                    href={`https://console.firebase.google.com/project/${auth.app.options.projectId}/firestore`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    Firebase Console
                  </a>
                </li>
                <li>اضغط على "Create database"</li>
                <li>اختر "Production mode"</li>
                <li>قم بنشر القواعد (Rules) الموجودة في ملف firestore.rules</li>
              </ol>
            </div>
          )}
        </div>
      </section>

      <section className="pt-12 border-t border-outline-variant/20">
        <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
          <Globe className="text-secondary" />
          تفضيلات النظام
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-black text-secondary ms-1">لغة الواجهة</label>
            <select className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all font-bold appearance-none text-start">
              <option>العربية (الافتراضية)</option>
              <option>Français (قريباً)</option>
              <option>English (قريباً)</option>
            </select>
          </div>
          <div className="space-y-3">
            <label className="text-sm font-black text-secondary ms-1">الوضع الليلي</label>
            <div className="flex items-center gap-4 bg-background p-4 rounded-[20px] border-2 border-transparent">
              <div className="w-12 h-6 bg-outline-variant rounded-full relative cursor-not-allowed opacity-50">
                <div className="absolute start-1 top-1 w-4 h-4 bg-surface rounded-full" />
              </div>
              <span className="text-sm font-bold text-secondary opacity-50">غير متاح حالياً</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
