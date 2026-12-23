import React, {useEffect, useMemo, useState} from 'react';
import {AlertCircle, Compass, LocateFixed, MapPin} from 'lucide-react';
import {useApp} from '../context/AppContext';
import {calculateDistanceToKaabaKm, calculateQiblaAngle} from '../services/prayerService';

export const QiblaView: React.FC = () => {
  const {userData, updateSettings, navigate, toast} = useApp();
  const city = userData.settings.selectedCity;

  const [heading, setHeading] = useState<number | null>(null);
  const [sensorStatus, setSensorStatus] = useState<'idle' | 'active' | 'unsupported' | 'denied'>('idle');
  const [locLoading, setLocLoading] = useState(false);

  const qiblaAngle = useMemo(() => {
    if (!city) return null;
    return calculateQiblaAngle(city.lat, city.lng);
  }, [city]);

  const distanceKm = useMemo(() => {
    if (!city) return null;
    return calculateDistanceToKaabaKm(city.lat, city.lng);
  }, [city]);

  useEffect(() => {
    return () => {
      // cleanup listener if attached
    };
  }, []);

  const handleEnableCompass = async () => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      setSensorStatus('unsupported');
      return;
    }

    const DOE = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof DOE.requestPermission === 'function') {
      try {
        const res = await DOE.requestPermission();
        if (res !== 'granted') {
          setSensorStatus('denied');
          return;
        }
      } catch {
        setSensorStatus('denied');
        return;
      }
    }

    const listener = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as unknown as {webkitCompassHeading?: number}).webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        setHeading(webkitHeading);
        setSensorStatus('active');
      } else if (typeof e.alpha === 'number') {
        setHeading((360 - e.alpha) % 360);
        setSensorStatus('active');
      }
    };

    window.addEventListener('deviceorientation', listener, true);
    window.setTimeout(() => {
      setSensorStatus((prev) => (prev === 'idle' ? 'unsupported' : prev));
    }, 2200);
  };

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      toast('المتصفح لا يدعم تحديد الموقع الجغرافي.', 'error');
      return;
    }
    setLocLoading(true);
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
        toast('تم تحديد الموقع وحساب زاوية القبلة.', 'success');
      },
      () => {
        setLocLoading(false);
        toast('تعذّر الوصول للموقع. يمكنك اختيار مدينتك من صفحة مواقيت الصلاة.', 'error');
      }
    );
  };

  // Relative rotation when live compass heading is available vs fixed north reference
  const arrowRotation = qiblaAngle !== null ? (heading !== null ? qiblaAngle - heading : qiblaAngle) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
          اتجاه القبلة
        </h1>
        <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
          حساب رياضي دقيق لزاوية القبلة نحو الكعبة المشرفة (21.4225° N, 39.8262° E) من إحداثيات موقعك.
        </p>
      </div>

      {!city || qiblaAngle === null ? (
        <div className="rounded-3xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-10 text-center space-y-4">
          <MapPin className="w-8 h-8 mx-auto text-[#B8924A]" />
          <h2 className="text-lg font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
            نحتاج موقعك لحساب اتجاه القبلة
          </h2>
          <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9] max-w-md mx-auto">
            لتفادي إعطاء اتجاه مضلل، يرجى السماح بالوصول للموقع الجغرافي أو اختيار مدينتك يدوياً من صفحة مواقيت الصلاة.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              disabled={locLoading}
              onClick={handleRequestLocation}
              className="min-h-[44px] rounded-xl bg-[#0E3B2E] text-white text-sm font-bold px-5 inline-flex items-center gap-2"
            >
              <LocateFixed className="w-4 h-4" />
              <span>{locLoading ? 'جارٍ التحديد...' : 'تحديد موقعي'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('prayers')}
              className="min-h-[44px] rounded-xl border border-[#E5E0D5] dark:border-[#233831] text-sm font-medium px-5"
            >
              اختيار مدينة يدوياً
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Compass Visual */}
          <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-8 flex flex-col items-center gap-6">
            <div className="relative w-72 h-72 sm:w-80 sm:h-80">
              <svg viewBox="0 0 280 280" className="w-full h-full">
                {/* Outer Ring */}
                <circle
                  cx="140"
                  cy="140"
                  r="128"
                  fill="none"
                  className="stroke-[#E5E0D5] dark:stroke-[#233831]"
                  strokeWidth="2"
                />
                <circle
                  cx="140"
                  cy="140"
                  r="112"
                  fill="none"
                  className="stroke-[#B8924A]/50"
                  strokeWidth="1.5"
                  strokeDasharray="4 6"
                />
                {/* Cardinal Labels */}
                <text x="140" y="28" textAnchor="middle" className="fill-[#0E3B2E] dark:fill-[#F3EFE6] text-xs font-bold">
                  ش (0°)
                </text>
                <text x="140" y="264" textAnchor="middle" className="fill-[#6E7E77] text-xs">
                  ج (180°)
                </text>
                <text x="256" y="144" textAnchor="middle" className="fill-[#6E7E77] text-xs">
                  ق
                </text>
                <text x="24" y="144" textAnchor="middle" className="fill-[#6E7E77] text-xs">
                  غ
                </text>

                {/* Rotating Qibla Pointer */}
                <g
                  transform={`rotate(${arrowRotation} 140 140)`}
                  style={{transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)'}}
                >
                  <line
                    x1="140"
                    y1="140"
                    x2="140"
                    y2="46"
                    className="stroke-[#0E3B2E] dark:stroke-[#C5A059]"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <polygon points="140,32 129,56 151,56" className="fill-[#0E3B2E] dark:fill-[#C5A059]" />
                  <circle cx="140" cy="140" r="9" className="fill-[#B8924A]" />
                </g>
              </svg>
            </div>

            <div className="text-center space-y-1">
              <div className="text-4xl font-bold tabular-nums text-[#0E3B2E] dark:text-[#D1B06C]" dir="ltr">
                {qiblaAngle.toFixed(1)}°
              </div>
              <div className="text-xs text-[#6E7E77] dark:text-[#93A19B]">
                من الشمال الحقيقي باتجاه عقارب الساعة · {city.nameAr}
              </div>
              {distanceKm !== null && (
                <div className="text-xs text-[#4D5E57] dark:text-[#C5CEC9] tabular-nums">
                  المسافة التقريبية إلى الكعبة المشرفة: {distanceKm.toLocaleString('ar-EG')} كم
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleEnableCompass}
              className="min-h-[44px] px-5 rounded-xl bg-[#0E3B2E] text-white text-sm font-bold inline-flex items-center gap-2"
            >
              <Compass className="w-4 h-4" />
              <span>
                {sensorStatus === 'active' ? 'البوصلة الحية مفعّلة' : 'تفعيل مستشعر البوصلة الحية'}
              </span>
            </button>
          </section>

          {/* Sensor Status & Calibration Instructions */}
          <div className="lg:col-span-5 space-y-4">
            <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-3">
              <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">حالة مستشعر البوصلة</h2>
              {sensorStatus === 'active' && heading !== null ? (
                <p className="text-sm text-[#0E3B2E] dark:text-[#7FD1B5] tabular-nums">
                  المستشعر يعمل. اتجاه الجهاز الحالي: {heading.toFixed(0)}° من الشمال.
                </p>
              ) : sensorStatus === 'unsupported' ? (
                <div className="flex items-start gap-2.5 text-xs text-[#8A6A2E] dark:text-[#E5C989] bg-[#B8924A]/10 rounded-xl p-3.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    مستشعر البوصلة غير متوفر في هذا الجهاز أو المتصفح. يعرض السهم زاوية القبلة الثابتة ({qiblaAngle.toFixed(1)}°) نسبةً إلى الشمال الجغرافي في الأعلى.
                  </span>
                </div>
              ) : sensorStatus === 'denied' ? (
                <div className="flex items-start gap-2.5 text-xs text-[#7A271A] dark:text-[#F4A698] bg-[#7A271A]/10 rounded-xl p-3.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>تم رفض إذن مستشعر الاتجاه. يعرض السهم الزاوية الثابتة نسبةً إلى الشمال.</span>
                </div>
              ) : (
                <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
                  يعرض السهم حالياً زاوية القبلة نسبةً إلى الشمال الجغرافي ({qiblaAngle.toFixed(1)}°). على الهواتف المزوّدة بمستشعر مغناطيسي، اضغط «تفعيل مستشعر البوصلة الحية».
                </p>
              )}
            </section>

            <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-2.5 text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
              <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">تعليمات المعايرة والدقة</h2>
              <ul className="space-y-2 list-disc list-inside text-xs leading-relaxed">
                <li>أمسك الهاتف بشكل أفقي مستوٍ بعيداً عن الأجهزة الكهربائية والمعادن والمغناطيس.</li>
                <li>لمعايرة البوصلة على الهاتف، حرّك الجهاز في الهواء على شكل رقم (8) عدة مرات.</li>
                <li>عند ضعف دقة المستشعر، اعتمد على الزاوية المحسوبة من الشمال الجغرافي ومعالم مدينتك.</li>
              </ul>
            </section>
          </div>
        </div>
      )}
    </div>
  );
};
