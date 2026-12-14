import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Plus,
  ArrowLeft,
  Download,
  Filter,
  Search,
  Trash2,
  Edit2,
  X,
  AlertCircle,
  LayoutGrid,
  List,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../config/routes';
import { cn, formatSchoolWithCommune } from '../lib/utils';
import { useFirestoreCollection } from '../hooks/useFirestoreCollection';
import { createHybridCollectionClient } from '../lib/api/hybridCollection';
import { useFeedback } from '../context/FeedbackContext';
import { useSchool } from '../context/SchoolContext';
import { usePrintSettings } from '../context/PrintSettingsContext';
import { useRegisterPageActions } from '../context/PageActionsContext';
import { PageActionsSlot } from '../components/layout/PageActionsSlot';
import { doTimeRangesOverlap } from '../utils/labReadiness';
import { PDFService } from '../services/pdfService';
import { PrintService } from '../services/printService';

export interface TimetableEntry {
  id: string;
  day: string;
  time: string;
  subject: string;
  level: string;
  group: string;
  room: string;
  teacher: string;
  notes?: string;
}

const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
const TIME_SLOTS = [
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '08:00 - 10:00',
  '10:00 - 12:00',
  '13:00 - 15:00',
];
const SUBJECTS = ['العلوم الفيزيائية', 'علوم الطبيعة والحياة', 'الكيمياء', 'التكنولوجيا', 'الفيزياء'];
const ROOMS = ['مخبر الفيزياء 1', 'مخبر الفيزياء 2', 'مخبر العلوم 1', 'مخبر العلوم 2', 'مخبر الكيمياء', 'قاعة الأعمال التطبيقية'];

const timetableClient = createHybridCollectionClient<TimetableEntry>({
  collectionKey: 'timetable',
  buildDefaultPayload: (data) => ({
    day: data.day || DAYS[0],
    time: data.time || TIME_SLOTS[0],
    subject: data.subject || SUBJECTS[0],
    level: data.level || 'السنة الأولى ثانوي',
    group: data.group || 'فوج 1',
    room: data.room || ROOMS[0],
    teacher: data.teacher || '',
    notes: data.notes || '',
  }),
});

export default function Timetable() {
  const navigate = useNavigate();
  const { notify, confirm } = useFeedback();
  const { schoolName, directorate, commune, academicYear, jobTitle } = useSchool();
  const { openPrintPreview } = usePrintSettings();

  const { data: entries, loading, invalidate } = useFirestoreCollection<TimetableEntry>('timetable');
  const { data: teachers } = useFirestoreCollection<{ id: string; name: string }>('teachers');

  const [filterDay, setFilterDay] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimetableEntry | null>(null);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const emptyForm = (): Partial<TimetableEntry> => ({
    day: DAYS[0],
    time: TIME_SLOTS[0],
    subject: SUBJECTS[0],
    level: 'السنة الثانية علوم تجريبية',
    group: 'فوج 1',
    room: ROOMS[0],
    teacher: '',
    notes: '',
  });

  const [formState, setFormState] = useState<Partial<TimetableEntry>>(emptyForm);

  const filteredEntries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filterDay && entry.day !== filterDay) return false;
      if (!q) return true;
      return (
        entry.subject.toLowerCase().includes(q) ||
        entry.level.toLowerCase().includes(q) ||
        entry.group.toLowerCase().includes(q) ||
        entry.teacher.toLowerCase().includes(q) ||
        entry.room.toLowerCase().includes(q)
      );
    });
  }, [entries, filterDay, searchTerm]);

  const buildPrintPreviewData = () => ({
    title: 'استعمال الزمن الأسبوعي للمخابر والحصص التطبيقية',
    subtitle: `التنظيم التربوي الأسبوعي — عدد الحصص المبرمجة: ${filteredEntries.length}`,
    headers: ['اليوم', 'التوقيت', 'المادة', 'المستوى', 'الفوج', 'القاعة / المخبر', 'الأستاذ'],
    rows: filteredEntries.map((e) => [
      e.day,
      e.time,
      e.subject,
      e.level,
      e.group,
      e.room,
      e.teacher,
    ]),
    summaryCards: [
      { label: 'إجمالي الحصص', value: String(entries.length) },
      { label: 'الأيام المبرمجة', value: String(new Set(entries.map((e) => e.day)).size) },
      { label: 'القاعات المستغلة', value: String(new Set(entries.map((e) => e.room)).size) },
    ],
    suggestedOrientation: 'landscape' as const,
  });

  useRegisterPageActions({
    pageId: 'timetable',
    title: 'جدولة الحصص',
    subtitle: 'استعمال الزمن الأسبوعي للمخابر',
    onPrintPreview: () => openPrintPreview(buildPrintPreviewData()),
    onExportPdf: async () => {
      const payload = buildPrintPreviewData();
      await PDFService.exportLabReportPDF({
        ...payload,
        orientation: 'landscape',
        schoolInfo: {
          school: formatSchoolWithCommune(schoolName, commune) || schoolName,
          commune,
          directorate,
          academicYear,
          laboratory: jobTitle || 'مخبر العلوم التجريبية',
        },
        fileName: `timetable_${new Date().toISOString().split('T')[0]}.pdf`,
        save: true,
      });
    },
    onExportWord: () => {
      PrintService.downloadReportWord(buildPrintPreviewData());
    },
  });

  const handleDownloadCsv = () => {
    const headers = ['اليوم', 'التوقيت', 'المادة', 'المستوى', 'الفوج', 'القاعة', 'الأستاذ'];
    const csvRows = [
      headers.join(','),
      ...filteredEntries.map((e) =>
        [e.day, e.time, e.subject, e.level, e.group, e.room, e.teacher]
          .map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];
    const blob = new Blob(['\ufeff' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `استعمال_الزمن_المخبري_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify('تم تصدير جدول الحصص بصيغة CSV بنجاح.', 'success');
  };

  const openCreateModal = (presetDay?: string) => {
    setEditingEntry(null);
    setConflictMessage(null);
    setFormState({ ...emptyForm(), ...(presetDay ? { day: presetDay } : {}) });
    setIsModalOpen(true);
  };

  const openEditModal = (entry: TimetableEntry) => {
    setEditingEntry(entry);
    setConflictMessage(null);
    setFormState({ ...entry });
    setIsModalOpen(true);
  };

  const detectTimetableConflict = (candidate: Partial<TimetableEntry>): string | null => {
    const teacherNorm = (candidate.teacher || '').trim().toLowerCase();
    for (const item of entries) {
      if (editingEntry && item.id === editingEntry.id) continue;
      if (item.day !== candidate.day) continue;
      if (!doTimeRangesOverlap(item.time, candidate.time || '')) continue;

      if (item.room === candidate.room) {
        return `تعارض في القاعة: ${item.room} مبرمجة بالفعل للأستاذ ${item.teacher || 'غير محدد'} (${item.time}).`;
      }
      if (teacherNorm && item.teacher.trim().toLowerCase() === teacherNorm) {
        return `تعارض في جدول الأستاذ: ${item.teacher} مبرمج في ${item.room} (${item.time}).`;
      }
    }
    return null;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setConflictMessage(null);
    if (!formState.teacher?.trim() || !formState.group?.trim()) {
      setConflictMessage('يرجى إدخال اسم الأستاذ والفوج التربوي.');
      return;
    }

    const conflict = detectTimetableConflict(formState);
    if (conflict) {
      setConflictMessage(conflict);
      return;
    }

    setIsSaving(true);
    try {
      const payload: Partial<TimetableEntry> = {
        ...formState,
        teacher: formState.teacher.trim(),
        group: formState.group.trim(),
        level: (formState.level || '').trim(),
      };
      if (editingEntry) {
        await timetableClient.update(editingEntry.id, payload);
        notify('تم تحديث الحصة في جدول التوقيت بنجاح.', 'success');
      } else {
        await timetableClient.create(payload);
        notify('تمت إضافة الحصة الأسبوعية بنجاح.', 'success');
      }
      await invalidate();
      setIsModalOpen(false);
      setEditingEntry(null);
    } catch (err) {
      console.error('Failed saving timetable entry:', err);
      notify('تعذر حفظ الحصة في قاعدة البيانات.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (entry: TimetableEntry) => {
    const ok = await confirm({
      title: 'حذف حصة من الجدول',
      message: `هل تريد حذف حصة ${entry.subject} (${entry.day} - ${entry.time}) للأستاذ ${entry.teacher}؟`,
      confirmLabel: 'حذف الحصة',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await timetableClient.remove(entry.id);
      await invalidate();
      notify('تم حذف الحصة بنجاح.', 'success');
    } catch (err) {
      console.error('Failed deleting timetable entry:', err);
      notify('تعذر حذف الحصة.', 'error');
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 md:px-6 pb-24 rtl font-sans" dir="rtl">
      <header className="relative flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-2">
        <div className="text-right space-y-2.5 relative z-10">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 bg-primary/10 rounded-full text-primary text-xs font-black">
            <Calendar size={14} />
            التنظيم التربوي
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tight font-serif">جدولة الحصص</h1>
          <p className="text-on-surface/65 text-base md:text-lg font-bold">
            تسيير الجدول الزمني الأسبوعي للمخابر وتوزيع الحصص دون تعارض.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <button
            type="button"
            onClick={() => navigate(ROUTES.PEDAGOGICAL_DASHBOARD)}
            className="bg-surface text-primary border border-outline/15 px-5 py-3.5 rounded-2xl font-black text-sm flex items-center gap-2 shadow-sm hover:bg-primary/5 transition-all cursor-pointer"
          >
            <ArrowLeft size={18} />
            <span>العودة للفضاء البيداغوجي</span>
          </button>
          <PageActionsSlot
            appearance="soft-2xl"
            buttonClassName="bg-surface text-primary border border-outline/15 px-5 py-3.5 rounded-2xl font-black text-sm shadow-sm hover:bg-primary/5"
            className="gap-3"
          />
          <button
            type="button"
            onClick={() => openCreateModal()}
            className="bg-primary text-on-primary px-7 py-3.5 rounded-full font-black flex items-center gap-2.5 shadow-xl shadow-primary/25 hover:bg-primary-container transition-all active:scale-95 cursor-pointer"
          >
            <Plus size={20} />
            <span>إضافة حصة</span>
          </button>
        </div>
      </header>

      {/* Toolbar */}
      <section className="bg-surface p-4 md:p-5 rounded-3xl border border-outline/10 shadow-sm flex flex-wrap items-center gap-4">
        <div className="flex-grow min-w-[220px] relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={18} />
          <input
            type="text"
            placeholder="بحث عن مادة، أستاذ، قاعة، أو فوج..."
            className="w-full bg-surface-container-low border border-outline/10 rounded-2xl pr-11 pl-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter size={18} className="text-on-surface/40" />
          <select
            aria-label="تصفية حسب اليوم"
            className="bg-surface-container-low border border-outline/10 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
            value={filterDay}
            onChange={(e) => setFilterDay(e.target.value)}
          >
            <option value="">كل الأيام</option>
            {DAYS.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex p-1 rounded-2xl bg-surface-container-low border border-outline/10">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={cn(
              'p-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer',
              viewMode === 'table' ? 'bg-primary text-on-primary' : 'text-on-surface/70'
            )}
            title="عرض جدول"
          >
            <List size={16} />
            <span className="hidden sm:inline">قائمة</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={cn(
              'p-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer',
              viewMode === 'grid' ? 'bg-primary text-on-primary' : 'text-on-surface/70'
            )}
            title="عرض شبكي حسب الأيام"
          >
            <LayoutGrid size={16} />
            <span className="hidden sm:inline">أسبوعي</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadCsv}
          className="p-3 bg-surface-container-high text-primary rounded-2xl hover:bg-primary/10 transition-all cursor-pointer"
          title="تصدير CSV"
          aria-label="تصدير جدول الحصص CSV"
        >
          <Download size={20} />
        </button>
      </section>

      {/* Content */}
      {viewMode === 'table' ? (
        <section className="bg-surface rounded-3xl border border-outline/10 shadow-lg overflow-hidden">
          <div className="p-5 border-b border-outline/10 flex justify-between items-center bg-surface-container-low/30">
            <span className="text-sm font-black text-primary">
              {loading ? 'جاري تحميل الجدول...' : `إجمالي الحصص المعروضة: ${filteredEntries.length}`}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-surface-container-low/60 border-b border-outline/10 text-xs font-black text-primary">
                  <th className="p-4">اليوم</th>
                  <th className="p-4">التوقيت</th>
                  <th className="p-4">المادة</th>
                  <th className="p-4">المستوى / الفوج</th>
                  <th className="p-4">القاعة / المخبر</th>
                  <th className="p-4">الأستاذ</th>
                  <th className="p-4 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="border-b border-outline/5 hover:bg-primary/5 transition-colors group"
                  >
                    <td className="p-4">
                      <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-black">
                        {entry.day}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-sm text-on-surface/75">
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} className="text-primary" />
                        <span>{entry.time}</span>
                      </div>
                    </td>
                    <td className="p-4 font-black text-primary">{entry.subject}</td>
                    <td className="p-4">
                      <div className="font-bold text-sm text-on-surface/85">{entry.level}</div>
                      <div className="text-xs font-black text-secondary">{entry.group}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-sm font-bold text-on-surface/75">
                        <MapPin size={14} className="text-primary" />
                        <span>{entry.room}</span>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-sm">{entry.teacher}</td>
                    <td className="p-4">
                      <div className="flex justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(entry)}
                          aria-label={`تعديل حصة ${entry.subject}`}
                          className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-all cursor-pointer"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(entry)}
                          aria-label={`حذف حصة ${entry.subject}`}
                          className="p-2 hover:bg-error/10 text-error rounded-lg transition-all cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredEntries.length === 0 && (
            <div className="p-16 text-center space-y-4">
              <div className="w-16 h-16 bg-surface-container rounded-full flex items-center justify-center mx-auto text-on-surface/25">
                <Calendar size={32} />
              </div>
              <h3 className="text-lg font-black text-on-surface/55">لا توجد حصص مجدولة مطابقة</h3>
              <button
                type="button"
                onClick={() => openCreateModal()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary text-sm font-black hover:bg-primary/90 cursor-pointer"
              >
                <Plus size={16} />
                <span>برمجة أول حصة</span>
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {DAYS.map((day) => {
            const dayItems = filteredEntries.filter((e) => e.day === day);
            return (
              <div key={day} className="bg-surface rounded-3xl border border-outline/10 shadow-sm flex flex-col overflow-hidden">
                <div className="p-4 bg-primary/10 border-b border-outline/10 flex items-center justify-between">
                  <span className="font-black text-primary">{day}</span>
                  <button
                    type="button"
                    onClick={() => openCreateModal(day)}
                    aria-label={`إضافة حصة ليوم ${day}`}
                    className="p-1.5 rounded-lg bg-surface text-primary hover:bg-primary hover:text-on-primary transition-colors cursor-pointer"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <div className="p-3 space-y-2.5 flex-1">
                  {dayItems.length === 0 ? (
                    <p className="text-xs text-center text-on-surface/45 py-8 font-bold">لا توجد حصص</p>
                  ) : (
                    dayItems.map((item) => (
                      <div key={item.id} className="p-3 rounded-2xl bg-surface-container-low border border-outline/10 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-black text-primary">{item.time}</span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              aria-label={`تعديل ${item.subject}`}
                              className="p-1 text-primary hover:bg-primary/10 rounded cursor-pointer"
                            >
                              <Edit2 size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              aria-label={`حذف ${item.subject}`}
                              className="p-1 text-error hover:bg-error/10 rounded cursor-pointer"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                        <div className="font-black text-sm text-on-surface">{item.subject}</div>
                        <div className="text-xs font-bold text-secondary">
                          {item.level} • {item.group}
                        </div>
                        <div className="text-[11px] text-on-surface/65 font-medium">
                          {item.room} — {item.teacher}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative bg-surface w-full max-w-xl rounded-3xl shadow-2xl border border-outline/15 overflow-hidden"
            >
              <div className="p-6 border-b border-outline/10 flex justify-between items-center bg-surface-container-low/40">
                <h3 className="text-xl font-black text-primary">
                  {editingEntry ? 'تعديل حصة أسبوعية' : 'برمجة حصة أسبوعية جديدة'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="إغلاق"
                  className="p-2 rounded-full hover:bg-surface-container-high cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                {conflictMessage && (
                  <div className="p-3.5 rounded-2xl bg-error/10 border border-error/20 text-error text-xs font-bold flex items-center gap-2">
                    <AlertCircle size={18} className="shrink-0" />
                    <span>{conflictMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">اليوم</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.day || DAYS[0]}
                      onChange={(e) => setFormState({ ...formState, day: e.target.value })}
                    >
                      {DAYS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">التوقيت</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.time || TIME_SLOTS[0]}
                      onChange={(e) => setFormState({ ...formState, time: e.target.value })}
                    >
                      {TIME_SLOTS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">المادة التعليمية</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.subject || SUBJECTS[0]}
                      onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                    >
                      {SUBJECTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">القاعة / المخبر</label>
                    <select
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.room || ROOMS[0]}
                      onChange={(e) => setFormState({ ...formState, room: e.target.value })}
                    >
                      {ROOMS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">المستوى</label>
                    <input
                      type="text"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.level || ''}
                      onChange={(e) => setFormState({ ...formState, level: e.target.value })}
                      placeholder="مثال: 2 علوم تجريبية"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-primary">الفوج / القسم *</label>
                    <input
                      required
                      type="text"
                      className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                      value={formState.group || ''}
                      onChange={(e) => setFormState({ ...formState, group: e.target.value })}
                      placeholder="مثال: فوج 1"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-primary">الأستاذ المؤطر *</label>
                  <input
                    required
                    list="timetable-teachers-list"
                    type="text"
                    className="w-full bg-surface-container-low border border-outline/15 rounded-2xl px-4 py-3 text-sm font-bold outline-none"
                    value={formState.teacher || ''}
                    onChange={(e) => setFormState({ ...formState, teacher: e.target.value })}
                    placeholder="اسم الأستاذ..."
                  />
                  <datalist id="timetable-teachers-list">
                    {teachers.map((t) => (
                      <option key={t.id} value={t.name} />
                    ))}
                  </datalist>
                </div>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full bg-primary text-on-primary py-3.5 rounded-2xl font-black text-sm hover:bg-primary/90 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 size={18} />
                  <span>{isSaving ? 'جاري الحفظ...' : editingEntry ? 'حفظ التعديلات' : 'تأكيد برمجة الحصة'}</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
