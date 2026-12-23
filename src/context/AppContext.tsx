import React, {createContext, useCallback, useContext, useEffect, useRef, useState} from 'react';
import {RECITERS} from '../constants/brand';
import surahsMetaRaw from '../data/surahsMeta.json';
import {
  formatAyahAudioFile,
  formatSurahAudioFile,
  getTodayKey,
  isTimeInQuietHours,
} from '../services/arabicUtils';
import {
  createDefaultUserData,
  deleteAudioBlob,
  getAudioBlob,
  listSavedAudioKeys,
  loadUserData,
  saveAudioBlob,
  saveUserData,
} from '../services/db';
import {loadQuranDataset, loadTafsirDataset} from '../services/quranService';
import {
  AppRoute,
  AppSettings,
  BackupPayload,
  BookmarkItem,
  FavoriteAyah,
  KhatmaPlan,
  LastReadPosition,
  QuranDataset,
  ReminderItem,
  SurahMeta,
  TafsirDataset,
  TafsirSourceKey,
  TasbihPhrase,
  UserDataState,
} from '../types/app';

export const SURAHS_META: SurahMeta[] = surahsMetaRaw as SurahMeta[];

export interface ToastMessage {
  id: number;
  text: string;
  kind: 'success' | 'error' | 'info';
}

export interface AudioState {
  reciterId: string;
  surah: number;
  ayah: number | null; // null = full surah mode
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  currentTime: number;
  duration: number;
  repeatMode: 'none' | 'surah' | 'ayah';
  isOfflinePlayback: boolean;
}

interface AppContextValue {
  route: AppRoute;
  navigate: (route: AppRoute, options?: {surah?: number; ayah?: number; tafsirSurah?: number; tafsirAyah?: number; dhikrCategory?: string; duaCategory?: string}) => void;
  navParams: {
    surah?: number;
    ayah?: number;
    tafsirSurah?: number;
    tafsirAyah?: number;
    dhikrCategory?: string;
    duaCategory?: string;
  };
  userData: UserDataState;
  hydrated: boolean;
  quranData: QuranDataset | null;
  quranLoading: boolean;
  quranError: string | null;
  ensureQuranLoaded: (force?: boolean) => Promise<QuranDataset | null>;
  tafsirCache: Partial<Record<TafsirSourceKey, TafsirDataset>>;
  loadTafsir: (source: TafsirSourceKey, force?: boolean) => Promise<TafsirDataset | null>;
  updateSettings: (patch: Partial<AppSettings>) => void;
  setLastRead: (pos: LastReadPosition) => void;
  toggleBookmark: (item: Omit<BookmarkItem, 'addedAt'>) => void;
  toggleFavoriteAyah: (item: Omit<FavoriteAyah, 'addedAt'>) => void;
  toggleFavoriteSurah: (surahNum: number) => void;
  toggleFavoriteDhikr: (dhikrId: string) => void;
  toggleFavoriteDua: (duaId: string) => void;
  toggleFavoriteRecitation: (reciterId: string, surahNum: number) => void;
  incrementDhikrProgress: (dhikrId: string, maxRepeat: number) => void;
  resetDhikrProgress: (dhikrId: string) => void;
  setTasbihState: (patch: Partial<Pick<UserDataState, 'tasbihCurrentPhraseId' | 'tasbihCurrentCount' | 'tasbihTarget'>>) => void;
  recordTasbihTap: (phraseId: string) => void;
  addCustomTasbihPhrase: (text: string, target: number) => void;
  removeCustomTasbihPhrase: (id: string) => void;
  saveKhatma: (plan: KhatmaPlan | null) => void;
  completeKhatma: () => void;
  updateReminder: (id: string, patch: Partial<ReminderItem>) => void;
  togglePrayerAlert: (prayerKey: string) => void;
  exportBackup: () => BackupPayload;
  importBackup: (payload: BackupPayload) => boolean;
  resetAllUserData: () => void;
  toast: (text: string, kind?: 'success' | 'error' | 'info') => void;
  toasts: ToastMessage[];
  dismissToast: (id: number) => void;
  // Audio controller
  audioState: AudioState;
  savedAudioKeys: string[];
  playSurahAudio: (reciterId: string, surah: number, startAt?: number) => Promise<void>;
  playAyahAudio: (reciterId: string, surah: number, ayah: number) => Promise<void>;
  togglePlayPause: () => void;
  seekAudio: (time: number) => void;
  setVolume: (vol: number) => void;
  setRepeatMode: (mode: 'none' | 'surah' | 'ayah') => void;
  stopAudio: () => void;
  downloadSurahAudio: (reciterId: string, surah: number) => Promise<void>;
  removeDownloadedAudio: (reciterId: string, surah: number) => Promise<void>;
  downloadingKey: string | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [route, setRoute] = useState<AppRoute>('home');
  const [navParams, setNavParams] = useState<AppContextValue['navParams']>({});
  const [userData, setUserData] = useState<UserDataState>(() => createDefaultUserData());
  const [hydrated, setHydrated] = useState(false);

  const [quranData, setQuranData] = useState<QuranDataset | null>(null);
  const [quranLoading, setQuranLoading] = useState(false);
  const [quranError, setQuranError] = useState<string | null>(null);
  const [tafsirCache, setTafsirCache] = useState<Partial<Record<TafsirSourceKey, TafsirDataset>>>({});

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(1);

  const [savedAudioKeys, setSavedAudioKeys] = useState<string[]>([]);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const lastReminderCheckRef = useRef<string>('');

  const [audioState, setAudioState] = useState<AudioState>({
    reciterId: 'alafasy',
    surah: 1,
    ayah: null,
    isPlaying: false,
    isLoading: false,
    error: null,
    currentTime: 0,
    duration: 0,
    repeatMode: 'none',
    isOfflinePlayback: false,
  });
  const audioStateRef = useRef(audioState);
  audioStateRef.current = audioState;

  const userDataRef = useRef(userData);
  userDataRef.current = userData;

  const toast = useCallback((text: string, kind: 'success' | 'error' | 'info' = 'info') => {
    const id = toastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), {id, text, kind}]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load persisted data on mount
  useEffect(() => {
    let active = true;
    (async () => {
      const [loaded, audioKeys] = await Promise.all([loadUserData(), listSavedAudioKeys()]);
      if (!active) return;
      setUserData(loaded);
      setSavedAudioKeys(audioKeys);
      setAudioState((prev) => ({
        ...prev,
        reciterId: loaded.settings.selectedReciterId || 'alafasy',
      }));
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Save userData on updates after hydration
  useEffect(() => {
    if (!hydrated) return;
    saveUserData(userData).catch(() => {});
  }, [userData, hydrated]);

  // Apply light/dark theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (userData.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', userData.settings.theme === 'dark' ? '#0D1613' : '#0E3B2E');
    }
  }, [userData.settings.theme]);

  // Load Quran dataset automatically in background so Home verse of the day & Reader work offline instantly
  const ensureQuranLoaded = useCallback(async (force = false): Promise<QuranDataset | null> => {
    if (!force && quranData) return quranData;
    setQuranLoading(true);
    setQuranError(null);
    try {
      const data = await loadQuranDataset(force);
      setQuranData(data);
      setQuranLoading(false);
      return data;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذّر تحميل النص القرآني.';
      setQuranError(msg);
      setQuranLoading(false);
      return null;
    }
  }, [quranData]);

  useEffect(() => {
    ensureQuranLoaded().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadTafsir = useCallback(async (source: TafsirSourceKey, force = false): Promise<TafsirDataset | null> => {
    if (!force && tafsirCache[source]) return tafsirCache[source]!;
    try {
      const ds = await loadTafsirDataset(source, force);
      setTafsirCache((prev) => ({...prev, [source]: ds}));
      return ds;
    } catch (err) {
      toast(err instanceof Error ? err.message : 'تعذّر تحميل التفسير.', 'error');
      return null;
    }
  }, [tafsirCache, toast]);

  // Local reminder check loop (every 30s while app is open)
  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setInterval(() => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      if (lastReminderCheckRef.current === hhmm) return;
      lastReminderCheckRef.current = hhmm;

      const {settings, reminders} = userDataRef.current;
      if (settings.quietHoursEnabled && isTimeInQuietHours(hhmm, settings.quietHoursStart, settings.quietHoursEnd)) {
        return;
      }
      const due = reminders.filter((r) => r.enabled && r.time === hhmm);
      due.forEach((r) => {
        if ('Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification(`عـلّـمـنـي الـقـرآن — ${r.label}`, {
              body: r.description,
              icon: '/pwa-192x192.png',
              dir: 'rtl',
              lang: 'ar',
            });
          } catch {
            toast(`${r.label}: ${r.description}`, 'info');
          }
        } else {
          toast(`تذكير: ${r.label}`, 'info');
        }
      });
    }, 30000);
    return () => window.clearInterval(timer);
  }, [hydrated, toast]);

  // Audio player initialization
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = userDataRef.current.settings.audioVolume ?? 0.9;
    audioRef.current = audio;

    const onTimeUpdate = () => {
      setAudioState((prev) => ({
        ...prev,
        currentTime: audio.currentTime,
        duration: Number.isFinite(audio.duration) ? audio.duration : prev.duration,
      }));
    };
    const onPlay = () => setAudioState((prev) => ({...prev, isPlaying: true, isLoading: false, error: null}));
    const onPause = () => setAudioState((prev) => ({...prev, isPlaying: false}));
    const onWaiting = () => setAudioState((prev) => ({...prev, isLoading: true}));
    const onCanPlay = () => setAudioState((prev) => ({...prev, isLoading: false}));
    const onError = () => {
      setAudioState((prev) => ({
        ...prev,
        isPlaying: false,
        isLoading: false,
        error: 'تعذّر تشغيل التلاوة الصوتية. تأكد من الاتصال بالإنترنت أو حمّل السورة للاستماع دون اتصال.',
      }));
    };
    const onEnded = () => {
      const st = audioStateRef.current;
      if (st.repeatMode === 'surah' || (st.repeatMode === 'ayah' && st.ayah !== null)) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      setAudioState((prev) => ({...prev, isPlaying: false, currentTime: 0}));
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.pause();
      audio.src = '';
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const recordListeningHistory = useCallback((reciterId: string, surah: number, currentTime = 0, duration = 0) => {
    const reciter = RECITERS.find((r) => r.id === reciterId);
    const surahMeta = SURAHS_META.find((s) => s.n === surah);
    if (!reciter || !surahMeta) return;
    setUserData((prev) => {
      const filtered = prev.listeningHistory.filter((h) => !(h.reciterId === reciterId && h.surah === surah));
      return {
        ...prev,
        listeningHistory: [
          {
            reciterId,
            reciterName: reciter.name,
            surah,
            surahName: surahMeta.name,
            currentTime,
            duration,
            updatedAt: Date.now(),
          },
          ...filtered,
        ].slice(0, 30),
      };
    });
  }, []);

  const playSurahAudio = useCallback(async (reciterId: string, surah: number, startAt = 0) => {
    const audio = audioRef.current;
    if (!audio) return;
    const reciter = RECITERS.find((r) => r.id === reciterId);
    if (!reciter) return;

    const key = `${reciterId}:${surah}`;
    setAudioState((prev) => ({
      ...prev,
      reciterId,
      surah,
      ayah: null,
      isLoading: true,
      error: null,
      isOfflinePlayback: false,
    }));

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    // Prefer locally downloaded offline MP3 blob in IndexedDB
    const offline = await getAudioBlob(key);
    if (offline?.blob) {
      const url = URL.createObjectURL(offline.blob);
      objectUrlRef.current = url;
      audio.src = url;
      setAudioState((prev) => ({...prev, isOfflinePlayback: true}));
    } else {
      audio.src = `${reciter.baseUrl}${formatSurahAudioFile(surah)}`;
    }

    audio.currentTime = startAt;
    audio.volume = userDataRef.current.settings.audioVolume ?? 0.9;
    recordListeningHistory(reciterId, surah, startAt, 0);
    setUserData((prev) => ({
      ...prev,
      settings: {...prev.settings, selectedReciterId: reciterId},
    }));

    try {
      await audio.play();
    } catch {
      setAudioState((prev) => ({
        ...prev,
        isPlaying: false,
        isLoading: false,
        error: navigator.onLine
          ? 'اضغط زر التشغيل لبدء التلاوة الصوتية.'
          : 'أنت غير متصل بالإنترنت وهذه السورة غير منزّلة للاستماع دون اتصال.',
      }));
    }
  }, [recordListeningHistory]);

  const playAyahAudio = useCallback(async (reciterId: string, surah: number, ayah: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const reciter = RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0];
    const ayahFolder = reciter.ayahFolder ?? 'Alafasy_128kbps';

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    setAudioState((prev) => ({
      ...prev,
      reciterId: reciter.ayahFolder ? reciter.id : 'alafasy',
      surah,
      ayah,
      isLoading: true,
      error: null,
      isOfflinePlayback: false,
    }));

    audio.src = `https://everyayah.com/data/${ayahFolder}/${formatAyahAudioFile(surah, ayah)}`;
    audio.volume = userDataRef.current.settings.audioVolume ?? 0.9;
    try {
      await audio.play();
    } catch {
      setAudioState((prev) => ({
        ...prev,
        isPlaying: false,
        isLoading: false,
        error: 'تعذّر تشغيل صوت الآية. تأكد من الاتصال بالإنترنت.',
      }));
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.src) {
      playSurahAudio(audioStateRef.current.reciterId, audioStateRef.current.surah).catch(() => {});
      return;
    }
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [playSurahAudio]);

  const seekAudio = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(time)) return;
    audio.currentTime = Math.max(0, Math.min(time, Number.isFinite(audio.duration) ? audio.duration : time));
    setAudioState((prev) => ({...prev, currentTime: audio.currentTime}));
  }, []);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    if (audioRef.current) audioRef.current.volume = clamped;
    setUserData((prev) => ({...prev, settings: {...prev.settings, audioVolume: clamped}}));
  }, []);

  const setRepeatMode = useCallback((mode: 'none' | 'surah' | 'ayah') => {
    setAudioState((prev) => ({...prev, repeatMode: mode}));
  }, []);

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setAudioState((prev) => ({...prev, isPlaying: false, currentTime: 0}));
  }, []);

  const downloadSurahAudio = useCallback(async (reciterId: string, surah: number) => {
    const reciter = RECITERS.find((r) => r.id === reciterId);
    const surahMeta = SURAHS_META.find((s) => s.n === surah);
    if (!reciter || !surahMeta) return;
    const key = `${reciterId}:${surah}`;
    setDownloadingKey(key);
    try {
      const res = await fetch(`${reciter.baseUrl}${formatSurahAudioFile(surah)}`);
      if (!res.ok) throw new Error('تعذّر تنزيل الملف الصوتي.');
      const blob = await res.blob();
      await saveAudioBlob(key, blob, {
        reciterId,
        surah,
        surahName: surahMeta.name,
        sizeBytes: blob.size,
      });
      setSavedAudioKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
      toast(`تم تنزيل ${surahMeta.name} للاستماع دون إنترنت.`, 'success');
    } catch {
      toast('تعذّر تنزيل التلاوة. تحقق من الاتصال أو مساحة التخزين.', 'error');
    } finally {
      setDownloadingKey(null);
    }
  }, [toast]);

  const removeDownloadedAudio = useCallback(async (reciterId: string, surah: number) => {
    const key = `${reciterId}:${surah}`;
    await deleteAudioBlob(key);
    setSavedAudioKeys((prev) => prev.filter((k) => k !== key));
    toast('تم حذف التلاوة من التخزين المحلي.', 'info');
  }, [toast]);

  const navigate = useCallback((nextRoute: AppRoute, options?: AppContextValue['navParams']) => {
    setRoute(nextRoute);
    setNavParams(options ?? {});
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setUserData((prev) => ({
      ...prev,
      settings: {...prev.settings, ...patch},
    }));
  }, []);

  const setLastRead = useCallback((pos: LastReadPosition) => {
    setUserData((prev) => ({...prev, lastRead: pos}));
  }, []);

  const toggleBookmark = useCallback((item: Omit<BookmarkItem, 'addedAt'>) => {
    setUserData((prev) => {
      const exists = prev.bookmarks.some((b) => b.key === item.key);
      if (exists) {
        toast('تمت إزالة العلامة المرجعية.', 'info');
        return {...prev, bookmarks: prev.bookmarks.filter((b) => b.key !== item.key)};
      }
      toast('تم حفظ العلامة المرجعية.', 'success');
      return {...prev, bookmarks: [{...item, addedAt: Date.now()}, ...prev.bookmarks]};
    });
  }, [toast]);

  const toggleFavoriteAyah = useCallback((item: Omit<FavoriteAyah, 'addedAt'>) => {
    setUserData((prev) => {
      const exists = prev.favoriteAyahs.some((f) => f.key === item.key);
      if (exists) {
        toast('أُزيلت الآية من المفضلة.', 'info');
        return {...prev, favoriteAyahs: prev.favoriteAyahs.filter((f) => f.key !== item.key)};
      }
      toast('أُضيفت الآية إلى المفضلة.', 'success');
      return {...prev, favoriteAyahs: [{...item, addedAt: Date.now()}, ...prev.favoriteAyahs]};
    });
  }, [toast]);

  const toggleFavoriteSurah = useCallback((surahNum: number) => {
    setUserData((prev) => {
      const exists = prev.favoriteSurahs.includes(surahNum);
      toast(exists ? 'أُزيلت السورة من المفضلة.' : 'أُضيفت السورة إلى المفضلة.', exists ? 'info' : 'success');
      return {
        ...prev,
        favoriteSurahs: exists
          ? prev.favoriteSurahs.filter((n) => n !== surahNum)
          : [...prev.favoriteSurahs, surahNum],
      };
    });
  }, [toast]);

  const toggleFavoriteDhikr = useCallback((dhikrId: string) => {
    setUserData((prev) => {
      const exists = prev.favoriteAdhkar.includes(dhikrId);
      toast(exists ? 'أُزيل الذكر من المفضلة.' : 'أُضيف الذكر إلى المفضلة.', exists ? 'info' : 'success');
      return {
        ...prev,
        favoriteAdhkar: exists
          ? prev.favoriteAdhkar.filter((id) => id !== dhikrId)
          : [...prev.favoriteAdhkar, dhikrId],
      };
    });
  }, [toast]);

  const toggleFavoriteDua = useCallback((duaId: string) => {
    setUserData((prev) => {
      const exists = prev.favoriteDuas.includes(duaId);
      toast(exists ? 'أُزيل الدعاء من المفضلة.' : 'أُضيف الدعاء إلى المفضلة.', exists ? 'info' : 'success');
      return {
        ...prev,
        favoriteDuas: exists
          ? prev.favoriteDuas.filter((id) => id !== duaId)
          : [...prev.favoriteDuas, duaId],
      };
    });
  }, [toast]);

  const toggleFavoriteRecitation = useCallback((reciterId: string, surahNum: number) => {
    const key = `${reciterId}:${surahNum}`;
    setUserData((prev) => {
      const exists = prev.favoriteRecitations.includes(key);
      toast(exists ? 'أُزيلت التلاوة من المفضلة.' : 'أُضيفت التلاوة إلى المفضلة.', exists ? 'info' : 'success');
      return {
        ...prev,
        favoriteRecitations: exists
          ? prev.favoriteRecitations.filter((k) => k !== key)
          : [...prev.favoriteRecitations, key],
      };
    });
  }, [toast]);

  const incrementDhikrProgress = useCallback((dhikrId: string, maxRepeat: number) => {
    const today = getTodayKey();
    setUserData((prev) => {
      const dayMap = {...(prev.dailyDhikrProgress[today] ?? {})};
      const next = Math.min(maxRepeat, (dayMap[dhikrId] ?? 0) + 1);
      dayMap[dhikrId] = next;
      return {
        ...prev,
        dailyDhikrProgress: {...prev.dailyDhikrProgress, [today]: dayMap},
      };
    });
  }, []);

  const resetDhikrProgress = useCallback((dhikrId: string) => {
    const today = getTodayKey();
    setUserData((prev) => {
      const dayMap = {...(prev.dailyDhikrProgress[today] ?? {})};
      dayMap[dhikrId] = 0;
      return {
        ...prev,
        dailyDhikrProgress: {...prev.dailyDhikrProgress, [today]: dayMap},
      };
    });
  }, []);

  const setTasbihState = useCallback(
    (patch: Partial<Pick<UserDataState, 'tasbihCurrentPhraseId' | 'tasbihCurrentCount' | 'tasbihTarget'>>) => {
      setUserData((prev) => ({...prev, ...patch}));
    },
    []
  );

  const recordTasbihTap = useCallback((phraseId: string) => {
    const today = getTodayKey();
    setUserData((prev) => {
      const entry = prev.tasbihLog[today] ?? {date: today, counts: {}, total: 0};
      const counts = {...entry.counts, [phraseId]: (entry.counts[phraseId] ?? 0) + 1};
      return {
        ...prev,
        tasbihCurrentCount: prev.tasbihCurrentCount + 1,
        tasbihLog: {
          ...prev.tasbihLog,
          [today]: {date: today, counts, total: entry.total + 1},
        },
      };
    });
  }, []);

  const addCustomTasbihPhrase = useCallback((text: string, target: number) => {
    const clean = text.trim();
    if (!clean) return;
    const phrase: TasbihPhrase = {
      id: `custom_${Date.now()}`,
      text: clean,
      target: Math.max(1, Math.min(10000, target || 33)),
      custom: true,
    };
    setUserData((prev) => ({
      ...prev,
      tasbihCustomPhrases: [...prev.tasbihCustomPhrases, phrase],
      tasbihCurrentPhraseId: phrase.id,
      tasbihCurrentCount: 0,
      tasbihTarget: phrase.target,
    }));
    toast('تمت إضافة الذكر المخصص.', 'success');
  }, [toast]);

  const removeCustomTasbihPhrase = useCallback((id: string) => {
    setUserData((prev) => ({
      ...prev,
      tasbihCustomPhrases: prev.tasbihCustomPhrases.filter((p) => p.id !== id),
      tasbihCurrentPhraseId: prev.tasbihCurrentPhraseId === id ? 'subhanallah' : prev.tasbihCurrentPhraseId,
    }));
  }, []);

  const saveKhatma = useCallback((plan: KhatmaPlan | null) => {
    setUserData((prev) => ({...prev, activeKhatma: plan}));
  }, []);

  const completeKhatma = useCallback(() => {
    setUserData((prev) => {
      if (!prev.activeKhatma) return prev;
      const done: KhatmaPlan = {
        ...prev.activeKhatma,
        currentProgress: prev.activeKhatma.unit === 'pages' ? 604 : 30,
        completedAt: getTodayKey(),
        paused: false,
      };
      return {
        ...prev,
        activeKhatma: null,
        khatmaHistory: [done, ...prev.khatmaHistory],
      };
    });
    toast('تقبّل الله طاعتك! تمت الختمة وحُفظت في السجل.', 'success');
  }, [toast]);

  const updateReminder = useCallback((id: string, patch: Partial<ReminderItem>) => {
    setUserData((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? {...r, ...patch} : r)),
    }));
  }, []);

  const togglePrayerAlert = useCallback((prayerKey: string) => {
    setUserData((prev) => ({
      ...prev,
      prayerAlerts: {...prev.prayerAlerts, [prayerKey]: !prev.prayerAlerts[prayerKey]},
    }));
  }, []);

  const exportBackup = useCallback((): BackupPayload => {
    return {
      appName: 'عـلّـمـنـي الـقـرآن',
      exportedAt: new Date().toISOString(),
      version: 1,
      userData: userDataRef.current,
    };
  }, []);

  const importBackup = useCallback((payload: BackupPayload): boolean => {
    try {
      if (!payload || !payload.userData || typeof payload.userData !== 'object') {
        toast('ملف النسخة الاحتياطية غير صالح.', 'error');
        return false;
      }
      const def = createDefaultUserData();
      setUserData({
        ...def,
        ...payload.userData,
        settings: {...def.settings, ...(payload.userData.settings ?? {})},
      });
      toast('تمت استعادة النسخة الاحتياطية بنجاح.', 'success');
      return true;
    } catch {
      toast('تعذّرت قراءة ملف النسخة الاحتياطية.', 'error');
      return false;
    }
  }, [toast]);

  const resetAllUserData = useCallback(() => {
    setUserData(createDefaultUserData());
    toast('تمت إعادة ضبط البيانات المحلية.', 'info');
  }, [toast]);

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        navParams,
        userData,
        hydrated,
        quranData,
        quranLoading,
        quranError,
        ensureQuranLoaded,
        tafsirCache,
        loadTafsir,
        updateSettings,
        setLastRead,
        toggleBookmark,
        toggleFavoriteAyah,
        toggleFavoriteSurah,
        toggleFavoriteDhikr,
        toggleFavoriteDua,
        toggleFavoriteRecitation,
        incrementDhikrProgress,
        resetDhikrProgress,
        setTasbihState,
        recordTasbihTap,
        addCustomTasbihPhrase,
        removeCustomTasbihPhrase,
        saveKhatma,
        completeKhatma,
        updateReminder,
        togglePrayerAlert,
        exportBackup,
        importBackup,
        resetAllUserData,
        toast,
        toasts,
        dismissToast,
        audioState,
        savedAudioKeys,
        playSurahAudio,
        playAyahAudio,
        togglePlayPause,
        seekAudio,
        setVolume,
        setRepeatMode,
        stopAudio,
        downloadSurahAudio,
        removeDownloadedAudio,
        downloadingKey,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
