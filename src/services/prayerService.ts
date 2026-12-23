import {CalculationMethod, CalculationParameters, Coordinates, PrayerTimes, Qibla} from 'adhan';
import {PrayerMethodKey} from '../types/app';

export interface CalculatedPrayerItem {
  key: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  label: string;
  time: Date;
}

export interface PrayerScheduleResult {
  items: CalculatedPrayerItem[];
  nextPrayer: CalculatedPrayerItem | null;
  remainingMs: number;
  isTomorrowFajr: boolean;
}

function getParamsForMethod(method: PrayerMethodKey): CalculationParameters {
  switch (method) {
    case 'UmmAlQura':
      return CalculationMethod.UmmAlQura();
    case 'MuslimWorldLeague':
      return CalculationMethod.MuslimWorldLeague();
    case 'Egyptian':
      return CalculationMethod.Egyptian();
    case 'Karachi':
      return CalculationMethod.Karachi();
    case 'NorthAmerica':
      return CalculationMethod.NorthAmerica();
    case 'Kuwait':
      return CalculationMethod.Kuwait();
    case 'Qatar':
      return CalculationMethod.Qatar();
    case 'Dubai':
      return CalculationMethod.Dubai();
    default:
      return CalculationMethod.UmmAlQura();
  }
}

export function calculatePrayerSchedule(
  lat: number,
  lng: number,
  method: PrayerMethodKey,
  now: Date = new Date()
): PrayerScheduleResult {
  const coordinates = new Coordinates(lat, lng);
  const params = getParamsForMethod(method);
  const times = new PrayerTimes(coordinates, now, params);

  const items: CalculatedPrayerItem[] = [
    {key: 'fajr', label: 'الفجر', time: times.fajr},
    {key: 'sunrise', label: 'الشروق', time: times.sunrise},
    {key: 'dhuhr', label: 'الظهر', time: times.dhuhr},
    {key: 'asr', label: 'العصر', time: times.asr},
    {key: 'maghrib', label: 'المغرب', time: times.maghrib},
    {key: 'isha', label: 'العشاء', time: times.isha},
  ];

  // Find next mandatory prayer (skip sunrise for "next salah" calculation)
  const fardItems = items.filter((p) => p.key !== 'sunrise');
  const next = fardItems.find((p) => p.time.getTime() > now.getTime()) ?? null;

  if (next) {
    return {
      items,
      nextPrayer: next,
      remainingMs: Math.max(0, next.time.getTime() - now.getTime()),
      isTomorrowFajr: false,
    };
  }

  // Next prayer is tomorrow's Fajr
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);
  const tomorrowFajr: CalculatedPrayerItem = {
    key: 'fajr',
    label: 'الفجر',
    time: tomorrowTimes.fajr,
  };

  return {
    items,
    nextPrayer: tomorrowFajr,
    remainingMs: Math.max(0, tomorrowFajr.time.getTime() - now.getTime()),
    isTomorrowFajr: true,
  };
}

export function calculateQiblaAngle(lat: number, lng: number): number {
  const coordinates = new Coordinates(lat, lng);
  return Qibla(coordinates);
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const kaabaLat = (21.422487 * Math.PI) / 180;
  const kaabaLng = (39.826206 * Math.PI) / 180;
  const phi1 = (lat * Math.PI) / 180;
  const phi2 = kaabaLat;
  const dPhi = kaabaLat - phi1;
  const dLambda = kaabaLng - (lng * Math.PI) / 180;
  const a =
    Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) * Math.sin(dLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}
