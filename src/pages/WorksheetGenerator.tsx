import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileSpreadsheet, Download, FileDown, Settings, RefreshCw, Printer } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { formatSchoolWithCommune, resolveActiveLabRank } from '../lib/utils';
import { PDFService } from '../services/pdfService';
import { usePrintSettings } from '../context/PrintSettingsContext';

const EASY_EQUATIONS = [
  { eq: "H2 + O2 -> H2O", ans: "2,1,2" },
  { eq: "N2 + H2 -> NH3", ans: "1,3,2" },
  { eq: "C + O2 -> CO2", ans: "1,1,1" },
  { eq: "Mg + O2 -> MgO", ans: "2,1,2" }
];

const MEDIUM_EQUATIONS = [
  { eq: "Al + O2 -> Al2O3", ans: "4,3,2" },
  { eq: "Fe + O2 -> Fe2O3", ans: "4,3,2" },
  { eq: "CH4 + O2 -> CO2 + H2O", ans: "1,2,1,2" },
  { eq: "C3H8 + O2 -> CO2 + H2O", ans: "1,5,3,4" }
];

export default function WorksheetGenerator() {
  const navigate = useNavigate();
  const { schoolName, commune, jobTitle } = useSchool();
  const { openPrintPreview } = usePrintSettings();
  const [difficulty, setDifficulty] = useState('easy');
  const [count, setCount] = useState(5);
  const [worksheet, setWorksheet] = useState<any[]>([]);

  const generate = () => {
    const source = difficulty === 'easy' ? EASY_EQUATIONS : MEDIUM_EQUATIONS;
    // Shuffle and pick
    const shuffled = [...source].sort(() => 0.5 - Math.random());
    setWorksheet(shuffled.slice(0, count));
  };

  const handleDownloadWord = () => {
    if (worksheet.length === 0) return;
    const rows = worksheet.map((item, index) => {
      const sides = item.eq.split('->');
      return [
        index + 1,
        sides[0]?.trim() || '',
        '⟶',
        sides[1]?.trim() || '',
        '...................................................'
      ];
    });

    PDFService.exportLabReportWord({
      title: 'ورقة عمل تطبيقية: موازنة المعادلات الكيميائية',
      subtitle: `المستوى التعليمي: ${difficulty === 'easy' ? 'مبتدئ' : 'متوسط'} — التعليمية والتجارب المخبرية`,
      schoolInfo: {
        school: schoolName,
        commune: commune,
        laboratory: 'مخبر الكيمياء والعلوم الفيزيائية'
      },
      headers: ['رقم', 'المتفاعلات (Réactifs)', 'اتجاه التفاعل', 'النواتج (Produits)', 'المعادلة بعد الموازنة'],
      rows,
      fileName: `chemical_worksheet_${difficulty}_${new Date().toISOString().split('T')[0]}.doc`,
      summaryCards: [
        { label: 'عدد المعادلات', value: worksheet.length },
        { label: 'درجة الصعوبة', value: difficulty === 'easy' ? 'مبتدئ' : 'متوسط' }
      ],
      notes: 'التعليمة للتلميذ: وازن المعادلات الكيميائية أعلاه مع تحديد المعاملات الستوكيومترية المناسبة بدقة.',
      showSignatures: true,
      labManagerTitle: 'أستاذ المادة',
      principalTitle: resolveActiveLabRank(jobTitle)
    });
  };

  const handleDownloadPdf = async () => {
    if (worksheet.length === 0) return;
    const rows = worksheet.map((item, index) => {
      const sides = item.eq.split('->');
      return [
        index + 1,
        sides[0]?.trim() || '',
        '⟶',
        sides[1]?.trim() || '',
        '...................................................'
      ];
    });

    await PDFService.exportLabReportPDF({
      title: 'ورقة عمل تطبيقية: موازنة المعادلات الكيميائية',
      subtitle: `المستوى التعليمي: ${difficulty === 'easy' ? 'مبتدئ' : 'متوسط'} — التعليمية والتجارب المخبرية`,
      schoolInfo: {
        school: schoolName,
        commune: commune,
        laboratory: 'مخبر الكيمياء والعلوم الفيزيائية'
      },
      headers: ['رقم', 'المتفاعلات (Réactifs)', 'اتجاه التفاعل', 'النواتج (Produits)', 'المعادلة بعد الموازنة'],
      rows,
      fileName: `chemical_worksheet_${difficulty}_${new Date().toISOString().split('T')[0]}.pdf`,
      summaryCards: [
        { label: 'عدد المعادلات', value: worksheet.length },
        { label: 'درجة الصعوبة', value: difficulty === 'easy' ? 'مبتدئ' : 'متوسط' }
      ],
      notes: 'التعليمة للتلميذ: وازن المعادلات الكيميائية أعلاه مع تحديد المعاملات الستوكيومترية المناسبة بدقة.',
      showSignatures: true,
      labManagerTitle: 'أستاذ المادة',
      principalTitle: resolveActiveLabRank(jobTitle),
      save: true
    });
  };

  return (
    <div className="flex flex-col h-screen bg-surface rtl font-sans" dir="rtl">
      <div className="flex items-center gap-4 px-6 py-4 border-b border-outline/10 bg-surface/80 backdrop-blur-md sticky top-0 print:hidden z-50">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-surface-container-high rounded-full transition-colors flex-shrink-0"
        >
          <ArrowLeft size={20} className="text-on-surface-variant" />
        </button>
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-l from-amber-500 to-orange-400 bg-clip-text text-transparent flex items-center gap-2">
            <FileSpreadsheet size={24} className="text-amber-500" />
            مولد أوراق العمل
          </h1>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
         {/* Sidebar Controls (Hidden on mobile generally, but keeping simple here, and hidden on print) */}
         <div className="w-full md:w-80 bg-surface-container-lowest border-l border-outline/10 p-6 flex flex-col gap-8 print:hidden overflow-y-auto">
            <div className="space-y-6">
              <h3 className="font-black text-on-surface flex items-center gap-2">
                <Settings size={20} className="text-primary" />
                إعدادات الورقة
              </h3>
              
              <div className="space-y-3">
                <label className="text-sm font-bold text-on-surface-variant">المستوى</label>
                <div className="flex gap-2">
                   <button 
                     onClick={() => setDifficulty('easy')}
                     className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${difficulty === 'easy' ? 'bg-primary text-on-primary' : 'bg-surface-container hover:bg-surface-container-high'}`}
                   >
                     سهل
                   </button>
                   <button 
                     onClick={() => setDifficulty('medium')}
                     className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${difficulty === 'medium' ? 'bg-primary text-on-primary' : 'bg-surface-container hover:bg-surface-container-high'}`}
                   >
                     متوسط
                   </button>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-bold text-on-surface-variant flex justify-between">
                  <span>عدد المعادلات</span>
                  <span className="text-primary">{count}</span>
                </label>
                <input 
                  type="range" 
                  min="2" max="10" 
                  value={count} 
                  onChange={(e) => setCount(parseInt(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <button 
                onClick={generate}
                className="w-full py-4 bg-amber-500 text-white rounded-2xl font-black text-lg flex items-center justify-center gap-2 hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20"
              >
                <RefreshCw size={20} />
                توليد ورقة جديدة
              </button>

              <button 
                onClick={handleDownloadWord}
                disabled={worksheet.length === 0}
                className="w-full py-3.5 bg-blue-500/10 hover:bg-blue-500 hover:text-white text-blue-700 dark:text-blue-300 border border-blue-500/30 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                title="تنزيل ورقة العمل كملف Word (.doc) رسمي بنفس تفاصيل وهيئة الـ PDF"
              >
                <FileDown size={20} />
                تحميل ملف Word (.doc)
              </button>

              <button 
                onClick={handleDownloadPdf}
                disabled={worksheet.length === 0}
                className="w-full py-3.5 bg-primary/10 hover:bg-primary hover:text-white text-primary border border-primary/20 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                title="تنزيل ورقة العمل كملف PDF رسمي"
              >
                <Download size={20} />
                تحميل ملف PDF (.pdf)
              </button>

              <button 
                onClick={() => {
                  if (worksheet.length === 0) return;
                  openPrintPreview({
                    title: 'ورقة عمل وتطبيقات مخبرية: موازنة المعادلات الكيميائية',
                    subtitle: `المؤسسة: ${schoolName} · مستوى الصعوبة: ${difficulty === 'easy' ? 'أساسي' : 'متقدم'}`,
                    type: 'table',
                    suggestedOrientation: 'portrait',
                    headers: ['#', 'المعادلة الكيميائية المراد موازنتها', 'الحالة الفيزيائية والملاحظات', 'الحل / المعاملات التناسبية'],
                    rows: worksheet.map((item, idx) => [
                      idx + 1,
                      item.eq,
                      'تطبيق بيداغوجي ومخبري',
                      item.ans
                    ]),
                    summaryCards: [
                      { label: 'عدد المعادلات', value: worksheet.length },
                      { label: 'مستوى الصعوبة', value: difficulty === 'easy' ? 'أساسي' : 'متقدم' }
                    ],
                    notes: 'يُطلب من التلميذ موازنة المعادلات الكيميائية مع كتابة الأعداد الستوكيومترية وتحديد الحالة الفيزيائية لكل مركب.'
                  });
                }}
                disabled={worksheet.length === 0}
                className="w-full py-3.5 bg-surface-container text-on-surface rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-surface-container-high transition-all disabled:opacity-50"
              >
                <Printer size={20} />
                معاينة وطباعة الورقة
              </button>
            </div>
         </div>

         {/* Document Preview */}
         <div className="flex-1 bg-surface-container p-4 md:p-8 overflow-y-auto print:p-0 print:bg-white flex justify-center">
            <div className="w-full max-w-[210mm] min-h-[297mm] bg-white shadow-xl print:shadow-none p-12 print:p-8 flex flex-col relative border border-outline/5">
                
                {worksheet.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center text-on-surface-variant opacity-50 print:hidden">
                     <FileSpreadsheet size={64} className="mb-4" />
                     <p className="text-lg font-medium tracking-wide">قم بتوليد ورقة عمل لتبدأ عرضها هنا</p>
                  </div>
                ) : (
                  <>
                    {/* Header */}
                    <div className="flex justify-between items-end border-b-2 border-black pb-4 mb-12">
                       <div>
                         {schoolName && (
                           <p className="text-xs font-bold text-gray-600 mb-1">{formatSchoolWithCommune(schoolName, commune)}</p>
                         )}
                         <h1 className="text-3xl font-black mb-2">ورقة عمل: الموازنة الكيميائية</h1>
                         <p className="text-gray-600 font-bold">المستوى: {difficulty === 'easy' ? 'مبتدئ' : 'متوسط'}</p>
                       </div>
                       <div className="text-left space-y-2 text-sm font-bold">
                         <p>الاسم: .......................................</p>
                         <p>التاريخ: .......................................</p>
                       </div>
                    </div>

                    {/* Content */}
                    <div className="space-y-12 flex-1">
                      <p className="font-bold text-lg mb-8">التعليمة: وازن المعادلات الكيميائية التالية:</p>
                      {worksheet.map((item, index) => {
                         const sides = item.eq.split('->');
                         return (
                           <div key={index} className="flex gap-4 items-center text-2xl font-black tracking-widest font-mono p-4 rounded-xl border border-transparent hover:border-black/5 transition-colors">
                              <span className="text-xl w-8 h-8 rounded-full bg-black text-white flex items-center justify-center shrink-0 font-sans">{index + 1}</span>
                              <div className="flex-1 flex items-center gap-6" dir="ltr">
                                 <span>{sides[0]}</span>
                                 <ArrowLeft size={24} className="text-gray-400 shrink-0" />
                                 <span>{sides[1]}</span>
                              </div>
                           </div>
                         )
                      })}
                    </div>

                    <div className="mt-12 text-center text-sm font-bold text-gray-400 pt-8 border-t border-gray-200">
                      تم التوليد بواسطة منصة الموارد العلمية
                    </div>
                  </>
                )}
            </div>
         </div>
      </div>
    </div>
  );
}
