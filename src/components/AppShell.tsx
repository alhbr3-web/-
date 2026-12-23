import React, {useState} from 'react';
import {
  Bell,
  BookOpen,
  BookText,
  Bookmark,
  CircleDot,
  Clock,
  Compass,
  HandHeart,
  Headphones,
  Home,
  Mail,
  Menu,
  Moon,
  Pause,
  Play,
  Search,
  Settings,
  Sun,
  Target,
  WifiOff,
  X,
} from 'lucide-react';
import {APP_IDENTITY, RECITERS} from '../constants/brand';
import {SURAHS_META, useApp} from '../context/AppContext';
import {useOnlineStatus} from '../hooks/usePWAInstall';
import {formatSeconds} from '../services/arabicUtils';
import {AppRoute} from '../types/app';
import {PWAInstallButton} from './PWAInstallButton';

interface DrawerLink {
  route: AppRoute;
  label: string;
  description: string;
  icon: React.FC<{className?: string}>;
}

const ALL_SECTIONS: DrawerLink[] = [
  {route: 'quran', label: 'القرآن الكريم', description: '114 سورة بالرسم العثماني', icon: BookOpen},
  {route: 'tafsir', label: 'التفسير', description: 'الميسر والجلالين', icon: BookText},
  {route: 'adhkar', label: 'الأذكار', description: 'أذكار الصباح والمساء واليومية', icon: HandHeart},
  {route: 'duas', label: 'الأدعية', description: 'أدعية القرآن والسنة الموثقة', icon: Bookmark},
  {route: 'tasbih', label: 'المسبحة الإلكترونية', description: 'عداد تفاعلي مع سجل يومي', icon: CircleDot},
  {route: 'audio', label: 'التلاوات الصوتية', description: '7 قرّاء مع التنزيل دون إنترنت', icon: Headphones},
  {route: 'prayers', label: 'مواقيت الصلاة', description: 'حساب فلكي محلي دقيق', icon: Clock},
  {route: 'qibla', label: 'اتجاه القبلة', description: 'زاوية القبلة والبوصلة', icon: Compass},
  {route: 'khatma', label: 'ختمة القرآن الكريم', description: 'تخطيط ومتابعة الورد اليومي', icon: Target},
  {route: 'search', label: 'البحث الشامل', description: 'القرآن والتفسير والأذكار والأدعية', icon: Search},
  {route: 'favorites', label: 'المفضلة والسجل', description: 'العلامات والمحفوظات والأنشطة', icon: Bookmark},
  {route: 'reminders', label: 'التنبيهات اليومية', description: 'تذكيرات محلية وأوقات الهدوء', icon: Bell},
  {route: 'contact', label: 'تواصل معنا', description: 'تيليجرام، X، وقنوات واتساب', icon: Mail},
  {route: 'settings', label: 'الإعدادات', description: 'المظهر، الخط، التخزين والنسخ الاحتياطي', icon: Settings},
];

export const AppShell: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {
    route,
    navigate,
    userData,
    updateSettings,
    toasts,
    dismissToast,
    audioState,
    togglePlayPause,
    stopAudio,
  } = useApp();
  const [moreOpen, setMoreOpen] = useState(false);
  const isOnline = useOnlineStatus();

  const currentReciter = RECITERS.find((r) => r.id === audioState.reciterId);
  const currentSurah = SURAHS_META.find((s) => s.n === audioState.surah);
  const showMiniPlayer = (audioState.isPlaying || audioState.currentTime > 0) && route !== 'audio';

  const handleNav = (target: AppRoute) => {
    setMoreOpen(false);
    navigate(target);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] dark:bg-[#0D1613] text-[#1A2421] dark:text-[#F3EFE6] bg-islamic-pattern transition-colors">
      {/* Desktop & Mobile Top Navigation Bar (Strict 3-zone contract) */}
      <header className="sticky top-0 z-30 h-14 bg-[#FAF8F3]/92 dark:bg-[#0D1613]/92 backdrop-blur-md border-b border-[#E5E0D5] dark:border-[#233831]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Exact Brand Wordmark (single line, no attached chips) */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-xl sm:text-2xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8924A] rounded-md"
          >
            {APP_IDENTITY.name}
          </button>

          {/* Zone 2: Concise single-line desktop navigation links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#4D5E57] dark:text-[#C5CEC9]" aria-label="التنقل الرئيسي">
            {[
              {id: 'home' as AppRoute, label: 'الرئيسية'},
              {id: 'quran' as AppRoute, label: 'القرآن الكريم'},
              {id: 'adhkar' as AppRoute, label: 'الأذكار'},
              {id: 'prayers' as AppRoute, label: 'الصلاة'},
              {id: 'audio' as AppRoute, label: 'التلاوات'},
            ].map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-[#0E3B2E] dark:text-[#E5C989] border-[#B8924A] font-bold'
                      : 'border-transparent hover:text-[#0E3B2E] dark:hover:text-[#F3EFE6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className="py-1 whitespace-nowrap shrink-0 border-b-2 border-transparent hover:text-[#0E3B2E] dark:hover:text-[#F3EFE6] transition-colors"
            >
              الأقسام
            </button>
          </nav>

          {/* Zone 3: Single primary contextual action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('search')}
              aria-label="البحث الشامل"
              className="min-h-[40px] inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] hover:bg-[#14503E] dark:bg-[#1B644E] dark:hover:bg-[#22795E] text-white text-sm font-medium px-3.5 py-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Search className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">بحث</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 ${
          showMiniPlayer ? 'pb-36 lg:pb-24' : 'pb-24 lg:pb-12'
        }`}
      >
        {children}
      </main>

      {/* Subtle Footer (Desktop & Scroll End) */}
      <footer className="hidden lg:block border-t border-[#E5E0D5] dark:border-[#233831] bg-[#FAF8F3] dark:bg-[#0D1613]">
        <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between gap-4 text-xs text-[#6E7E77] dark:text-[#93A19B]">
          <div className="flex items-center gap-3">
            <span className="font-display text-base font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
              {APP_IDENTITY.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>{APP_IDENTITY.slogan}</span>
            <span aria-hidden="true">·</span>
            <span>النص القرآني من مشروع Tanzil</span>
          </div>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => handleNav('contact')} className="hover:text-[#0E3B2E] dark:hover:text-[#E5C989] whitespace-nowrap">
              تواصل معنا
            </button>
            <button type="button" onClick={() => handleNav('settings')} className="hover:text-[#0E3B2E] dark:hover:text-[#E5C989] whitespace-nowrap">
              الإعدادات والخصوصية
            </button>
          </div>
        </div>
      </footer>

      {/* Offline Connectivity Notice */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-[72px] lg:bottom-5 left-4 z-40 inline-flex items-center gap-2 rounded-xl bg-[#8A6A2E] text-white text-xs font-medium px-3.5 py-2 shadow-lg"
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>وضع عدم الاتصال — المحتوى المحفوظ محلياً متاح</span>
        </div>
      )}

      {/* Persistent Mini Audio Player */}
      {showMiniPlayer && (
        <div className="fixed bottom-[64px] lg:bottom-4 left-3 right-3 lg:left-auto lg:right-6 lg:w-96 z-40 rounded-2xl bg-[#0E3B2E] dark:bg-[#13201C] border border-[#C5A059]/40 text-[#FAF8F3] px-4 py-2.5 shadow-xl flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleNav('audio')}
            className="min-w-0 flex-1 text-right"
          >
            <div className="text-sm font-bold truncate">
              {currentSurah?.name ?? 'تلاوة القرآن الكريم'}
              {audioState.ayah ? ` · الآية ${audioState.ayah}` : ''}
            </div>
            <div className="text-xs text-[#E9DEC7]/80 truncate tabular-nums">
              {currentReciter?.name} · {formatSeconds(audioState.currentTime)}
              {audioState.duration > 0 ? ` / ${formatSeconds(audioState.duration)}` : ''}
            </div>
          </button>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={audioState.isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
              className="min-h-[40px] min-w-[40px] rounded-full bg-[#C5A059] text-[#0E3B2E] flex items-center justify-center"
            >
              {audioState.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 mr-0.5" />}
            </button>
            <button
              type="button"
              onClick={stopAudio}
              aria-label="إغلاق المشغل"
              className="min-h-[40px] min-w-[40px] rounded-full hover:bg-white/10 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="القائمة السفلية"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FAF8F3]/95 dark:bg-[#0D1613]/95 backdrop-blur-md border-t border-[#E5E0D5] dark:border-[#233831] pb-safe"
      >
        <div className="grid grid-cols-5 h-[60px] items-center">
          {[
            {id: 'home' as AppRoute, label: 'الرئيسية', icon: Home},
            {id: 'quran' as AppRoute, label: 'القرآن', icon: BookOpen},
            {id: 'adhkar' as AppRoute, label: 'الأذكار', icon: HandHeart},
            {id: 'tasbih' as AppRoute, label: 'المسبحة', icon: CircleDot},
          ].map((tab) => {
            const Icon = tab.icon;
            const active = route === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleNav(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors ${
                  active
                    ? 'text-[#0E3B2E] dark:text-[#D1B06C] font-bold'
                    : 'text-[#6E7E77] dark:text-[#93A19B]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] leading-tight whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors ${
              moreOpen ? 'text-[#0E3B2E] dark:text-[#D1B06C] font-bold' : 'text-[#6E7E77] dark:text-[#93A19B]'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span className="text-[11px] leading-tight whitespace-nowrap">المزيد</span>
          </button>
        </div>
      </nav>

      {/* "More / All Sections" Full Menu Drawer */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 flex justify-start bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#FAF8F3] dark:bg-[#0D1613] h-full flex flex-col shadow-2xl border-l border-[#E5E0D5] dark:border-[#233831]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E0D5] dark:border-[#233831]">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
                  {APP_IDENTITY.name}
                </h2>
                <p className="text-xs text-[#6E7E77] dark:text-[#93A19B]">{APP_IDENTITY.slogan}</p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="إغلاق القائمة"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-3 flex items-center justify-between gap-2 border-b border-[#E5E0D5] dark:border-[#233831] bg-white/50 dark:bg-[#13201C]/60">
              <button
                type="button"
                onClick={() =>
                  updateSettings({theme: userData.settings.theme === 'dark' ? 'light' : 'dark'})
                }
                className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#E5E0D5] dark:border-[#233831] px-3 py-1.5 text-xs font-medium hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
              >
                {userData.settings.theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-[#D1B06C]" />
                    <span>الوضع الفاتح</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-[#0E3B2E]" />
                    <span>الوضع الليلي</span>
                  </>
                )}
              </button>
              <PWAInstallButton variant="subtle" />
            </div>

            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 gap-1.5">
              {ALL_SECTIONS.map((item) => {
                const Icon = item.icon;
                const active = route === item.route;
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => handleNav(item.route)}
                    className={`min-h-[54px] flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-right transition-colors ${
                      active
                        ? 'bg-[#0E3B2E] text-white dark:bg-[#1B644E]'
                        : 'hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-white/15 text-[#E9DEC7]'
                          : 'bg-[#0E3B2E]/8 text-[#0E3B2E] dark:bg-[#1B644E]/25 dark:text-[#D1B06C]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold truncate">{item.label}</div>
                      <div
                        className={`text-xs truncate ${
                          active ? 'text-[#E9DEC7]/85' : 'text-[#6E7E77] dark:text-[#93A19B]'
                        }`}
                      >
                        {item.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            aria-label="إغلاق"
            className="flex-1 cursor-default"
            onClick={() => setMoreOpen(false)}
          />
        </div>
      )}

      {/* Toast Notifications */}
      <div className="fixed top-16 left-4 right-4 sm:left-4 sm:right-auto sm:w-80 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="alert"
            className={`pointer-events-auto rounded-xl px-4 py-3 text-sm font-medium shadow-lg flex items-center justify-between gap-3 border animate-fade-in ${
              t.kind === 'error'
                ? 'bg-[#7A271A] text-white border-[#9B3B2B]'
                : t.kind === 'success'
                  ? 'bg-[#0E3B2E] text-white border-[#C5A059]/40'
                  : 'bg-white dark:bg-[#13201C] text-[#1A2421] dark:text-[#F3EFE6] border-[#E5E0D5] dark:border-[#233831]'
            }`}
          >
            <span>{t.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="إغلاق التنبيه"
              className="opacity-70 hover:opacity-100 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
