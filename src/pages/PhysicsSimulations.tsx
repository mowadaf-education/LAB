import { useNavigate } from 'react-router-dom';
import { useRegisterPageAi } from '../context/PageAiContext';
import { ArrowLeft, Zap, Construction } from 'lucide-react';
import { motion } from 'motion/react';

export default function PhysicsSimulations() {
  const navigate = useNavigate();

  useRegisterPageAi({
    pageId: 'physics-simulations',
    titleAr: 'محاكاة الظواهر الفيزيائية',
    supportsStemTutor: true,
    stemState: { domains: ['الميكانيك', 'الكهرباء', 'البصريات'], readiness: 'interactive_tutor_enabled' },
  });

  return (
    <div className="flex flex-col h-screen bg-surface rtl font-sans" dir="rtl">
      <div className="flex items-center gap-4 px-6 py-4 border-b border-outline/10 bg-surface/80 backdrop-blur-md sticky top-0">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-surface-container-high rounded-full transition-colors flex-shrink-0"
        >
          <ArrowLeft size={20} className="text-on-surface-variant" />
        </button>
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-l from-yellow-500 to-orange-400 bg-clip-text text-transparent flex items-center gap-2">
            <Zap size={24} className="text-yellow-500" />
            محاكاة فيزيائية
          </h1>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-surface-container-lowest">
         <motion.div 
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
           className="max-w-md w-full bg-surface p-12 rounded-[40px] shadow-sm border border-outline/10 text-center flex flex-col items-center relative overflow-hidden"
         >
           <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent pointer-events-none" />
           
           <div className="w-24 h-24 bg-yellow-100 text-yellow-500 rounded-full flex items-center justify-center mb-8 relative">
              <Zap size={48} />
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center border-4 border-white shadow-sm">
                 <Construction size={20} />
              </div>
           </div>

           <h2 className="text-2xl font-black text-on-surface mb-4">قيد التطوير</h2>
           <p className="text-on-surface-variant leading-relaxed mb-8">
             يجري العمل على بناء مختبر كامل لمحاكاة الظواهر الفيزيائية (الميكانيك والكهرباء والبصريات). سيتاح قريباً!
           </p>

           <button 
             onClick={() => navigate(-1)}
             className="px-8 py-4 bg-surface-container hover:bg-surface-container-high rounded-2xl font-bold text-on-surface transition-colors w-full"
           >
             العودة للرئيسية
           </button>
         </motion.div>
      </div>
    </div>
  );
}
