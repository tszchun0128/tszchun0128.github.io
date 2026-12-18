// Keep the WebGL scene and its keyboard controls separate from the hotel.
(() => {
  const card = document.querySelector('.island-print');
  const trip = document.querySelector('#island-trip');
  const status = trip.querySelector('[role="status"]');
  if (!trip.showModal) return;

  card.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (trip.open) return;

    const scene = document.createElement('iframe');
    scene.title = 'Cloud Isles — explore Blossom Grove, Wintermere, Willow Village and Starfall Port';
    scene.allowFullscreen = true;
    scene.src = card.href;
    scene.addEventListener('load', () => { status.hidden = true }, {once:true});
    status.hidden = false;
    trip.showModal();
    trip.append(scene);
    // Unload on return so the island stops rendering and its audio stops too.
    trip.addEventListener('close', () => scene.remove(), {once:true});
  });

  trip.querySelector('button').addEventListener('click', () => trip.close());
})();
