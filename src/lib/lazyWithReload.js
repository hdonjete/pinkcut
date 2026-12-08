import { lazy } from 'react';

const RELOAD_KEY = 'pinkcut-reloaded-for-update';

// After a deploy, a tab opened before it may ask for page files that no longer
// exist, which would leave a blank screen. Reload once to get the new version.
export const reloadForUpdate = () => {
  if (sessionStorage.getItem(RELOAD_KEY)) return false; // already tried: show the error
  sessionStorage.setItem(RELOAD_KEY, '1');
  window.location.reload();
  return true;
};

// The page loaded fine: allow a reload again for a later deploy
window.addEventListener('load', () => {
  setTimeout(() => sessionStorage.removeItem(RELOAD_KEY), 10000);
});

// Vite reports failed preloads of page files here
window.addEventListener('vite:preloadError', (event) => {
  if (reloadForUpdate()) event.preventDefault();
});

// React.lazy() that reloads the page once if the page file can't be loaded
export const lazyWithReload = (importPage) =>
  lazy(() =>
    importPage().catch((err) => {
      if (reloadForUpdate()) return new Promise(() => {}); // wait for the reload
      throw err;
    })
  );
