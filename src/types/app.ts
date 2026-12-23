export type AppRoute =
  | 'home'
  | 'quran'
  | 'tafsir'
  | 'adhkar'
  | 'duas'
  | 'tasbih'
  | 'audio'
  | 'prayers'
  | 'qibla'
  | 'khatma'
  | 'search'
  | 'favorites'
  | 'reminders'
  | 'contact'
  | 'settings';

export type QuranFontFamily = 'amiri-quran' | 'amiri' | 'naskh';

export type PrayerMethodKey =
  | 'UmmAlQura'
  | 'MuslimWorldLeague'
  | 'Egyptian'
  | 'Karachi'
  | 'NorthAmerica'
  | 'Kuwait'
  | 'Qatar'
  | 'Dubai';

export interface SurahMeta {
  n: number;
  name: string;
  en: string;
  t: 'Meccan' | 'Medinan';
  c: number;
  p: number;
  j: number;
  hq: number;
}

// [numberInSurah, text, juz, page, hizbQuarter, sajda(0|1)]
export type CompactAyahTuple = [number, string, number, number, number, number];

export interface CompactSurah {
  n: number;
  name: string;
  en: string;
  t: string;
  a: CompactAyahTuple[];
}

export interface QuranDataset {
  source: string;
  license: string;
  surahs: CompactSurah[];
}

export interface TafsirDataset {
  source: string;
  surahs: Record<string, string[]>;
}

export type TafsirSourceKey = 'muyassar' | 'jalalayn';

export interface LastReadPosition {
  surah: number;
  ayah: number;
  page: number;
  surahName: string;
  updatedAt: number;
}

export interface FavoriteAyah {
  key: string; // "surah:ayah"
  surah: number;
  ayah: number;
  surahName: string;
  text: string;
  addedAt: number;
}

export interface BookmarkItem {
  key: string; // "surah:ayah"
  surah: number;
  ayah: number;
  surahName: string;
  page: number;
  note?: string;
  addedAt: number;
}

export interface DhikrItem {
  id: string;
  category: DhikrCategoryKey;
  text: string;
  repeat: number;
  source: string;
  virtue?: string;
}

export type DhikrCategoryKey =
  | 'morning'
  | 'evening'
  | 'sleep'
  | 'waking'
  | 'after_prayer'
  | 'prayer'
  | 'home'
  | 'mosque'
  | 'food'
  | 'travel'
  | 'istighfar'
  | 'general';

export interface DuaItem {
  id: string;
  category: DuaCategoryKey;
  title: string;
  text: string;
  source: string;
  grade?: string;
  surahRef?: {surah: number; ayah: number};
}

export type DuaCategoryKey =
  | 'quran'
  | 'prophets'
  | 'prophetic'
  | 'rizq'
  | 'relief'
  | 'forgiveness'
  | 'healing'
  | 'parents'
  | 'travel'
  | 'night'
  | 'istikhara'
  | 'need';

export interface TasbihPhrase {
  id: string;
  text: string;
  target: number;
  source?: string;
  custom?: boolean;
}

export interface TasbihLogEntry {
  date: string; // YYYY-MM-DD
  counts: Record<string, number>;
  total: number;
}

export interface ReciterInfo {
  id: string;
  name: string;
  style: string;
  baseUrl: string;
  sourceName: string;
  ayahFolder?: string; // everyayah folder for ayah-level repeat if available
}

export interface ListeningHistoryItem {
  reciterId: string;
  reciterName: string;
  surah: number;
  surahName: string;
  currentTime: number;
  duration: number;
  updatedAt: number;
}

export interface CityLocation {
  id: string;
  nameAr: string;
  countryAr: string;
  lat: number;
  lng: number;
  isCustom?: boolean;
}

export interface KhatmaPlan {
  id: string;
  title: string;
  startDate: string; // YYYY-MM-DD
  targetDays: number;
  unit: 'pages' | 'juz';
  currentProgress: number; // pages (0..604) or juz (0..30)
  lastSurah?: number;
  lastPage?: number;
  paused: boolean;
  completedAt?: string;
}

export interface ReminderItem {
  id: string;
  label: string;
  description: string;
  time: string; // HH:mm
  enabled: boolean;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  quranFontSize: number; // px (22..46)
  quranFontFamily: QuranFontFamily;
  showAyahNumbersInArabic: boolean;
  selectedReciterId: string;
  audioVolume: number; // 0..1
  prayerMethod: PrayerMethodKey;
  selectedCity: CityLocation | null;
  quietHoursEnabled: boolean;
  quietHoursStart: string; // HH:mm
  quietHoursEnd: string; // HH:mm
  tasbihSound: boolean;
  tasbihVibrate: boolean;
}

export interface UserDataState {
  settings: AppSettings;
  lastRead: LastReadPosition | null;
  bookmarks: BookmarkItem[];
  favoriteAyahs: FavoriteAyah[];
  favoriteSurahs: number[];
  favoriteAdhkar: string[];
  favoriteDuas: string[];
  favoriteRecitations: string[]; // "reciterId:surah"
  listeningHistory: ListeningHistoryItem[];
  tasbihCurrentPhraseId: string;
  tasbihCurrentCount: number;
  tasbihTarget: number;
  tasbihCustomPhrases: TasbihPhrase[];
  tasbihLog: Record<string, TasbihLogEntry>;
  activeKhatma: KhatmaPlan | null;
  khatmaHistory: KhatmaPlan[];
  reminders: ReminderItem[];
  dailyDhikrProgress: Record<string, Record<string, number>>; // date -> dhikrId -> count
  prayerAlerts: Record<string, boolean>;
}

export interface BackupPayload {
  appName: string;
  exportedAt: string;
  version: number;
  userData: UserDataState;
}
