import {
  AppSettings,
  CityLocation,
  PrayerMethodKey,
  ReciterInfo,
  ReminderItem,
  TasbihPhrase,
} from '../types/app';

export const APP_IDENTITY = {
  // Official literal Arabic name — do not abbreviate or alter.
  name: 'عـلّـمـنـي الـقـرآن',
  slogan: 'القرآن الكريم والأذكار والأدعية',
  tagline: 'اقرأ • تدبّر • اذكر الله',
  version: '1.0.0',
} as const;

export const GENERATED_ASSETS = {
  iconMark: '/src/assets/images/app_icon_mark_1798059378323.jpg',
  heroArch: '/src/assets/images/hero_islamic_arch_1798059381499.jpg',
  quranStill: '/src/assets/images/quran_desk_still_1798059380535.jpg',
} as const;

export interface ContactChannel {
  id: 'telegram' | 'x' | 'whatsapp_channel' | 'whatsapp_group';
  name: string;
  description: string;
  url: string;
  actionLabel: string;
}

// Exact verified contact links — never merge, modify, or shorten.
export const CONTACT_CHANNELS: ContactChannel[] = [
  {
    id: 'telegram',
    name: 'تيليجرام',
    description: 'راسلنا عبر تيليجرام.',
    url: 'https://t.me/HONS99',
    actionLabel: 'مراسلة عبر تيليجرام',
  },
  {
    id: 'x',
    name: 'منصة X',
    description: 'تابع حسابنا على منصة X.',
    url: 'https://x.com/Awad_Al_Madi',
    actionLabel: 'زيارة الحساب على X',
  },
  {
    id: 'whatsapp_channel',
    name: 'قناة واتساب',
    description: 'تابع قناتنا على واتساب للاطلاع على المنشورات والتحديثات.',
    url: 'https://whatsapp.com/channel/0029Vb9gcSxHwXbACvWo3E47',
    actionLabel: 'متابعة قناة واتساب',
  },
  {
    id: 'whatsapp_group',
    name: 'قروب واتساب',
    description: 'انضم إلى قروبنا على واتساب وشاركنا.',
    url: 'https://chat.whatsapp.com/BzYoIqzWg3ILdO0Ffm1Vnn?s=cl&p=a&iam=2',
    actionLabel: 'الانضمام إلى قروب واتساب',
  },
];

// All 7 reciters verified returning HTTP 200 with CORS enabled from Quran.com audio CDN
export const RECITERS: ReciterInfo[] = [
  {
    id: 'alafasy',
    name: 'مشاري راشد العفاسي',
    style: 'مرتل — حفص عن عاصم',
    baseUrl: 'https://download.quranicaudio.com/quran/mishaari_raashid_al_3afaasee/',
    sourceName: 'QuranicAudio (Quran.com)',
    ayahFolder: 'Alafasy_128kbps',
  },
  {
    id: 'husary',
    name: 'محمود خليل الحصري',
    style: 'مرتل — حفص عن عاصم',
    baseUrl: 'https://download.quranicaudio.com/quran/mahmood_khaleel_al-husaree/',
    sourceName: 'QuranicAudio (Quran.com)',
    ayahFolder: 'Husary_128kbps',
  },
  {
    id: 'sudais',
    name: 'عبد الرحمن السديس',
    style: 'مرتل — حفص عن عاصم',
    baseUrl: 'https://download.quranicaudio.com/quran/abdurrahmaan_as-sudays/',
    sourceName: 'QuranicAudio (Quran.com)',
  },
  {
    id: 'minshawi',
    name: 'محمد صديق المنشاوي',
    style: 'مرتل — حفص عن عاصم',
    baseUrl: 'https://download.quranicaudio.com/quran/muhammad_siddeeq_al-minshaawee/',
    sourceName: 'QuranicAudio (Quran.com)',
  },
  {
    id: 'shuraim',
    name: 'سعود الشريم',
    style: 'مرتل — حفص عن عاصم',
    baseUrl: 'https://download.quranicaudio.com/quran/sa3ood_al-shuraym/',
    sourceName: 'QuranicAudio (Quran.com)',
  },
  {
    id: 'muaiqly',
    name: 'ماهر المعيقلي',
    style: 'مرتل — حفص عن عاصم',
    baseUrl: 'https://download.quranicaudio.com/quran/maher_almu3aiqly/year1440/',
    sourceName: 'QuranicAudio (Quran.com)',
  },
  {
    id: 'abdulbasit',
    name: 'عبد الباسط عبد الصمد',
    style: 'مرتل — حفص عن عاصم',
    baseUrl: 'https://download.quranicaudio.com/quran/abdul_basit_murattal/',
    sourceName: 'QuranicAudio (Quran.com)',
  },
];

export const PRAYER_METHODS: {key: PrayerMethodKey; label: string; description: string}[] = [
  {key: 'UmmAlQura', label: 'أم القرى (مكة المكرمة)', description: 'الفجر 18.5° • العشاء 90 دقيقة بعد المغرب'},
  {key: 'MuslimWorldLeague', label: 'رابطة العالم الإسلامي', description: 'الفجر 18° • العشاء 17°'},
  {key: 'Egyptian', label: 'الهيئة المصرية العامة للمساحة', description: 'الفجر 19.5° • العشاء 17.5°'},
  {key: 'Karachi', label: 'جامعة العلوم الإسلامية بكراتشي', description: 'الفجر 18° • العشاء 18°'},
  {key: 'NorthAmerica', label: 'الجمعية الإسلامية بأمريكا الشمالية (ISNA)', description: 'الفجر 15° • العشاء 15°'},
  {key: 'Kuwait', label: 'الكويت', description: 'الفجر 18° • العشاء 17.5°'},
  {key: 'Qatar', label: 'قطر', description: 'الفجر 18° • العشاء 90 دقيقة بعد المغرب'},
  {key: 'Dubai', label: 'دبي', description: 'الفجر 18.2° • العشاء 18.2°'},
];

export const PRESET_CITIES: CityLocation[] = [
  {id: 'makkah', nameAr: 'مكة المكرمة', countryAr: 'السعودية', lat: 21.4225, lng: 39.8262},
  {id: 'madinah', nameAr: 'المدينة المنورة', countryAr: 'السعودية', lat: 24.4672, lng: 39.6111},
  {id: 'riyadh', nameAr: 'الرياض', countryAr: 'السعودية', lat: 24.7136, lng: 46.6753},
  {id: 'jeddah', nameAr: 'جدة', countryAr: 'السعودية', lat: 21.4858, lng: 39.1925},
  {id: 'dammam', nameAr: 'الدمام', countryAr: 'السعودية', lat: 26.4207, lng: 50.0888},
  {id: 'cairo', nameAr: 'القاهرة', countryAr: 'مصر', lat: 30.0444, lng: 31.2357},
  {id: 'alexandria', nameAr: 'الإسكندرية', countryAr: 'مصر', lat: 31.2001, lng: 29.9187},
  {id: 'dubai', nameAr: 'دبي', countryAr: 'الإمارات', lat: 25.2048, lng: 55.2708},
  {id: 'abudhabi', nameAr: 'أبو ظبي', countryAr: 'الإمارات', lat: 24.4539, lng: 54.3773},
  {id: 'kuwait', nameAr: 'مدينة الكويت', countryAr: 'الكويت', lat: 29.3759, lng: 47.9774},
  {id: 'doha', nameAr: 'الدوحة', countryAr: 'قطر', lat: 25.2854, lng: 51.531},
  {id: 'manama', nameAr: 'المنامة', countryAr: 'البحرين', lat: 26.2285, lng: 50.586},
  {id: 'muscat', nameAr: 'مسقط', countryAr: 'عُمان', lat: 23.588, lng: 58.3829},
  {id: 'amman', nameAr: 'عمّان', countryAr: 'الأردن', lat: 31.9454, lng: 35.9284},
  {id: 'jerusalem', nameAr: 'القدس', countryAr: 'فلسطين', lat: 31.7683, lng: 35.2137},
  {id: 'baghdad', nameAr: 'بغداد', countryAr: 'العراق', lat: 33.3152, lng: 44.3661},
  {id: 'damascus', nameAr: 'دمشق', countryAr: 'سوريا', lat: 33.5138, lng: 36.2765},
  {id: 'beirut', nameAr: 'بيروت', countryAr: 'لبنان', lat: 33.8938, lng: 35.5018},
  {id: 'sanaa', nameAr: 'صنعاء', countryAr: 'اليمن', lat: 15.3694, lng: 44.191},
  {id: 'khartoum', nameAr: 'الخرطوم', countryAr: 'السودان', lat: 15.5007, lng: 32.5599},
  {id: 'tripoli', nameAr: 'طرابلس', countryAr: 'ليبيا', lat: 32.8872, lng: 13.1913},
  {id: 'tunis', nameAr: 'تونس', countryAr: 'تونس', lat: 36.8065, lng: 10.1815},
  {id: 'algiers', nameAr: 'الجزائر', countryAr: 'الجزائر', lat: 36.7538, lng: 3.0588},
  {id: 'rabat', nameAr: 'الرباط', countryAr: 'المغرب', lat: 34.0209, lng: -6.8416},
  {id: 'istanbul', nameAr: 'إسطنبول', countryAr: 'تركيا', lat: 41.0082, lng: 28.9784},
  {id: 'london', nameAr: 'لندن', countryAr: 'المملكة المتحدة', lat: 51.5072, lng: -0.1276},
];

// Juz start positions (exact Madani Mushaf divisions)
export const JUZ_STARTS: {juz: number; name: string; surah: number; ayah: number; page: number}[] = [
  {juz: 1, name: 'الجزء الأول — آلم', surah: 1, ayah: 1, page: 1},
  {juz: 2, name: 'الجزء الثاني — سيقول', surah: 2, ayah: 142, page: 22},
  {juz: 3, name: 'الجزء الثالث — تلك الرسل', surah: 2, ayah: 253, page: 42},
  {juz: 4, name: 'الجزء الرابع — لن تنالوا', surah: 3, ayah: 93, page: 62},
  {juz: 5, name: 'الجزء الخامس — والمحصنات', surah: 4, ayah: 24, page: 82},
  {juz: 6, name: 'الجزء السادس — لا يحب الله', surah: 4, ayah: 148, page: 102},
  {juz: 7, name: 'الجزء السابع — وإذا سمعوا', surah: 5, ayah: 82, page: 121},
  {juz: 8, name: 'الجزء الثامن — ولو أننا', surah: 6, ayah: 111, page: 142},
  {juz: 9, name: 'الجزء التاسع — قال الملأ', surah: 7, ayah: 88, page: 162},
  {juz: 10, name: 'الجزء العاشر — واعلموا', surah: 8, ayah: 41, page: 182},
  {juz: 11, name: 'الجزء الحادي عشر — يعتذرون', surah: 9, ayah: 93, page: 201},
  {juz: 12, name: 'الجزء الثاني عشر — وما من دابة', surah: 11, ayah: 6, page: 222},
  {juz: 13, name: 'الجزء الثالث عشر — وما أبرئ', surah: 12, ayah: 53, page: 242},
  {juz: 14, name: 'الجزء الرابع عشر — ربما', surah: 15, ayah: 1, page: 262},
  {juz: 15, name: 'الجزء الخامس عشر — سبحان الذي', surah: 17, ayah: 1, page: 282},
  {juz: 16, name: 'الجزء السادس عشر — قال ألم', surah: 18, ayah: 75, page: 302},
  {juz: 17, name: 'الجزء السابع عشر — اقترب', surah: 21, ayah: 1, page: 322},
  {juz: 18, name: 'الجزء الثامن عشر — قد أفلح', surah: 23, ayah: 1, page: 342},
  {juz: 19, name: 'الجزء التاسع عشر — وقال الذين', surah: 25, ayah: 21, page: 362},
  {juz: 20, name: 'الجزء العشرون — أمن خلق', surah: 27, ayah: 56, page: 382},
  {juz: 21, name: 'الجزء الحادي والعشرون — اتل ما أوحي', surah: 29, ayah: 46, page: 402},
  {juz: 22, name: 'الجزء الثاني والعشرون — ومن يقنت', surah: 33, ayah: 31, page: 422},
  {juz: 23, name: 'الجزء الثالث والعشرون — وما لي', surah: 36, ayah: 28, page: 442},
  {juz: 24, name: 'الجزء الرابع والعشرون — فمن أظلم', surah: 39, ayah: 32, page: 462},
  {juz: 25, name: 'الجزء الخامس والعشرون — إليه يرد', surah: 41, ayah: 47, page: 482},
  {juz: 26, name: 'الجزء السادس والعشرون — حم', surah: 46, ayah: 1, page: 502},
  {juz: 27, name: 'الجزء السابع والعشرون — قال فما خطبكم', surah: 51, ayah: 31, page: 522},
  {juz: 28, name: 'الجزء الثامن والعشرون — قد سمع الله', surah: 58, ayah: 1, page: 542},
  {juz: 29, name: 'الجزء التاسع والعشرون — تبارك الذي', surah: 67, ayah: 1, page: 562},
  {juz: 30, name: 'الجزء الثلاثون — عم يتساءلون', surah: 78, ayah: 1, page: 582},
];

export const DEFAULT_TASBIH_PHRASES: TasbihPhrase[] = [
  {id: 'subhanallah', text: 'سُبْحَانَ اللَّهِ', target: 33, source: 'صحيح مسلم'},
  {id: 'alhamdulillah', text: 'الْحَمْدُ لِلَّهِ', target: 33, source: 'صحيح مسلم'},
  {id: 'allahuakbar', text: 'اللَّهُ أَكْبَرُ', target: 34, source: 'صحيح مسلم'},
  {id: 'istighfar', text: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', target: 100, source: 'صحيح البخاري'},
  {id: 'salawat', text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', target: 10, source: 'صحيح مسلم'},
  {id: 'tahlil', text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', target: 100, source: 'متفق عليه'},
  {id: 'subhanallah_wabihamdihi', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', target: 100, source: 'متفق عليه'},
  {id: 'hawqala', text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', target: 33, source: 'متفق عليه'},
];

export const DEFAULT_REMINDERS: ReminderItem[] = [
  {id: 'morning_adhkar', label: 'أذكار الصباح', description: 'تذكير يومي لقراءة أذكار الصباح', time: '06:30', enabled: false},
  {id: 'evening_adhkar', label: 'أذكار المساء', description: 'تذكير يومي لقراءة أذكار المساء', time: '16:30', enabled: false},
  {id: 'quran_reading', label: 'قراءة القرآن', description: 'موعد هادئ لتلاوة كتاب الله وتدبّره', time: '20:00', enabled: false},
  {id: 'daily_wird', label: 'الورد اليومي للختمة', description: 'متابعة وردك اليومي من ختمة القرآن', time: '21:00', enabled: false},
  {id: 'istighfar_reminder', label: 'الاستغفار والتسبيح', description: 'دقائق يومية للاستغفار وذكر الله', time: '13:30', enabled: false},
  {id: 'night_prayer', label: 'قيام الليل والوتر', description: 'تذكير بقيام الليل وصلاة الوتر', time: '03:00', enabled: false},
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  quranFontSize: 28,
  quranFontFamily: 'amiri-quran',
  showAyahNumbersInArabic: true,
  selectedReciterId: 'alafasy',
  audioVolume: 0.9,
  prayerMethod: 'UmmAlQura',
  selectedCity: null,
  quietHoursEnabled: true,
  quietHoursStart: '23:00',
  quietHoursEnd: '05:00',
  tasbihSound: false,
  tasbihVibrate: true,
};

export const INITIAL_VERSE_REFS: {surah: number; ayah: number}[] = [
  {surah: 2, ayah: 286},
  {surah: 94, ayah: 6},
  {surah: 13, ayah: 28},
  {surah: 39, ayah: 53},
  {surah: 2, ayah: 152},
  {surah: 3, ayah: 159},
  {surah: 65, ayah: 3},
  {surah: 29, ayah: 69},
  {surah: 16, ayah: 97},
  {surah: 14, ayah: 7},
];
