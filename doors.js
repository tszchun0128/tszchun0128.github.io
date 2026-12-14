/* Elevator doors between the lift and a floor.
   Loaded early in <head> on every page so a floor can start with the doors shut, then open them.
   Lift: Doors.go(href) closes the doors, then opens the floor.
   Floor: if we came through the doors, they start shut and slide apart.
   Reduced motion: a short fade instead of doors. */
(() => {
  const KEY = 'tc-doors:' + new URL('.', location.href).pathname;
  const CLOSE_MS = 600;
  const OPEN_MS = 500;
  const FADE_MS = 120;    // reduced-motion fade
  const IMGS = ['assets/processed/door-left.webp', 'assets/processed/door-right.webp'];
  const root = document.documentElement;
  root.style.setProperty('--lift-close', CLOSE_MS + 'ms');
  root.style.setProperty('--lift-open', OPEN_MS + 'ms');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const take = () => { try { const v = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); return v; } catch (e) { return null; } };
  const put = (v) => { try { sessionStorage.setItem(KEY, v); } catch (e) { /* private mode: the floor simply appears */ } };

  // arriving on a floor: decide before the first paint
  const [dest,stamp,mode] = (take() || '').split('|');
  const arriving = dest === location.pathname && Date.now() - Number(stamp) < 8000 ? mode : null;
  if (arriving === 'doors' && !reduce.matches) root.classList.add('doors-shut');
  else if (arriving) root.classList.add('arrive-fade');

  function openDoors() {
    if (!root.classList.contains('doors-shut') && !root.classList.contains('doors-closing')) return;
    root.classList.remove('doors-shut', 'doors-closing');
    root.classList.add('doors-opening');
    setTimeout(() => root.classList.remove('doors-opening'), OPEN_MS + 40);
  }

  // the door pictures are already cached from the lift; give them a moment to decode, never longer
  function whenReady(fn) {
    const decodes = IMGS.map((src) => { const i = new Image(); i.src = src; return i.decode ? i.decode().catch(() => {}) : Promise.resolve(); });
    // two frames so the shut doors are painted before they move; a timer in case frames are paused (hidden tab)
    let started = false, fired = false;
    const run = () => { if (!fired) { fired = true; fn(); } };
    const go = () => { if (started) return; started = true; requestAnimationFrame(() => requestAnimationFrame(run)); setTimeout(run, 120); };
    Promise.all(decodes).then(go); setTimeout(go, 250);
  }

  addEventListener('DOMContentLoaded', () => {
    if (root.classList.contains('doors-shut')) whenReady(openDoors);
    if (root.classList.contains('arrive-fade')) setTimeout(() => root.classList.remove('arrive-fade'), FADE_MS + 60);
  });

  // back to the lift with the browser's Back button: open up again
  addEventListener('pageshow', (e) => { if (e.persisted) { document.body.classList.remove('is-leaving'); openDoors(); } });

  // warm the cache on every page so the doors are ready when needed
  addEventListener('load', () => IMGS.forEach((src) => { const i = new Image(); i.src = src; }));

  window.Doors = {
    // Direct links go straight to the room. Only a lift arrival stops at the plaque.
    atThreshold: Boolean(arriving) || location.hash === '#door',
    go(href) {
      if (reduce.matches) {
        put([new URL(href).pathname, Date.now(), 'fade'].join('|'));
        document.body.classList.add('is-leaving');
        setTimeout(() => { location.href = href; }, FADE_MS);
        return;
      }
      put([new URL(href).pathname, Date.now(), 'doors'].join('|'));
      root.classList.add('doors-closing');
      setTimeout(() => { location.href = href; }, CLOSE_MS + 30);
    }
  };
})();
