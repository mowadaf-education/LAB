import React, { useState, useEffect, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import { useRegisterPageAi } from '../context/PageAiContext';
import { useRegisterPageActions } from '../context/PageActionsContext';
import { PageActionsSlot } from '../components/layout/PageActionsSlot';
import { onSnapshot, query, addDoc, serverTimestamp, orderBy, limit, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { getUserCollection } from '../firebase';
import { useFeedback } from '../context/FeedbackContext';
import {
  ShieldAlert,
  History,
  Plus,
  Flame,
  Eye,
  BriefcaseMedical,
  Activity,
  X,
  Clock,
  Trash2,
  Edit,
  Check,
  Download,
  FileDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { analyzeIncident } from '../services/geminiService';
import { PDFService } from '../services/pdfService';
import { Sparkles, ShieldCheck as ShieldCheckIcon } from 'lucide-react';

import { SafetyItem, Incident } from '../types/safety';

const iconMap = {
  fire: Flame,
  eye: Eye,
  firstaid: BriefcaseMedical,
  gas: ShieldAlert
};

export default function Safety() {
  const { schoolId, schoolName, directorate } = useSchool();
  const { notify, confirm } = useFeedback();
  const [safetyItems, setSafetyItems] = useState<SafetyItem[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [, setLoading] = useState(true);
  const [isAddEquipModalOpen, setIsAddEquipModalOpen] = useState(false);
  const [editingEquip, setEditingEquip] = useState<SafetyItem | null>(null);
  const [isLogIncidentModalOpen, setIsLogIncidentModalOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [newEquip, setNewEquip] = useState<Partial<SafetyItem>>({
    name: '',
    status: 'صالح',
    type: 'fire',
    serialNumber: ''
  });

  const [newIncident, setNewIncident] = useState<Partial<Incident>>({
    type: '',
    status: 'جديد',
    reporter: '',
    severity: 'medium',
    description: ''
  });

  const parseIncidentTimestamp = (val: any): Date | null => {
    if (!val) return null;
    if (typeof val?.toDate === 'function') return val.toDate();
    if (val instanceof Date) return val;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  useEffect(() => {
    setLoading(true);
    // Fetch Safety Equipment from dedicated safety_equipment collection
    const qEquip = query(getUserCollection(schoolId, 'safety_equipment'));
    const unsubEquip = onSnapshot(qEquip, (snapshot) => {
      const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as SafetyItem));
      setSafetyItems(items);
    }, (error) => {
      console.error('Failed to load safety equipment:', error);
    });

    // Fetch Incidents from dedicated safety_incidents collection
    const qIncidents = query(getUserCollection(schoolId, 'safety_incidents'), orderBy('date', 'desc'), limit(50));
    const unsubIncidents = onSnapshot(qIncidents, (snapshot) => {
      const items = snapshot.docs.map(d => {
        const data = d.data();
        const parsedDate = parseIncidentTimestamp(data.date);
        return {
          id: d.id,
          ...data,
          displayDate: parsedDate ? parsedDate.toLocaleDateString('ar-DZ') : 'غير محدد'
        } as Incident & { displayDate: string };
      });
      setIncidents(items as any);
      setLoading(false);
    }, (error) => {
      console.error('Failed to load safety incidents:', error);
      setLoading(false);
    });

    return () => {
      unsubEquip();
      unsubIncidents();
    };
  }, [schoolId]);

  const handleAddEquip = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingEquip) {
        await updateDoc(doc(getUserCollection(schoolId, 'safety_equipment'), editingEquip.id), {
          ...newEquip,
          updatedAt: serverTimestamp()
        });
        notify('تم تحديث بيانات معدات السلامة بنجاح.', 'success');
      } else {
        await addDoc(getUserCollection(schoolId, 'safety_equipment'), {
          ...newEquip,
          lastCheck: new Date().toISOString().split('T')[0],
          createdAt: serverTimestamp()
        });
        notify('تمت إضافة معدات السلامة بنجاح.', 'success');
      }
      setIsAddEquipModalOpen(false);
      setEditingEquip(null);
      setNewEquip({ name: '', status: 'صالح', type: 'fire', serialNumber: '' });
    } catch (error) {
      console.error('Failed saving safety equipment:', error);
      notify('تعذر حفظ بيانات معدات السلامة.', 'error');
    }
  };

  const handleDeleteEquip = async (id: string) => {
    const ok = await confirm({
      title: 'حذف معدات السلامة',
      message: 'هل أنت متأكد من حذف هذه المعدات من سجل السلامة؟',
      confirmLabel: 'حذف',
    });
    if (!ok) return;
    try {
      await deleteDoc(doc(getUserCollection(schoolId, 'safety_equipment'), id));
      notify('تم حذف المعدات بنجاح.', 'success');
    } catch (error) {
      console.error('Failed deleting safety equipment:', error);
      notify('فشل حذف معدات السلامة.', 'error');
    }
  };

  const handleLogIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(getUserCollection(schoolId, 'safety_incidents'), {
        ...newIncident,
        date: serverTimestamp(),
        createdAt: serverTimestamp()
      });
      setIsLogIncidentModalOpen(false);
      setNewIncident({ type: '', status: 'جديد', reporter: '', severity: 'medium', description: '', location: '', injured: '', witnesses: '', firstAid: '' });
      notify('تم تسجيل التبليغ عن الحادث بنجاح.', 'success');
    } catch (error) {
      console.error('Failed logging safety incident:', error);
      notify('فشل تسجيل التبليغ عن الحادث.', 'error');
    }
  };

  const handleRunInvestigation = async (incident: Incident) => {
    try {
      await updateDoc(doc(getUserCollection(schoolId, 'safety_incidents'), incident.id), {
        status: 'تحت التحقيق',
        updatedAt: serverTimestamp()
      });
      
      const analysis = await analyzeIncident(incident);
      if (analysis) {
        await updateDoc(doc(getUserCollection(schoolId, 'safety_incidents'), incident.id), {
          analysis,
          status: 'قيد المتابعة',
          updatedAt: serverTimestamp()
        });
        if (selectedIncident?.id === incident.id) {
          setSelectedIncident({ ...incident, analysis, status: 'قيد المتابعة' });
        }
        notify('تم إتمام التحقيق الذكي للحادث بنجاح.', 'success');
      }
    } catch (error) {
      console.error('Failed investigating incident:', error);
      notify('تعذر إكمال التحقيق الذكي.', 'error');
    }
  };

  const exportIncidentPDF = async (incident: Incident) => {
    await PDFService.generateIncidentPDF(incident, {
      school: schoolName,
      directorate: directorate,
      laboratory: 'مخبر العلوم الفيزيائية و العلوم الطبيعية'
    });
  };

  const exportIncidentWord = (incident: Incident) => {
    PDFService.generateIncidentWord(incident, {
      school: schoolName,
      directorate: directorate,
      laboratory: 'مخبر العلوم الفيزيائية و العلوم الطبيعية'
    });
  };

  const handleDeleteIncident = async (id: string) => {
    const ok = await confirm({
      title: 'حذف سجل الحادث',
      message: 'هل أنت متأكد من حذف هذا السجل نهائياً؟',
      confirmLabel: 'حذف السجل',
    });
    if (!ok) return;
    try {
      await deleteDoc(doc(getUserCollection(schoolId, 'safety_incidents'), id));
      notify('تم حذف سجل الحادث.', 'success');
    } catch (error) {
      console.error('Failed deleting incident:', error);
      notify('فشل حذف سجل الحادث.', 'error');
    }
  };

  const handleUpdateIncidentStatus = async (id: string, status: Incident['status']) => {
    try {
      await updateDoc(doc(getUserCollection(schoolId, 'safety_incidents'), id), {
        status,
        updatedAt: serverTimestamp()
      });
      notify('تم تحديث حالة معالجة الحادث.', 'success');
    } catch (error) {
      console.error('Failed updating incident status:', error);
      notify('فشل تحديث حالة الحادث.', 'error');
    }
  };

  const filteredIncidents = incidents.filter(incident => {
    const matchesSeverity = filterSeverity === 'all' || incident.severity === filterSeverity;
    const matchesStatus = filterStatus === 'all' || incident.status === filterStatus;
    return matchesSeverity && matchesStatus;
  });

  const daysSinceLastIncident = React.useMemo(() => {
    if (incidents.length === 0) return null;
    const dates = incidents
      .map((inc: any) => parseIncidentTimestamp(inc.date))
      .filter((d): d is Date => d !== null);
    if (dates.length === 0) return null;
    const latest = Math.max(...dates.map((d) => d.getTime()));
    return Math.max(0, Math.floor((Date.now() - latest) / (1000 * 60 * 60 * 24)));
  }, [incidents]);

  const auditSchedule = React.useMemo(() => {
    const checkDates = safetyItems
      .map((item) => (item.lastCheck ? new Date(item.lastCheck) : null))
      .filter((d): d is Date => d !== null && !Number.isNaN(d.getTime()));
    const baseDate = checkDates.length > 0 ? new Date(Math.min(...checkDates.map((d) => d.getTime()))) : new Date();
    const nextDate = new Date(baseDate.getTime() + 90 * 24 * 60 * 60 * 1000);
    const daysLeft = Math.ceil((nextDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return {
      nextDateIso: nextDate.toISOString().split('T')[0],
      daysLeft,
    };
  }, [safetyItems]);

  const validEquipRatio = safetyItems.length > 0
    ? Math.round((safetyItems.filter((item) => item.status === 'صالح').length / safetyItems.length) * 100)
    : 0;

  useRegisterPageAi({
    pageId: 'safety-management',
    titleAr: 'السلامة والأمان المخبري',
    supportsCamera: true,
    snapshotSummary: useMemo(
      () => ({
        safetyItemsCount: safetyItems.length,
        validEquipRatio,
        daysSinceLastIncident,
        nextAuditDate: auditSchedule.nextDateIso,
        auditDaysLeft: auditSchedule.daysLeft,
        incidentsCount: incidents.length,
        recentIncidents: incidents.slice(0, 6).map((inc) => ({
          type: inc.type,
          severity: inc.severity,
          status: inc.status,
          description: inc.description,
        })),
        safetyItemsSample: safetyItems.slice(0, 8).map((s) => ({
          name: s.name,
          type: s.type,
          status: s.status,
          lastCheck: s.lastCheck,
        })),
      }),
      [safetyItems, validEquipRatio, daysSinceLastIncident, auditSchedule, incidents]
    ),
    editableFieldsHint: [
      { key: 'nameAr', label: 'اسم معدات السلامة أو وصف الحادث', currentValue: newEquip.name || '' },
      { key: 'status', label: 'الحالة التشغيلية', currentValue: newEquip.status || 'صالح' },
      { key: 'notes', label: 'توصيات الوقاية والملاحظات', currentValue: newIncident.description || '' },
    ],
    onApplyImageInspection: (inspection, editedFields) => {
      const nameVal = (editedFields.nameAr || inspection.detectedNameAr || '').trim();
      const statusText = (editedFields.status || inspection.conditionStatus || '').toLowerCase();
      const mappedStatus: 'صالح' | 'تحتاج تحديث' | 'منتهي' =
        statusText.includes('منته') || statusText.includes('expired')
          ? 'منتهي'
          : statusText.includes('عطل') ||
            statusText.includes('تالف') ||
            statusText.includes('صيانة') ||
            statusText.includes('تحديث')
          ? 'تحتاج تحديث'
          : 'صالح';
      setEditingEquip(null);
      setNewEquip((prev) => ({
        ...prev,
        name: nameVal || prev.name || '',
        status: mappedStatus,
      }));
      setIsAddEquipModalOpen(true);
      notify('تم تمرير بيانات فحص وسيلة السلامة إلى الاستمارة للمراجعة والحفظ.', 'success');
    },
    onApplyProposal: (proposal, selectedKeys) => {
      const map = Object.fromEntries(
        proposal.fields.filter((f) => selectedKeys.includes(f.key)).map((f) => [f.key, f.proposedValue])
      );
      setNewIncident((prev) => ({
        ...prev,
        type: map.type || map.nameAr || prev.type || 'تقرير معاينة سلامة',
        description: map.notes || map.description || proposal.draftText || prev.description || '',
      }));
      setIsLogIncidentModalOpen(true);
      notify('تمت تعبئة مسودة التبليغ/المعاينة للمراجعة والحفظ.', 'success');
    },
  });

  useRegisterPageActions({
    pageId: 'safety-management',
    title: 'السلامة والأمان المخبري',
    subtitle: `${safetyItems.length} معدات سلامة · ${incidents.length} سجل حادث`,
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 pb-24 rtl" dir="rtl">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
        <div className="text-right space-y-1">
          <h1 className="text-3xl font-black text-primary tracking-tighter">السلامة والأمان</h1>
          <p className="text-secondary/80 text-lg font-medium">الرصد الدوري والوقاية المخبرية الذكية</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => {
              setEditingEquip(null);
              setNewEquip({ name: '', status: 'صالح', type: 'fire', serialNumber: '' });
              setIsAddEquipModalOpen(true);
            }}
            className="bg-surface-container-low text-primary border border-outline/20 px-6 py-3.5 rounded-full flex items-center gap-2 font-bold hover:bg-surface-container-high hover:border-outline/40 transition-all active:scale-95"
          >
            <Plus size={20} />
            إضافة معدات
          </button>
          <PageActionsSlot
            appearance="pill"
            buttonClassName="bg-surface-container-low text-primary border border-outline/20 px-6 py-3.5 rounded-full font-bold hover:bg-surface-container-high hover:border-outline/40"
            className="gap-3"
          />
          <button 
            onClick={() => setIsLogIncidentModalOpen(true)}
            className="bg-primary text-on-primary px-8 py-3.5 rounded-full flex items-center gap-2 font-bold shadow-xl shadow-primary/20 hover:bg-primary-container hover:shadow-2xl transition-all active:scale-95"
          >
            <ShieldAlert size={20} />
            تبليغ عن حادث
          </button>
        </div>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        <div className="bg-primary text-on-primary p-8 rounded-[28px_28px_28px_8px] flex flex-col justify-between overflow-hidden relative group min-h-[180px]">
          <div className="relative z-10">
            <p className="text-primary-fixed-dim/80 text-sm font-bold uppercase tracking-widest mb-2">الأيام بدون حوادث</p>
            <h3 className="text-5xl font-black">
              {daysSinceLastIncident === null ? 'سجل نظيف' : daysSinceLastIncident}
            </h3>
          </div>
          <ShieldAlert className="absolute -bottom-6 -left-6 text-white/10 w-40 h-40 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
        </div>
        
        <div className="bg-primary-fixed text-primary p-8 rounded-[28px_28px_28px_8px] flex flex-col justify-between border border-primary/10 min-h-[180px]">
          <div>
            <p className="text-primary/60 text-sm font-bold uppercase tracking-widest mb-2">تاريخ التدقيق القادم</p>
            <h3 className="text-3xl font-black">{auditSchedule.nextDateIso}</h3>
          </div>
          <div className="flex items-center gap-3 mt-4 text-sm bg-primary/5 w-fit px-4 py-2 rounded-full border border-primary/10">
            <Clock size={16} className="text-primary" />
            <span className="font-bold">
              {auditSchedule.daysLeft >= 0
                ? `متبقي ${auditSchedule.daysLeft} يوم`
                : `متأخر بـ ${Math.abs(auditSchedule.daysLeft)} يوم`}
            </span>
          </div>
        </div>

        <div className="bg-surface-container-low text-on-surface p-8 rounded-[28px_28px_28px_8px] flex flex-col justify-between border border-outline/10 min-h-[180px]">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-secondary/60 text-sm font-bold uppercase tracking-widest mb-2">عدد معدات السلامة</p>
              <h3 className="text-4xl font-black text-primary">{safetyItems.length}</h3>
            </div>
            <span className="text-xs font-black text-primary/70">{validEquipRatio}% صالحة</span>
          </div>
          <div className="w-full bg-surface-container-high h-2.5 rounded-full mt-6 overflow-hidden border border-outline/5">
            <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${validEquipRatio}%` }}></div>
          </div>
        </div>
      </div>

      {/* Equipment Overview */}
      <section className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-black text-primary flex items-center gap-3">
            <Activity className="text-primary/40" />
            نظرة عامة على المعدات
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {safetyItems.map((item) => {
            const Icon = iconMap[item.type] || ShieldAlert;
            return (
              <div 
                key={item.id} 
                className="bg-surface-container-lowest p-7 rounded-[28px_28px_28px_8px] hover:shadow-2xl hover:-translate-y-1 transition-all group border border-outline/5 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-700" />
                
                <div className="flex justify-between items-start mb-8 relative z-10">
                  <div className="w-14 h-14 rounded-2xl bg-primary-fixed text-primary flex items-center justify-center shadow-inner">
                    <Icon size={28} />
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={cn(
                      "px-4 py-1.5 text-xs font-black rounded-full shadow-sm",
                      item.status === 'صالح' ? "bg-primary-fixed/40 text-primary" : "bg-error-container text-on-error-container"
                    )}>
                      {item.status}
                    </span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => {
                          setEditingEquip(item);
                          setNewEquip(item);
                          setIsAddEquipModalOpen(true);
                        }}
                        className="p-1.5 hover:bg-primary/10 rounded-lg text-primary transition-colors"
                      >
                        <Edit size={14} />
                      </button>
                      <button 
                        onClick={() => handleDeleteEquip(item.id)}
                        className="p-1.5 hover:bg-error/10 rounded-lg text-error transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="relative z-10">
                  <h4 className="text-xl font-black mb-1 text-primary group-hover:text-primary-container transition-colors">{item.name}</h4>
                  <p className="text-secondary/60 text-sm mb-6 font-medium">آخر فحص: {item.lastCheck}</p>
                </div>

                <div className="flex items-center justify-between pt-5 border-t border-outline/10 relative z-10">
                  <span className="text-[11px] font-mono text-outline/60 uppercase tracking-widest">{item.serialNumber || item.id.slice(0, 8)}</span>
                  <div className="w-8 h-8 rounded-full bg-primary/5 flex items-center justify-center">
                    <History size={16} className="text-primary" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Incident Log */}
      <section className="pb-20">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
          <h2 className="text-3xl font-black text-primary flex items-center gap-3">
            <History className="text-primary/40" />
            سجل الحوادث الأخير
          </h2>
          <div className="flex flex-wrap gap-3">
            <select 
              className="bg-surface-container-low border border-outline/10 rounded-full px-6 py-2.5 text-sm font-bold text-secondary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none cursor-pointer"
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
            >
              <option value="all">كل المستويات</option>
              <option value="low">منخفضة</option>
              <option value="medium">متوسطة</option>
              <option value="high">عالية</option>
            </select>
            <select 
              className="bg-surface-container-low border border-outline/10 rounded-full px-6 py-2.5 text-sm font-bold text-secondary focus:ring-2 focus:ring-primary/20 outline-none transition-all appearance-none cursor-pointer"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">كل الحالات</option>
              <option value="جديد">جديد</option>
              <option value="قيد المتابعة">قيد المتابعة</option>
              <option value="تم التعامل">تم التعامل</option>
            </select>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-[32px] overflow-hidden border border-outline/10 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-surface-container-low/50 text-secondary/60 text-xs font-black uppercase tracking-widest">
                  <th className="p-6">التاريخ</th>
                  <th className="p-6">نوع الحادث</th>
                  <th className="p-6">الحالة</th>
                  <th className="p-6">المسؤول</th>
                  <th className="p-6 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline/5">
                {filteredIncidents.map((incident: any) => (
                  <tr key={incident.id} className="hover:bg-surface-container-low/40 transition-colors group">
                    <td className="p-6 text-sm font-medium text-secondary">{incident.displayDate}</td>
                    <td className="p-6">
                      <div className="flex items-center justify-end gap-4">
                        <span className="font-bold text-primary group-hover:text-primary-container transition-colors">{incident.type}</span>
                        <div className={cn(
                          "w-2.5 h-2.5 rounded-full shadow-sm",
                          incident.severity === 'high' ? "bg-error animate-pulse" : incident.severity === 'medium' ? "bg-tertiary" : "bg-secondary/40"
                        )}></div>
                      </div>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "px-4 py-1.5 text-xs rounded-full font-black shadow-sm",
                          incident.status === 'تم التعامل' ? "bg-primary-fixed/40 text-primary" : "bg-tertiary-container text-on-tertiary-container"
                        )}>
                          {incident.status}
                        </span>
                        {incident.status !== 'تم التعامل' && (
                          <button 
                            onClick={() => handleUpdateIncidentStatus(incident.id, 'تم التعامل')}
                            className="p-1.5 hover:bg-primary/10 rounded-lg text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                            title="تحديد كمكتمل"
                          >
                            <Check size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="p-6 text-secondary/80 text-sm font-medium">{incident.reporter}</td>
                    <td className="p-6 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button 
                          onClick={() => setSelectedIncident(incident)}
                          className="text-primary hover:bg-primary/10 p-2 rounded-full transition-all active:scale-90"
                          title="عرض التفاصيل الكاملة"
                        >
                          <Eye size={18} />
                        </button>
                        <button 
                          onClick={() => exportIncidentWord(incident)}
                          className="text-blue-700 dark:text-blue-300 hover:bg-blue-500/10 p-2 rounded-full transition-all active:scale-90"
                          title="تصدير كملف Word (.docx) رسمي"
                        >
                          <FileDown size={18} />
                        </button>
                        <button 
                          onClick={() => exportIncidentPDF(incident)}
                          className="text-primary hover:bg-primary/10 p-2 rounded-full transition-all active:scale-90"
                          title="تصدير كملف PDF رسمي"
                        >
                          <Download size={18} />
                        </button>
                        <button 
                          onClick={() => handleDeleteIncident(incident.id)}
                          className="text-error hover:bg-error/10 p-2 rounded-full transition-all active:scale-90"
                          title="حذف السجل"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Modals */}
      <AnimatePresence>
        {isAddEquipModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setIsAddEquipModalOpen(false); setEditingEquip(null); }} className="absolute inset-0 bg-primary/20 backdrop-blur-xl" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-surface w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden border border-outline/10">
              <div className="p-8 flex justify-between items-center bg-surface-container-low border-b border-outline/5">
                <h3 className="text-2xl font-black text-primary">{editingEquip ? 'تعديل معدات' : 'إضافة معدات سلامة'}</h3>
                <button onClick={() => { setIsAddEquipModalOpen(false); setEditingEquip(null); }} className="p-2.5 hover:bg-surface-container-high rounded-full transition-all active:scale-90"><X size={24} /></button>
              </div>
              <form onSubmit={handleAddEquip} className="p-10 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">اسم المعدات</label>
                  <input required className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold" value={newEquip.name} onChange={e => setNewEquip({...newEquip, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">النوع</label>
                  <select className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold appearance-none cursor-pointer" value={newEquip.type} onChange={e => setNewEquip({...newEquip, type: e.target.value as any})}>
                    <option value="fire">مطفأة حريق</option>
                    <option value="eye">محطة غسل عين</option>
                    <option value="firstaid">حقيبة إسعافات</option>
                    <option value="gas">كاشف غاز</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">الحالة</label>
                  <select className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold appearance-none cursor-pointer" value={newEquip.status} onChange={e => setNewEquip({...newEquip, status: e.target.value as any})}>
                    <option value="صالح">صالح</option>
                    <option value="تحتاج تحديث">تحتاج تحديث</option>
                    <option value="منتهي">منتهي</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">الرقم التسلسلي</label>
                  <input className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold" value={newEquip.serialNumber} onChange={e => setNewEquip({...newEquip, serialNumber: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-primary text-on-primary py-5 rounded-full font-black shadow-xl shadow-primary/20 mt-4 hover:bg-primary-container hover:shadow-2xl transition-all active:scale-95">
                  {editingEquip ? 'تحديث' : 'حفظ المعدات'}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {isLogIncidentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsLogIncidentModalOpen(false)} className="absolute inset-0 bg-primary/20 backdrop-blur-xl" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-surface w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden border border-outline/10">
              <div className="p-8 flex justify-between items-center bg-surface-container-low border-b border-outline/5">
                <h3 className="text-2xl font-black text-primary">تبليغ عن حادث</h3>
                <button onClick={() => setIsLogIncidentModalOpen(false)} className="p-2.5 hover:bg-surface-container-high rounded-full transition-all active:scale-90"><X size={24} /></button>
              </div>
              <form onSubmit={handleLogIncident} className="p-10 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">نوع الحادث</label>
                    <input required className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold" value={newIncident.type} onChange={e => setNewIncident({...newIncident, type: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">المكان (المخبر/الجناح)</label>
                    <input required className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold" value={newIncident.location} onChange={e => setNewIncident({...newIncident, location: e.target.value})} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">المبلغ</label>
                    <input required className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold" value={newIncident.reporter} onChange={e => setNewIncident({...newIncident, reporter: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">الخطورة</label>
                    <select className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold appearance-none cursor-pointer" value={newIncident.severity} onChange={e => setNewIncident({...newIncident, severity: e.target.value as any})}>
                      <option value="low">منخفضة</option>
                      <option value="medium">متوسطة</option>
                      <option value="high">عالية</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">الأشخاص المتضررون (إن وجد)</label>
                  <input className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold" value={newIncident.injured} onChange={e => setNewIncident({...newIncident, injured: e.target.value})} placeholder="الاسم واللقب..." />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">الشهود</label>
                    <input className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold" value={newIncident.witnesses} onChange={e => setNewIncident({...newIncident, witnesses: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">الإسعافات الأولية المقدمة</label>
                    <input className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold" value={newIncident.firstAid} onChange={e => setNewIncident({...newIncident, firstAid: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-secondary/60 uppercase tracking-widest mr-2">وصف تفصيلي للحادث</label>
                  <textarea className="w-full bg-surface-container-low border border-outline/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-primary/20 focus:border-primary/30 outline-none transition-all font-bold min-h-[100px]" value={newIncident.description} onChange={e => setNewIncident({...newIncident, description: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-error text-on-error py-5 rounded-full font-black shadow-xl shadow-error/20 mt-4 hover:opacity-90 transition-all active:scale-95 flex items-center justify-center gap-2">
                  <ShieldAlert size={20} />
                  إرسال التقرير الرسمي
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {selectedIncident && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedIncident(null)} className="absolute inset-0 bg-primary/20 backdrop-blur-xl" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative bg-surface w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden border border-outline/10 p-10 max-h-[90vh] overflow-y-auto custom-scrollbar">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <div className="flex items-center gap-3">
                    <ShieldAlert size={28} className="text-error" />
                    <h3 className="text-3xl font-black text-primary">{selectedIncident.type}</h3>
                  </div>
                  <p className="text-secondary/60 font-bold mt-1">{(selectedIncident as any).displayDate} • {selectedIncident.location}</p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => exportIncidentWord(selectedIncident)} 
                    className="p-2.5 bg-blue-500/10 text-blue-700 dark:text-blue-300 hover:bg-blue-500 hover:text-white rounded-full transition-all" 
                    title="تصدير كملف Word (.docx) بنفس تفاصيل وهيئة الـ PDF"
                  >
                    <FileDown size={20} />
                  </button>
                  <button 
                    onClick={() => exportIncidentPDF(selectedIncident)} 
                    className="p-2.5 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-full transition-all" 
                    title="تصدير PDF"
                  >
                    <Download size={20} />
                  </button>
                  <button onClick={() => setSelectedIncident(null)} className="p-2.5 hover:bg-surface-container-low rounded-full transition-all"><X size={24} /></button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                 <div className="p-5 bg-surface-container-low rounded-2xl border border-outline/5 transition-all hover:border-primary/20">
                    <span className="text-[10px] font-black text-secondary/60 uppercase tracking-widest block mb-2">المبلغ والشهود</span>
                    <p className="font-black text-primary truncate">المبلغ: {selectedIncident.reporter}</p>
                    <p className="text-xs text-secondary mt-1 font-bold">الشهود: {selectedIncident.witnesses || 'لا يوجد'}</p>
                 </div>
                 <div className="p-5 bg-surface-container-low rounded-2xl border border-outline/5 transition-all hover:border-primary/20">
                    <span className="text-[10px] font-black text-secondary/60 uppercase tracking-widest block mb-2">الإسعافات والضرر</span>
                    <p className="font-black text-primary truncate">المتضرر: {selectedIncident.injured || 'لا يوجد'}</p>
                    <p className="text-xs text-secondary mt-1 font-bold">الإسعاف: {selectedIncident.firstAid || 'لا يوجد'}</p>
                 </div>
              </div>

              <div className="space-y-6">
                <div className="p-6 bg-surface-container-low rounded-[24px] border border-outline/5">
                  <span className="text-xs font-black text-secondary/60 uppercase tracking-widest block mb-3 underline decoration-primary/20 underline-offset-4">وصف الحادث</span>
                  <p className="text-on-surface leading-relaxed font-medium whitespace-pre-wrap">{selectedIncident.description || 'لا توجد تفاصيل إضافية.'}</p>
                </div>

                {/* Investigation Section */}
                <div className="space-y-4 pt-4 border-t border-outline/10">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xl font-black text-primary flex items-center gap-2">
                      <Sparkles size={20} className="text-tertiary" />
                      التحقيق الذكي (AI)
                    </h4>
                    {!selectedIncident.analysis && (
                      <button 
                        onClick={() => handleRunInvestigation(selectedIncident)}
                        className="bg-tertiary text-on-tertiary px-6 py-2.5 rounded-full text-xs font-black flex items-center gap-2 hover:opacity-90 transition-all active:scale-95 shadow-lg shadow-tertiary/20"
                      >
                        {selectedIncident.status === 'تحت التحقيق' ? 'جاري التحليل...' : 'بدء التحقيق'}
                      </button>
                    )}
                  </div>

                  {selectedIncident.analysis ? (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                       <div className="p-6 bg-tertiary/5 border border-tertiary/20 rounded-3xl">
                          <span className="text-[10px] font-black text-tertiary uppercase tracking-widest block mb-2">السبب الجذري المحتمل</span>
                          <p className="text-on-surface font-bold leading-relaxed">{selectedIncident.analysis.rootCause}</p>
                       </div>
                       
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-5 bg-primary/5 border border-primary/10 rounded-2xl">
                             <span className="text-[10px] font-black text-primary uppercase tracking-widest block mb-2">إجراءات فورية</span>
                             <ul className="text-xs space-y-1.5 list-disc list-inside font-bold text-secondary text-right">
                                {selectedIncident.analysis.suggestedActions.map((action, i) => (
                                  <li key={i}>{action}</li>
                                ))}
                             </ul>
                          </div>
                          <div className="p-5 bg-surface-container-high border border-outline/10 rounded-2xl">
                             <span className="text-[10px] font-black text-secondary uppercase tracking-widest block mb-2">استراتيجية الوقاية</span>
                             <p className="text-xs font-bold leading-relaxed">{selectedIncident.analysis.longTermMitigation}</p>
                          </div>
                       </div>

                       <div className="p-5 bg-secondary/5 border border-secondary/20 rounded-2xl flex items-center gap-4">
                          <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center shrink-0">
                             <ShieldCheckIcon size={20} className="text-secondary" />
                          </div>
                          <p className="text-xs font-bold text-secondary italic">" {selectedIncident.analysis.safetyTipsAr} "</p>
                       </div>
                    </motion.div>
                  ) : (
                    <div className="p-12 text-center bg-surface-container-low rounded-3xl border border-dashed border-outline/20">
                       <Sparkles size={40} className="mx-auto text-tertiary/20 mb-3" />
                       <p className="text-sm text-secondary font-bold">يمكن للذكاء الاصطناعي تحليل الحادث وتوليد تقرير تحقيق مفصل واقتراح تدابير وقائية.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
