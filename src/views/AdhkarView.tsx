import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  RotateCcw,
  Share2,
} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {ADHKAR_LIST, DHIKR_CATEGORIES} from '../data/adhkarData';
import {copyToClipboard, getTodayKey, playSoftClickTone, shareContent} from '../services/arabicUtils';
import {DhikrCategoryKey} from '../types/app';

export const AdhkarView: React.FC = () => {
  const {
    navParams,
    userData,
    incrementDhikrProgress,
    resetDhikrProgress,
    toggleFavoriteDhikr,
    toast,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<DhikrCategoryKey | null>(
    (navParams.dhikrCategory as DhikrCategoryKey) ?? null
  );
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (navParams.dhikrCategory) {
      setSelectedCategory(navParams.dhikrCategory as DhikrCategoryKey);
      setActiveIndex(0);
    }
  }, [navParams.dhikrCategory]);

  const today = getTodayKey();
  const todayProgress = userData.dailyDhikrProgress[today] ?? {};

  const itemsInCategory = useMemo(() => {
    if (!selectedCategory) return [];
    return ADHKAR_LIST.filter((d) => d.category === selectedCategory);
  }, [selectedCategory]);

  if (selectedCategory) {
    const catMeta = DHIKR_CATEGORIES.find((c) => c.key === selectedCategory);
    const current = itemsInCategory[activeIndex] ?? itemsInCategory[0];
    const doneCount = itemsInCategory.filter((d) => (todayProgress[d.id] ?? 0) >= d.repeat).length;
    const count = current ? (todayProgress[current.id] ?? 0) : 0;
    const completed = current ? count >= current.repeat : false;
    const isFav = current ? userData.favoriteAdhkar.includes(current.id) : false;

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory(null);
                setActiveIndex(0);
              }}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[#F2EFE7] dark:bg-[#1A2B26] px-3.5 text-sm font-medium text-[#0E3B2E] dark:text-[#F3EFE6]"
            >
              <ArrowRight className="w-4 h-4" />
              <span>الأقسام</span>
            </button>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
                {catMeta?.title}
              </h1>
              <p className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
                مكتمل {doneCount} من {itemsInCategory.length}
              </p>
            </div>
          </div>
        </div>

        {/* Category Progress */}
        <div className="h-2 rounded-full bg-[#F2EFE7] dark:bg-[#1A2B26] overflow-hidden">
          <div
            className="h-full bg-[#0E3B2E] dark:bg-[#C5A059] transition-all duration-300"
            style={{width: `${itemsInCategory.length ? (doneCount / itemsInCategory.length) * 100 : 0}%`}}
          />
        </div>

        {current && (
          <article className="rounded-3xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between text-xs text-[#6E7E77] dark:text-[#93A19B]">
              <span className="tabular-nums">
                ذكر {activeIndex + 1} من {itemsInCategory.length}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleFavoriteDhikr(current.id)}
                  aria-label="إضافة للمفضلة"
                  className={`min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center ${
                    isFav ? 'text-[#8A6A2E] dark:text-[#D1B06C]' : 'hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyToClipboard(`${current.text}\n(${current.source})`);
                    toast(ok ? 'تم نسخ الذكر.' : 'تعذّر النسخ.', ok ? 'success' : 'error');
                  }}
                  aria-label="نسخ الذكر"
                  className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await shareContent(catMeta?.title ?? 'أذكار', `${current.text}\n(${current.source})`);
                    if (res === 'copied') toast('تم نسخ الذكر للمشاركة.', 'success');
                  }}
                  aria-label="مشاركة الذكر"
                  className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="font-quran-classic text-2xl sm:text-3xl leading-[2.15] text-[#1A2421] dark:text-[#F3EFE6] text-right">
              {current.text}
            </p>

            <div className="space-y-1 text-xs text-[#6E7E77] dark:text-[#93A19B] pt-2 border-t border-[#E5E0D5] dark:border-[#233831]">
              <div>
                <strong className="text-[#4D5E57] dark:text-[#C5CEC9]">المصدر والتخريج:</strong> {current.source}
              </div>
              {current.virtue && (
                <div>
                  <strong className="text-[#4D5E57] dark:text-[#C5CEC9]">الفضل:</strong> {current.virtue}
                </div>
              )}
            </div>

            {/* Interactive Counter */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-3">
              <button
                type="button"
                disabled={completed}
                onClick={() => {
                  incrementDhikrProgress(current.id, current.repeat);
                  if (userData.settings.tasbihVibrate && navigator.vibrate) {
                    navigator.vibrate(20);
                  }
                  if (userData.settings.tasbihSound) playSoftClickTone();
                  if (count + 1 >= current.repeat && activeIndex < itemsInCategory.length - 1) {
                    window.setTimeout(() => setActiveIndex((i) => Math.min(itemsInCategory.length - 1, i + 1)), 350);
                  }
                }}
                className={`w-full sm:flex-1 min-h-[64px] rounded-2xl text-lg font-bold flex items-center justify-center gap-3 transition-transform active:scale-[0.98] ${
                  completed
                    ? 'bg-[#E9DEC7] dark:bg-[#233831] text-[#0E3B2E] dark:text-[#D1B06C]'
                    : 'bg-[#0E3B2E] hover:bg-[#14503E] dark:bg-[#1B644E] dark:hover:bg-[#22795E] text-white'
                }`}
              >
                {completed ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span className="tabular-nums">
                      اكتمل ({current.repeat} / {current.repeat})
                    </span>
                  </>
                ) : (
                  <span className="tabular-nums">
                    اضغط للعد · {count} / {current.repeat}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => resetDhikrProgress(current.id)}
                className="min-h-[48px] px-4 rounded-xl border border-[#E5E0D5] dark:border-[#233831] inline-flex items-center gap-2 text-sm text-[#4D5E57] dark:text-[#C5CEC9] hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة</span>
              </button>
            </div>

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between pt-3 border-t border-[#E5E0D5] dark:border-[#233831]">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                className="min-h-[42px] px-4 rounded-xl border border-[#E5E0D5] dark:border-[#233831] inline-flex items-center gap-1.5 text-sm disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
                <span>الذكر السابق</span>
              </button>
              <button
                type="button"
                disabled={activeIndex >= itemsInCategory.length - 1}
                onClick={() => setActiveIndex((i) => Math.min(itemsInCategory.length - 1, i + 1))}
                className="min-h-[42px] px-4 rounded-xl border border-[#E5E0D5] dark:border-[#233831] inline-flex items-center gap-1.5 text-sm disabled:opacity-40"
              >
                <span>الذكر التالي</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </article>
        )}

        {/* List Overview */}
        <div className="space-y-2">
          {itemsInCategory.map((item, idx) => {
            const c = todayProgress[item.id] ?? 0;
            const isDone = c >= item.repeat;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`w-full rounded-xl p-3.5 text-right flex items-center justify-between gap-3 border transition-colors ${
                  idx === activeIndex
                    ? 'bg-[#F5EFE0]/70 dark:bg-[#1B2F28] border-[#B8924A]'
                    : 'bg-white dark:bg-[#13201C] border-[#E5E0D5] dark:border-[#233831]'
                }`}
              >
                <span className="text-sm truncate flex-1">{item.text}</span>
                <span
                  className={`text-xs font-bold tabular-nums shrink-0 ${
                    isDone ? 'text-[#0E3B2E] dark:text-[#D1B06C]' : 'text-[#6E7E77] dark:text-[#93A19B]'
                  }`}
                >
                  {c}/{item.repeat}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
          الأذكار
        </h1>
        <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
          أذكار صحيحة موثقة من القرآن والسنة النبوية (حصن المسلم وكتب السنة المعتمدة) — متاحة بالكامل دون إنترنت.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {DHIKR_CATEGORIES.map((cat) => {
          const items = ADHKAR_LIST.filter((d) => d.category === cat.key);
          const done = items.filter((d) => (todayProgress[d.id] ?? 0) >= d.repeat).length;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.key);
                setActiveIndex(0);
              }}
              className="min-h-[108px] rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 text-right flex flex-col justify-between gap-3 hover:border-[#B8924A] dark:hover:border-[#D1B06C] transition-colors"
            >
              <div className="space-y-1">
                <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">{cat.title}</h2>
                <p className="text-xs text-[#6E7E77] dark:text-[#93A19B] leading-relaxed">{cat.description}</p>
              </div>
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-[#8A6A2E] dark:text-[#D1B06C] font-medium">
                  {items.length} {items.length === 1 ? 'ذكر' : 'أذكار'}
                </span>
                <span className="text-[#6E7E77] dark:text-[#93A19B]">
                  {done}/{items.length} اليوم
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
