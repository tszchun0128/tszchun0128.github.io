/* Destination pages: builds the project page and the work list from content.js. */
(() => {
  const P = window.PORTFOLIO || {};
  const projects = P.projects || [];
  const isPh = (s) => typeof s === 'string' && /^\s*\[[\s\S]*\]\s*$/.test(s);
  const pad = (n) => String(n).padStart(2, '0');

  // tiny element helper: h('p', {class: 'x'}, 'text', child, …)
  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v; else el.setAttribute(k, v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === '') continue;
      if (typeof kid === 'string') {
        const t = document.createTextNode(kid);
        el.appendChild(t);
        if (isPh(kid)) el.classList.add('is-placeholder');
      } else el.appendChild(kid);
    }
    return el;
  }

  // a framed picture, or an obvious placeholder if no image is set yet
  function frame(img = {}, caption, label) {
    const inner = img.src
      ? h('img', { src: img.src, alt: img.alt && !isPh(img.alt) ? img.alt : '', loading: 'lazy' })
      : h('div', { class: 'ph-box', role: 'img', 'aria-label': 'Image placeholder' }, label || 'Image placeholder', h('br'), 'add to assets/projects/');
    return h('figure', { class: 'framed' }, inner, caption ? h('figcaption', {}, caption) : null);
  }

  const urlFor = (p) => `project.html?p=${encodeURIComponent(p.slug)}`;
  const name = P.name || 'Tori Chow';

  /* ── project.html ── */
  const projectRoot = document.getElementById('project');
  if (projectRoot) {
    const slug = new URLSearchParams(location.search).get('p');
    let i = slug ? projects.findIndex((p) => p.slug === slug) : 0;
    projectRoot.textContent = '';
    if (i < 0 || !projects[i]) {
      projectRoot.append(
        h('p', { class: 'kicker' }, 'Selected Work'),
        h('h1', { class: 'room-title' }, 'This room is ', h('em', {}, 'empty.')),
        h('p', { class: 'lede' }, 'We couldn’t find that project. ', h('a', { href: 'work.html' }, 'See all selected work.'))
      );
    } else {
      const p = projects[i];
      document.title = `${p.title} — ${name}`;
      const facts = [['Year', p.year], ['Role', p.role], ['Discipline', p.discipline], ['Credits', p.credits]]
        .filter(([, v]) => v)
        .map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)));
      const prev = projects[(i - 1 + projects.length) % projects.length];
      const next = projects[(i + 1) % projects.length];

      projectRoot.append(...[
        h('div', { class: 'project-top' },
          h('div', {},
            h('p', { class: 'kicker' }, `Selected Work · No. ${pad(i + 1)}`),
            h('h1', { class: 'room-title' }, p.title),
            p.summary ? h('p', { class: 'lede' }, p.summary) : null,
            facts.length ? h('dl', { class: 'facts' }, facts) : null
          ),
          frame(p.cover, null, 'Cover image placeholder')
        ),
        (p.story && p.story.length) ? [h('hr', { class: 'rule' }), h('div', { class: 'story' }, p.story.map((s) => h('p', {}, s)))] : null,
        (p.gallery && p.gallery.length) ? h('div', { class: 'gallery' }, p.gallery.map((g) => frame(g, g.caption))) : null,
        (p.links && p.links.length) ? h('div', { class: 'links' }, p.links.map((l) => h('a', { class: 'btn', href: l.href, target: /^https?:/.test(l.href) ? '_blank' : null, rel: /^https?:/.test(l.href) ? 'noopener' : null }, l.label, h('span', { 'aria-hidden': 'true' }, '↗')))) : null,
        projects.length > 1 ? h('nav', { class: 'pager', 'aria-label': 'More projects' },
          h('a', { href: urlFor(prev) }, h('small', {}, '← Previous'), h('span', {}, prev.title)),
          h('a', { href: urlFor(next) }, h('small', {}, 'Next →'), h('span', {}, next.title))
        ) : null
      ].flat(Infinity).filter(Boolean));
    }
  }

  /* ── work.html ── */
  const list = document.getElementById('work-list');
  if (list) {
    list.textContent = '';
    projects.forEach((p, i) => {
      list.append(h('li', {},
        h('a', { class: 'work-card', href: urlFor(p) },
          frame(p.cover, null, 'Cover image placeholder'),
          h('span', { class: 'num' }, `No. ${pad(i + 1)}${p.year ? ' · ' + p.year : ''}`),
          h('h2', {}, p.title),
          p.summary ? h('p', {}, p.summary) : null
        )
      ));
    });
  }
})();
