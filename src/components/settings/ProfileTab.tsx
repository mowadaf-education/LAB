import React from 'react';
import {
  User,
  Shield,
  Users,
  AtSign,
  Phone,
  AlertCircle,
  Check,
  Chrome,
  Facebook,
} from 'lucide-react';
import { auth } from '../../firebase';
import { cn } from '../../lib/utils';
import { formatNormalizedPhoneE164, validatePhoneNumber } from '../../utils/authIdentifier';
import { OFFICIAL_GRADES, OFFICIAL_PERSONNEL_CATEGORIES, cleanGradeName } from '../../constants/grades';

interface ProfileTabProps {
  displayName: string;
  setDisplayName: (value: string) => void;
  email: string;
  username: string;
  setUsername: (value: string) => void;
  usernameError: string | null;
  setUsernameError: (value: string | null) => void;
  phone: string;
  setPhone: (value: string) => void;
  phoneError: string | null;
  setPhoneError: (value: string | null) => void;
  isCheckingIdentifiers: boolean;
  onCheckIdentifier: (field: 'username' | 'phone') => void;
  jobTitle: string;
  onJobTitleChange: (value: string) => void;
  grade: string;
  setGrade: (value: string) => void;
  specialty: string;
  setSpecialty: (value: string) => void;
  onLinkAccount: (providerName: 'google' | 'facebook') => void;
  linkingError: React.ReactNode | null;
}

export default function ProfileTab({
  displayName,
  setDisplayName,
  email,
  username,
  setUsername,
  usernameError,
  setUsernameError,
  phone,
  setPhone,
  phoneError,
  setPhoneError,
  isCheckingIdentifiers,
  onCheckIdentifier,
  jobTitle,
  onJobTitleChange,
  grade,
  setGrade,
  specialty,
  setSpecialty,
  onLinkAccount,
  linkingError,
}: ProfileTabProps) {
  const isGoogleLinked = auth.currentUser?.providerData.some((p) => p.providerId === 'google.com');
  const isFacebookLinked = auth.currentUser?.providerData.some((p) => p.providerId === 'facebook.com');

  return (
    <div className="space-y-12">
      <section>
        <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
          <User className="text-secondary" />
          المعلومات الأساسية
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-black text-secondary mr-2">الاسم الكامل</label>
            <input
              className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all text-on-surface font-bold"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="أدخل اسمك الكامل"
            />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-black text-secondary mr-2">البريد الإلكتروني</label>
            <input
              className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 opacity-50 cursor-not-allowed text-on-surface font-bold"
              type="email"
              value={email}
              disabled
            />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-black text-secondary mr-2 flex items-center gap-2" htmlFor="settings-username">
              <AtSign size={15} className="text-primary" />
              <span>اسم المستخدم</span>
            </label>
            <input
              id="settings-username"
              className={cn(
                'w-full bg-background border-2 rounded-[20px] px-6 py-4 focus:ring-0 transition-all text-on-surface font-bold dir-ltr text-right',
                usernameError ? 'border-red-500 focus:border-red-500' : 'border-transparent focus:border-primary'
              )}
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (usernameError) setUsernameError(null);
              }}
              onBlur={() => onCheckIdentifier('username')}
              placeholder="ahmed.lab"
              disabled={isCheckingIdentifiers && !username}
            />
            {usernameError ? (
              <p className="text-xs font-bold text-red-600 mr-2 flex items-center gap-1.5">
                <AlertCircle size={13} />
                <span>{usernameError}</span>
              </p>
            ) : (
              <p className="text-[11px] text-on-surface/60 mr-2">
                يقبل أحرف إنجليزية، أرقام، أو ( . _ - ) من 3 إلى 32 حرفاً ويمنع تكراره بين الحسابات.
              </p>
            )}
          </div>
          <div className="space-y-3">
            <label className="text-sm font-black text-secondary mr-2 flex items-center gap-2" htmlFor="settings-phone">
              <Phone size={15} className="text-primary" />
              <span>رقم الهاتف</span>
            </label>
            <input
              id="settings-phone"
              className={cn(
                'w-full bg-background border-2 rounded-[20px] px-6 py-4 focus:ring-0 transition-all text-on-surface font-bold font-mono dir-ltr text-right',
                phoneError ? 'border-red-500 focus:border-red-500' : 'border-transparent focus:border-primary'
              )}
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (phoneError) setPhoneError(null);
              }}
              onBlur={() => onCheckIdentifier('phone')}
              placeholder="0555 12 34 56 أو +213 555 12 34 56"
            />
            {phoneError ? (
              <p className="text-xs font-bold text-red-600 mr-2 flex items-center gap-1.5">
                <AlertCircle size={13} />
                <span>{phoneError}</span>
              </p>
            ) : phone.trim() && validatePhoneNumber(phone).valid ? (
              <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 mr-2 flex items-center gap-1.5">
                <Check size={13} />
                <span>
                  الصيغة الموحدة للحفظ والدخول:{' '}
                  <span className="font-mono dir-ltr inline-block">{formatNormalizedPhoneE164(phone)}</span>
                </span>
              </p>
            ) : (
              <p className="text-[11px] text-on-surface/60 mr-2">
                يتم توحيد الصيغة تلقائياً (مثلاً 0555... و +213 555... متطابقتان) مع منع تكرار الرقم.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="pt-12 border-t border-outline-variant/20">
        <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
          <Shield className="text-secondary" />
          الصفة المهنية
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <div className="flex items-center justify-between mr-2">
              <label className="text-sm font-black text-secondary">الرتبة / الصفة الوظيفية الرسمية</label>
              <span className="text-[11px] font-bold text-primary px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20">
                المرسوم التنفيذي رقم 25-54
              </span>
            </div>
            <select
              className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all text-on-surface font-bold appearance-none cursor-pointer"
              value={cleanGradeName(jobTitle)}
              onChange={(e) => onJobTitleChange(cleanGradeName(e.target.value))}
            >
              <option value="">اختر الرتبة / الصفة الوظيفية الرسمية...</option>
              {OFFICIAL_PERSONNEL_CATEGORIES.map((cat) => {
                const catGrades = OFFICIAL_GRADES.filter((g) => g.categoryGroup === cat.title);
                return (
                  <optgroup key={cat.id} label={`── ${cat.title} ──`}>
                    {catGrades.map((g) => {
                      const pureName = cleanGradeName(g.name);
                      return (
                        <option key={g.code} value={pureName}>
                          {pureName}
                        </option>
                      );
                    })}
                  </optgroup>
                );
              })}
            </select>
            {jobTitle && (
              <p className="text-xs font-bold text-primary flex items-center gap-1.5 mt-1 mr-2">
                <Check size={13} className="text-emerald-500" />
                <span>
                  الصفة المعتمدة: <strong>{cleanGradeName(jobTitle)}</strong>
                </span>
              </p>
            )}
          </div>
          <div className="space-y-3">
            <label className="text-sm font-black text-secondary mr-2">الدرجة / السلم</label>
            <select
              className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all text-on-surface font-bold appearance-none"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
            >
              <option value="">اختر الدرجة...</option>
              {[...Array(13)].map((_, i) => (
                <option key={i} value={i === 0 ? 'متدرب' : i.toString()}>
                  {i === 0 ? 'متدرب / جديد' : `الدرجة ${i}`}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-3">
            <label className="text-sm font-black text-secondary mr-2">التخصص الأكاديمي</label>
            <textarea
              className="w-full bg-background border-2 border-transparent rounded-[20px] px-6 py-4 focus:ring-0 focus:border-primary transition-all text-on-surface font-bold min-h-[60px] resize-none"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              placeholder="مثال: فيزياء، كيمياء، علوم طبيعية"
            />
          </div>
        </div>
      </section>

      <section className="pt-12 border-t border-outline-variant/20">
        <h3 className="text-2xl font-black text-primary mb-8 flex items-center gap-3">
          <Users className="text-secondary" />
          ربط الحسابات الاجتماعية
        </h3>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => onLinkAccount('google')}
            disabled={isGoogleLinked}
            className={cn(
              'flex items-center gap-3 px-6 py-3 rounded-2xl font-bold transition-all border-2',
              isGoogleLinked
                ? 'bg-green-50 border-green-100 text-green-700 cursor-default'
                : 'bg-surface border-outline-variant/30 text-primary hover:border-primary/30'
            )}
          >
            <Chrome size={18} className={isGoogleLinked ? 'text-green-600' : 'text-[#4285F4]'} />
            {isGoogleLinked ? 'تم ربط Google' : 'ربط Google'}
          </button>

          <button
            onClick={() => onLinkAccount('facebook')}
            disabled={isFacebookLinked}
            className={cn(
              'flex items-center gap-3 px-6 py-3 rounded-2xl font-bold transition-all border-2',
              isFacebookLinked
                ? 'bg-blue-50 border-blue-100 text-blue-700 cursor-default'
                : 'bg-surface border-outline-variant/30 text-primary hover:border-primary/30'
            )}
          >
            <Facebook size={18} className={isFacebookLinked ? 'text-blue-600' : 'text-[#1877F2]'} />
            {isFacebookLinked ? 'تم ربط Facebook' : 'ربط Facebook'}
          </button>
        </div>
        {linkingError && (
          <div className="mt-6 p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-bold">
            <AlertCircle size={18} />
            {linkingError}
          </div>
        )}
      </section>
    </div>
  );
}
