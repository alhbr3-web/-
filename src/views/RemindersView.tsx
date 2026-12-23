import React, {useState} from 'react';
import {AlertCircle, Bell, BellOff, Moon} from 'lucide-react';
import {useApp} from '../context/AppContext';

export const RemindersView: React.FC = () => {
  const {userData, updateReminder, updateSettings, toast} = useApp();
  const [perm, setPerm] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPerm('unsupported');
      toast('المتصفح الحالي لا يدعم إشعارات النظام.', 'error');
      return;
    }
    try {
      const res = await Notification.requestPermission();
      setPerm(res);
      toast(
        res === 'granted' ? 'تم تفعيل إذن الإشعارات المحلية.' : 'تم رفض إذن الإشعارات.',
        res === 'granted' ? 'success' : 'info'
      );
    } catch {
      toast('تعذّر طلب إذن الإشعارات.', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
          التنبيهات اليومية
        </h1>
        <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
          تذكيرات محلية بالكامل دون الحاجة إلى خادم خارجي مع احترام أوقات الهدوء.
        </p>
      </div>

      {/* Browser Permission Card */}
      <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-bold text-sm text-[#0E3B2E] dark:text-[#F3EFE6]">
            حالة أذونات الإشعارات:{' '}
            <span className="text-[#8A6A2E] dark:text-[#D1B06C]">
              {perm === 'granted'
                ? 'مسموح'
                : perm === 'denied'
                  ? 'مرفوض'
                  : perm === 'unsupported'
                    ? 'غير مدعوم في هذا المتصفح'
                    : 'لم يُطلب بعد'}
            </span>
          </h2>
          <p className="text-xs text-[#6E7E77] dark:text-[#93A19B] leading-relaxed">
            في تطبيقات الويب (PWA)، تعمل الإشعارات المحلية طالما التطبيق مفتوح أو في الخلفية حسب دعم النظام (Android/Desktop يدعمانها بشكل أفضل، بينما iOS Safari يشترط تثبيت التطبيق أولاً على الشاشة الرئيسية).
          </p>
        </div>
        {perm !== 'granted' && perm !== 'unsupported' && (
          <button
            type="button"
            onClick={handleRequestPermission}
            className="min-h-[42px] px-4 rounded-xl bg-[#0E3B2E] text-white text-xs font-bold shrink-0 whitespace-nowrap"
          >
            طلب إذن الإشعارات
          </button>
        )}
      </section>

      {/* Quiet Hours */}
      <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Moon className="w-5 h-5 text-[#B8924A]" />
            <div>
              <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">أوقات الهدوء</h2>
              <p className="text-xs text-[#6E7E77] dark:text-[#93A19B]">إيقاف التنبيهات تلقائياً أثناء ساعات الراحة</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={userData.settings.quietHoursEnabled}
            onChange={(e) => updateSettings({quietHoursEnabled: e.target.checked})}
            className="w-5 h-5 accent-[#0E3B2E]"
          />
        </div>
        {userData.settings.quietHoursEnabled && (
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="flex items-center gap-2">
              <span className="text-xs text-[#6E7E77]">من</span>
              <input
                type="time"
                value={userData.settings.quietHoursStart}
                onChange={(e) => updateSettings({quietHoursStart: e.target.value})}
                className="min-h-[40px] rounded-lg bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-2.5 text-sm tabular-nums"
              />
            </label>
            <label className="flex items-center gap-2">
              <span className="text-xs text-[#6E7E77]">إلى</span>
              <input
                type="time"
                value={userData.settings.quietHoursEnd}
                onChange={(e) => updateSettings({quietHoursEnd: e.target.value})}
                className="min-h-[40px] rounded-lg bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-2.5 text-sm tabular-nums"
              />
            </label>
          </div>
        )}
      </section>

      {/* Reminders List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {userData.reminders.map((r) => (
          <div
            key={r.id}
            className={`rounded-2xl p-5 border flex flex-col gap-3 ${
              r.enabled
                ? 'bg-[#F5EFE0]/60 dark:bg-[#1B2F28] border-[#B8924A]'
                : 'bg-white dark:bg-[#13201C] border-[#E5E0D5] dark:border-[#233831]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-base text-[#1A2421] dark:text-[#F3EFE6]">{r.label}</h3>
                <p className="text-xs text-[#6E7E77] dark:text-[#93A19B] mt-0.5">{r.description}</p>
              </div>
              <button
                type="button"
                onClick={() => updateReminder(r.id, {enabled: !r.enabled})}
                aria-label={r.enabled ? 'إيقاف التنبيه' : 'تشغيل التنبيه'}
                className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center border ${
                  r.enabled
                    ? 'bg-[#0E3B2E] text-white border-[#0E3B2E]'
                    : 'border-[#E5E0D5] dark:border-[#233831] text-[#6E7E77]'
                }`}
              >
                {r.enabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs text-[#6E7E77]">الوقت المخصص:</span>
              <input
                type="time"
                value={r.time}
                onChange={(e) => updateReminder(r.id, {time: e.target.value})}
                className="min-h-[38px] rounded-lg bg-[#FAF8F3] dark:bg-[#0D1613] border border-[#E5E0D5] dark:border-[#233831] px-2.5 text-sm tabular-nums"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-2.5 text-xs text-[#6E7E77] dark:text-[#93A19B] rounded-xl bg-[#F2EFE7]/70 dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-4">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B8924A]" />
        <span>
          لضمان التنبيهات الدقيقة حتى عند إغلاق التطبيق بالكامل على الهواتف، يمكن عند تحويل المشروع مستقبلاً إلى Android APK باستخدام Capacitor تفعيل إضافة الإشعارات المحلية (LocalNotifications) المهيأة مسبقاً في ملف capacitor.config.ts.
        </span>
      </div>
    </div>
  );
};
