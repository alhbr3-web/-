import React, {useEffect, useMemo, useState} from 'react';
import {ArrowRight, BookOpen, Copy, Heart, Share2} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {DUA_CATEGORIES, DUAS_LIST} from '../data/duasData';
import {copyToClipboard, shareContent} from '../services/arabicUtils';
import {DuaCategoryKey} from '../types/app';

export const DuasView: React.FC = () => {
  const {navParams, userData, toggleFavoriteDua, navigate, toast} = useApp();
  const [selectedCategory, setSelectedCategory] = useState<DuaCategoryKey | null>(
    (navParams.duaCategory as DuaCategoryKey) ?? null
  );

  useEffect(() => {
    if (navParams.duaCategory) {
      setSelectedCategory(navParams.duaCategory as DuaCategoryKey);
    }
  }, [navParams.duaCategory]);

  const duas = useMemo(() => {
    if (!selectedCategory) return [];
    return DUAS_LIST.filter((d) => d.category === selectedCategory);
  }, [selectedCategory]);

  if (selectedCategory) {
    const meta = DUA_CATEGORIES.find((c) => c.key === selectedCategory);
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[#F2EFE7] dark:bg-[#1A2B26] px-3.5 text-sm font-medium text-[#0E3B2E] dark:text-[#F3EFE6]"
          >
            <ArrowRight className="w-4 h-4" />
            <span>الأقسام</span>
          </button>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
              {meta?.title}
            </h1>
            <p className="text-xs text-[#6E7E77] dark:text-[#93A19B]">{meta?.description}</p>
          </div>
        </div>

        <div className="space-y-4">
          {duas.map((dua) => {
            const isFav = userData.favoriteDuas.includes(dua.id);
            return (
              <article
                key={dua.id}
                className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#D1B06C]">{dua.title}</h2>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleFavoriteDua(dua.id)}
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
                        const ok = await copyToClipboard(`${dua.text}\n(${dua.source}${dua.grade ? ` — ${dua.grade}` : ''})`);
                        toast(ok ? 'تم نسخ الدعاء.' : 'تعذّر النسخ.', ok ? 'success' : 'error');
                      }}
                      aria-label="نسخ الدعاء"
                      className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await shareContent(dua.title, `${dua.text}\n(${dua.source})`);
                        if (res === 'copied') toast('تم نسخ الدعاء للمشاركة.', 'success');
                      }}
                      aria-label="مشاركة الدعاء"
                      className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="font-quran-classic text-xl sm:text-2xl leading-[2.15] text-[#1A2421] dark:text-[#F3EFE6] text-right">
                  {dua.text}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5E0D5] dark:border-[#233831] text-xs text-[#6E7E77] dark:text-[#93A19B]">
                  <div>
                    <span>المصدر: {dua.source}</span>
                    {dua.grade && (
                      <>
                        <span className="mx-2">·</span>
                        <span className="text-[#0E3B2E] dark:text-[#D1B06C] font-medium">
                          الدرجة: {dua.grade}
                        </span>
                      </>
                    )}
                  </div>
                  {dua.surahRef && (
                    <button
                      type="button"
                      onClick={() => navigate('quran', {surah: dua.surahRef!.surah, ayah: dua.surahRef!.ayah})}
                      className="inline-flex items-center gap-1 text-[#0E3B2E] dark:text-[#D1B06C] font-bold hover:underline"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>عرض الآية</span>
                    </button>
                  )}
                </div>
              </article>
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
          الأدعية الموثوقة
        </h1>
        <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
          أدعية ثابتة من القرآن الكريم والسنة الصحيحة مع بيان المصدر ودرجة الحديث.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {DUA_CATEGORIES.map((cat) => {
          const count = DUAS_LIST.filter((d) => d.category === cat.key).length;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setSelectedCategory(cat.key)}
              className="min-h-[108px] rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 text-right flex flex-col justify-between gap-3 hover:border-[#B8924A] dark:hover:border-[#D1B06C] transition-colors"
            >
              <div className="space-y-1">
                <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">{cat.title}</h2>
                <p className="text-xs text-[#6E7E77] dark:text-[#93A19B]">{cat.description}</p>
              </div>
              <div className="text-xs text-[#8A6A2E] dark:text-[#D1B06C] font-medium tabular-nums">
                {count} {count === 1 ? 'دعاء' : 'أدعية'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
