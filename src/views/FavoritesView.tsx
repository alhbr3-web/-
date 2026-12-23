import React, {useState} from 'react';
import {BookOpen, Headphones, Heart, Trash2} from 'lucide-react';
import {RECITERS} from '../constants/brand';
import {SURAHS_META, useApp} from '../context/AppContext';
import {ADHKAR_LIST} from '../data/adhkarData';
import {DUAS_LIST} from '../data/duasData';

type FavTab = 'ayahs' | 'surahs' | 'adhkar' | 'duas' | 'audio' | 'history';

export const FavoritesView: React.FC = () => {
  const {
    userData,
    navigate,
    toggleFavoriteAyah,
    toggleFavoriteSurah,
    toggleFavoriteDhikr,
    toggleFavoriteDua,
    toggleFavoriteRecitation,
    playSurahAudio,
  } = useApp();

  const [tab, setTab] = useState<FavTab>('ayahs');

  const favAdhkar = ADHKAR_LIST.filter((d) => userData.favoriteAdhkar.includes(d.id));
  const favDuas = DUAS_LIST.filter((d) => userData.favoriteDuas.includes(d.id));
  const tasbihLogs = Object.values(userData.tasbihLog).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 14);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0E3B2E] dark:text-[#F3EFE6]">
          المفضلة والسجل
        </h1>
        <p className="text-sm text-[#4D5E57] dark:text-[#C5CEC9]">
          جميع محفوظاتك وسجلات القراءة والاستماع والتسبيح والختمات محفوظة محلياً على جهازك.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[#F2EFE7] dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831]">
        {[
          {id: 'ayahs' as FavTab, label: `الآيات (${userData.favoriteAyahs.length})`},
          {id: 'surahs' as FavTab, label: `السور (${userData.favoriteSurahs.length})`},
          {id: 'adhkar' as FavTab, label: `الأذكار (${favAdhkar.length})`},
          {id: 'duas' as FavTab, label: `الأدعية (${favDuas.length})`},
          {id: 'audio' as FavTab, label: `التلاوات (${userData.favoriteRecitations.length})`},
          {id: 'history' as FavTab, label: 'السجل'},
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-medium whitespace-nowrap ${
              tab === t.id ? 'bg-white dark:bg-[#1B644E] text-[#0E3B2E] dark:text-white shadow-sm' : 'text-[#4D5E57] dark:text-[#C5CEC9]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'ayahs' && (
        <div className="space-y-3">
          {userData.favoriteAyahs.length === 0 ? (
            <EmptyBox text="لا توجد آيات في المفضلة بعد." />
          ) : (
            userData.favoriteAyahs.map((f) => (
              <div
                key={f.key}
                className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-[#6E7E77]">
                  <button
                    type="button"
                    onClick={() => navigate('quran', {surah: f.surah, ayah: f.ayah})}
                    className="font-bold text-[#0E3B2E] dark:text-[#D1B06C] hover:underline"
                  >
                    {f.surahName} · آية {f.ayah}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavoriteAyah(f)}
                    aria-label="إزالة من المفضلة"
                    className="text-[#7A271A] hover:opacity-80"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="font-quran-amiri text-xl leading-[2.1]">{f.text}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'surahs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {userData.favoriteSurahs.length === 0 ? (
            <div className="col-span-full">
              <EmptyBox text="لا توجد سور مفضلة بعد." />
            </div>
          ) : (
            userData.favoriteSurahs.map((num) => {
              const s = SURAHS_META[num - 1];
              if (!s) return null;
              return (
                <div
                  key={num}
                  className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-4 flex items-center justify-between"
                >
                  <button
                    type="button"
                    onClick={() => navigate('quran', {surah: s.n, ayah: 1})}
                    className="flex items-center gap-2 text-right font-bold text-[#0E3B2E] dark:text-[#F3EFE6]"
                  >
                    <BookOpen className="w-4 h-4 text-[#B8924A]" />
                    <span>{s.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavoriteSurah(num)}
                    aria-label="حذف"
                    className="text-[#7A271A]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'adhkar' && (
        <div className="space-y-3">
          {favAdhkar.length === 0 ? (
            <EmptyBox text="لا توجد أذكار في المفضلة بعد." />
          ) : (
            favAdhkar.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-2"
              >
                <div className="flex justify-between text-xs text-[#6E7E77]">
                  <span>{d.source}</span>
                  <button type="button" onClick={() => toggleFavoriteDhikr(d.id)} className="text-[#7A271A]">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="font-quran-classic text-lg leading-loose">{d.text}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'duas' && (
        <div className="space-y-3">
          {favDuas.length === 0 ? (
            <EmptyBox text="لا توجد أدعية في المفضلة بعد." />
          ) : (
            favDuas.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-2"
              >
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-[#0E3B2E] dark:text-[#D1B06C]">{d.title}</span>
                  <button type="button" onClick={() => toggleFavoriteDua(d.id)} className="text-[#7A271A]">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="font-quran-classic text-lg leading-loose">{d.text}</p>
                <div className="text-xs text-[#6E7E77]">{d.source}</div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'audio' && (
        <div className="space-y-3">
          {userData.favoriteRecitations.length === 0 ? (
            <EmptyBox text="لا توجد تلاوات في المفضلة بعد." />
          ) : (
            userData.favoriteRecitations.map((key) => {
              const [recId, surahStr] = key.split(':');
              const rec = RECITERS.find((r) => r.id === recId);
              const surah = SURAHS_META[Number(surahStr) - 1];
              if (!rec || !surah) return null;
              return (
                <div
                  key={key}
                  className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-4 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      playSurahAudio(rec.id, surah.n);
                      navigate('audio');
                    }}
                    className="flex items-center gap-3 text-right"
                  >
                    <Headphones className="w-5 h-5 text-[#B8924A]" />
                    <div>
                      <div className="font-bold text-sm">{surah.name}</div>
                      <div className="text-xs text-[#6E7E77]">{rec.name}</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavoriteRecitation(rec.id, surah.n)}
                    className="text-[#7A271A]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Last Read + Listening History */}
          <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-4">
            <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">آخر موضع قراءة وسجل الاستماع</h2>
            {userData.lastRead && (
              <button
                type="button"
                onClick={() => navigate('quran', {surah: userData.lastRead!.surah, ayah: userData.lastRead!.ayah})}
                className="w-full text-right rounded-xl bg-[#F5EFE0]/70 dark:bg-[#1B2F28] border border-[#B8924A]/50 p-3.5"
              >
                <div className="text-xs text-[#8A6A2E] dark:text-[#D1B06C]">آخر قراءة</div>
                <div className="font-bold text-sm">
                  {userData.lastRead.surahName} · الآية {userData.lastRead.ayah}
                </div>
              </button>
            )}
            <div className="divide-y divide-[#E5E0D5] dark:divide-[#233831]">
              {userData.listeningHistory.length === 0 ? (
                <p className="text-xs text-[#6E7E77] py-3">لا يوجد سجل استماع بعد.</p>
              ) : (
                userData.listeningHistory.slice(0, 8).map((h, i) => (
                  <button
                    key={`${h.reciterId}-${h.surah}-${i}`}
                    type="button"
                    onClick={() => {
                      playSurahAudio(h.reciterId, h.surah);
                      navigate('audio');
                    }}
                    className="w-full py-2.5 flex items-center justify-between text-right text-sm hover:text-[#0E3B2E]"
                  >
                    <span>{h.surahName}</span>
                    <span className="text-xs text-[#6E7E77]">{h.reciterName}</span>
                  </button>
                ))
              )}
            </div>
          </section>

          {/* Tasbih & Khatma Logs */}
          <section className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-5 space-y-4">
            <h2 className="font-bold text-base text-[#0E3B2E] dark:text-[#F3EFE6]">سجل التسبيح والختمات</h2>
            <div className="divide-y divide-[#E5E0D5] dark:divide-[#233831]">
              {tasbihLogs.length === 0 ? (
                <p className="text-xs text-[#6E7E77] py-3">لا يوجد سجل تسبيح بعد.</p>
              ) : (
                tasbihLogs.map((l) => (
                  <div key={l.date} className="py-2 flex justify-between text-sm tabular-nums">
                    <span className="text-[#4D5E57] dark:text-[#C5CEC9]">{l.date}</span>
                    <span className="font-bold text-[#0E3B2E] dark:text-[#D1B06C]">{l.total} تسبيحة</span>
                  </div>
                ))
              )}
            </div>
            {userData.khatmaHistory.length > 0 && (
              <div className="pt-3 border-t border-[#E5E0D5] dark:border-[#233831] space-y-2">
                <div className="text-xs font-bold text-[#8A6A2E] dark:text-[#D1B06C]">الختمات المكتملة</div>
                {userData.khatmaHistory.map((k) => (
                  <div key={k.id} className="text-sm flex justify-between">
                    <span>{k.title}</span>
                    <span className="text-xs text-[#6E7E77] tabular-nums">{k.completedAt}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

const EmptyBox: React.FC<{text: string}> = ({text}) => (
  <div className="rounded-2xl bg-white dark:bg-[#13201C] border border-[#E5E0D5] dark:border-[#233831] p-10 text-center space-y-2">
    <Heart className="w-6 h-6 mx-auto text-[#B8924A] opacity-60" />
    <p className="text-sm text-[#6E7E77] dark:text-[#93A19B]">{text}</p>
  </div>
);
