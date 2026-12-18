/* Destination pages: builds the project page and the work list from content.js. */
(() => {
  const P = window.PORTFOLIO || {};
  const projects = P.projects || [];
  const isPh = (s) => typeof s === 'string' && /^\s*\[[\s\S]*\]\s*$/.test(s);
  document.querySelectorAll('[data-content]').forEach(el => {
    const copy = P[el.dataset.content];
    if (Array.isArray(copy)) el.replaceChildren(...copy.map(text => h('p', {}, text)));
    else if (copy) el.textContent = copy;
  });
  const pad = (n) => String(n).padStart(2, '0');

  // Keep draft copy in content.js. Display only completed fields in the preview.
  for (const p of projects) {
    for (const key of ['year','role','discipline','credits']) if (isPh(p[key])) p[key] = '';
    p.sealed = !p.title || isPh(p.title);
    if (p.sealed) p.title = 'Coming soon';
    if (isPh(p.summary)) p.summary = p.cover?.src ? 'Sample project' : '';
    p.story = (p.story || []).filter(line => !isPh(line));
    p.gallery = (p.gallery || []).filter(item => item.src).map(item => ({...item, caption:isPh(item.caption) ? '' : item.caption}));
    p.links = (p.links || []).filter(item => item.href && item.href !== '#');
  }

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
      : h('div', { class: 'ph-box', role: 'img', 'aria-label': 'Image placeholder' }, 'Artwork to come');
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
      const ready = projects.filter(item => !item.sealed);
      const n = ready.indexOf(p);
      const prev = ready[(n - 1 + ready.length) % ready.length];
      const next = ready[(n + 1) % ready.length];

      projectRoot.append(...[
        h('div', { class: 'project-top' },
          h('div', {},
            h('a', { class: 'kicker project-return', href: 'work.html' }, `← Gallery · Nº ${pad(i + 1)}`),
            h('h1', { class: 'room-title' }, p.title),
            p.summary ? h('p', { class: 'lede' }, p.summary) : null,
            facts.length ? h('dl', { class: 'facts' }, facts) : null
          ),
          frame(p.cover, null, 'Cover image placeholder')
        ),
        (p.story && p.story.length) ? [h('hr', { class: 'rule' }), h('div', { class: 'story' }, p.story.map((s) => h('p', {}, s)))] : null,
        (p.gallery && p.gallery.length) ? h('div', { class: 'gallery' }, p.gallery.map((g) => frame(g, g.caption))) : null,
        (p.links && p.links.length) ? h('div', { class: 'links' }, p.links.filter(l => l.href && l.href !== '#').map((l) => h('a', { class: 'btn', href: l.href, target: /^https?:/.test(l.href) ? '_blank' : null, rel: /^https?:/.test(l.href) ? 'noopener' : null }, l.label, h('span', { 'aria-hidden': 'true' }, '↗')))) : null,
        ready.length > 1 ? h('nav', { class: 'pager', 'aria-label': 'More projects' },
          ready.length > 2 ? h('a', { href: urlFor(prev) }, h('small', {}, 'Previous'), h('span', {}, prev.title)) : null,
          h('a', { href: urlFor(next) }, h('small', {}, 'Next'), h('span', {}, next.title))
        ) : null
      ].flat(Infinity).filter(Boolean));
    }
  }

  /* The lift leaves guests outside their chosen room. Keep the masthead's
     sound button, and reveal the actual page underneath a single hinged door. */
  const landing = [
    ['profile', 'Floor 04', 'About Me'],
    ['work', 'Floor 03', 'Selected Work'],
    ['question', 'Floor 02', 'Cloud Isles'],
    ['unknown', 'Floor 01', 'Turbo Tails']
  ].find(([key]) => document.body.classList.contains(key));

  // Only the two explicit About Me preview links show the comparison controls.
  const study = new URLSearchParams(location.search).get('study');
  const preview = landing?.[0] === 'profile' && ['slow','step'].includes(study);
  if (landing && (window.Doors?.atThreshold || preview)) {
    const [,level,title] = landing;
    const main = document.querySelector('main');
    const header = document.querySelector('.room-head');
    const footer = document.querySelector('.room-foot');
    const behind = [main,footer,...header.querySelectorAll('.room-nav,.room-mark,.reception-link')].filter(Boolean);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const knob = h('button', {class:'threshold-knob', type:'button', 'aria-label':'Open the door to ' + title});
    const caption = h('button', {class:'open-caption', type:'button'}, 'Open the door');
    const jamb = h('span', {class:'door-jamb', 'aria-hidden':'true'});
    const panel = h('span', {class:'door-panel'},
      h('span', {class:'carved-stiles', 'aria-hidden':'true'}),
      h('span', {class:'plate-screw', 'aria-hidden':'true'}),
      h('span', {class:'nameplate', 'aria-hidden':'true'},
        h('span', {class:'nameplate-level'}, level),
        h('span', {class:'nameplate-title'}, title)
      ),
      h('span', {class:'door-edge', 'aria-hidden':'true'}),
      knob, h('span', {class:'knob-face', 'aria-hidden':'true'})
    );
    const scene = h('div', {class:'door-art'}, jamb, h('div', {class:'door-hinge'},panel));
    const shade = h('div', {class:'door-shade', 'aria-hidden':'true'});
    const gate = h('section', {class:'threshold', 'aria-label':level + ' · ' + title},
      h('a', {href:'index.html#lift', class:'return-lift'}, '←  Lift'), shade, scene, caption
    );

    window.doorInlay?.(scene,gate);
    let mode = preview ? study : 'step';
    let moving = false;
    let controls;
    function close() {
      window.scrollTo(0,0);
      document.body.classList.add('at-the-door');
      behind.forEach(el => el.inert = true);
      main.before(gate);
      gate.inert = false;
      gate.classList.remove('is-open');
      knob.classList.add('initial-focus');
      knob.focus({preventScroll:true});
    }
    function play(next) {
      if (moving) return;
      mode = next;
      if (controls) {
        for (const button of controls.querySelectorAll('[data-mode]')) {
          button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
        }
      }
      if (!gate.isConnected) {
        close();
        // Give the re-mounted door time to settle before turning the latch.
        requestAnimationFrame(() => requestAnimationFrame(enter));
      } else enter();
    }
    async function enter() {
      if (moving || !gate.isConnected) return;
      moving = true;
      gate.inert = true;
      gate.classList.add('is-open');
      if (controls) controls.inert = true;
      document.body.classList.replace('at-the-door','crossing');
      const animations = [];
      const run = (el,frames,duration,delay=0,easing='ease-in-out') => {
        if (el) animations.push(el.animate(frames,{duration,delay,easing,fill:'both'}));
      };
      if (!reduce.matches && gate.animate) {
        const step = mode === 'step';
        const turn = 270;
        const swing = step ? 1210 : 1790;
        const through = turn + swing + (step ? 230 : 0);
        const total = through + (step ? 1160 : 570);
        const ease = 'cubic-bezier(.36,.04,.27,1)';
        const opening = gate.getBoundingClientRect();
        const paper = main.getBoundingClientRect();
        // Frame the first screen in the doorway, even on a long gallery page.
        const visibleHeight = Math.min(paper.height, opening.height);
        const distance = Math.min(step ? .59 : .77, opening.height*.83/visibleHeight, scene.clientWidth*.53/paper.width);
        const rise = opening.top + opening.height/2 - paper.top - visibleHeight/2;
        const transformOrigin = '50% ' + visibleHeight/2 + 'px';
        // The panel pivots inside the jamb. The room beyond is the live destination.
        run(panel,[{transform:'rotateY(0deg)',filter:'brightness(1)'},
                   {transform:'rotateY(104deg)',filter:'brightness(.36)'}],swing,turn,ease);
        run(shade,[{opacity:1},{opacity:0}],swing*.9,turn,'ease-out');
        run(main,[{transformOrigin, transform:'translateY('+rise+'px) scale('+distance+')'},{transformOrigin, transform:'translateY(0) scale(1)'}],
          step ? total-through : total-turn,step ? through : turn,ease);
        if (step) {
          // Hold the open doorway, then pass the two side frames at a faster rate than the page.
          run(scene,[{transform:'scale(1)'},{transform:'scale(1.92)'}],total-through,through,'cubic-bezier(.48,.04,.34,1)');
        }
        const fade = step ? 340 : 730;
        run(scene,[{opacity:1},{opacity:0}],fade,total-fade);
        for (const el of [header,footer]) run(el,[{opacity:0},{opacity:1}],fade,total-fade);
        const skip = () => { if (reduce.matches) animations.forEach(a => a.finish()); };
        reduce.addEventListener('change',skip);
        await Promise.allSettled(animations.map(a => a.finished));
        reduce.removeEventListener('change',skip);
        animations.forEach(a => a.cancel());
      }
      gate.remove();
      document.body.classList.remove('crossing');
      behind.forEach(el => el.inert = false);
      moving = false;
      if (controls) controls.inert = false;
      const heading = main.querySelector('h1') || main;
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      if (location.hash === '#door') {
        try { history.replaceState(history.state, '', location.href.split('#')[0]); } catch {}
      }
    }
    knob.addEventListener('blur',()=>knob.classList.remove('initial-focus'));
    knob.addEventListener('click',enter);
    caption.addEventListener('click',enter);
    if (preview) {
      document.body.classList.add('door-study');
      controls = h('nav', {class:'study-bar', 'aria-label':'Door transitions'});
      for (const [key,label] of [['slow','01  Slow reveal'],['step','02  Step inside']]) {
        const choice = h('button',{type:'button','data-mode':key,'aria-pressed':String(mode===key)},label);
        choice.addEventListener('click',()=>play(key));
        controls.append(choice);
      }
      const replay = h('button',{type:'button',class:'replay'},h('span',{'aria-hidden':'true'},'↻'),' Replay');
      replay.addEventListener('click',()=>play(mode));
      controls.append(replay);
      document.body.prepend(controls);
    }
    close();
  }

  /* Both the artwork and its paper label open the same project. Unpublished
     frames show decorative prints without linking to unfinished work. */
  const list = document.getElementById('work-list');
  if (list) {
    const harbour = document.querySelector('.keepsake button.landscape');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    function updateHarbour() { harbour.disabled = reduced.matches; }
    updateHarbour();
    reduced.addEventListener('change', updateHarbour);
    harbour.addEventListener('click', () => {
      harbour.querySelectorAll('.ripple').forEach((ring, i) => {
        ring.getAnimations().forEach(animation => animation.cancel());
        ring.animate([
          {opacity:0,scale:'.05'}, {opacity:1,scale:'.28',offset:.12}, {opacity:0,scale:'2.35'}
        ], {duration:1550,delay:i*210,easing:'ease-out'});
      });
      harbour.animate([{rotate:'0deg'}, {rotate:'2.5deg'}, {rotate:'-1.1deg'}, {rotate:'0deg'}],
        {duration:1200,easing:'ease-in-out'});
    });
    list.replaceChildren();
    projects.forEach((p, i) => {
      const number = pad(i + 1);
      const picture = !p.sealed && p.cover?.src
        ? h('img', {src:p.cover.src, alt:p.cover.alt || '', loading:i < 2 ? 'eager' : 'lazy'})
        : h('span', {class:p.print ? 'gallery-print ' + p.print : 'pressed-rose', 'aria-hidden':'true'});
      const frameStyle = p.frame || ['scroll', 'portrait', 'landscape'][i % 3];
      const artwork = h('span', {class:'gilt ' + frameStyle},
        h('span', {class:'mount'}, picture)
      );
      const label = h('span', {class:'art-label'},
        h('span', {class:'art-number'}, 'Nº ' + number),
        h('span', {class:'art-name'}, p.title),
        p.sealed ? null : h('span', {class:'art-arrow', 'aria-hidden':'true'}, '↗')
      );
      const exhibit = p.sealed
        ? h('div', {class:'exhibit draft'}, artwork, label)
        : h('a', {class:'exhibit', href:urlFor(p), 'aria-label':'View project ' + number + ' · ' + p.title}, artwork, label);
      list.append(h('li', {id:'frame-' + number}, exhibit));
    });
    if (projects.length > 2) {
      list.after(h('a', {href:'#frame-03', class:'scroll-gallery'}, 'Scroll', h('span', {'aria-hidden':'true'}, '↓')));
    }
    // In the offline edition, fragment URLs resolve against the outer file.
    if (document.URL === 'about:srcdoc') {
      for (const link of document.querySelectorAll('a[href^="#"]')) {
        const target = document.getElementById(link.hash.slice(1));
        if (!target) continue;
        link.addEventListener('click', event => {
          event.preventDefault();
          target.scrollIntoView();
        });
      }
    }
  }
})();
