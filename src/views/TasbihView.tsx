import React, {useMemo, useState} from 'react';
import {Plus, RotateCcw, Trash2, Vibrate, Volume2, VolumeX} from 'lucide-react';
import {DEFAULT_TASBIH_PHRASES} from '../constants/brand';
import {useApp} from '../context/AppContext';
import {getTodayKey, playSoftClickTone} from '../services/arabicUtils';

export const TasbihView: React.FC = () => {
  const {
    userData,
    updateSettings,
    setTasbihState,
    recordTasbihTap,
    addCustomTasbihPhrase,
    removeCustomTasbihPhrase,
  } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newText, setNewText] = useState('');
  const [newTarget, setNewTarget] = useState('33');
  const [confirmReset, setConfirmReset] = useState(false);

  const allPhrases = useMemo(
    () => [...DEFAULT_TASBIH_PHRASES, ...userData.tasbihCustomPhrases],
    [userData.tasbihCustomPhrases]
  );

  const activePhrase =
    allPhrases.find((p) => p.id === userData.tasbihCurrentPhraseId) ?? allPhrases[0];
  const count = userData.tasbihCurrentCount;
  const target = userData.tasbihTarget || activePhrase.target || 33;
  const progress = Math.min(1, target > 0 ? count / target : 0);

  const todayKey = getTodayKey();
  const todayTotal = userData.tasbihLog[todayKey]?.total ?? 0;

  const recentLogs = useMemo(() => {
    return Object.values(userData.tasbihLog)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 7);
  }, [userData.tasbihLog]);

  const handleTap = () => {
    recordTasbihTap(activePhrase.id);
    if (userData.settings.tasbihVibrate && navigator.vibrate) {
      navigator.vibrate(count + 1 === target ? [40, 30, 40] : 18);
    }
    if (userData.settings.tasbihSound) {
      playSoftClickTone();
    }
  };

  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
            المسبحة الإلكترونية
          </h1>
          <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
            يُحفظ العد تلقائياً على جهازك ويستمر بعد إغلاق التطبيق.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateSettings({tasbihVibrate: !userData.settings.tasbihVibrate})}
            aria-label="الاهتزاز"
            className={`min-h-[40px] px-3 rounded-xl border text-xs inline-flex items-center gap-1.5 ${
              userData.settings.tasbihVibrate
                ? 'border-[#0E3B2E] bg-[#0E3B2E] text-white dark:bg-[#1B644E]'
                : 'border-[#E5E0D5] dark:border-[#233831]'
            }`}
          >
            <Vibrate className="w-4 h-4" />
            <span>اهتزاز</span>
          </button>
          <button
            type="button"
            onClick={() => updateSettings({tasbihSound: !userData.settings.tasbihSound})}
            aria-label="الصوت"
            className={`min-h-[40px] px-3 rounded-xl border text-xs inline-flex items-center gap-1.5 ${
              userData.settings.tasbihSound
                ? 'border-[#0E3B2E] bg-[#0E3B2E] text-white dark:bg-[#1B644E]'
                : 'border-[#E5E0D5] dark:border-[#233831]'
            }`}
          >
            {userData.settings.tasbihSound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>صوت</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Counter Panel */}
        <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 sm:p-8 flex flex-col items-center gap-6">
          <div className="text-center space-y-1 max-w-md">
            <p className="font-quran-classic text-2xl sm:text-3xl text-[#0E3B2E] dark:text-[#F3EFE6] leading-relaxed">
              {activePhrase.text}
            </p>
            {activePhrase.source && (
              <p className="text-xs text-[#6E7E77] dark:text-[#93A19B]">{activePhrase.source}</p>
            )}
          </div>

          {/* Large Tactile Ring Button */}
          <button
            type="button"
            onClick={handleTap}
            aria-label="اضغط للتسبيح"
            className="relative w-64 h-64 rounded-full flex items-center justify-center transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#B8924A]/40 select-none"
          >
            <svg viewBox="0 0 240 240" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                className="stroke-[#F2EFE7] dark:stroke-[#1A2B26]"
                strokeWidth="12"
              />
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                className="stroke-[#0E3B2E] dark:stroke-[#C5A059] transition-all duration-150"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-6xl font-bold tabular-nums text-[#0E3B2E] dark:text-[#F3EFE6]">
                {count}
              </span>
              <span className="text-xs text-[#6E7E77] dark:text-[#93A19B] mt-2 tabular-nums">
                الهدف: {target}
              </span>
              <span className="text-xs text-[#8A6A2E] dark:text-[#D1B06C] mt-1 font-medium">
                {count >= target ? 'تم بلوغ الهدف' : 'اضغط للعد'}
              </span>
            </div>
          </button>

          {/* Controls */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5E0D5] dark:border-[#233831]">
            <div className="flex items-center gap-2">
              <label className="text-xs text-[#6E7E77] dark:text-[#93A19B]">الهدف:</label>
              {[33, 34, 100, 1000].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTasbihState({tasbihTarget: t})}
                  className={`min-h-[36px] px-2.5 rounded-lg text-xs tabular-nums border ${
                    target === t
                      ? 'bg-[#0E3B2E] text-white border-[#0E3B2E]'
                      : 'border-[#E5E0D5] dark:border-[#233831]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[40px] px-3.5 rounded-xl border border-[#E5E0D5] dark:border-[#233831] inline-flex items-center gap-1.5 text-xs font-medium text-[#7A271A] dark:text-[#F4A698] hover:bg-[#7A271A]/10"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>تصفير</span>
            </button>
          </div>

          <div className="w-full flex items-center justify-between text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
            <span>إجمالي تسبيح اليوم:</span>
            <strong className="text-sm text-[#0E3B2E] dark:text-[#D1B06C]">{todayTotal}</strong>
          </div>
        </section>

        {/* Phrases & Daily Log */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">الأذكار الجاهزة والمخصصة</h2>
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="min-h-[36px] px-3 rounded-lg bg-[#F2EFE7] dark:bg-[#1A2B26] text-xs font-bold text-[#0E3B2E] dark:text-[#D1B06C] inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة ذكر</span>
              </button>
            </div>

            {showAddForm && (
              <form
                className="space-y-2.5 p-3.5 rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831]"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newText.trim()) return;
                  addCustomTasbihPhrase(newText, Number(newTarget) || 33);
                  setNewText('');
                  setNewTarget('33');
                  setShowAddForm(false);
                }}
              >
                <input
                  type="text"
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  placeholder="اكتب الذكر المخصص..."
                  className="w-full min-h-[40px] rounded-lg bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    placeholder="الهدف"
                    className="w-28 min-h-[40px] rounded-lg bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm tabular-nums"
                  />
                  <button
                    type="submit"
                    className="flex-1 min-h-[40px] rounded-lg bg-[#0E3B2E] text-white text-xs font-bold"
                  >
                    حفظ الذكر
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {allPhrases.map((p) => {
                const active = p.id === activePhrase.id;
                return (
                  <div
                    key={p.id}
                    className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? 'border-[#B8924A] bg-[#F5EFE0]/70 dark:bg-[#1B2F28]'
                        : 'border-[#E5E0D5] dark:border-[#233831]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setTasbihState({
                          tasbihCurrentPhraseId: p.id,
                          tasbihCurrentCount: 0,
                          tasbihTarget: p.target,
                        })
                      }
                      className="text-right flex-1 min-w-0"
                    >
                      <div className="text-sm font-medium truncate">{p.text}</div>
                      <div className="text-[11px] text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
                        الهدف: {p.target}
                        {p.source ? ` · ${p.source}` : ''}
                      </div>
                    </button>
                    {p.custom && (
                      <button
                        type="button"
                        onClick={() => removeCustomTasbihPhrase(p.id)}
                        aria-label="حذف الذكر المخصص"
                        className="min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center text-[#7A271A] hover:bg-[#7A271A]/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-3">
            <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">السجل اليومي للتسبيح</h2>
            {recentLogs.length === 0 ? (
              <p className="text-xs text-[#6E7E77] dark:text-[#93A19B]">لا يوجد سجل تسبيح بعد.</p>
            ) : (
              <div className="divide-y divide-[#E5E0D5] dark:divide-[#233831]">
                {recentLogs.map((entry) => (
                  <div key={entry.date} className="py-2.5 flex items-center justify-between text-sm">
                    <span className="tabular-nums text-[#4D5E57] dark:text-[#C5CEC9]">{entry.date}</span>
                    <span className="font-bold tabular-nums text-[#0E3B2E] dark:text-[#D1B06C]">
                      {entry.total} تسبيحة
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Inline Reset Confirmation Modal */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">تأكيد تصفير العداد</h3>
            <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
              هل تريد تصفير العداد الحالي؟ سيبقى السجل اليومي الإجمالي محفوظاً.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setTasbihState({tasbihCurrentCount: 0});
                  setConfirmReset(false);
                }}
                className="flex-1 min-h-[42px] rounded-xl bg-[#7A271A] text-white text-sm font-bold"
              >
                نعم، تصفير
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 min-h-[42px] rounded-xl border border-[#E5E0D5] dark:border-[#233831] text-sm font-medium"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
