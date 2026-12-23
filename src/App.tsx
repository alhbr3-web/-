import React, {useState} from 'react';
import {AppShell} from './components/AppShell';
import {SplashScreen} from './components/SplashScreen';
import {AppProvider, useApp} from './context/AppContext';
import {AdhkarView} from './views/AdhkarView';
import {AudioView} from './views/AudioView';
import {ContactView} from './views/ContactView';
import {DuasView} from './views/DuasView';
import {FavoritesView} from './views/FavoritesView';
import {HomeView} from './views/HomeView';
import {KhatmaView} from './views/KhatmaView';
import {PrayersView} from './views/PrayersView';
import {QiblaView} from './views/QiblaView';
import {QuranView} from './views/QuranView';
import {RemindersView} from './views/RemindersView';
import {SearchView} from './views/SearchView';
import {SettingsView} from './views/SettingsView';
import {TafsirView} from './views/TafsirView';
import {TasbihView} from './views/TasbihView';

const RouteRenderer: React.FC = () => {
  const {route} = useApp();

  switch (route) {
    case 'home':
      return <HomeView />;
    case 'quran':
      return <QuranView />;
    case 'tafsir':
      return <TafsirView />;
    case 'adhkar':
      return <AdhkarView />;
    case 'duas':
      return <DuasView />;
    case 'tasbih':
      return <TasbihView />;
    case 'audio':
      return <AudioView />;
    case 'prayers':
      return <PrayersView />;
    case 'qibla':
      return <QiblaView />;
    case 'khatma':
      return <KhatmaView />;
    case 'search':
      return <SearchView />;
    case 'favorites':
      return <FavoritesView />;
    case 'reminders':
      return <RemindersView />;
    case 'contact':
      return <ContactView />;
    case 'settings':
      return <SettingsView />;
    default:
      return <HomeView />;
  }
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <AppProvider>
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      <AppShell>
        <RouteRenderer />
      </AppShell>
    </AppProvider>
  );
}
