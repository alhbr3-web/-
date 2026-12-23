import React, {useState} from 'react';
import {Download, Share2, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{variant?: 'solid' | 'subtle'}> = ({variant = 'solid'}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => install()}
        className={
          variant === 'solid'
            ? 'min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] hover:bg-[#14503E] dark:bg-[#1B644E] dark:hover:bg-[#22795E] text-white text-sm font-medium px-4 py-2 transition-colors whitespace-nowrap shrink-0'
            : 'min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#B8924A] text-[#0E3B2E] dark:text-[#E5C989] hover:bg-[#B8924A]/10 text-xs font-medium px-3 py-1.5 transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>تثبيت التطبيق</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[40px] inline-flex items-center gap-2 rounded-xl border border-[#B8924A] text-[#0E3B2E] dark:text-[#E5C989] hover:bg-[#B8924A]/10 text-xs font-medium px-3 py-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>تثبيت على iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
                  تثبيت عـلّـمـنـي الـقـرآن على iPhone
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-[#F2EFE7] dark:hover:bg-[#1A2B26]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="space-y-3 text-sm text-[#4D5E57] dark:text-[#C5CEC9] leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#0E3B2E] dark:text-[#D1B06C]">1.</span>
                  <span>
                    اضغط على زر <strong className="text-[#1A2421] dark:text-[#F3EFE6]">المشاركة</strong>{' '}
                    <Share2 className="inline w-4 h-4 mx-0.5" /> في شريط Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#0E3B2E] dark:text-[#D1B06C]">2.</span>
                  <span>
                    مرّر للأسفل واختر{' '}
                    <strong className="text-[#1A2421] dark:text-[#F3EFE6]">إضافة إلى الشاشة الرئيسية</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-[#0E3B2E] dark:text-[#D1B06C]">3.</span>
                  <span>اضغط <strong className="text-[#1A2421] dark:text-[#F3EFE6]">إضافة</strong> ليظهر التطبيق على جهازك.</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#0E3B2E] text-white text-sm font-medium"
              >
                حسناً
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
