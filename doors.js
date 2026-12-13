/* Elevator doors between the lift and a floor.
   Loaded early in <head> on every page so a floor can start with the doors shut, then open them.
   Lift: Doors.go(href) closes the doors, then opens the floor.
   Floor: if we came through the doors, they start shut and slide apart.
   Reduced motion: a short fade instead of doors. */
(() => {
  const KEY = 'tc-doors';
  const CLOSE_MS = 600;   // doors slide together
  const OPEN_MS = 340;    // doors slide apart on the floor
  const FADE_MS = 180;    // reduced-motion fade
  const IMGS = ['assets/processed/door-left.webp', 'assets/processed/door-right.webp'];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const take = () => { try { const v = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); return v; } catch (e) { return null; } };
  const put = (v) => { try { sessionStorage.setItem(KEY, v); } catch (e) { /* private mode: the floor simply appears */ } };

  // arriving on a floor: decide before the first paint
  const arriving = take();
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

  let trip = 0;   // the pending trip to a floor, so Back can call it off

  window.Doors = {
    go(href) {
      clearTimeout(trip);
      if (reduce.matches) {
        put('fade');
        document.body.classList.add('is-leaving');
        trip = setTimeout(() => { location.href = href; }, FADE_MS);
        return;
      }
      put('doors');
      root.classList.add('doors-closing');
      trip = setTimeout(() => { location.href = href; }, CLOSE_MS + 30);
    },
    // Back pressed while the doors were closing: stay put and slide them open again
    cancel() {
      clearTimeout(trip); trip = 0;
      take();
      document.body.classList.remove('is-leaving');
      if (root.classList.contains('doors-closing')) {
        root.classList.remove('doors-closing');
        root.classList.add('doors-opening');
        setTimeout(() => root.classList.remove('doors-opening'), OPEN_MS + 40);
      }
    }
  };
})();
