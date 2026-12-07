import { Database, Settings, History, CloudUpload, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/routes';

interface DatabaseTabProps {
  isImporting: boolean;
  onTriggerXlsImport: () => void;
}

export default function DatabaseTab({ isImporting, onTriggerXlsImport }: DatabaseTabProps) {
  return (
    <div className="space-y-12">
      <section>
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-black text-primary flex items-center gap-3">
            <Database className="text-secondary" />
            إدارة قاعدة البيانات
          </h3>
          <Link
            to="/database-management"
            className="text-sm font-bold text-primary hover:underline flex items-center gap-2"
          >
            <Settings size={14} />
            فتح لوحة التحكم الكاملة
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-background p-8 rounded-[32px] border border-outline-variant/30 space-y-4">
            <h4 className="font-black text-primary flex items-center gap-2">
              <History size={18} />
              النسخ الاحتياطي
            </h4>
            <p className="text-sm text-secondary font-bold leading-relaxed">
              قم بحماية بياناتك من خلال إنشاء نسخ احتياطية دورية. يمكنك تحميل قاعدة البيانات بالكامل بصيغة JSON.
            </p>
            <div className="pt-4 flex gap-3">
              <Link
                to={ROUTES.BACKUP_CENTER}
                className="flex-1 bg-primary text-white py-3 rounded-xl font-bold text-center hover:opacity-90 transition-all"
              >
                مركز النسخ
              </Link>
              <button
                onClick={() => {
                  window.location.hash = '#/database-management';
                }}
                className="flex-1 bg-surface border border-outline-variant/50 text-primary py-3 rounded-xl font-bold hover:bg-background transition-all"
              >
                تصدير سريع
              </button>
            </div>
          </div>

          <div className="bg-background p-8 rounded-[32px] border border-outline-variant/30 space-y-4">
            <h4 className="font-black text-primary flex items-center gap-2">
              <CloudUpload size={18} />
              استيراد البيانات
            </h4>
            <p className="text-sm text-secondary font-bold leading-relaxed">
              هل لديك بيانات سابقة في ملف Excel؟ يمكنك استيراد المواد الكيميائية، الأجهزة، والأساتذة دفعة واحدة.
            </p>
            <div className="pt-4">
              <button
                onClick={onTriggerXlsImport}
                disabled={isImporting}
                className="w-full bg-secondary-container text-primary py-3 rounded-xl font-bold hover:bg-primary hover:text-white transition-all disabled:opacity-50"
              >
                {isImporting ? 'جاري الاستيراد...' : 'اختيار ملف Excel (.xlsx)'}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="pt-12 border-t border-outline-variant/20">
        <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
          <ShieldAlert size={24} className="text-red-600" />
          صيانة البيانات
        </h3>
        <div className="bg-red-50 p-8 rounded-[32px] border border-red-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-right">
            <h4 className="text-lg font-black text-red-700 mb-1">تفريغ قاعدة البيانات</h4>
            <p className="text-sm text-red-600/70 font-bold">حذف جميع السجلات والمواد المسجلة بشكل نهائي.</p>
          </div>
          <Link
            to="/database-management"
            className="px-8 py-4 bg-red-600 text-white rounded-2xl font-black shadow-lg shadow-red-200 hover:bg-red-700 transition-all active:scale-95"
          >
            بدء عملية المسح
          </Link>
        </div>
      </section>
    </div>
  );
}
