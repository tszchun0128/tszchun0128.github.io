/* Lobby: arrival → elevator. Copy comes from content.js. */
(() => {
  const P = window.PORTFOLIO || {};
  const $ = (s) => document.querySelector(s);
  const body = document.body;
  const arrival = $('#arrival'), lift = $('#lift'), enter = $('#enter'), back = $('#back');
  const column = $('.lift-column');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // live text from content.js
  document.querySelectorAll('[data-content]').forEach((el) => {
    const v = P[el.dataset.content];
    if (typeof v === 'string' && v.trim()) el.textContent = v;
  });
  if (P.enterLabel) enter.setAttribute('aria-label', `${P.enterLabel} — open the elevator`);

  const PUSH_MS = 500;    // platter slides off to the left
  const REVEAL_MS = 520;  // lift panel slides in from the right
  let busy = false, timers = [];

  function setScene(name) {
    const toLift = name === 'lift';
    arrival.classList.toggle('is-active', !toLift);
    lift.classList.toggle('is-active', toLift);
    arrival.inert = toLift;
    lift.inert = !toLift;
    document.title = toLift ? `Select a floor — ${P.name || 'Tori Chow'}` : (P.name || 'Tori Chow');
  }

  function goLift({ push = true, animate = true } = {}) {
    if (busy) return;
    if (push) history.pushState({ scene: 'lift' }, '', '#lift');
    if (!animate || reduce.matches) {
      setScene('lift');
      lift.focus({ preventScroll: true });
      return;
    }
    busy = true;
    body.classList.add('is-pushing');
    timers.push(setTimeout(() => {
      setScene('lift');
      body.classList.remove('is-pushing');
      body.classList.add('is-revealing');
      lift.focus({ preventScroll: true });
      timers.push(setTimeout(() => { body.classList.remove('is-revealing'); busy = false; }, REVEAL_MS));
    }, PUSH_MS));
  }

  function goArrival() {
    timers.forEach(clearTimeout); timers = [];
    body.classList.remove('is-pushing', 'is-revealing');
    busy = false;
    setScene('arrival');
    enter.focus({ preventScroll: true });
  }

  enter.addEventListener('click', () => goLift());
  back.addEventListener('click', () => {
    if (history.state && history.state.scene === 'lift') history.back();
    else { history.replaceState(null, '', location.pathname + location.search); goArrival(); }
  });
  addEventListener('popstate', () => {
    cancelTrip();   // Back while the doors were closing: stay in the lobby
    if (location.hash === '#lift') goLift({ push: false, animate: false });
    else goArrival();
  });

  // arriving straight at the lift (e.g. "↑ Lift" from a destination page)
  if (location.hash === '#lift') setScene('lift');

  // dial needle follows the floor you point at; the knob lights, then the doors close (doors.js)
  const LIGHT_MS = 180;   // knob glows and the needle swings before the doors move
  let leaving = false, lightTimer = 0;
  const REST = '-51deg';
  const FLOOR_KEY = 'tc-floor';   // the floor a keyboard user left from, to put focus back on return

  function unlight() {
    document.querySelectorAll('.floor.is-lit').forEach((a) => a.classList.remove('is-lit'));
    column.style.setProperty('--needle', REST);
  }
  function cancelTrip() {
    if (!leaving) return;
    clearTimeout(lightTimer);
    if (window.Doors && window.Doors.cancel) window.Doors.cancel();
    try { sessionStorage.removeItem(FLOOR_KEY); } catch (e) {}
    leaving = false;
    unlight();
  }
  document.querySelectorAll('.floor').forEach((a) => {
    const angle = a.dataset.angle;
    const point = () => column.style.setProperty('--needle', angle);
    const rest = () => { if (!a.classList.contains('is-lit')) column.style.setProperty('--needle', REST); };
    a.addEventListener('pointerenter', point);
    a.addEventListener('focus', point);
    a.addEventListener('pointerleave', rest);
    a.addEventListener('blur', rest);
    a.addEventListener('click', (e) => {
      // a new tab or window skips the doors
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !window.Doors) return;
      e.preventDefault();
      if (leaving) return;
      leaving = true;
      point();
      a.classList.add('is-lit');
      // pressed with Enter (no pointer): remember it, so Back returns focus to this floor
      try { if (e.detail === 0) sessionStorage.setItem(FLOOR_KEY, a.getAttribute('href')); else sessionStorage.removeItem(FLOOR_KEY); } catch (err) {}
      // knob lights and the needle swings, then the doors close and the floor opens
      lightTimer = setTimeout(() => window.Doors.go(a.href), reduce.matches ? 60 : LIGHT_MS);
    });
  });

  // coming back with the browser's Back button: clear the lit knob, and give a keyboard user their floor back
  addEventListener('pageshow', () => {
    leaving = false;
    body.classList.remove('is-leaving');
    unlight();
    let href = null;
    try { href = sessionStorage.getItem(FLOOR_KEY); sessionStorage.removeItem(FLOOR_KEY); } catch (e) {}
    if (href && location.hash === '#lift') {
      const floor = document.querySelector(`.floor[href="${CSS.escape(href)}"]`);
      if (floor) {
        floor.focus({ preventScroll: true, focusVisible: true });
        // show the keyboard ring and point the needle even if the browser kept focus there (no focus event)
        floor.classList.add('is-back');
        floor.addEventListener('blur', () => floor.classList.remove('is-back'), { once: true });
        column.style.setProperty('--needle', floor.dataset.angle);
      }
    }
  });
})();
