import React, {useEffect, useMemo, useState} from 'react';
import {Bell, BellOff, Clock, LocateFixed, MapPin} from 'lucide-react';
import {PRAYER_METHODS, PRESET_CITIES} from '../constants/brand';
import {useApp} from '../context/AppContext';
import {formatTimeArabic, getFormattedDates} from '../services/arabicUtils';
import {calculatePrayerSchedule, formatCountdown} from '../services/prayerService';
import {PrayerMethodKey} from '../types/app';

export const PrayersView: React.FC = () => {
  const {userData, updateSettings, togglePrayerAlert, toast} = useApp();
  const [now, setNow] = useState(() => new Date());
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [customLat, setCustomLat] = useState('');
  const [customLng, setCustomLng] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const city = userData.settings.selectedCity;
  const dates = useMemo(() => getFormattedDates(now), [now.toDateString()]);
  const methodMeta = PRAYER_METHODS.find((m) => m.key === userData.settings.prayerMethod);

  const schedule = useMemo(() => {
    if (!city) return null;
    return calculatePrayerSchedule(city.lat, city.lng, userData.settings.prayerMethod, now);
  }, [city, userData.settings.prayerMethod, now]);

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      setLocError('المتصفح لا يدعم خدمة تحديد الموقع الجغرافي.');
      return;
    }
    setLocLoading(true);
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateSettings({
          selectedCity: {
            id: 'gps',
            nameAr: 'موقعي الحالي (GPS)',
            countryAr: `${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            isCustom: true,
          },
        });
        setLocLoading(false);
        toast('تم تحديد موقعك وحساب المواقيت محلياً.', 'success');
      },
      (err) => {
        setLocLoading(false);
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? 'تم رفض إذن الموقع. يمكنك اختيار مدينتك يدوياً من القائمة أدناه.'
            : 'تعذّر الحصول على إحداثيات الموقع حالياً. اختر مدينتك يدوياً.'
        );
      },
      {enableHighAccuracy: true, timeout: 10000}
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
          مواقيت الصلاة
        </h1>
        <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
          حساب فلكي محلي دقيق يعمل دون إنترنت باستخدام مكتبة Adhan الموثوقة عند تحديد المدينة أو الإحداثيات.
        </p>
      </div>

      {/* Location & Method Selection */}
      <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-5">
            <label className="block text-xs text-[#6E7E77] dark:text-[#93A19B] mb-1">
              اختيار المدينة يدوياً
            </label>
            <select
              value={city?.id && !city.isCustom ? city.id : ''}
              onChange={(e) => {
                const found = PRESET_CITIES.find((c) => c.id === e.target.value);
                if (found) {
                  updateSettings({selectedCity: found});
                  setLocError(null);
                  toast(`تم اختيار ${found.nameAr}.`, 'success');
                }
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm"
            >
              <option value="">— اختر مدينتك —</option>
              {PRESET_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameAr} — {c.countryAr}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs text-[#6E7E77] dark:text-[#93A19B] mb-1">
              طريقة الحساب المعتمدة
            </label>
            <select
              value={userData.settings.prayerMethod}
              onChange={(e) => updateSettings({prayerMethod: e.target.value as PrayerMethodKey})}
              className="w-full min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm"
            >
              {PRAYER_METHODS.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3 flex items-end">
            <button
              type="button"
              disabled={locLoading}
              onClick={handleUseGPS}
              className="w-full min-h-[44px] rounded-xl bg-[#0E3B2E] hover:bg-[#14503E] text-white text-sm font-medium inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <LocateFixed className="w-4 h-4" />
              <span>{locLoading ? 'جارٍ التحديد...' : 'استخدام موقعي'}</span>
            </button>
          </div>
        </div>

        <p className="text-xs text-[#6E7E77] dark:text-[#93A19B]">
          نطلب إذن الموقع فقط عند ضغط زر «استخدام موقعي» لحساب المواقيت واتجاه القبلة محلياً على جهازك دون إرسال إحداثياتك لأي خادم.
        </p>

        {locError && (
          <div className="rounded-xl bg-[#7A271A]/10 border border-[#7A271A]/30 px-4 py-3 text-xs text-[#7A271A] dark:text-[#F4A698]">
            {locError}
          </div>
        )}

        {/* Optional Custom Coordinates */}
        <details className="text-xs text-[#4D5E57] dark:text-[#C5CEC9]">
          <summary className="cursor-pointer hover:text-[#0E3B2E] dark:hover:text-[#D1B06C] font-medium">
            إدخال إحداثيات جغرافية يدوياً (خط العرض وخط الطول)
          </summary>
          <form
            className="mt-3 flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const lat = parseFloat(customLat);
              const lng = parseFloat(customLng);
              if (Number.isNaN(lat) || Number.isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
                toast('يرجى إدخال إحداثيات صحيحة.', 'error');
                return;
              }
              updateSettings({
                selectedCity: {
                  id: 'custom',
                  nameAr: 'موقع مخصص',
                  countryAr: `${lat.toFixed(3)}, ${lng.toFixed(3)}`,
                  lat,
                  lng,
                  isCustom: true,
                },
              });
              toast('تم حفظ الإحداثيات وحساب المواقيت.', 'success');
            }}
          >
            <input
              type="text"
              value={customLat}
              onChange={(e) => setCustomLat(e.target.value)}
              placeholder="خط العرض (مثال: 21.4225)"
              className="min-h-[40px] rounded-lg bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-xs tabular-nums"
              dir="ltr"
            />
            <input
              type="text"
              value={customLng}
              onChange={(e) => setCustomLng(e.target.value)}
              placeholder="خط الطول (مثال: 39.8262)"
              className="min-h-[40px] rounded-lg bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-xs tabular-nums"
              dir="ltr"
            />
            <button
              type="submit"
              className="min-h-[40px] px-4 rounded-lg bg-[#0E3B2E] text-white font-bold"
            >
              تطبيق
            </button>
          </form>
        </details>
      </section>

      {/* No Location Empty State (strictly zero fake prayer times) */}
      {!city || !schedule ? (
        <div className="rounded-3xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-10 text-center space-y-3">
          <MapPin className="w-8 h-8 mx-auto text-[#B8924A]" />
          <h2 className="text-lg font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
            لم يتم تحديد موقعك بعد
          </h2>
          <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9] max-w-md mx-auto">
            حرصاً على الدقة وعدم عرض مواقيت وهمية، يرجى اختيار مدينتك من القائمة أعلاه أو السماح بتحديد الموقع الجغرافي.
          </p>
        </div>
      ) : (
        <>
          {/* Next Prayer Banner */}
          {schedule.nextPrayer && (
            <section className="rounded-3xl bg-[#0E3B2E] dark:bg-[#13201C] border border-[#C5A059]/40 text-[#FAF8F3] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="text-xs text-[#E9DEC7]">
                  {city.nameAr} · {dates.hijri ?? dates.gregorian}
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold">
                  الصلاة القادمة: {schedule.nextPrayer.label}
                  {schedule.isTomorrowFajr ? ' (غداً)' : ''}
                </h2>
                <div className="text-sm text-[#D1B06C]">
                  موعد الأذان: {formatTimeArabic(schedule.nextPrayer.time)}
                </div>
              </div>
              <div className="text-right sm:text-left">
                <div className="text-xs text-[#E9DEC7]/80">الوقت المتبقي</div>
                <div className="text-4xl sm:text-5xl font-bold tabular-nums tracking-tight" dir="ltr">
                  {formatCountdown(schedule.remainingMs)}
                </div>
              </div>
            </section>
          )}

          {/* All 6 Times Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {schedule.items.map((item) => {
              const isNext =
                schedule.nextPrayer?.key === item.key && !schedule.isTomorrowFajr;
              const alertEnabled = Boolean(userData.prayerAlerts[item.key]);
              return (
                <div
                  key={item.key}
                  className={`rounded-2xl p-5 border flex items-center justify-between gap-3 ${
                    isNext
                      ? 'bg-[#F5EFE0]/80 dark:bg-[#1B2F28] border-[#B8924A]'
                      : 'bg-white dark:bg-[#13201C] border-[#E5E0D5] dark:border-[#233831]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        isNext
                          ? 'bg-[#0E3B2E] text-white'
                          : 'bg-[#0E3B2E]/8 dark:bg-[#1B644E]/25 text-[#0E3B2E] dark:text-[#D1B06C]'
                      }`}
                    >
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-base text-[#1A2421] dark:text-[#F3EFE6]">
                        {item.label}
                        {isNext && (
                          <span className="text-xs font-normal text-[#8A6A2E] dark:text-[#D1B06C] mr-2">
                            القادمة
                          </span>
                        )}
                      </div>
                      <div className="text-sm tabular-nums text-[#4D5E57] dark:text-[#C5CEC9]">
                        {formatTimeArabic(item.time)}
                      </div>
                    </div>
                  </div>
                  {item.key !== 'sunrise' && (
                    <button
                      type="button"
                      onClick={() => togglePrayerAlert(item.key)}
                      aria-label={alertEnabled ? `إيقاف تنبيه ${item.label}` : `تفعيل تنبيه ${item.label}`}
                      className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center border transition-colors ${
                        alertEnabled
                          ? 'border-[#B8924A] bg-[#B8924A]/15 text-[#8A6A2E] dark:text-[#D1B06C]'
                          : 'border-[#E5E0D5] dark:border-[#233831] text-[#6E7E77]'
                      }`}
                    >
                      {alertEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-xs text-[#6E7E77] dark:text-[#93A19B] rounded-xl bg-[#F2EFE7]/70 dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] px-4 py-3">
            <strong>طريقة الحساب:</strong> {methodMeta?.label} ({methodMeta?.description}). مصدر الحساب: الحساب الفلكي المحلي عبر مكتبة Adhan دون اتصال. الإحداثيات المستخدمة: ({city.lat.toFixed(4)}° , {city.lng.toFixed(4)}°). قد تختلف المواقيت دقيقة أو دقيقتين عن تقويم المسجد المحلي.
          </p>
        </>
      )}
    </div>
  );
};
