import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  BookOpen,
  BookText,
  Bookmark,
  CircleDot,
  Clock,
  Compass,
  Copy,
  HandHeart,
  Headphones,
  Share2,
  Target,
} from 'lucide-react';
import {ContactSection} from '../components/ContactSection';
import {IslamicDivider} from '../components/GeometricAccent';
import {PWAInstallButton} from '../components/PWAInstallButton';
import {APP_IDENTITY, GENERATED_ASSETS, INITIAL_VERSE_REFS} from '../constants/brand';
import {SURAHS_META, useApp} from '../context/AppContext';
import {ADHKAR_LIST} from '../data/adhkarData';
import {
  copyToClipboard,
  formatTimeArabic,
  getDayOfYear,
  getFormattedDates,
  shareContent,
} from '../services/arabicUtils';
import {calculatePrayerSchedule, formatCountdown} from '../services/prayerService';
import {AppRoute} from '../types/app';

export const HomeView: React.FC = () => {
  const {navigate, userData, quranData, toast} = useApp();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const dates = useMemo(() => getFormattedDates(now), [now.toDateString()]);
  const dayIdx = getDayOfYear(now);

  // Verse of the day from authentic Tanzil Uthmani dataset
  const verseOfDay = useMemo(() => {
    const ref = INITIAL_VERSE_REFS[dayIdx % INITIAL_VERSE_REFS.length];
    const surah = quranData?.surahs.find((s) => s.n === ref.surah);
    const ayahTuple = surah?.a.find((a) => a[0] === ref.ayah);
    if (!surah || !ayahTuple) return null;
    return {
      surah: ref.surah,
      ayah: ref.ayah,
      surahName: surah.name,
      text: ayahTuple[1],
    };
  }, [quranData, dayIdx]);

  // Dhikr of the day from verified Adhkar list
  const dhikrOfDay = useMemo(() => {
    return ADHKAR_LIST[dayIdx % ADHKAR_LIST.length];
  }, [dayIdx]);

  // Next prayer calculation ONLY if user has set a city/coordinates (no fake prayer times)
  const prayerSchedule = useMemo(() => {
    const city = userData.settings.selectedCity;
    if (!city) return null;
    return calculatePrayerSchedule(city.lat, city.lng, userData.settings.prayerMethod, now);
  }, [userData.settings.selectedCity, userData.settings.prayerMethod, now]);

  const khatma = userData.activeKhatma;
  const khatmaTotal = khatma?.unit === 'juz' ? 30 : 604;
  const khatmaPercent = khatma ? Math.min(100, Math.round((khatma.currentProgress / khatmaTotal) * 100)) : 0;

  const quickShortcuts: {route: AppRoute; label: string; sub: string; icon: React.FC<{className?: string}>}[] = [
    {route: 'quran', label: 'القرآن الكريم', sub: 'المصحف العثماني الكامل', icon: BookOpen},
    {route: 'tafsir', label: 'التفسير', sub: 'الميسر والجلالين', icon: BookText},
    {route: 'adhkar', label: 'الأذكار', sub: 'الصباح والمساء واليومية', icon: HandHeart},
    {route: 'duas', label: 'الأدعية', sub: 'أدعية القرآن والسنة', icon: Bookmark},
    {route: 'tasbih', label: 'المسبحة', sub: 'عداد مع حفظ تلقائي', icon: CircleDot},
    {route: 'audio', label: 'التلاوات', sub: '7 قرّاء معتمدين', icon: Headphones},
    {route: 'prayers', label: 'مواقيت الصلاة', sub: 'حساب فلكي محلي', icon: Clock},
    {route: 'qibla', label: 'اتجاه القبلة', sub: 'الزاوية والبوصلة', icon: Compass},
  ];

  return (
    <div className="space-y-10 animate-fade-in">
      {/* Hero Banner with Editorial Islamic Architecture */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E5E0D5] dark:border-[#233831] bg-[#0E3B2E] min-h-[260px] sm:min-h-[300px] flex items-stretch">
        <img
          src={GENERATED_ASSETS.heroArch}
          alt={APP_IDENTITY.name}
          className="absolute inset-0 w-full h-full object-cover object-left opacity-35 sm:opacity-45"
          referrerPolicy="no-referrer"
        />
        <div
          className="absolute inset-0 bg-gradient-to-l from-[#0E3B2E] via-[#0E3B2E]/90 to-[#0E3B2E]/45"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-10 w-full max-w-3xl text-[#FAF8F3]">
          <div className="space-y-2">
            <div className="text-xs sm:text-sm text-[#E9DEC7] flex flex-wrap items-center gap-2">
              {dates.hijri ? <span>{dates.hijri}</span> : null}
              {dates.hijri ? <span aria-hidden="true">·</span> : null}
              <span>{dates.gregorian}</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-balance">
              {APP_IDENTITY.name}
            </h1>
            <p className="text-base sm:text-lg text-[#E9DEC7]">{APP_IDENTITY.slogan}</p>
            <p className="text-sm text-[#D1B06C] font-medium">{APP_IDENTITY.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                userData.lastRead
                  ? navigate('quran', {surah: userData.lastRead.surah, ayah: userData.lastRead.ayah})
                  : navigate('quran', {surah: 1, ayah: 1})
              }
              className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-[#C5A059] hover:bg-[#D1B06C] text-[#0E3B2E] font-bold text-sm px-5 py-2.5 transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{userData.lastRead ? `متابعة ${userData.lastRead.surahName}` : 'ابدأ قراءة القرآن'}</span>
            </button>
            <PWAInstallButton variant="subtle" />
          </div>
        </div>
      </section>

      {/* Primary Daily Cards Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Verse of the Day */}
        <article className="lg:col-span-7 flex flex-col justify-between gap-5 rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs font-medium text-[#8A6A2E] dark:text-[#D1B06C]">
                آية اليوم · النص العثماني (Tanzil)
              </div>
              {verseOfDay && (
                <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
                  {verseOfDay.surahName} · آية {verseOfDay.ayah}
                </div>
              )}
            </div>

            {verseOfDay ? (
              <p className="font-quran-amiri text-2xl sm:text-3xl text-[#1A2421] dark:text-[#F3EFE6] leading-[2.25] text-right">
                {verseOfDay.text}
                <span className="ayah-end-mark">{verseOfDay.ayah}</span>
              </p>
            ) : (
              <p className="text-sm text-[#6E7E77] dark:text-[#93A19B] py-4">
                جارٍ تحميل النص القرآني الموثق من مشروع Tanzil...
              </p>
            )}
          </div>

          {verseOfDay && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E5E0D5] dark:border-[#233831]">
              <button
                type="button"
                onClick={() => navigate('quran', {surah: verseOfDay.surah, ayah: verseOfDay.ayah})}
                className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-bold text-[#0E3B2E] dark:text-[#D1B06C] hover:underline whitespace-nowrap"
              >
                <span>قراءة في المصحف</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => navigate('tafsir', {tafsirSurah: verseOfDay.surah, tafsirAyah: verseOfDay.ayah})}
                  className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-[#4D5E57] dark:text-[#C5CEC9] hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
                >
                  التفسير
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyToClipboard(
                      `{${verseOfDay.text}} [${verseOfDay.surahName}: ${verseOfDay.ayah}] — عبر تطبيق عـلّـمـنـي الـقـرآن`
                    );
                    toast(ok ? 'تم نسخ الآية.' : 'تعذّر النسخ.', ok ? 'success' : 'error');
                  }}
                  aria-label="نسخ الآية"
                  className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await shareContent(
                      APP_IDENTITY.name,
                      `{${verseOfDay.text}} [${verseOfDay.surahName}: ${verseOfDay.ayah}]`
                    );
                    if (res === 'copied') toast('تم نسخ الآية للمشاركة.', 'success');
                  }}
                  aria-label="مشاركة الآية"
                  className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </article>

        {/* Right Side Column: Next Prayer + Last Read + Khatma */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Next Prayer Card */}
          <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">الصلاة القادمة</h2>
              <button
                type="button"
                onClick={() => navigate('prayers')}
                className="text-xs font-medium text-[#8A6A2E] dark:text-[#D1B06C] hover:underline whitespace-nowrap"
              >
                عرض المواقيت
              </button>
            </div>

            {prayerSchedule && prayerSchedule.nextPrayer && userData.settings.selectedCity ? (
              <div className="flex items-end justify-between gap-4">
                <div>
                  <div className="text-2xl font-display font-bold text-[#1A2421] dark:text-[#F3EFE6]">
                    {prayerSchedule.nextPrayer.label}
                  </div>
                  <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] mt-0.5">
                    {userData.settings.selectedCity.nameAr} · {formatTimeArabic(prayerSchedule.nextPrayer.time)}
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-xs text-[#6E7E77] dark:text-[#93A19B]">الوقت المتبقي</div>
                  <div className="text-xl font-bold tabular-nums text-[#0E3B2E] dark:text-[#D1B06C]" dir="ltr">
                    {formatCountdown(prayerSchedule.remainingMs)}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
                  حدّد مدينتك أو اسمح بالموقع لحساب مواقيت الصلاة بدقة دون بيانات وهمية.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('prayers')}
                  className="min-h-[40px] rounded-xl bg-[#0E3B2E] text-white text-xs font-medium px-3.5 py-2 shrink-0 whitespace-nowrap"
                >
                  تحديد الموقع
                </button>
              </div>
            )}
          </div>

          {/* Last Read & Khatma Split */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 flex-1">
            {/* Last Reading Position */}
            <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 flex items-center justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="text-xs text-[#6E7E77] dark:text-[#93A19B]">آخر موضع قراءة</div>
                {userData.lastRead ? (
                  <div className="text-base font-bold text-[#1A2421] dark:text-[#F3EFE6] truncate">
                    {userData.lastRead.surahName} · آية {userData.lastRead.ayah}
                  </div>
                ) : (
                  <div className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
                    لم تبدأ القراءة بعد
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  userData.lastRead
                    ? navigate('quran', {surah: userData.lastRead.surah, ayah: userData.lastRead.ayah})
                    : navigate('quran', {surah: 1, ayah: 1})
                }
                className="min-h-[40px] rounded-xl bg-[#F2EFE7] dark:bg-[#1A2B26] hover:bg-[#E9DEC7]/60 text-[#0E3B2E] dark:text-[#E5C989] text-xs font-bold px-3.5 py-2 shrink-0 whitespace-nowrap"
              >
                {userData.lastRead ? 'استئناف' : 'ابدأ'}
              </button>
            </div>

            {/* Khatma Progress */}
            <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-[#6E7E77] dark:text-[#93A19B]">
                  <Target className="w-4 h-4 text-[#B8924A]" />
                  <span>تقدم ختمة القرآن</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('khatma')}
                  className="text-xs font-medium text-[#8A6A2E] dark:text-[#D1B06C] hover:underline whitespace-nowrap"
                >
                  {khatma ? 'متابعة' : 'بدء ختمة'}
                </button>
              </div>
              {khatma ? (
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-bold text-[#1A2421] dark:text-[#F3EFE6] truncate">{khatma.title}</span>
                    <span className="tabular-nums font-bold text-[#0E3B2E] dark:text-[#D1B06C]">
                      {khatmaPercent}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F2EFE7] dark:bg-[#1A2B26] overflow-hidden">
                    <div
                      className="h-full bg-[#0E3B2E] dark:bg-[#C5A059] transition-all duration-300"
                      style={{width: `${khatmaPercent}%`}}
                    />
                  </div>
                  <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
                    {khatma.currentProgress} من {khatmaTotal} {khatma.unit === 'juz' ? 'جزء' : 'صفحة'}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
                  أنشئ خطة ختمة مرنة بالصفحات أو الأجزاء وتابع وردك اليومي.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Dhikr of the Day */}
      <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-3">
          <div className="text-xs font-medium text-[#8A6A2E] dark:text-[#D1B06C]">
            ذكر اليوم · {dhikrOfDay.source}
          </div>
          <p className="font-quran-classic text-xl sm:text-2xl text-[#1A2421] dark:text-[#F3EFE6] leading-loose">
            {dhikrOfDay.text}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <span className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
              التكرار المشروع: {dhikrOfDay.repeat} {dhikrOfDay.repeat === 1 ? 'مرة' : 'مرات'}
            </span>
            <button
              type="button"
              onClick={() => navigate('adhkar', {dhikrCategory: dhikrOfDay.category})}
              className="text-sm font-bold text-[#0E3B2E] dark:text-[#D1B06C] hover:underline inline-flex items-center gap-1"
            >
              <span>تصفح الأذكار</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="md:col-span-4 rounded-2xl overflow-hidden border border-[#E5E0D5] dark:border-[#233831] aspect-[4/3]">
          <img
            src={GENERATED_ASSETS.quranStill}
            alt="المصحف الشريف"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </section>

      {/* Main Sections Shortcuts */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
          الأقسام الرئيسية
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
          {quickShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => navigate(item.route)}
                className="min-h-[104px] rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-4 text-right flex flex-col justify-between gap-3 transition-colors hover:border-[#B8924A] dark:hover:border-[#D1B06C]"
              >
                <div className="w-10 h-10 rounded-xl bg-[#0E3B2E]/8 dark:bg-[#1B644E]/25 text-[#0E3B2E] dark:text-[#D1B06C] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm sm:text-base font-bold text-[#1A2421] dark:text-[#F3EFE6]">
                    {item.label}
                  </div>
                  <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] mt-0.5">
                    {item.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] pt-1">
          إجمالي السور المحفوظة للعمل دون إنترنت: {SURAHS_META.length} سورة (مصدر النص: Tanzil Project — tanzil.net).
        </div>
      </section>

      <IslamicDivider />

      {/* Standalone Contact Us Section */}
      <ContactSection />
    </div>
  );
};
