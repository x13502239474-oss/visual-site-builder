import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/workbench.css';

// Register Service Worker ONLY for the PWA Editor (never exported into standalone client HTML)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .then((reg) => {
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              window.dispatchEvent(new CustomEvent('vsb-sw-update'));
            }
          });
        });
      })
      .catch(() => {
        // Offline / unsupported environment graceful fallback
      });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
