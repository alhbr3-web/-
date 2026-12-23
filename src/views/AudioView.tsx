import React, {useMemo, useState} from 'react';
import {
  Check,
  Download,
  FastForward,
  Heart,
  Loader2,
  Pause,
  Play,
  Repeat,
  Rewind,
  Search,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
} from 'lucide-react';
import {RECITERS} from '../constants/brand';
import {SURAHS_META, useApp} from '../context/AppContext';
import {formatSeconds, normalizeArabicForSearch} from '../services/arabicUtils';

export const AudioView: React.FC = () => {
  const {
    userData,
    audioState,
    savedAudioKeys,
    downloadingKey,
    playSurahAudio,
    togglePlayPause,
    seekAudio,
    setVolume,
    setRepeatMode,
    downloadSurahAudio,
    removeDownloadedAudio,
    toggleFavoriteRecitation,
  } = useApp();

  const [selectedReciterId, setSelectedReciterId] = useState(
    audioState.reciterId || userData.settings.selectedReciterId || 'alafasy'
  );
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'downloaded' | 'favorites'>('all');

  const activeReciter = RECITERS.find((r) => r.id === audioState.reciterId) ?? RECITERS[0];
  const activeSurah = SURAHS_META.find((s) => s.n === audioState.surah) ?? SURAHS_META[0];
  const currentKey = `${selectedReciterId}:${audioState.surah}`;

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabicForSearch(search);
    return SURAHS_META.filter((s) => {
      if (tab === 'downloaded' && !savedAudioKeys.includes(`${selectedReciterId}:${s.n}`)) return false;
      if (tab === 'favorites' && !userData.favoriteRecitations.includes(`${selectedReciterId}:${s.n}`)) return false;
      if (!q) return true;
      return normalizeArabicForSearch(s.name).includes(q) || String(s.n) === q;
    });
  }, [search, tab, savedAudioKeys, userData.favoriteRecitations, selectedReciterId]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
          التلاوات الصوتية
        </h1>
        <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
          مصدر موثوق ومجاني من QuranicAudio (Quran.com). التنزيل للاستماع دون إنترنت اختياري للحفاظ على مساحة جهازك.
        </p>
      </div>

      {/* Active Player Card */}
      <section className="rounded-3xl bg-[#0E3B2E] dark:bg-[#13201C] border border-[#C5A059]/30 text-[#FAF8F3] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[#E9DEC7]">
              {activeReciter.name} · {activeReciter.style}
              {audioState.isOfflinePlayback ? ' · تشغيل محلي دون إنترنت' : ''}
            </div>
            <h2 className="font-display text-3xl font-bold mt-1">
              {activeSurah.name}
              {audioState.ayah ? ` — آية ${audioState.ayah}` : ''}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => toggleFavoriteRecitation(audioState.reciterId, audioState.surah)}
            aria-label="تفضيل التلاوة"
            className={`min-h-[42px] px-3.5 rounded-xl border border-[#C5A059]/40 inline-flex items-center gap-2 text-xs ${
              userData.favoriteRecitations.includes(`${audioState.reciterId}:${audioState.surah}`)
                ? 'bg-[#C5A059] text-[#0E3B2E] font-bold'
                : 'text-[#E9DEC7]'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>المفضلة</span>
          </button>
        </div>

        {/* Seek Bar */}
        <div className="space-y-1.5">
          <input
            type="range"
            min={0}
            max={audioState.duration > 0 ? audioState.duration : 100}
            value={audioState.currentTime}
            onChange={(e) => seekAudio(Number(e.target.value))}
            aria-label="شريط تقدم التلاوة"
            className="w-full accent-[#C5A059] cursor-pointer"
          />
          <div className="flex justify-between text-xs text-[#E9DEC7]/80 tabular-nums" dir="ltr">
            <span>{formatSeconds(audioState.currentTime)}</span>
            <span>{formatSeconds(audioState.duration)}</span>
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={audioState.surah <= 1}
              onClick={() => playSurahAudio(audioState.reciterId, audioState.surah - 1)}
              aria-label="السورة السابقة"
              className="min-h-[44px] min-w-[44px] rounded-full hover:bg-white/10 flex items-center justify-center disabled:opacity-40"
            >
              <SkipForward className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => seekAudio(audioState.currentTime - 15)}
              aria-label="تقديم 15 ثانية للخلف"
              className="min-h-[44px] min-w-[44px] rounded-full hover:bg-white/10 flex items-center justify-center"
            >
              <FastForward className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={audioState.isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
              className="min-h-[56px] min-w-[56px] rounded-full bg-[#C5A059] hover:bg-[#D1B06C] text-[#0E3B2E] flex items-center justify-center transition-transform active:scale-95"
            >
              {audioState.isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : audioState.isPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6 mr-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => seekAudio(audioState.currentTime + 15)}
              aria-label="تقديم 15 ثانية للأمام"
              className="min-h-[44px] min-w-[44px] rounded-full hover:bg-white/10 flex items-center justify-center"
            >
              <Rewind className="w-5 h-5" />
            </button>
            <button
              type="button"
              disabled={audioState.surah >= 114}
              onClick={() => playSurahAudio(audioState.reciterId, audioState.surah + 1)}
              aria-label="السورة التالية"
              className="min-h-[44px] min-w-[44px] rounded-full hover:bg-white/10 flex items-center justify-center disabled:opacity-40"
            >
              <SkipBack className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() =>
                setRepeatMode(
                  audioState.repeatMode === 'none'
                    ? 'surah'
                    : audioState.repeatMode === 'surah'
                      ? 'ayah'
                      : 'none'
                )
              }
              className={`min-h-[40px] px-3 rounded-xl border text-xs inline-flex items-center gap-1.5 ${
                audioState.repeatMode !== 'none'
                  ? 'border-[#C5A059] bg-[#C5A059]/20 text-[#E9DEC7]'
                  : 'border-white/20 text-white/75'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>
                {audioState.repeatMode === 'none'
                  ? 'بلا تكرار'
                  : audioState.repeatMode === 'surah'
                    ? 'تكرار السورة'
                    : 'تكرار الآية'}
              </span>
            </button>

            <div className="hidden sm:flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#E9DEC7]" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={userData.settings.audioVolume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="مستوى الصوت"
                className="w-24 accent-[#C5A059]"
              />
            </div>
          </div>
        </div>

        {audioState.error && (
          <p className="text-xs rounded-xl bg-[#7A271A]/60 border border-[#F4A698]/30 px-3.5 py-2.5 text-[#FAF8F3]">
            {audioState.error}
          </p>
        )}
      </section>

      {/* Reciter Selector */}
      <section className="space-y-3">
        <h2 className="font-bold text-lg text-[#0E3B2E] dark:text-[#F3EFE6]">اختر القارئ</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {RECITERS.map((r) => {
            const active = r.id === selectedReciterId;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedReciterId(r.id)}
                className={`rounded-2xl p-4 text-right border transition-colors ${
                  active
                    ? 'bg-[#0E3B2E] text-white border-[#0E3B2E] dark:bg-[#1B644E]'
                    : 'bg-white dark:bg-[#13201C] border-[#E5E0D5] dark:border-[#233831] hover:border-[#B8924A]'
                }`}
              >
                <div className="font-bold text-sm">{r.name}</div>
                <div className={`text-xs mt-0.5 ${active ? 'text-[#E9DEC7]' : 'text-[#6E7E77] dark:text-[#93A19B]'}`}>
                  {r.style}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Filters & Surah List */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F2EFE7] dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831]">
          {[
            {id: 'all' as const, label: 'جميع السور (114)'},
            {id: 'downloaded' as const, label: `المنزّلة (${savedAudioKeys.filter((k) => k.startsWith(`${selectedReciterId}:`)).length})`},
            {id: 'favorites' as const, label: 'المفضلة'},
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-medium whitespace-nowrap ${
                tab === t.id ? 'bg-white dark:bg-[#1B644E] text-[#0E3B2E] dark:text-white shadow-sm' : 'text-[#4D5E57] dark:text-[#C5CEC9]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6E7E77]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم السورة..."
            className="w-full min-h-[42px] rounded-xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] pr-10 pl-3 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredSurahs.map((s) => {
          const key = `${selectedReciterId}:${s.n}`;
          const isSaved = savedAudioKeys.includes(key);
          const isDownloading = downloadingKey === key;
          const isCurrent = audioState.reciterId === selectedReciterId && audioState.surah === s.n;

          return (
            <div
              key={key}
              className={`rounded-2xl border p-4 flex items-center justify-between gap-2 transition-colors ${
                isCurrent || key === currentKey && audioState.isPlaying
                  ? 'bg-[#F5EFE0]/70 dark:bg-[#1B2F28] border-[#B8924A]'
                  : 'bg-white dark:bg-[#13201C] border-[#E5E0D5] dark:border-[#233831]'
              }`}
            >
              <button
                type="button"
                onClick={() => playSurahAudio(selectedReciterId, s.n)}
                className="flex items-center gap-3 min-w-0 flex-1 text-right"
              >
                <div className="w-10 h-10 rounded-full bg-[#0E3B2E] text-white flex items-center justify-center shrink-0">
                  {isCurrent && audioState.isPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 mr-0.5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#1A2421] dark:text-[#F3EFE6] truncate">
                    {s.n}. {s.name}
                  </div>
                  <div className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
                    {s.c} آية{isSaved ? ' · محفوظة دون إنترنت' : ''}
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                {isSaved ? (
                  <button
                    type="button"
                    onClick={() => removeDownloadedAudio(selectedReciterId, s.n)}
                    aria-label="حذف الملف المنزّل"
                    className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-[#0E3B2E] dark:text-[#D1B06C] hover:bg-[#7A271A]/10 hover:text-[#7A271A]"
                    title="محفوظة — اضغط للحذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isDownloading}
                    onClick={() => downloadSurahAudio(selectedReciterId, s.n)}
                    aria-label="تنزيل للاستماع دون إنترنت"
                    className="min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center text-[#4D5E57] dark:text-[#C5CEC9] hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
                  >
                    {isDownloading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#B8924A]" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {filteredSurahs.length === 0 && (
          <div className="col-span-full py-10 text-center text-sm text-[#6E7E77] dark:text-[#93A19B]">
            <Check className="w-6 h-6 mx-auto mb-2 opacity-40" />
            لا توجد تلاوات في هذه القائمة حالياً.
          </div>
        )}
      </div>
    </div>
  );
};
