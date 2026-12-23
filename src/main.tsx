import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register service worker for offline-first PWA support in production builds
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onRegisterError() {
      // Service worker registration skipped gracefully if blocked by browser policy
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
