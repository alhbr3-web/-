import React, {useMemo, useState} from 'react';
import {ArrowLeft, BookOpen, BookText, HandHeart, Search} from 'lucide-react';
import {SURAHS_META, useApp} from '../context/AppContext';
import {ADHKAR_LIST, DHIKR_CATEGORIES} from '../data/adhkarData';
import {DUAS_LIST} from '../data/duasData';
import {normalizeArabicForSearch} from '../services/arabicUtils';

type ScopeKey = 'all' | 'quran' | 'adhkar' | 'duas' | 'tafsir';

export const SearchView: React.FC = () => {
  const {quranData, tafsirCache, loadTafsir, navigate} = useApp();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<ScopeKey>('all');

  const q = normalizeArabicForSearch(query);

  const quranResults = useMemo(() => {
    if ((scope !== 'all' && scope !== 'quran') || q.length < 2 || !quranData) return [];
    const out: {surah: number; surahName: string; ayah: number; text: string}[] = [];
    for (const s of quranData.surahs) {
      for (const a of s.a) {
        if (normalizeArabicForSearch(a[1]).includes(q)) {
          out.push({surah: s.n, surahName: s.name, ayah: a[0], text: a[1]});
          if (out.length >= 40) return out;
        }
      }
    }
    return out;
  }, [q, scope, quranData]);

  const adhkarResults = useMemo(() => {
    if ((scope !== 'all' && scope !== 'adhkar') || q.length < 2) return [];
    return ADHKAR_LIST.filter(
      (d) => normalizeArabicForSearch(d.text).includes(q) || normalizeArabicForSearch(d.source).includes(q)
    );
  }, [q, scope]);

  const duaResults = useMemo(() => {
    if ((scope !== 'all' && scope !== 'duas') || q.length < 2) return [];
    return DUAS_LIST.filter(
      (d) =>
        normalizeArabicForSearch(d.title).includes(q) ||
        normalizeArabicForSearch(d.text).includes(q) ||
        normalizeArabicForSearch(d.source).includes(q)
    );
  }, [q, scope]);

  const tafsirResults = useMemo(() => {
    const ds = tafsirCache.muyassar;
    if ((scope !== 'all' && scope !== 'tafsir') || q.length < 2 || !ds) return [];
    const out: {surah: number; surahName: string; ayah: number; text: string}[] = [];
    for (const s of SURAHS_META) {
      const list = ds.surahs[String(s.n)];
      if (!list) continue;
      for (let i = 0; i < list.length; i++) {
        if (normalizeArabicForSearch(list[i]).includes(q)) {
          out.push({surah: s.n, surahName: s.name, ayah: i + 1, text: list[i]});
          if (out.length >= 25) return out;
        }
      }
    }
    return out;
  }, [q, scope, tafsirCache]);

  const totalCount =
    quranResults.length + adhkarResults.length + duaResults.length + tafsirResults.length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
          البحث الشامل
        </h1>
        <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
          ابحث دون إنترنت في القرآن الكريم والأذكار والأدعية والأحاديث الموثقة والتفسير المحفوظ محلياً.
        </p>
      </div>

      {/* Search Input & Filter Tabs */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-[#6E7E77]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اكتب كلمة للبحث في القرآن أو الأذكار أو الأدعية أو التفسير..."
            autoFocus
            className="w-full min-h-[52px] rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] pr-12 pl-4 text-base focus:outline-none focus:border-[#B8924A]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            {id: 'all' as ScopeKey, label: 'الكل'},
            {id: 'quran' as ScopeKey, label: 'القرآن الكريم'},
            {id: 'adhkar' as ScopeKey, label: 'الأذكار'},
            {id: 'duas' as ScopeKey, label: 'الأدعية والأحاديث'},
            {id: 'tafsir' as ScopeKey, label: 'التفسير'},
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setScope(s.id);
                if (s.id === 'tafsir' && !tafsirCache.muyassar) {
                  loadTafsir('muyassar').catch(() => {});
                }
              }}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium border transition-colors ${
                scope === s.id
                  ? 'bg-[#0E3B2E] text-white border-[#0E3B2E] dark:bg-[#1B644E]'
                  : 'bg-white dark:bg-[#13201C] border-[#E5E0D5] dark:border-[#233831]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {q.length < 2 ? (
        <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-10 text-center space-y-2 text-sm text-[#6E7E77] dark:text-[#93A19B]">
          <p>أدخل حرفين على الأقل لبدء البحث الفوري في المحتوى المحفوظ على جهازك.</p>
          {!tafsirCache.muyassar && (
            <button
              type="button"
              onClick={() => loadTafsir('muyassar')}
              className="mt-2 min-h-[38px] px-4 rounded-xl border border-[#B8924A] text-xs font-bold text-[#0E3B2E] dark:text-[#D1B06C]"
            >
              تحميل التفسير الميسر لتضمينه في البحث
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
            إجمالي النتائج المعروضة: {totalCount}
          </div>

          {quranResults.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#D1B06C] flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>القرآن الكريم ({quranResults.length})</span>
              </h2>
              {quranResults.map((r) => (
                <button
                  key={`q-${r.surah}-${r.ayah}`}
                  type="button"
                  onClick={() => navigate('quran', {surah: r.surah, ayah: r.ayah})}
                  className="w-full text-right rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-4 hover:border-[#B8924A] transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-[#6E7E77] dark:text-[#93A19B]">
                    <span className="font-bold text-[#0E3B2E] dark:text-[#D1B06C]">
                      {r.surahName} · آية {r.ayah}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span>فتح</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <p className="font-quran-amiri text-xl leading-[2.1] text-[#1A2421] dark:text-[#F3EFE6]">
                    {r.text}
                  </p>
                </button>
              ))}
            </section>
          )}

          {adhkarResults.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#D1B06C] flex items-center gap-2">
                <HandHeart className="w-4 h-4" />
                <span>الأذكار ({adhkarResults.length})</span>
              </h2>
              {adhkarResults.map((d) => {
                const cat = DHIKR_CATEGORIES.find((c) => c.key === d.category);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => navigate('adhkar', {dhikrCategory: d.category})}
                    className="w-full text-right rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-4 hover:border-[#B8924A] space-y-1.5"
                  >
                    <div className="text-xs font-bold text-[#0E3B2E] dark:text-[#D1B06C]">
                      {cat?.title} · {d.source}
                    </div>
                    <p className="text-sm text-[#1A2421] dark:text-[#F3EFE6] line-clamp-2">{d.text}</p>
                  </button>
                );
              })}
            </section>
          )}

          {duaResults.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#D1B06C]">
                الأدعية والأحاديث الموثقة ({duaResults.length})
              </h2>
              {duaResults.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => navigate('duas', {duaCategory: d.category})}
                  className="w-full text-right rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-4 hover:border-[#B8924A] space-y-1.5"
                >
                  <div className="text-xs font-bold text-[#0E3B2E] dark:text-[#D1B06C]">
                    {d.title} · {d.source}
                    {d.grade ? ` · ${d.grade}` : ''}
                  </div>
                  <p className="text-sm text-[#1A2421] dark:text-[#F3EFE6] line-clamp-2">{d.text}</p>
                </button>
              ))}
            </section>
          )}

          {tafsirResults.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#D1B06C] flex items-center gap-2">
                <BookText className="w-4 h-4" />
                <span>التفسير الميسر ({tafsirResults.length})</span>
              </h2>
              {tafsirResults.map((t) => (
                <button
                  key={`t-${t.surah}-${t.ayah}`}
                  type="button"
                  onClick={() => navigate('tafsir', {tafsirSurah: t.surah, tafsirAyah: t.ayah})}
                  className="w-full text-right rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-4 hover:border-[#B8924A] space-y-1.5"
                >
                  <div className="text-xs font-bold text-[#0E3B2E] dark:text-[#D1B06C]">
                    {t.surahName} · آية {t.ayah}
                  </div>
                  <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9] line-clamp-2">{t.text}</p>
                </button>
              ))}
            </section>
          )}

          {totalCount === 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-10 text-center text-sm text-[#6E7E77] dark:text-[#93A19B]">
              لم يُعثر على نتائج مطابقة لعبارة «{query}».
            </div>
          )}
        </div>
      )}
    </div>
  );
};
