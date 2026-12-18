// Keep the WebGL scene and its keyboard controls separate from the hotel.
(() => {
  const card = document.querySelector('.island-print');
  const trip = document.querySelector('#island-trip');
  const status = trip.querySelector('[role="status"]');
  const back = trip.querySelector('button');
  if (!trip.showModal) return;

  card.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (trip.open) return;

    const scene = document.createElement('iframe');
    scene.title = trip.getAttribute('aria-label') + ' — ' + trip.dataset.scene;
    scene.allowFullscreen = true;
    scene.src = card.href;
    scene.addEventListener('load', () => {
      status.hidden = true;
      // Let the game receive shortcuts immediately, unless the visitor moved on.
      if (trip.open && document.activeElement === back) scene.focus({preventScroll:true});
    }, {once:true});
    status.hidden = false;
    trip.showModal();
    trip.append(scene);
    // Unload on return so the game stops rendering and its audio stops too.
    trip.addEventListener('close', () => scene.remove(), {once:true});
  });

  back.addEventListener('click', () => trip.close());
})();
