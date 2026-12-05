/**
 * Per-history-entry tracking. Every entry created by this app carries
 * { __aw: key, __awDepth: n } in history.state. depth > 0 means the previous
 * entry was created inside this app, so history.back() is safe.
 * Scroll positions are stored per entry key in sessionStorage.
 */
type AwState = { __aw?: string; __awDepth?: number; [k: string]: unknown };

const SCROLL_KEY = 'align-winter-scroll';
let installed = false;

function newKey() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function readScrolls(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(SCROLL_KEY) || '{}');
  } catch {
    return {};
  }
}

function current(): AwState {
  return (window.history.state as AwState) || {};
}

export function saveScroll() {
  const k = current().__aw;
  if (!k) return;
  const all = readScrolls();
  all[k] = window.scrollY;
  try {
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify(all));
  } catch {
    /* ignore quota */
  }
}

function restoreScroll() {
  const k = current().__aw;
  const y = k ? readScrolls()[k] : undefined;
  if (y == null) return;
  let tries = 0;
  const tick = () => {
    window.scrollTo(0, y);
    // Content (images, grids) may still be laying out; retry briefly.
    if (Math.abs(window.scrollY - y) > 2 && tries++ < 40) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function installNavHistory() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

  const origPush = window.history.pushState.bind(window.history);
  const origReplace = window.history.replaceState.bind(window.history);

  if (!current().__aw) {
    origReplace({ ...current(), __aw: newKey(), __awDepth: 0 }, '');
  }

  window.history.pushState = (state: unknown, title: string, url?: string | URL | null) => {
    saveScroll();
    const depth = (current().__awDepth ?? 0) + 1;
    origPush({ ...((state as object) || {}), __aw: newKey(), __awDepth: depth }, title, url);
    window.scrollTo(0, 0);
  };
  window.history.replaceState = (state: unknown, title: string, url?: string | URL | null) => {
    const c = current();
    origReplace({ ...((state as object) || {}), __aw: c.__aw ?? newKey(), __awDepth: c.__awDepth ?? 0 }, title, url);
  };

  let t: number | undefined;
  window.addEventListener(
    'scroll',
    () => {
      window.clearTimeout(t);
      t = window.setTimeout(saveScroll, 120);
    },
    { passive: true },
  );
  window.addEventListener('popstate', restoreScroll);
  window.addEventListener('pagehide', saveScroll);
  restoreScroll();
}

export function canGoBackInApp() {
  return (current().__awDepth ?? 0) > 0;
}
