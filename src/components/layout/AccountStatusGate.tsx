import React from 'react';
import { ShieldAlert, Wrench } from 'lucide-react';
import logo from '/ministry-logo.png';

interface AccountStatusGateProps {
  isAccountDisabled: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  maintenanceEta?: string;
  onLogout: () => void;
}

export default function AccountStatusGate({
  isAccountDisabled,
  maintenanceMode,
  maintenanceMessage,
  maintenanceEta,
  onLogout,
}: AccountStatusGateProps) {
  if (isAccountDisabled) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6 rtl font-sans" dir="rtl">
        <div className="max-w-md w-full bg-surface-container-lowest p-8 rounded-2xl border border-error/25 text-center shadow-sm space-y-4">
          <div className="w-14 h-14 bg-error/10 text-error rounded-xl flex items-center justify-center mx-auto">
            <ShieldAlert size={28} />
          </div>
          <h2 className="text-xl font-black text-error">تم تعليق صلاحيات هذا الحساب مؤقتاً</h2>
          <p className="text-xs sm:text-sm text-on-surface/75 leading-relaxed">
            يرجى التواصل مع الإدارة المركزية للمنصة أو مسؤول المؤسسة لإعادة تفعيل حسابك.
          </p>
          <button
            onClick={onLogout}
            className="w-full py-3 px-5 rounded-xl bg-error text-on-error font-bold text-sm hover:opacity-90 cursor-pointer"
          >
            تسجيل الخروج
          </button>
        </div>
      </div>
    );
  }

  if (maintenanceMode) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6 rtl font-sans" dir="rtl">
        <div className="max-w-lg w-full bg-surface-container-lowest p-8 rounded-2xl border border-outline/15 text-center shadow-sm space-y-5">
          <img src={logo} alt="شعار المنصة" className="w-16 h-16 mx-auto object-contain" />
          <div className="w-12 h-12 bg-amber-500/10 text-amber-700 dark:text-amber-300 rounded-xl flex items-center justify-center mx-auto">
            <Wrench size={24} />
          </div>
          <h2 className="text-xl font-black text-primary">المنصة قيد الصيانة والتحديث</h2>
          <p className="text-xs sm:text-sm text-on-surface/80 leading-relaxed">
            {maintenanceMessage}
          </p>
          {maintenanceEta && (
            <div className="text-xs font-bold text-primary bg-surface-container px-4 py-2 rounded-xl inline-block">
              المدة المتوقعة: {maintenanceEta}
            </div>
          )}
          <div>
            <button
              onClick={onLogout}
              className="px-6 py-2.5 rounded-xl border border-outline/20 text-xs font-bold text-on-surface/80 hover:border-primary/40 cursor-pointer"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
