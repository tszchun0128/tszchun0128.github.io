// Keep the WebGL scene and its keyboard controls separate from the hotel.
(() => {
  const card = document.querySelector('.island-print');
  const trip = document.querySelector('#island-trip');
  const status = trip.querySelector('[role="status"]');
  const back = trip.querySelector('button');
  const direct = trip.querySelector('.island-direct');
  if (!trip.showModal) return;

  card.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (trip.open) return;

    const scene = document.createElement('iframe');
    scene.title = trip.getAttribute('aria-label') + ' — ' + trip.dataset.scene;
    scene.allowFullscreen = true;
    scene.src = card.href;
    const finishOpening = () => {
      status.hidden = true;
      // Enable shortcuts unless the guest has moved focus elsewhere.
      if (trip.open && document.activeElement === back) scene.focus({preventScroll:true});
    };
    // A slow or failed download should leave a way out of the embedded view.
    // Open in this tab so a phone never has to run two copies of the game.
    if (direct) {
      direct.href = card.href;
      const timer = setTimeout(() => { direct.hidden = false; }, 12000);
      const onProgress = event => {
        if (event.source !== scene.contentWindow) return;
        if (event.data === 'cloud-isles:ready' || event.data === 'cloud-isles:failed') {
          clearTimeout(timer);
          direct.hidden = event.data === 'cloud-isles:ready';
          finishOpening();
        }
      };
      window.addEventListener('message', onProgress);
      trip.addEventListener('close', () => {
        clearTimeout(timer);
        window.removeEventListener('message', onProgress);
        direct.hidden = true;
      }, {once:true});
    } else {
      // Turbo Tails does not send a separate first-frame notification.
      scene.addEventListener('load', finishOpening, {once:true});
    }
    status.hidden = false;
    trip.showModal();
    trip.append(scene);
    // Unload on return so the game stops rendering and its audio stops too.
    trip.addEventListener('close', () => scene.remove(), {once:true});
  });

  back.addEventListener('click', () => trip.close());
})();
