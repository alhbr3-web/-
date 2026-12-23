import React, {useState} from 'react';
import {CheckCircle2, Pause, Play, Plus, RotateCcw, Target} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {getTodayKey} from '../services/arabicUtils';
import {KhatmaPlan} from '../types/app';

export const KhatmaView: React.FC = () => {
  const {userData, saveKhatma, completeKhatma, navigate, toast} = useApp();

  const [title, setTitle] = useState('ختمة التلاوة اليومية');
  const [targetDays, setTargetDays] = useState('30');
  const [unit, setUnit] = useState<'pages' | 'juz'>('pages');
  const [startDate, setStartDate] = useState(getTodayKey());
  const [stepAmount, setStepAmount] = useState('20');

  const active = userData.activeKhatma;
  const total = active?.unit === 'juz' ? 30 : 604;
  const percent = active ? Math.min(100, Math.round((active.currentProgress / total) * 100)) : 0;

  const daysElapsed = active
    ? Math.max(0, Math.floor((Date.now() - new Date(active.startDate).getTime()) / (1000 * 60 * 60 * 24)))
    : 0;
  const daysRemaining = active ? Math.max(0, active.targetDays - daysElapsed) : 0;
  const dailyWird = active ? Math.ceil((total - active.currentProgress) / Math.max(1, daysRemaining || 1)) : 0;

  const handleStartPlan = (e: React.FormEvent) => {
    e.preventDefault();
    const days = Math.max(1, Math.min(365, parseInt(targetDays, 10) || 30));
    const plan: KhatmaPlan = {
      id: `khatma_${Date.now()}`,
      title: title.trim() || 'ختمة القرآن الكريم',
      startDate,
      targetDays: days,
      unit,
      currentProgress: 0,
      lastPage: 1,
      paused: false,
    };
    saveKhatma(plan);
    setStepAmount(unit === 'juz' ? '1' : String(Math.ceil(604 / days)));
    toast('تم إنشاء خطة الختمة بنجاح.', 'success');
  };

  const handleAddProgress = (delta: number) => {
    if (!active) return;
    const next = Math.max(0, Math.min(total, active.currentProgress + delta));
    saveKhatma({...active, currentProgress: next, lastPage: active.unit === 'pages' ? Math.max(1, next) : active.lastPage});
    if (next >= total) {
      completeKhatma();
    } else {
      toast(`تم تحديث الإنجاز: ${next} / ${total}.`, 'success');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
          ختمة القرآن الكريم
        </h1>
        <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
          نظام مرن وغير إلزامي لإدارة ختمتك ومتابعة وردك اليومي بالصفحات (604 صفحة) أو الأجزاء (30 جزءاً).
        </p>
      </div>

      {active ? (
        <section className="rounded-3xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-[#8A6A2E] dark:text-[#D1B06C]">
                {active.paused ? 'خطة متوقفة مؤقتاً' : 'ختمة نشطة'} · بدأت في {active.startDate}
              </div>
              <h2 className="font-display text-3xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
                {active.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => saveKhatma({...active, paused: !active.paused})}
                className="min-h-[40px] px-3.5 rounded-xl border border-[#E5E0D5] dark:border-[#233831] text-xs font-medium inline-flex items-center gap-1.5"
              >
                {active.paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{active.paused ? 'استئناف الخطة' : 'إيقاف مؤقت'}</span>
              </button>
              <button
                type="button"
                onClick={() => saveKhatma({...active, currentProgress: 0})}
                className="min-h-[40px] px-3.5 rounded-xl border border-[#E5E0D5] dark:border-[#233831] text-xs font-medium inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة الضبط</span>
              </button>
              <button
                type="button"
                onClick={() => saveKhatma(null)}
                className="min-h-[40px] px-3.5 rounded-xl border border-[#7A271A]/40 text-xs font-medium text-[#7A271A] dark:text-[#F4A698]"
              >
                إلغاء الخطة
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm tabular-nums">
              <span className="font-bold text-[#1A2421] dark:text-[#F3EFE6]">
                {active.currentProgress} من {total} {active.unit === 'juz' ? 'جزء' : 'صفحة'}
              </span>
              <span className="font-bold text-[#0E3B2E] dark:text-[#D1B06C]">{percent}%</span>
            </div>
            <div className="h-3 rounded-full bg-[#F2EFE7] dark:bg-[#1A2B26] overflow-hidden">
              <div
                className="h-full bg-[#0E3B2E] dark:bg-[#C5A059] transition-all duration-300"
                style={{width: `${percent}%`}}
              />
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-4 border-y border-[#E5E0D5] dark:border-[#233831] py-4 text-center">
            <div>
              <div className="text-2xl font-bold tabular-nums text-[#0E3B2E] dark:text-[#F3EFE6]">
                {dailyWird}
              </div>
              <div className="text-xs text-[#6E7E77] dark:text-[#93A19B]">
                الورد اليومي ({active.unit === 'juz' ? 'جزء' : 'صفحة'})
              </div>
            </div>
            <div>
              <div className="text-2xl font-bold tabular-nums text-[#0E3B2E] dark:text-[#F3EFE6]">
                {daysRemaining}
              </div>
              <div className="text-xs text-[#6E7E77] dark:text-[#93A19B]">الأيام المتبقية</div>
            </div>
            <div>
              <div className="text-2xl font-bold tabular-nums text-[#0E3B2E] dark:text-[#F3EFE6]">
                {total - active.currentProgress}
              </div>
              <div className="text-xs text-[#6E7E77] dark:text-[#93A19B]">المتبقي للإتمام</div>
            </div>
          </div>

          {/* Quick Update */}
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="number"
              min={1}
              max={total}
              value={stepAmount}
              onChange={(e) => setStepAmount(e.target.value)}
              className="w-24 min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm tabular-nums"
            />
            <button
              type="button"
              onClick={() => handleAddProgress(parseInt(stepAmount, 10) || 1)}
              className="min-h-[44px] px-5 rounded-xl bg-[#0E3B2E] text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>تسجيل إنجاز جديد</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('quran', userData.lastRead ? {surah: userData.lastRead.surah, ayah: userData.lastRead.ayah} : undefined)}
              className="min-h-[44px] px-4 rounded-xl bg-[#F2EFE7] dark:bg-[#1A2B26] text-sm font-medium text-[#0E3B2E] dark:text-[#E5C989]"
            >
              فتح المصحف
            </button>
            <button
              type="button"
              onClick={completeKhatma}
              className="min-h-[44px] px-4 rounded-xl border border-[#B8924A] text-sm font-medium text-[#8A6A2E] dark:text-[#D1B06C] inline-flex items-center gap-1.5 mr-auto"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>إتمام الختمة الآن</span>
            </button>
          </div>
        </section>
      ) : (
        <form
          onSubmit={handleStartPlan}
          className="rounded-3xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center gap-3">
            <Target className="w-6 h-6 text-[#B8924A]" />
            <h2 className="font-bold text-xl text-[#0E3B2E] dark:text-[#F3EFE6]">بدء ختمة جديدة</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#6E7E77] dark:text-[#93A19B] mb-1">اسم الخطة</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E7E77] dark:text-[#93A19B] mb-1">تاريخ البداية</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E7E77] dark:text-[#93A19B] mb-1">المدة المستهدفة (أيام)</label>
              <input
                type="number"
                min={1}
                max={365}
                value={targetDays}
                onChange={(e) => setTargetDays(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6E7E77] dark:text-[#93A19B] mb-1">طريقة التقسيم</label>
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F2EFE7] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831]">
                <button
                  type="button"
                  onClick={() => setUnit('pages')}
                  className={`min-h-[34px] rounded-lg text-xs font-medium ${
                    unit === 'pages' ? 'bg-white dark:bg-[#1B644E] text-[#0E3B2E] dark:text-white shadow-sm' : ''
                  }`}
                >
                  بالصفحات (604)
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('juz')}
                  className={`min-h-[34px] rounded-lg text-xs font-medium ${
                    unit === 'juz' ? 'bg-white dark:bg-[#1B644E] text-[#0E3B2E] dark:text-white shadow-sm' : ''
                  }`}
                >
                  بالأجزاء (30)
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <p className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
              الورد اليومي المقترح:{' '}
              <strong>
                {Math.ceil((unit === 'juz' ? 30 : 604) / Math.max(1, parseInt(targetDays, 10) || 30))}{' '}
                {unit === 'juz' ? 'جزء' : 'صفحة'} يومياً
              </strong>
            </p>
            <button
              type="submit"
              className="min-h-[46px] px-6 rounded-xl bg-[#0E3B2E] text-white text-sm font-bold"
            >
              بدء الختمة
            </button>
          </div>
        </form>
      )}

      {/* Previous Khatmas History */}
      <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-3">
        <h2 className="font-bold text-lg text-[#0E3B2E] dark:text-[#F3EFE6]">سجل الختمات السابقة</h2>
        {userData.khatmaHistory.length === 0 ? (
          <p className="text-sm text-[#6E7E77] dark:text-[#93A19B]">لا توجد ختمات مكتملة في السجل بعد.</p>
        ) : (
          <div className="divide-y divide-[#E5E0D5] dark:divide-[#233831]">
            {userData.khatmaHistory.map((h) => (
              <div key={h.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                <div>
                  <div className="font-bold text-[#1A2421] dark:text-[#F3EFE6]">{h.title}</div>
                  <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
                    من {h.startDate} إلى {h.completedAt ?? 'مكتملة'}
                  </div>
                </div>
                <span className="text-xs font-bold text-[#0E3B2E] dark:text-[#D1B06C]">مكتملة</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
