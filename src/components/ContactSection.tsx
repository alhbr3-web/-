import React from 'react';
import {ExternalLink, Megaphone, MessageCircle, Send, Users} from 'lucide-react';
import {CONTACT_CHANNELS, ContactChannel} from '../constants/brand';

const CHANNEL_ICON: Record<ContactChannel['id'], React.ReactNode> = {
  telegram: <Send className="w-5 h-5" />,
  x: (
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  whatsapp_channel: <Megaphone className="w-5 h-5" />,
  whatsapp_group: <Users className="w-5 h-5" />,
};

const CHANNEL_ACCENT: Record<ContactChannel['id'], string> = {
  telegram: 'bg-[#0E3B2E]/10 text-[#0E3B2E] dark:bg-[#1B644E]/25 dark:text-[#7FD1B5]',
  x: 'bg-[#1A2421]/10 text-[#1A2421] dark:bg-[#F3EFE6]/15 dark:text-[#F3EFE6]',
  whatsapp_channel: 'bg-[#B8924A]/15 text-[#8A6A2E] dark:bg-[#D1B06C]/20 dark:text-[#E5C989]',
  whatsapp_group: 'bg-[#0E3B2E]/10 text-[#0E3B2E] dark:bg-[#1B644E]/25 dark:text-[#7FD1B5]',
};

interface ContactSectionProps {
  compact?: boolean;
}

export const ContactSection: React.FC<ContactSectionProps> = ({compact = false}) => {
  return (
    <section aria-labelledby="contact-section-heading" className="space-y-5">
      <div className="flex flex-col gap-1">
        <h2
          id="contact-section-heading"
          className={`${compact ? 'text-xl' : 'text-2xl sm:text-3xl'} font-display font-bold text-[#0E3B2E] dark:text-[#F3EFE6]`}
        >
          تواصل معنا
        </h2>
        <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
          يسعدنا تواصلكم واقتراحاتكم عبر قنواتنا الرسمية التالية.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CONTACT_CHANNELS.map((channel) => (
          <div
            key={channel.id}
            className="flex flex-col justify-between gap-4 rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 transition-colors hover:border-[#B8924A]/70 dark:hover:border-[#D1B06C]/60"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${CHANNEL_ACCENT[channel.id]}`}>
                  {CHANNEL_ICON[channel.id]}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#1A2421] dark:text-[#F3EFE6] truncate">
                    {channel.name}
                  </h3>
                  <span className="text-xs text-[#6E7E77] dark:text-[#93A19B] block">
                    {channel.id === 'whatsapp_channel'
                      ? 'قناة إعلانات وتحديثات'
                      : channel.id === 'whatsapp_group'
                        ? 'مجموعة تفاعلية للمشاركة'
                        : channel.id === 'telegram'
                          ? 'مراسلة مباشرة'
                          : 'حساب رسمي'}
                  </span>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#4D5E57] dark:text-[#C5CEC9]">
                {channel.description}
              </p>
            </div>

            <a
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E3B2E] hover:bg-[#14503E] dark:bg-[#1B644E] dark:hover:bg-[#22795E] text-white text-sm font-medium px-4 py-2.5 transition-colors whitespace-nowrap"
            >
              {channel.id === 'whatsapp_channel' || channel.id === 'whatsapp_group' ? (
                <MessageCircle className="w-4 h-4 shrink-0" />
              ) : null}
              <span className="truncate">{channel.actionLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
};
