import {QuranDataset, TafsirDataset, TafsirSourceKey} from '../types/app';
import {cacheQuran, cacheTafsir, getCachedQuran, getCachedTafsir} from './db';

let memQuran: QuranDataset | null = null;
const memTafsir: Partial<Record<TafsirSourceKey, TafsirDataset>> = {};

export async function loadQuranDataset(forceRefresh = false): Promise<QuranDataset> {
  if (!forceRefresh && memQuran) return memQuran;

  if (!forceRefresh) {
    const cached = await getCachedQuran();
    if (cached && cached.surahs?.length === 114) {
      memQuran = cached;
      return cached;
    }
  }

  const res = await fetch('/data/quran-uthmani.json');
  if (!res.ok) {
    throw new Error('تعذّر تحميل نص القرآن الكريم. يرجى التحقق من الاتصال وإعادة المحاولة.');
  }
  const data = (await res.json()) as QuranDataset;
  if (!data?.surahs || data.surahs.length !== 114) {
    throw new Error('البيانات القرآنية المحمّلة غير مكتملة.');
  }
  memQuran = data;
  cacheQuran(data).catch(() => {});
  return data;
}

export async function loadTafsirDataset(
  source: TafsirSourceKey,
  forceRefresh = false
): Promise<TafsirDataset> {
  if (!forceRefresh && memTafsir[source]) {
    return memTafsir[source]!;
  }

  if (!forceRefresh) {
    const cached = await getCachedTafsir(source);
    if (cached && cached.surahs && Object.keys(cached.surahs).length === 114) {
      memTafsir[source] = cached;
      return cached;
    }
  }

  const url = source === 'muyassar' ? '/data/tafsir-muyassar.json' : '/data/tafsir-jalalayn.json';
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('تعذّر تحميل بيانات التفسير. يرجى التحقق من الاتصال وإعادة المحاولة.');
  }
  const data = (await res.json()) as TafsirDataset;
  if (!data?.surahs) {
    throw new Error('بيانات التفسير غير صالحة.');
  }
  memTafsir[source] = data;
  cacheTafsir(source, data).catch(() => {});
  return data;
}

export function getTafsirLabel(source: TafsirSourceKey): {
  title: string;
  author: string;
  publisher: string;
} {
  if (source === 'muyassar') {
    return {
      title: 'التفسير الميسر',
      author: 'نخبة من علماء التفسير',
      publisher: 'مجمع الملك فهد لطباعة المصحف الشريف',
    };
  }
  return {
    title: 'تفسير الجلالين',
    author: 'جلال الدين المحلي وجلال الدين السيوطي',
    publisher: 'عبر قاعدة بيانات AlQuran.cloud المعتمدة',
  };
}

// Note: Some surahs start with the Bismillah prepended to Ayah 1 in Tanzil Uthmani
// (except Surah 1 where it IS Ayah 1, and Surah 9 At-Tawbah which has no Bismillah).
export const BISMILLAH_DISPLAY = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

export function splitLeadingBismillah(surahNumber: number, ayahNumber: number, text: string): {
  displayText: string;
  hasSeparateBismillah: boolean;
} {
  if (surahNumber === 1 || surahNumber === 9 || ayahNumber !== 1) {
    return {displayText: text, hasSeparateBismillah: false};
  }
  if (text.startsWith(BISMILLAH_DISPLAY)) {
    const rest = text.slice(BISMILLAH_DISPLAY.length).trim();
    if (rest.length > 0) {
      return {displayText: rest, hasSeparateBismillah: true};
    }
  }
  return {displayText: text, hasSeparateBismillah: false};
}
