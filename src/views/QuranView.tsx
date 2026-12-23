import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowRight,
  BookOpen,
  BookText,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  Minus,
  Moon,
  Plus,
  Search,
  Share2,
  Sun,
  Volume2,
} from 'lucide-react';
import {IslamicDivider, RubElHizbMark} from '../components/GeometricAccent';
import {JUZ_STARTS} from '../constants/brand';
import {SURAHS_META, useApp} from '../context/AppContext';
import {
  copyToClipboard,
  normalizeArabicForSearch,
  shareContent,
  toArabicDigits,
} from '../services/arabicUtils';
import {BISMILLAH_DISPLAY, splitLeadingBismillah} from '../services/quranService';

type IndexTab = 'surahs' | 'juz' | 'hizb' | 'bookmarks';

export const QuranView: React.FC = () => {
  const {
    navParams,
    quranData,
    quranLoading,
    quranError,
    ensureQuranLoaded,
    userData,
    updateSettings,
    setLastRead,
    toggleBookmark,
    toggleFavoriteAyah,
    toggleFavoriteSurah,
    playAyahAudio,
    navigate,
    toast,
  } = useApp();

  const [selectedSurah, setSelectedSurah] = useState<number | null>(navParams.surah ?? null);
  const [targetAyah, setTargetAyah] = useState<number | null>(navParams.ayah ?? null);
  const [indexTab, setIndexTab] = useState<IndexTab>('surahs');
  const [filterText, setFilterText] = useState('');
  const [jumpAyahInput, setJumpAyahInput] = useState('');
  const [ayahSearch, setAyahSearch] = useState('');
  const [activeAyah, setActiveAyah] = useState<number | null>(null);

  useEffect(() => {
    if (navParams.surah) {
      setSelectedSurah(navParams.surah);
      setTargetAyah(navParams.ayah ?? 1);
    }
  }, [navParams.surah, navParams.ayah]);

  const currentSurah = useMemo(() => {
    if (!selectedSurah || !quranData) return null;
    return quranData.surahs.find((s) => s.n === selectedSurah) ?? null;
  }, [selectedSurah, quranData]);

  // Save last reading position when opening a surah
  useEffect(() => {
    if (!currentSurah) return;
    const ayahNum = targetAyah && targetAyah <= currentSurah.a.length ? targetAyah : 1;
    const tuple = currentSurah.a[ayahNum - 1] ?? currentSurah.a[0];
    setLastRead({
      surah: currentSurah.n,
      ayah: tuple[0],
      page: tuple[3],
      surahName: currentSurah.name,
      updatedAt: Date.now(),
    });
    if (targetAyah) {
      window.setTimeout(() => {
        const el = document.getElementById(`ayah-${currentSurah.n}-${targetAyah}`);
        el?.scrollIntoView({behavior: 'smooth', block: 'center'});
        setActiveAyah(targetAyah);
      }, 150);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSurah?.n, targetAyah]);

  // Filtered surahs list
  const filteredSurahs = useMemo(() => {
    const q = normalizeArabicForSearch(filterText);
    if (!q) return SURAHS_META;
    return SURAHS_META.filter(
      (s) =>
        normalizeArabicForSearch(s.name).includes(q) ||
        s.en.toLowerCase().includes(q) ||
        String(s.n) === q
    );
  }, [filterText]);

  // Compute Hizb (60 Ahzab) start positions from full dataset
  const hizbList = useMemo(() => {
    if (!quranData) return [];
    const seen = new Set<number>();
    const out: {hizb: number; surah: number; surahName: string; ayah: number; page: number}[] = [];
    for (const s of quranData.surahs) {
      for (const a of s.a) {
        const hizbNum = Math.ceil(a[4] / 4);
        if (!seen.has(hizbNum) && a[4] % 4 === 1) {
          seen.add(hizbNum);
          out.push({hizb: hizbNum, surah: s.n, surahName: s.name, ayah: a[0], page: a[3]});
        }
      }
    }
    return out;
  }, [quranData]);

  // Filtered ayahs inside the open surah
  const visibleAyahs = useMemo(() => {
    if (!currentSurah) return [];
    const q = normalizeArabicForSearch(ayahSearch);
    if (!q) return currentSurah.a;
    return currentSurah.a.filter((a) => normalizeArabicForSearch(a[1]).includes(q) || String(a[0]) === q);
  }, [currentSurah, ayahSearch]);

  const fontClass =
    userData.settings.quranFontFamily === 'amiri-quran'
      ? 'font-quran-amiri'
      : userData.settings.quranFontFamily === 'amiri'
        ? 'font-quran-classic'
        : 'font-quran-naskh';

  // Reading View for a selected Surah
  if (selectedSurah !== null) {
    if (quranLoading && !currentSurah) {
      return (
        <div className="py-20 text-center space-y-3">
          <BookOpen className="w-8 h-8 mx-auto text-[#B8924A]" />
          <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">جارٍ تحميل السورة بالرسم العثماني...</p>
        </div>
      );
    }

    if (quranError && !currentSurah) {
      return (
        <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-8 text-center space-y-4">
          <p className="text-sm text-[#7A271A] dark:text-[#F4A698]">{quranError}</p>
          <button
            type="button"
            onClick={() => ensureQuranLoaded(true)}
            className="min-h-[44px] rounded-xl bg-[#0E3B2E] text-white text-sm font-medium px-5"
          >
            إعادة المحاولة
          </button>
        </div>
      );
    }

    if (currentSurah) {
      const isFavSurah = userData.favoriteSurahs.includes(currentSurah.n);
      const surahMeta = SURAHS_META[currentSurah.n - 1];

      return (
        <div className="space-y-5 animate-fade-in">
          {/* Reader Toolbar */}
          <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedSurah(null);
                  setAyahSearch('');
                  setActiveAyah(null);
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#F2EFE7] dark:bg-[#1A2B26] px-3 text-sm font-medium text-[#0E3B2E] dark:text-[#F3EFE6] whitespace-nowrap"
              >
                <ArrowRight className="w-4 h-4" />
                <span>الفهرس</span>
              </button>
              <div className="text-sm">
                <span className="font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">{currentSurah.name}</span>
                <span className="text-[#6E7E77] dark:text-[#93A19B] mx-2">·</span>
                <span className="text-xs text-[#6E7E77] dark:text-[#93A19B]">
                  {surahMeta?.t === 'Meccan' ? 'مكية' : 'مدنية'} · {currentSurah.a.length} آية
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFavoriteSurah(currentSurah.n)}
                aria-label="تفضيل السورة"
                className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center border transition-colors ${
                  isFavSurah
                    ? 'border-[#B8924A] bg-[#B8924A]/15 text-[#8A6A2E] dark:text-[#D1B06C]'
                    : 'border-[#E5E0D5] dark:border-[#233831] hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavSurah ? 'fill-current' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSettings({quranFontSize: Math.max(20, userData.settings.quranFontSize - 2)})
                }
                aria-label="تصغير الخط"
                className="min-h-[40px] min-w-[40px] rounded-xl border border-[#E5E0D5] dark:border-[#233831] flex items-center justify-center hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xs tabular-nums w-8 text-center text-[#6E7E77] dark:text-[#93A19B]">
                {userData.settings.quranFontSize}
              </span>
              <button
                type="button"
                onClick={() =>
                  updateSettings({quranFontSize: Math.min(48, userData.settings.quranFontSize + 2)})
                }
                aria-label="تكبير الخط"
                className="min-h-[40px] min-w-[40px] rounded-xl border border-[#E5E0D5] dark:border-[#233831] flex items-center justify-center hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSettings({theme: userData.settings.theme === 'dark' ? 'light' : 'dark'})
                }
                aria-label="تبديل الوضع الليلي"
                className="min-h-[40px] min-w-[40px] rounded-xl border border-[#E5E0D5] dark:border-[#233831] flex items-center justify-center hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
              >
                {userData.settings.theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-[#D1B06C]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#0E3B2E]" />
                )}
              </button>
            </div>
          </div>

          {/* Search inside Surah & Jump to Ayah */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8 relative">
              <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6E7E77]" />
              <input
                type="text"
                value={ayahSearch}
                onChange={(e) => setAyahSearch(e.target.value)}
                placeholder="ابحث داخل السورة بكلمة أو رقم آية..."
                className="w-full min-h-[44px] rounded-xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] pr-10 pl-4 text-sm focus:outline-none focus:border-[#B8924A]"
              />
            </div>
            <form
              className="sm:col-span-4 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const num = parseInt(jumpAyahInput, 10);
                if (num >= 1 && num <= currentSurah.a.length) {
                  setAyahSearch('');
                  setTargetAyah(num);
                  setActiveAyah(num);
                  window.setTimeout(() => {
                    document
                      .getElementById(`ayah-${currentSurah.n}-${num}`)
                      ?.scrollIntoView({behavior: 'smooth', block: 'center'});
                  }, 100);
                } else {
                  toast(`أدخل رقم آية بين 1 و ${currentSurah.a.length}.`, 'error');
                }
              }}
            >
              <input
                type="number"
                min={1}
                max={currentSurah.a.length}
                value={jumpAyahInput}
                onChange={(e) => setJumpAyahInput(e.target.value)}
                placeholder={`انتقال لآية (1-${currentSurah.a.length})`}
                className="flex-1 min-w-0 min-h-[44px] rounded-xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm tabular-nums focus:outline-none focus:border-[#B8924A]"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#0E3B2E] text-white text-xs font-bold px-4 whitespace-nowrap"
              >
                انتقال
              </button>
            </form>
          </div>

          {/* Authentic Uthmani Mushaf Reading Surface */}
          <article className="rounded-3xl bg-[#FFFDF8] dark:bg-[#111D19] border border-[#E5E0D5] dark:border-[#233831] p-5 sm:p-10 space-y-6">
            {/* Surah Header Ornament */}
            <div className="text-center space-y-3 py-4 border-b border-[#E5E0D5] dark:border-[#233831]">
              <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
                الجزء {surahMeta?.j} · الصفحة {currentSurah.a[0][3]} · {surahMeta?.t === 'Meccan' ? 'مكية' : 'مدنية'}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
                {currentSurah.name}
              </h1>
              {currentSurah.n !== 9 && currentSurah.n !== 1 && (
                <p className="font-quran-amiri text-2xl sm:text-3xl text-[#1A2421] dark:text-[#E9DEC7] pt-2">
                  {BISMILLAH_DISPLAY}
                </p>
              )}
            </div>

            {/* Ayahs */}
            <div className="space-y-4">
              {visibleAyahs.map((tuple) => {
                const [ayahNum, rawText, juz, page, , sajda] = tuple;
                const key = `${currentSurah.n}:${ayahNum}`;
                const {displayText} = splitLeadingBismillah(currentSurah.n, ayahNum, rawText);
                const isBookmarked = userData.bookmarks.some((b) => b.key === key);
                const isFav = userData.favoriteAyahs.some((f) => f.key === key);
                const isSelected = activeAyah === ayahNum;

                return (
                  <div
                    key={key}
                    id={`ayah-${currentSurah.n}-${ayahNum}`}
                    className={`rounded-2xl p-4 sm:p-5 transition-colors border ${
                      isSelected
                        ? 'bg-[#F5EFE0]/70 dark:bg-[#1B2F28] border-[#B8924A]'
                        : 'border-transparent hover:bg-[#FAF6EC] dark:hover:bg-[#15241F] border-b-[#F0EBE0] dark:border-b-[#1D302A]'
                    }`}
                  >
                    <div
                      className={`${fontClass} text-right text-[#1A2421] dark:text-[#F3EFE6] cursor-pointer`}
                      style={{fontSize: `${userData.settings.quranFontSize}px`}}
                      onClick={() => {
                        setActiveAyah(isSelected ? null : ayahNum);
                        setLastRead({
                          surah: currentSurah.n,
                          ayah: ayahNum,
                          page,
                          surahName: currentSurah.name,
                          updatedAt: Date.now(),
                        });
                      }}
                    >
                      {displayText}
                      <span className="ayah-end-mark">
                        {userData.settings.showAyahNumbersInArabic ? toArabicDigits(ayahNum) : ayahNum}
                      </span>
                      {sajda === 1 && (
                        <span className="text-xs font-ui text-[#8A6A2E] dark:text-[#D1B06C] mr-1">
                          (سجدة ۩)
                        </span>
                      )}
                    </div>

                    {/* Ayah Actions Row */}
                    <div className="mt-3 pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E7E77] dark:text-[#93A19B] border-t border-[#E5E0D5]/60 dark:border-[#233831]/70">
                      <div className="tabular-nums">
                        آية {ayahNum} · صفحة {page} · جزء {juz}
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => playAyahAudio(userData.settings.selectedReciterId, currentSurah.n, ayahNum)}
                          aria-label="استماع للآية"
                          className="min-h-[36px] px-2.5 rounded-lg inline-flex items-center gap-1 hover:bg-[#E9DEC7]/50 dark:hover:bg-[#1E332C] hover:text-[#0E3B2E] dark:hover:text-[#F3EFE6]"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>استماع</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('tafsir', {tafsirSurah: currentSurah.n, tafsirAyah: ayahNum})}
                          className="min-h-[36px] px-2.5 rounded-lg inline-flex items-center gap-1 hover:bg-[#E9DEC7]/50 dark:hover:bg-[#1E332C] hover:text-[#0E3B2E] dark:hover:text-[#F3EFE6]"
                        >
                          <BookText className="w-3.5 h-3.5" />
                          <span>تفسير</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleBookmark({
                              key,
                              surah: currentSurah.n,
                              ayah: ayahNum,
                              surahName: currentSurah.name,
                              page,
                            })
                          }
                          aria-label="علامة مرجعية"
                          className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center ${
                            isBookmarked ? 'text-[#8A6A2E] dark:text-[#D1B06C]' : 'hover:bg-[#E9DEC7]/50 dark:hover:bg-[#1E332C]'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleFavoriteAyah({
                              key,
                              surah: currentSurah.n,
                              ayah: ayahNum,
                              surahName: currentSurah.name,
                              text: displayText,
                            })
                          }
                          aria-label="إضافة للمفضلة"
                          className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center ${
                            isFav ? 'text-[#8A6A2E] dark:text-[#D1B06C]' : 'hover:bg-[#E9DEC7]/50 dark:hover:bg-[#1E332C]'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await copyToClipboard(
                              `{${displayText}} [${currentSurah.name}: ${ayahNum}]`
                            );
                            toast(ok ? 'تم نسخ الآية.' : 'تعذّر النسخ.', ok ? 'success' : 'error');
                          }}
                          aria-label="نسخ الآية"
                          className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center hover:bg-[#E9DEC7]/50 dark:hover:bg-[#1E332C]"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await shareContent(
                              currentSurah.name,
                              `{${displayText}} [${currentSurah.name}: ${ayahNum}]`
                            );
                            if (res === 'copied') toast('تم نسخ الآية للمشاركة.', 'success');
                          }}
                          aria-label="مشاركة الآية"
                          className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center hover:bg-[#E9DEC7]/50 dark:hover:bg-[#1E332C]"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {visibleAyahs.length === 0 && (
                <p className="text-center text-sm text-[#6E7E77] dark:text-[#93A19B] py-10">
                  لا توجد آيات مطابقة لبحثك داخل هذه السورة.
                </p>
              )}
            </div>

            <IslamicDivider />

            {/* Next / Previous Surah Navigation */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={currentSurah.n <= 1}
                onClick={() => {
                  setSelectedSurah(currentSurah.n - 1);
                  setTargetAyah(1);
                  window.scrollTo({top: 0, behavior: 'smooth'});
                }}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#E5E0D5] dark:border-[#233831] px-4 text-sm font-medium disabled:opacity-40 hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
              >
                <ChevronRight className="w-4 h-4" />
                <span>{currentSurah.n > 1 ? SURAHS_META[currentSurah.n - 2].name : 'السابقة'}</span>
              </button>
              <div className="text-[11px] text-[#6E7E77] dark:text-[#93A19B] text-center hidden sm:block">
                مصدر النص: مشروع Tanzil (رسم عثماني غير معدّل)
              </div>
              <button
                type="button"
                disabled={currentSurah.n >= 114}
                onClick={() => {
                  setSelectedSurah(currentSurah.n + 1);
                  setTargetAyah(1);
                  window.scrollTo({top: 0, behavior: 'smooth'});
                }}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#E5E0D5] dark:border-[#233831] px-4 text-sm font-medium disabled:opacity-40 hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
              >
                <span>{currentSurah.n < 114 ? SURAHS_META[currentSurah.n].name : 'التالية'}</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </article>
        </div>
      );
    }
  }

  // Index View (114 Surahs / 30 Juz / 60 Hizb / Bookmarks)
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
            القرآن الكريم
          </h1>
          <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
            114 سورة كاملة بالرسم العثماني — المصدر الموثوق: مشروع Tanzil (tanzil.net)
          </p>
        </div>
        {userData.lastRead && (
          <button
            type="button"
            onClick={() => {
              setSelectedSurah(userData.lastRead!.surah);
              setTargetAyah(userData.lastRead!.ayah);
            }}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] text-white text-sm font-medium px-4 whitespace-nowrap self-start sm:self-auto"
          >
            <BookOpen className="w-4 h-4" />
            <span>
              متابعة: {userData.lastRead.surahName} · آية {userData.lastRead.ayah}
            </span>
          </button>
        )}
      </div>

      {/* Tabs + Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2EFE7] dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] overflow-x-auto">
          {[
            {id: 'surahs' as IndexTab, label: 'السور (114)'},
            {id: 'juz' as IndexTab, label: 'الأجزاء (30)'},
            {id: 'hizb' as IndexTab, label: 'الأحزاب (60)'},
            {id: 'bookmarks' as IndexTab, label: `العلامات (${userData.bookmarks.length})`},
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setIndexTab(tab.id)}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                indexTab === tab.id
                  ? 'bg-white dark:bg-[#1B644E] text-[#0E3B2E] dark:text-white shadow-sm'
                  : 'text-[#4D5E57] dark:text-[#C5CEC9] hover:text-[#0E3B2E] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {indexTab === 'surahs' && (
          <div className="relative sm:w-72">
            <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6E7E77]" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="ابحث باسم السورة أو رقمها..."
              className="w-full min-h-[42px] rounded-xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] pr-10 pl-3 text-sm focus:outline-none focus:border-[#B8924A]"
            />
          </div>
        )}
      </div>

      {/* Tab Content */}
      {indexTab === 'surahs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredSurahs.map((s) => (
            <button
              key={s.n}
              type="button"
              onClick={() => {
                setSelectedSurah(s.n);
                setTargetAyah(1);
              }}
              className="min-h-[76px] rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] px-4 py-3.5 flex items-center justify-between gap-3 text-right hover:border-[#B8924A] dark:hover:border-[#D1B06C] transition-colors"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <RubElHizbMark number={s.n} />
                <div className="min-w-0">
                  <div className="font-display text-lg font-bold text-[#1A2421] dark:text-[#F3EFE6] truncate">
                    {s.name}
                  </div>
                  <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
                    {s.t === 'Meccan' ? 'مكية' : 'مدنية'} · {s.c} آية · صفحة {s.p}
                  </div>
                </div>
              </div>
              <span className="text-xs text-[#8A6A2E] dark:text-[#D1B06C] tabular-nums shrink-0">
                ج {s.j}
              </span>
            </button>
          ))}
        </div>
      )}

      {indexTab === 'juz' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {JUZ_STARTS.map((j) => (
            <button
              key={j.juz}
              type="button"
              onClick={() => {
                setSelectedSurah(j.surah);
                setTargetAyah(j.ayah);
              }}
              className="min-h-[74px] rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] px-4 py-3.5 flex items-center gap-3.5 text-right hover:border-[#B8924A] transition-colors"
            >
              <RubElHizbMark number={j.juz} />
              <div className="min-w-0">
                <div className="font-bold text-sm text-[#1A2421] dark:text-[#F3EFE6] truncate">
                  {j.name}
                </div>
                <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
                  {SURAHS_META[j.surah - 1]?.name} · آية {j.ayah} · صفحة {j.page}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {indexTab === 'hizb' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {hizbList.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-[#6E7E77]">
              جارٍ تحميل فهرس الأحزاب...
            </div>
          ) : (
            hizbList.map((h) => (
              <button
                key={h.hizb}
                type="button"
                onClick={() => {
                  setSelectedSurah(h.surah);
                  setTargetAyah(h.ayah);
                }}
                className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-3.5 text-right hover:border-[#B8924A] transition-colors space-y-1"
              >
                <div className="text-sm font-bold text-[#0E3B2E] dark:text-[#D1B06C] tabular-nums">
                  الحزب {h.hizb}
                </div>
                <div className="text-xs text-[#4D5E57] dark:text-[#C5CEC9] truncate">
                  {h.surahName} · آية {h.ayah}
                </div>
                <div className="text-[11px] text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
                  صفحة {h.page}
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {indexTab === 'bookmarks' && (
        <div className="space-y-3">
          {userData.bookmarks.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-10 text-center space-y-2">
              <Bookmark className="w-7 h-7 mx-auto text-[#B8924A]" />
              <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
                لم تقم بحفظ أي علامات مرجعية بعد. اضغط أيقونة العلامة بجانب أي آية أثناء القراءة لحفظها.
              </p>
            </div>
          ) : (
            userData.bookmarks.map((b) => (
              <div
                key={b.key}
                className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-4 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSurah(b.surah);
                    setTargetAyah(b.ayah);
                  }}
                  className="text-right flex-1 min-w-0"
                >
                  <div className="font-bold text-sm text-[#1A2421] dark:text-[#F3EFE6]">
                    {b.surahName} · الآية {b.ayah}
                  </div>
                  <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
                    صفحة {b.page}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleBookmark(b)}
                  className="min-h-[38px] px-3 rounded-lg text-xs text-[#7A271A] dark:text-[#F4A698] hover:bg-[#7A271A]/10"
                >
                  حذف
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
