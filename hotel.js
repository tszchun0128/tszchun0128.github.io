/* Shared by the lobby, the lift and every room. */
(() => {
  // Only the music button starts audio. Remember a guest's choice while
  // they move between floors. The standalone edition shares a single player.
  const sound = document.querySelector('.sound');
  const track = window.PORTFOLIO?.music;
  if (track && sound) {
    const preference = 'tori-chow:music';
    const bus = window.portfolioAudio;
    const player = bus?.player || new Audio();
    if (bus) bus.player = player;
    if (!player.src) {
      player.preload = 'none';
      player.loop = true;
      player.volume = .35;
      player.src = track;
    }
    function display() {
      sound.setAttribute('aria-pressed', String(!player.paused));
      sound.querySelector('span').textContent = player.paused ? 'Music off' : 'Music on';
    }
    function resume() {
      if (player.paused) {
        try {
          const time = sessionStorage.getItem(preference);
          if (time !== null) {
            if (!bus) player.currentTime = Number(time);
            player.play().catch(display);
          }
        } catch { /* Music still works when storage is blocked. */ }
      }
      display();
    }
    sound.hidden = false;
    display();
    sound.addEventListener('click', () => {
      if (player.paused) player.play().catch(display);
      else player.pause();
    });
    player.addEventListener('playing', display);
    player.addEventListener('pause', display);
    addEventListener('pageshow', resume);
    addEventListener('pagehide', event => {
      try {
        if (player.paused) sessionStorage.removeItem(preference);
        else sessionStorage.setItem(preference, String(player.currentTime));
      } catch { /* Session-only preference. */ }
      if (!bus) player.pause();
      if (!event.persisted) {
        player.removeEventListener('playing', display);
        player.removeEventListener('pause', display);
      }
    });
  }

  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Hong_Kong'
    });
    function showTime() {
      clock.textContent = clock.dateTime = formatter.format(new Date());
      const hour = Number(clock.textContent.slice(0,2));
      clock.parentElement.querySelector('.sun').classList.toggle('night', hour < 6 || hour >= 18);
    }
    showTime();
    setInterval(showTime, 10000);
    document.addEventListener('visibilitychange',showTime);
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(any-pointer: fine)');
  const style = document.documentElement.style;
  let frame = 0, x = .5, y = .45;
  function updateLight() {
    frame = 0;
    style.setProperty('--mx', x * 100 + '%');
    style.setProperty('--my', y * 100 + '%');
    style.setProperty('--dx', (x - .5) * 9 + 'px');
    style.setProperty('--dy', (y - .5) * 9 + 'px');
  }
  addEventListener('pointermove', event => {
    if (reduce.matches || !mouse.matches || event.pointerType === 'touch') return;
    x = event.clientX / innerWidth;
    y = event.clientY / innerHeight;
    if (!frame) frame = requestAnimationFrame(updateLight);
  }, {passive:true});
  function reset() { x=.5; y=.45; updateLight(); }
  document.documentElement.addEventListener('pointerleave',reset);
  reduce.addEventListener('change',reset);
})();

/* The night clerk. Keep one flag per key so two open floors never overwrite
   each other's progress. The offline edition shares memory between rooms. */
(() => {
  const keys = ['jewel', 'heart', 'scroll', 'lily', 'flower'];
  const prefix = 'tori-chow:found:';
  const pocket = document.querySelector('[data-key]');
  const bell = document.querySelector('.desk-bell');
  const count = document.getElementById('night-count');
  const tally = document.querySelector('.key-tally');
  const slots = [...document.querySelectorAll('[data-slot]')];
  const engraving = `<svg viewBox="0 0 24 52" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 21C10 13 2 21 2 12Q2 8 7 7Q7 1 12 1T17 7Q22 8 22 12C22 21 14 13 12 21ZM12 20V50M8 22H16M9 25H15M9 39H15M12 43H20V46H17V49H12"/>
    <path d="M12 6L15 10 12 14 9 10Z" fill="currentColor" stroke="none"/>
  </svg>`;
  if (tally) tally.innerHTML = engraving + '<span></span>';
  for (const slot of slots) {
    slot.dataset.label = slot.getAttribute('aria-label');
    slot.insertAdjacentHTML('afterbegin', engraving);
  }
  const memory = window.portfolioAudio?.keysFound || new Set();
  if (window.portfolioAudio) window.portfolioAudio.keysFound = memory;
  const stores = [];
  for (const name of ['localStorage','sessionStorage']) {
    try { stores.push(window[name]); } catch { /* Private browsing may block storage. */ }
  }
  function hasKey(id) {
    if (memory.has(id)) return true;
    return stores.some(store => {
      try { return store.getItem(prefix + id) === '1'; } catch { return false; }
    });
  }
  function remember(id) {
    for (const store of stores) {
      try { store.setItem(prefix + id, '1'); return; } catch { /* Try the next store. */ }
    }
    memory.add(id);
  }
  const toast = document.createElement('div');
  toast.className = 'clerk-message';
  toast.setAttribute('role','status');
  toast.setAttribute('aria-atomic','true');
  document.body.append(toast);
  let timer;
  function announce(text) {
    clearTimeout(timer);
    toast.textContent = text;
    toast.classList.add('show');
    timer = setTimeout(() => {
      toast.classList.remove('show');
      toast.textContent = '';
    }, 3300);
  }
  function refresh() {
    const n = keys.filter(hasKey).length;
    const complete = n === keys.length;
    const message = n + ' of ' + keys.length + ' keys found';
    if (pocket) pocket.hidden = hasKey(pocket.dataset.key);
    if (tally) {
      tally.querySelector('span').textContent = n + ' / ' + keys.length;
      tally.parentElement.setAttribute('aria-label', 'Reception, ' + message);
    }
    for (const slot of slots) {
      const found = hasKey(slot.dataset.slot);
      slot.classList.toggle('found',found);
      slot.setAttribute('aria-label',slot.dataset.label + (found ? ', key found' : ', key missing'));
    }
    if (bell) {
      bell.classList.toggle('ready',complete);
      bell.setAttribute('aria-label', complete ? 'Ring the reception bell to open The Night Clerk’s Supper Stash' : 'Ring the reception bell');
      count.textContent = message + (complete ? ' · The bell awaits.' : '');
    }
    return {message,complete};
  }
  pocket?.addEventListener('click', () => {
    const id = pocket.dataset.key;
    if (!keys.includes(id) || hasKey(id)) return;
    // Let the heart swing away while the real key is immediately collected.
    if (id === 'heart' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const departing = pocket.cloneNode(true);
      departing.removeAttribute('data-key');
      departing.inert = true;
      departing.setAttribute('aria-hidden','true');
      pocket.after(departing);
      const lift = departing.animate([
        {translate:'0 0',rotate:getComputedStyle(pocket).rotate,opacity:1},
        {translate:'-15% -20%',rotate:'14deg',offset:.3},
        {translate:'0 0',rotate:'-8deg',opacity:1,offset:.58},
        {translate:'0 -32%',rotate:'4deg',opacity:0}
      ], {duration:910,easing:'ease-in-out'});
      lift.onfinish = lift.oncancel = () => departing.remove();
    }
    remember(id);
    const {message,complete} = refresh();
    announce(message + (complete ? ' · Ring the bell at reception.' : ''));
  });
  bell?.addEventListener('click', () => {
    const {complete} = refresh();
    if (!complete) {
      announce(hasKey('jewel') ? 'Look for a key on each of the four floors.' : 'The first key is close enough to hear the bell.');
      return;
    }
    document.getElementById('supper-room').showModal();
  });
  addEventListener('storage',refresh);
  addEventListener('pageshow',refresh);
  refresh();
})();
