import React, {useEffect, useMemo, useState} from 'react';
import {BookOpen, BookText, Check, Download, Search} from 'lucide-react';
import {SURAHS_META, useApp} from '../context/AppContext';
import {normalizeArabicForSearch} from '../services/arabicUtils';
import {getQuranCacheStatus} from '../services/db';
import {getTafsirLabel} from '../services/quranService';
import {TafsirSourceKey} from '../types/app';

export const TafsirView: React.FC = () => {
  const {navParams, quranData, tafsirCache, loadTafsir, navigate, toast} = useApp();

  const [surahNum, setSurahNum] = useState<number>(navParams.tafsirSurah ?? 1);
  const [ayahNum, setAyahNum] = useState<number>(navParams.tafsirAyah ?? 1);
  const [source, setSource] = useState<TafsirSourceKey>('muyassar');
  const [compareMode, setCompareMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cachedStatus, setCachedStatus] = useState({muyassarCached: false, jalalaynCached: false});

  useEffect(() => {
    if (navParams.tafsirSurah) setSurahNum(navParams.tafsirSurah);
    if (navParams.tafsirAyah) setAyahNum(navParams.tafsirAyah);
  }, [navParams.tafsirSurah, navParams.tafsirAyah]);

  const refreshCacheStatus = async () => {
    const st = await getQuranCacheStatus();
    setCachedStatus({muyassarCached: st.muyassarCached, jalalaynCached: st.jalalaynCached});
  };

  useEffect(() => {
    refreshCacheStatus().catch(() => {});
  }, [tafsirCache]);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      await loadTafsir(source);
      if (compareMode) {
        const other: TafsirSourceKey = source === 'muyassar' ? 'jalalayn' : 'muyassar';
        await loadTafsir(other);
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [source, compareMode, loadTafsir]);

  const currentSurah = quranData?.surahs.find((s) => s.n === surahNum) ?? null;
  const maxAyah = SURAHS_META[surahNum - 1]?.c ?? 7;

  const primaryTafsirText = tafsirCache[source]?.surahs[String(surahNum)]?.[ayahNum - 1] ?? null;
  const otherSource: TafsirSourceKey = source === 'muyassar' ? 'jalalayn' : 'muyassar';
  const secondaryTafsirText = tafsirCache[otherSource]?.surahs[String(surahNum)]?.[ayahNum - 1] ?? null;
  const ayahText = currentSurah?.a[ayahNum - 1]?.[1] ?? '';

  const primaryMeta = getTafsirLabel(source);
  const secondaryMeta = getTafsirLabel(otherSource);

  // Search inside loaded Tafsir
  const searchResults = useMemo(() => {
    const q = normalizeArabicForSearch(searchQuery);
    const ds = tafsirCache[source];
    if (!q || q.length < 2 || !ds) return [];
    const results: {surah: number; surahName: string; ayah: number; snippet: string}[] = [];
    for (const s of SURAHS_META) {
      const list = ds.surahs[String(s.n)];
      if (!list) continue;
      for (let i = 0; i < list.length; i++) {
        if (normalizeArabicForSearch(list[i]).includes(q)) {
          results.push({
            surah: s.n,
            surahName: s.name,
            ayah: i + 1,
            snippet: list[i],
          });
          if (results.length >= 25) return results;
        }
      }
    }
    return results;
  }, [searchQuery, tafsirCache, source]);

  const handleDownloadOffline = async (key: TafsirSourceKey) => {
    const ds = await loadTafsir(key, true);
    if (ds) {
      toast(`تم حفظ «${getTafsirLabel(key).title}» للاستخدام دون إنترنت.`, 'success');
      refreshCacheStatus().catch(() => {});
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
            التفسير
          </h1>
          <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
            تفاسير موثقة ومنسوبة لأصحابها مع إمكانية المقارنة والعمل دون إنترنت.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleDownloadOffline(source)}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#B8924A] text-[#0E3B2E] dark:text-[#E5C989] px-3.5 text-xs font-bold hover:bg-[#B8924A]/10"
          >
            {(source === 'muyassar' ? cachedStatus.muyassarCached : cachedStatus.jalalaynCached) ? (
              <Check className="w-4 h-4" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>
              {(source === 'muyassar' ? cachedStatus.muyassarCached : cachedStatus.jalalaynCached)
                ? 'محفوظ دون إنترنت'
                : 'تنزيل التفسير كاملاً'}
            </span>
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-4">
          <label className="block text-xs text-[#6E7E77] dark:text-[#93A19B] mb-1">السورة</label>
          <select
            value={surahNum}
            onChange={(e) => {
              setSurahNum(Number(e.target.value));
              setAyahNum(1);
            }}
            className="w-full min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm"
          >
            {SURAHS_META.map((s) => (
              <option key={s.n} value={s.n}>
                {s.n}. {s.name} ({s.c} آية)
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs text-[#6E7E77] dark:text-[#93A19B] mb-1">رقم الآية</label>
          <input
            type="number"
            min={1}
            max={maxAyah}
            value={ayahNum}
            onChange={(e) => {
              const v = Math.max(1, Math.min(maxAyah, Number(e.target.value) || 1));
              setAyahNum(v);
            }}
            className="w-full min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm tabular-nums"
          />
        </div>

        <div className="sm:col-span-4">
          <label className="block text-xs text-[#6E7E77] dark:text-[#93A19B] mb-1">المصدر المعتمد</label>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F2EFE7] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831]">
            <button
              type="button"
              onClick={() => setSource('muyassar')}
              className={`min-h-[34px] rounded-lg text-xs font-medium ${
                source === 'muyassar' ? 'bg-white dark:bg-[#1B644E] text-[#0E3B2E] dark:text-white shadow-sm' : 'text-[#4D5E57] dark:text-[#C5CEC9]'
              }`}
            >
              التفسير الميسر
            </button>
            <button
              type="button"
              onClick={() => setSource('jalalayn')}
              className={`min-h-[34px] rounded-lg text-xs font-medium ${
                source === 'jalalayn' ? 'bg-white dark:bg-[#1B644E] text-[#0E3B2E] dark:text-white shadow-sm' : 'text-[#4D5E57] dark:text-[#C5CEC9]'
              }`}
            >
              تفسير الجلالين
            </button>
          </div>
        </div>

        <div className="sm:col-span-2 flex items-end">
          <button
            type="button"
            onClick={() => setCompareMode((v) => !v)}
            className={`w-full min-h-[44px] rounded-xl text-xs font-bold border transition-colors ${
              compareMode
                ? 'bg-[#0E3B2E] text-white border-[#0E3B2E]'
                : 'border-[#E5E0D5] dark:border-[#233831] text-[#0E3B2E] dark:text-[#D1B06C] hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]'
            }`}
          >
            {compareMode ? 'إخفاء المقارنة' : 'مقارنة التفسيرين'}
          </button>
        </div>
      </div>

      {/* Selected Ayah Display */}
      <article className="rounded-3xl bg-[#FFFDF8] dark:bg-[#111D19] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E7E77] dark:text-[#93A19B]">
          <span>
            {SURAHS_META[surahNum - 1]?.name} · الآية {ayahNum}
          </span>
          <button
            type="button"
            onClick={() => navigate('quran', {surah: surahNum, ayah: ayahNum})}
            className="inline-flex items-center gap-1.5 text-[#0E3B2E] dark:text-[#D1B06C] font-bold hover:underline"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>فتح في المصحف</span>
          </button>
        </div>

        <p className="font-quran-amiri text-2xl sm:text-3xl leading-[2.3] text-[#1A2421] dark:text-[#F3EFE6] text-right">
          {ayahText || 'جارٍ تحميل نص الآية...'}
          <span className="ayah-end-mark">{ayahNum}</span>
        </p>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            disabled={ayahNum <= 1}
            onClick={() => setAyahNum((a) => Math.max(1, a - 1))}
            className="min-h-[38px] px-3 rounded-lg border border-[#E5E0D5] dark:border-[#233831] text-xs disabled:opacity-40"
          >
            الآية السابقة
          </button>
          <button
            type="button"
            disabled={ayahNum >= maxAyah}
            onClick={() => setAyahNum((a) => Math.min(maxAyah, a + 1))}
            className="min-h-[38px] px-3 rounded-lg border border-[#E5E0D5] dark:border-[#233831] text-xs disabled:opacity-40"
          >
            الآية التالية
          </button>
        </div>
      </article>

      {/* Tafsir Cards */}
      <div className={`grid grid-cols-1 ${compareMode ? 'lg:grid-cols-2' : ''} gap-5`}>
        <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E0D5] dark:border-[#233831]">
            <div>
              <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">{primaryMeta.title}</h2>
              <p className="text-xs text-[#6E7E77] dark:text-[#93A19B]">
                {primaryMeta.author} · {primaryMeta.publisher}
              </p>
            </div>
            <BookText className="w-5 h-5 text-[#B8924A] shrink-0" />
          </div>
          {loading && !primaryTafsirText ? (
            <p className="text-sm text-[#6E7E77] py-4">جارٍ تحميل التفسير...</p>
          ) : (
            <p className="text-base leading-[2] text-[#1A2421] dark:text-[#E8E3D9] text-right">
              {primaryTafsirText ?? 'لم تتوفر بيانات التفسير لهذه الآية.'}
            </p>
          )}
        </section>

        {compareMode && (
          <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E0D5] dark:border-[#233831]">
              <div>
                <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">{secondaryMeta.title}</h2>
                <p className="text-xs text-[#6E7E77] dark:text-[#93A19B]">
                  {secondaryMeta.author} · {secondaryMeta.publisher}
                </p>
              </div>
              <BookText className="w-5 h-5 text-[#B8924A] shrink-0" />
            </div>
            {loading && !secondaryTafsirText ? (
              <p className="text-sm text-[#6E7E77] py-4">جارٍ تحميل التفسير المقارن...</p>
            ) : (
              <p className="text-base leading-[2] text-[#1A2421] dark:text-[#E8E3D9] text-right">
                {secondaryTafsirText ?? 'لم تتوفر بيانات التفسير لهذه الآية.'}
              </p>
            )}
          </section>
        )}
      </div>

      {/* Search inside Tafsir */}
      <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-4">
        <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">
          البحث داخل {primaryMeta.title}
        </h2>
        <div className="relative">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6E7E77]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="اكتب كلمة أو موضوعاً للبحث في التفسير..."
            className="w-full min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] pr-10 pl-4 text-sm focus:outline-none focus:border-[#B8924A]"
          />
        </div>
        {searchQuery.trim().length >= 2 && (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {searchResults.length === 0 ? (
              <p className="text-sm text-[#6E7E77] dark:text-[#93A19B] py-4 text-center">
                لا توجد نتائج مطابقة.
              </p>
            ) : (
              searchResults.map((res) => (
                <button
                  key={`${res.surah}:${res.ayah}`}
                  type="button"
                  onClick={() => {
                    setSurahNum(res.surah);
                    setAyahNum(res.ayah);
                    setSearchQuery('');
                    window.scrollTo({top: 0, behavior: 'smooth'});
                  }}
                  className="w-full text-right rounded-xl border border-[#E5E0D5] dark:border-[#233831] p-3.5 hover:border-[#B8924A] transition-colors space-y-1"
                >
                  <div className="text-xs font-bold text-[#0E3B2E] dark:text-[#D1B06C]">
                    {res.surahName} · آية {res.ayah}
                  </div>
                  <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9] line-clamp-2">{res.snippet}</p>
                </button>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
};
