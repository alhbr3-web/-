import React, {useEffect, useRef, useState} from 'react';
import {
  Check,
  Database,
  Download,
  HardDrive,
  Moon,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import {ContactSection} from '../components/ContactSection';
import {IslamicDivider} from '../components/GeometricAccent';
import {PWAInstallButton} from '../components/PWAInstallButton';
import {APP_IDENTITY, PRAYER_METHODS, PRESET_CITIES, RECITERS} from '../constants/brand';
import {useApp} from '../context/AppContext';
import {
  clearAllAudio,
  formatBytes,
  getQuranCacheStatus,
  getStorageEstimate,
  removeCachedTafsir,
} from '../services/db';
import {BackupPayload, PrayerMethodKey, QuranFontFamily} from '../types/app';

export const SettingsView: React.FC = () => {
  const {
    userData,
    updateSettings,
    exportBackup,
    importBackup,
    resetAllUserData,
    loadTafsir,
    ensureQuranLoaded,
    navigate,
    toast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [storageInfo, setStorageInfo] = useState({usageBytes: 0, quotaBytes: 0, audioCount: 0});
  const [cacheStatus, setCacheStatus] = useState({quranCached: false, muyassarCached: false, jalalaynCached: false});
  const [confirmReset, setConfirmReset] = useState(false);

  const refreshStorage = async () => {
    const [est, cs] = await Promise.all([getStorageEstimate(), getQuranCacheStatus()]);
    setStorageInfo(est);
    setCacheStatus(cs);
  };

  useEffect(() => {
    refreshStorage().catch(() => {});
  }, []);

  const handleExport = () => {
    const payload = exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alimni-alquran-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('تم تصدير النسخة الاحتياطية بنجاح.', 'success');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BackupPayload;
        importBackup(parsed);
      } catch {
        toast('ملف النسخة الاحتياطية غير صالح.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
            الإعدادات
          </h1>
          <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
            {APP_IDENTITY.name} — {APP_IDENTITY.slogan}
          </p>
        </div>
        <PWAInstallButton variant="solid" />
      </div>

      {/* Appearance & Typography */}
      <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-5">
        <h2 className="font-bold text-lg text-[#0E3B2E] dark:text-[#F3EFE6]">المظهر وخط المصحف</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs text-[#6E7E77] dark:text-[#93A19B] block">السمة</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateSettings({theme: 'light'})}
                className={`min-h-[44px] rounded-xl border inline-flex items-center justify-center gap-2 text-sm font-medium ${
                  userData.settings.theme === 'light'
                    ? 'bg-[#0E3B2E] text-white border-[#0E3B2E]'
                    : 'border-[#E5E0D5] dark:border-[#233831]'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>فاتح</span>
              </button>
              <button
                type="button"
                onClick={() => updateSettings({theme: 'dark'})}
                className={`min-h-[44px] rounded-xl border inline-flex items-center justify-center gap-2 text-sm font-medium ${
                  userData.settings.theme === 'dark'
                    ? 'bg-[#1B644E] text-white border-[#1B644E]'
                    : 'border-[#E5E0D5] dark:border-[#233831]'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>داكن</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-[#6E7E77] dark:text-[#93A19B] block">
              حجم خط القرآن ({userData.settings.quranFontSize}px)
            </label>
            <input
              type="range"
              min={20}
              max={46}
              value={userData.settings.quranFontSize}
              onChange={(e) => updateSettings({quranFontSize: Number(e.target.value)})}
              className="w-full accent-[#0E3B2E] dark:accent-[#C5A059] mt-2"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs text-[#6E7E77] dark:text-[#93A19B] block">نوع الخط العربي للقرآن</label>
            <select
              value={userData.settings.quranFontFamily}
              onChange={(e) => updateSettings({quranFontFamily: e.target.value as QuranFontFamily})}
              className="w-full min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm"
            >
              <option value="amiri-quran">Amiri Quran (رسم المصحف)</option>
              <option value="amiri">Amiri (خط أميري الكلاسيكي)</option>
              <option value="naskh">Noto Naskh Arabic (خط النسخ)</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="w-full min-h-[44px] rounded-xl border border-[#E5E0D5] dark:border-[#233831] px-4 flex items-center justify-between cursor-pointer text-sm">
              <span>أرقام الآيات الهندية (١٢٣)</span>
              <input
                type="checkbox"
                checked={userData.settings.showAyahNumbersInArabic}
                onChange={(e) => updateSettings({showAyahNumbersInArabic: e.target.checked})}
                className="w-4 h-4 accent-[#0E3B2E]"
              />
            </label>
          </div>
        </div>

        <p
          className={`p-4 rounded-xl bg-[#FFFDF8] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] text-center ${
            userData.settings.quranFontFamily === 'amiri-quran'
              ? 'font-quran-amiri'
              : userData.settings.quranFontFamily === 'amiri'
                ? 'font-quran-classic'
                : 'font-quran-naskh'
          }`}
          style={{fontSize: `${userData.settings.quranFontSize}px`}}
        >
          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </p>
      </section>

      {/* Prayer, Audio & Reminders */}
      <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-4">
        <h2 className="font-bold text-lg text-[#0E3B2E] dark:text-[#F3EFE6]">مواقيت الصلاة والصوت</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-[#6E7E77] dark:text-[#93A19B] block mb-1">المدينة الافتراضية</label>
            <select
              value={userData.settings.selectedCity?.id ?? ''}
              onChange={(e) => {
                const found = PRESET_CITIES.find((c) => c.id === e.target.value);
                if (found) updateSettings({selectedCity: found});
              }}
              className="w-full min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm"
            >
              <option value="">غير محددة</option>
              {PRESET_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameAr}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-[#6E7E77] dark:text-[#93A19B] block mb-1">طريقة الحساب</label>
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
          <div>
            <label className="text-xs text-[#6E7E77] dark:text-[#93A19B] block mb-1">القارئ المفضّل</label>
            <select
              value={userData.settings.selectedReciterId}
              onChange={(e) => updateSettings({selectedReciterId: e.target.value})}
              className="w-full min-h-[44px] rounded-xl bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-3 text-sm"
            >
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('reminders')}
          className="text-sm font-bold text-[#0E3B2E] dark:text-[#D1B06C] hover:underline"
        >
          إدارة التنبيهات اليومية وأوقات الهدوء ←
        </button>
      </section>

      {/* Offline Downloads & Storage Management */}
      <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-[#B8924A]" />
            <h2 className="font-bold text-lg text-[#0E3B2E] dark:text-[#F3EFE6]">
              إدارة التنزيلات والتخزين دون إنترنت
            </h2>
          </div>
          <span className="text-xs text-[#6E7E77] dark:text-[#93A19B] tabular-nums">
            المستخدم: {formatBytes(storageInfo.usageBytes)}
          </span>
        </div>

        <div className="divide-y divide-[#E5E0D5] dark:divide-[#233831] text-sm">
          <div className="py-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold">نص القرآن الكريم (114 سورة — Tanzil)</div>
              <div className="text-xs text-[#6E7E77]">حجم تقريبي: 1.5 م.ب</div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await ensureQuranLoaded(true);
                toast('تم حفظ نص القرآن محلياً.', 'success');
                refreshStorage().catch(() => {});
              }}
              className="min-h-[38px] px-3.5 rounded-xl border border-[#E5E0D5] dark:border-[#233831] text-xs font-bold inline-flex items-center gap-1.5"
            >
              {cacheStatus.quranCached ? <Check className="w-4 h-4 text-[#0E3B2E] dark:text-[#7FD1B5]" /> : <Download className="w-4 h-4" />}
              <span>{cacheStatus.quranCached ? 'محفوظ' : 'حفظ الآن'}</span>
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold">التفسير الميسر</div>
              <div className="text-xs text-[#6E7E77]">حجم تقريبي: 2.4 م.ب</div>
            </div>
            <div className="flex items-center gap-2">
              {cacheStatus.muyassarCached && (
                <button
                  type="button"
                  onClick={async () => {
                    await removeCachedTafsir('muyassar');
                    toast('تم حذف التفسير الميسر من الذاكرة المحلية.', 'info');
                    refreshStorage().catch(() => {});
                  }}
                  className="text-xs text-[#7A271A] px-2"
                >
                  حذف
                </button>
              )}
              <button
                type="button"
                onClick={async () => {
                  await loadTafsir('muyassar', true);
                  toast('تم حفظ التفسير الميسر دون إنترنت.', 'success');
                  refreshStorage().catch(() => {});
                }}
                className="min-h-[38px] px-3.5 rounded-xl border border-[#E5E0D5] dark:border-[#233831] text-xs font-bold"
              >
                {cacheStatus.muyassarCached ? 'تحديث' : 'تنزيل'}
              </button>
            </div>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold">تفسير الجلالين</div>
              <div className="text-xs text-[#6E7E77]">حجم تقريبي: 1.9 م.ب</div>
            </div>
            <div className="flex items-center gap-2">
              {cacheStatus.jalalaynCached && (
                <button
                  type="button"
                  onClick={async () => {
                    await removeCachedTafsir('jalalayn');
                    toast('تم حذف تفسير الجلالين من الذاكرة المحلية.', 'info');
                    refreshStorage().catch(() => {});
                  }}
                  className="text-xs text-[#7A271A] px-2"
                >
                  حذف
                </button>
              )}
              <button
                type="button"
                onClick={async () => {
                  await loadTafsir('jalalayn', true);
                  toast('تم حفظ تفسير الجلالين دون إنترنت.', 'success');
                  refreshStorage().catch(() => {});
                }}
                className="min-h-[38px] px-3.5 rounded-xl border border-[#E5E0D5] dark:border-[#233831] text-xs font-bold"
              >
                {cacheStatus.jalalaynCached ? 'تحديث' : 'تنزيل'}
              </button>
            </div>
          </div>

          <div className="py-3 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold">التلاوات الصوتية المنزّلة</div>
              <div className="text-xs text-[#6E7E77] tabular-nums">
                عدد الملفات المحفوظة: {storageInfo.audioCount}
              </div>
            </div>
            <button
              type="button"
              disabled={storageInfo.audioCount === 0}
              onClick={async () => {
                await clearAllAudio();
                toast('تم حذف جميع الملفات الصوتية المنزّلة.', 'info');
                refreshStorage().catch(() => {});
              }}
              className="min-h-[38px] px-3.5 rounded-xl border border-[#7A271A]/40 text-xs font-bold text-[#7A271A] dark:text-[#F4A698] disabled:opacity-40"
            >
              مسح الصوتيات
            </button>
          </div>
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-[#B8924A]" />
          <h2 className="font-bold text-lg text-[#0E3B2E] dark:text-[#F3EFE6]">النسخ الاحتياطي والاستعادة</h2>
        </div>
        <p className="text-xs text-[#6E7E77] dark:text-[#93A19B]">
          يمكنك تصدير جميع إعداداتك وعلاماتك المرجعية ومفضلتك وسجل التسبيح والختمات كملف JSON وحفظه بأمان، أو استعادته لاحقاً على أي جهاز.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[44px] px-5 rounded-xl bg-[#0E3B2E] text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>تصدير نسخة احتياطية</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[44px] px-5 rounded-xl border border-[#E5E0D5] dark:border-[#233831] text-sm font-medium inline-flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>استعادة نسخة احتياطية</span>
          </button>
          <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[44px] px-4 rounded-xl border border-[#7A271A]/40 text-xs font-bold text-[#7A271A] dark:text-[#F4A698] inline-flex items-center gap-1.5 mr-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>إعادة ضبط البيانات</span>
          </button>
        </div>
      </section>

      {/* Privacy Policy & About */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-2.5 text-sm">
          <div className="flex items-center gap-2 text-[#0E3B2E] dark:text-[#F3EFE6] font-bold">
            <ShieldCheck className="w-5 h-5 text-[#B8924A]" />
            <h2>سياسة الخصوصية</h2>
          </div>
          <ul className="space-y-1.5 text-xs text-[#4D5E57] dark:text-[#C5CEC9] list-disc list-inside leading-relaxed">
            <li>لا يتطلب التطبيق إنشاء حساب أو تسجيل دخول.</li>
            <li>جميع المفضلات والعلامات وسجلات القراءة والتسبيح تُحفظ محلياً على جهازك فقط.</li>
            <li>لا نجمع بيانات شخصية ولا نرسل إحداثيات موقعك لأي خادم خارجي.</li>
            <li>تُطلب أذونات الموقع والإشعارات عند الحاجة فقط وبإرادتك الكاملة.</li>
          </ul>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-2.5 text-sm">
          <h2 className="font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">معلومات التطبيق والمصادر</h2>
          <p className="text-xs text-[#4D5E57] dark:text-[#C5CEC9] leading-relaxed">
            <strong>{APP_IDENTITY.name}</strong> — {APP_IDENTITY.slogan} ({APP_IDENTITY.tagline}).<br />
            النص القرآني العثماني: مشروع Tanzil (tanzil.net) — غير معدّل.<br />
            التفسير: التفسير الميسر (مجمع الملك فهد) وتفسير الجلالين عبر AlQuran.cloud.<br />
            التلاوات: QuranicAudio (Quran.com).<br />
            مواقيت الصلاة والقبلة: حساب فلكي محلي عبر مكتبة Adhan.<br />
            التطبيق مبني كـ PWA حقيقي قابل للتثبيت ومهيأ للتحويل إلى Android APK عبر Capacitor (ملف capacitor.config.ts متاح).
          </p>
        </div>
      </section>

      <IslamicDivider />

      <ContactSection />

      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">إعادة ضبط البيانات المحلية</h3>
            <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
              سيؤدي هذا إلى مسح جميع الإعدادات والمفضلة والسجلات المحلية. ننصح بتصدير نسخة احتياطية أولاً.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  resetAllUserData();
                  setConfirmReset(false);
                }}
                className="flex-1 min-h-[42px] rounded-xl bg-[#7A271A] text-white text-sm font-bold"
              >
                تأكيد المسح
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 min-h-[42px] rounded-xl border border-[#E5E0D5] dark:border-[#233831] text-sm font-medium"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
