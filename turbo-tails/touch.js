// Portfolio touch controls feed the same input handler as the standalone game.
(() => {
  if (!matchMedia('(any-pointer: coarse)').matches) return;

  const hud = document.getElementById('hud');
  const pad = document.createElement('div');
  pad.className = 'drive-pad';
  pad.setAttribute('role', 'group');
  pad.setAttribute('aria-label', 'Driving controls');
  const held = new Map();
  function input(type, code) {
    window.dispatchEvent(new KeyboardEvent(type, {code, cancelable: true}));
  }
  function release(id) {
    const button = held.get(id);
    if (!button) return;
    held.delete(id);
    button.classList.remove('pressed');
    input('keyup', button.dataset.code);
  }
  function releaseAll() {
    for (const id of held.keys()) release(id);
  }

  for (const [code, label, name] of [
    ['KeyH', 'Horn'], ['Space', 'Item'], ['KeyX', 'Trait'], ['KeyZ', 'Drift'],
    ['ArrowLeft', '‹', 'Steer left'], ['ArrowRight', '›', 'Steer right'],
    ['ArrowDown', 'Brake', 'Brake or reverse'], ['ArrowUp', 'Gas', 'Accelerate']
  ]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.code = code;
    button.textContent = label;
    if (name) button.setAttribute('aria-label', name);
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      if (button.classList.contains('pressed')) return;
      button.setPointerCapture(event.pointerId);
      held.set(event.pointerId, button);
      button.classList.add('pressed');
      input('keydown', code);
    });
    // Capture releases after pointerup or pointercancel, even outside the button.
    button.addEventListener('lostpointercapture', event => release(event.pointerId));
    pad.append(button);
  }
  pad.addEventListener('contextmenu', event => event.preventDefault());
  window.addEventListener('blur', releaseAll);
  new MutationObserver(releaseAll).observe(hud, {attributes: true, attributeFilter: ['hidden']});
  hud.append(pad);
  const tip = document.createElement('p');
  tip.textContent = 'Hold Gas to drive and steer with the arrows. Turn on Auto gas above to free a thumb for drifting.';
  document.querySelector('#how .instructions').before(tip);
})();
