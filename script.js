(() => {
 const $ = s => document.querySelector(s);
 const all = s => [...document.querySelectorAll(s)];
 const data = window.PORTFOLIO;
 const lift = $('#lift'), lobby = $('#arrival'), dial = $('.lift-column'), cookie = $('#enter');
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const floors = all('.floor');
 const stops = new Map();
 const lamp = $('.desk-lamp'), candle = $('.desk-candle');
 const cards = $('.calling-cards');
 const welcome = $('.welcome-table'), reception = $('#reception');
 let indicated = null;
 let pending = 0;
 // Only the visible half of the lobby needs an animation clock.
 const visibleTables = new Set();
 function updateTables() {
   for (const table of [welcome, reception]) {
     table.classList.toggle('in-view', visibleTables.has(table) && !lobby.inert && !$('dialog[open]'));
   }
 }
 const observer = new IntersectionObserver(entries => {
   for (const entry of entries) {
     if (entry.intersectionRatio >= .001) visibleTables.add(entry.target);
     else visibleTables.delete(entry.target);
   }
   updateTables();
 }, {threshold:.001});
 observer.observe(welcome);
 observer.observe(reception);
 const dialogs = new MutationObserver(updateTables);
 all('dialog').forEach(dialog => dialogs.observe(dialog, {attributes:true, attributeFilter:['open']}));

 function motionControls() {
   for (const control of [lamp, candle, $('.tray-tip'), $('.card-fan')]) control.disabled = motion.matches;
 }
 motionControls();
 motion.addEventListener('change', motionControls);

 // Pair each brass button with its mark on the dial.
 all('.dial-number').forEach((mark, index) => {
   const floor = floors.find(item => item.dataset.level === mark.textContent.trim());
   stops.set(floor, mark);
   const delay = index * 500 + 'ms';
   mark.style.setProperty('--delay', delay);
   floor.style.setProperty('--delay', delay);
 });

 function decoration(parent, name) {
   const node = document.createElement('span');
   node.className = name;
   node.setAttribute('aria-hidden', 'true');
   parent.append(node);
   return node;
 }
 const icing = [[4,45],[12,32],[20,31],[28,15],[36,18],[44,10],[50,7],[56,11],[63,18],[70,14],[79,29],[87,31],[96,45]];
 icing.forEach(([x, y], i) => {
   const pearl = decoration(cookie, 'sugar-pearl');
   pearl.style.left = x + '%';
   pearl.style.top = y + '%';
   if (i % 3 === 0) pearl.style.width = '16%';
   pearl.style.setProperty('--delay', i * 205 + 'ms');
 });
 for (let i = 0; i < 5; i++) {
   const spark = decoration(candle, 'ember');
   spark.style.setProperty('--delay', 870 + i * 224 + 'ms');
   spark.style.setProperty('--drift', 2250 + i * 380 + '%');
   spark.style.setProperty('--rise', -1350 - i * 200 + '%');
 }

 // Repeated taps restart a reaction without interrupting the ambient loop.
 function react(node, frames, duration, delay = 0) {
   if (motion.matches) return;
   node.getAnimations().find(effect => effect.id === 'reaction')?.cancel();
   node.animate(frames, {id:'reaction', duration, delay, easing:'ease-in-out'});
 }
 $('.tray-tip').addEventListener('click', () => {
   react($('.tray-rock'), [
     {rotate:'0deg',translate:'0 0'}, {rotate:'-2.6deg',translate:'0 -3%',offset:.36},
     {rotate:'.6deg',translate:'0 .35%',offset:.73}, {rotate:'0deg',translate:'0 0'}
   ],880);
 });
 function fanCards() {
   for (const [card, angle] of [[$('.front-card'),'-6deg'],[$('.back-card'),'8deg']]) {
     react(card, [{rotate:'0deg'}, {rotate:angle,offset:.37}, {rotate:angle,offset:.52}, {rotate:'0deg'}],1120);
   }
 }
 $('.card-fan').addEventListener('click', event => {
   if (event.detail === 0) fanCards();
 });
 lamp.addEventListener('click', () => {
   react($('.shade-dimmer'), [
     {opacity:0}, {opacity:1,offset:.15}, {opacity:.91,offset:.42}, {opacity:0,offset:.64}
   ],1190);
   react($('.counter-scene'), [
     {filter:'brightness(1)'}, {filter:'brightness(.79)',offset:.14},
     {filter:'brightness(.84)',offset:.41}, {filter:'brightness(1.06)',offset:.6}, {filter:'brightness(1)'}
   ],1190);
 });
 candle.addEventListener('click', () => {
   react($('.candle-breeze'), [
     {transform:'rotate(-54deg) scale(1.06,.5)',offset:.22},
     {transform:'rotate(-31deg) scale(.9,.73)',offset:.41},
     {transform:'rotate(12deg) scale(.93,1.19)',offset:.66}
   ],1100);
 });
 $('.desk-bell').addEventListener('click', () => {
   react($('.bell-plunger'), [0,31,8,0,5,0,2,0].map(y => ({transform:'translateY('+y+'px)'})),920);
   react($('.bell-dome'), [0,-1.2,4.7,-3.2,2.4,-1.4,.9,0].map(a => ({transform:'rotate('+a+'deg)'})),920);
   all('.chime').forEach((ring,i) => react(ring, [
     {opacity:0,transform:'scale(.65)'}, {opacity:.93,transform:'scale(.98)',offset:.14},
     {opacity:.53,transform:'scale(1.66)',offset:.51}, {opacity:0,transform:'scale(2.5)'}
   ],1260,i*125));
 });

 function scatterCrumbs() {
   for (let i = 0; i < 12; i++) {
     const crumb = decoration(cookie,'crumb');
     crumb.style.left = i % 2 ? '86%' : '12%';
     crumb.style.top = 54 + i % 3 * 7 + '%';
     const dx = (i % 2 ? 1 : -1) * (400 + i * 95);
     const lift = 180 + (i * 157) % 640;
     const toss = crumb.animate([
       {transform:'translate(0,0)',opacity:1},
       {transform:'translate('+dx*.4+'%,-'+lift+'%) rotate(110deg)',opacity:1,offset:.36},
       {transform:'translate('+dx+'%,950%) rotate(300deg)',opacity:0}
     ],{duration:360+i*12,easing:'ease-out'});
     toss.onfinish = toss.oncancel = () => crumb.remove();
   }
 }
 all('[data-content]').forEach(el => {if (data[el.dataset.content] != null) el.textContent = data[el.dataset.content]});
 all('button[aria-haspopup="dialog"]').forEach(button => {
   const dialog = document.getElementById(button.getAttribute('aria-controls'));
   button.addEventListener('click', () => dialog.showModal());
 });
 all('dialog').forEach(dialog => {
   dialog.addEventListener('click', event => {
     if (event.target !== dialog) return;
     const {left, right, top, bottom} = dialog.getBoundingClientRect();
     if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
   });
 });
 // Reception sits just below the calling card, within the lobby scene.
 function visitTable(downstairs, smooth=true) {
   const hash = downstairs ? '#reception' : '';
   try { history.replaceState(null,'',location.href.split('#')[0]+hash); } catch { location.hash=hash; }
   if (lobby.inert) show(false);
   (downstairs ? $('#desk-name') : cookie).focus({preventScroll:true});
   lobby.scrollTo({top:downstairs ? reception.offsetTop : 0, behavior:smooth && !motion.matches ? 'smooth' : 'instant'});
 }
 all('button[aria-controls="reception"],button[aria-controls="arrival"]').forEach(link => link.addEventListener('click', () => {
   if (pending) return;
   link.closest('dialog')?.close();
   visitTable(link.getAttribute('aria-controls') === 'reception', !lobby.inert);
 }));
 // The cards can slide a little way across the silver. Releasing the pointer
 // or scrolling vertically on a phone lets the paper settle back into place.
 cards.querySelectorAll('.calling-card').forEach(card => {
   card.addEventListener('pointerdown', start => {
     if (!start.isPrimary || start.button !== 0 || motion.matches) return;
     const limit = card.offsetWidth * .16;
     const clamp = n => Math.max(-limit, Math.min(limit, n));
     function slide(event) {
       if (event.pointerId !== start.pointerId) return;
       const x = clamp(event.clientX - start.clientX);
       const y = clamp(event.clientY - start.clientY);
       card.style.translate = x + 'px ' + y + 'px';
     }
     card.setPointerCapture(start.pointerId);
     card.classList.add('held');
     function tap(event) {
       if (Math.hypot(event.clientX-start.clientX,event.clientY-start.clientY) < 6) fanCards();
     }
     card.addEventListener('pointerup', tap);
     card.addEventListener('pointermove', slide);
     card.addEventListener('lostpointercapture', () => {
       card.removeEventListener('pointerup', tap);
       card.removeEventListener('pointermove', slide);
       card.classList.remove('held');
       card.style.removeProperty('translate');
     }, {once:true});
   });
 });
 const tray = $('.supper-tray');
 for (const item of data.supper) {
   const button = document.createElement('button');
   button.type = 'button';
   button.className = 'supper-treat';
   button.setAttribute('aria-label', item.title);
   button.style.left = item.x + '%';
   button.style.top = item.y + '%';
   button.style.width = item.width + '%';
   button.style.setProperty('--tilt', item.tilt + 'deg');
   button.style.setProperty('--turn', item.tilt < 0 ? '9deg' : '-9deg');
   const food = new Image();
   food.alt = '';
   food.loading = 'lazy';
   food.draggable = false;
   food.src = item.src;
   if (item.clip) food.style.clipPath = 'url(#' + item.clip + ')';
   button.append(food);
   // Add the toss to the idle motion without moving the button's hit area.
   button.addEventListener('click', () => {
     if (motion.matches) return;
     food.animate([
       { transform:'none' },
       { transform:'translateY(-21%) rotate(' + (item.tilt < 0 ? 14 : -14) + 'deg)', offset:.38 },
       { transform:'translateY(2%) rotate(-3deg)', offset:.76 },
       { transform:'none' }
     ], { duration:790, easing:'ease-in-out', composite:'add' });
   });
   tray.append(button);
 }
 // The knob and needle always follow the same stop, including during keyboard navigation.
 function indicate(floor){
   if (pending || indicated === floor) return;
   indicated?.classList.remove('is-pointed');
   stops.get(indicated)?.classList.remove('is-current');
   indicated = floor;
   if (!floor) return dial.style.removeProperty('--needle');
   floor.classList.add('is-pointed');
   const mark = stops.get(floor);
   mark.classList.add('is-current');
   dial.style.setProperty('--needle',mark.style.getPropertyValue('--angle'));
 }
 // Keep a single set of working floor links on the sheet at every screen size.
 const paper = $('.lift .letter'), guide = $('#floor-guide'), directory = $('.directory');
 const guideButton = $('[aria-controls="floor-guide"]'), guideTitle = $('#lift-title span');
 function placeDirectory() {
   const compact = !paper.offsetWidth;
   const host = compact ? guide : paper;
   guideButton.hidden = !compact;
   guideTitle.hidden = compact;
   if (!compact && guide.open) guide.close();
   if (directory.parentNode !== host) host.append(directory);
 }
 placeDirectory();
 new ResizeObserver(placeDirectory).observe(paper);
 guide.addEventListener('click', e => {
   if (e.target.closest('[data-floor]') && !(e.altKey || e.metaKey || e.ctrlKey || e.shiftKey)) guide.close();
 });
 function reset(){
   if (guide.open) guide.close();
   clearTimeout(pending);pending=0;
   floors.forEach(el=>el.classList.remove('is-lit'));
   indicate(null);
   document.body.classList.remove('is-leaving');
 }
 function show(focus=true){
   reset();
   const up=location.hash==='#lift';
   document.body.classList.toggle('in-lift',up);
   $('.monogram').hidden=up;
   [lift,lobby].forEach(s=>{
     const active=up===(s===lift);
     s.classList.toggle('is-active',active);
     s.inert=!active;
   });
   updateTables();
   document.title=(up?'Select a floor — ':'')+data.name;
   if(focus) requestAnimationFrame(()=>{
     const desk=location.hash==='#reception';
     if(!up) lobby.scrollTop=desk ? reception.offsetTop : 0;
     (up ? $('#lift-title') : desk ? $('#desk-name') : cookie).focus({preventScroll:true});
   });
 }
 function takeLift(event){
    if(lobby.inert)return;
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const fromLobby=event.currentTarget!==$('.desk-lift');
    if(event.currentTarget===cookie && !motion.matches) scatterCrumbs();
    // The guest may have scrolled to the desk without using a link.
    const origin=location.href.split('#')[0]+(fromLobby ? '' : '#reception');
    try { history.replaceState(null,'',origin); } catch {}
    try { history.pushState({fromLobby},'','#lift'); } catch { location.hash='lift'; }
    show();
 }
 cookie.addEventListener('click',takeLift);
 $('.letter-end a').addEventListener('click',takeLift);
 $('.desk-lift').addEventListener('click',takeLift);
 all('[data-lobby]').forEach(button=>button.addEventListener('click',()=>{
    if(pending)return;
    if(history.state?.fromLobby) history.back();
    else visitTable(false,false);
 }));
 addEventListener('popstate',()=>show());
 addEventListener('pageshow',event=>{
   show(false);
   // Some browsers restore the lobby's inner scroll position over the fragment on reload.
   if(!event.persisted && location.hash==='#reception'){
     requestAnimationFrame(()=>{lobby.scrollTop=$('#reception').offsetTop});
   }
 });
 show(false);
 function bind(el,floor){
   const point=()=>indicate(floor);
   el.addEventListener('focus',point);
   el.addEventListener('pointermove',point);
   el.addEventListener('blur',()=>{if(indicated===floor)indicate(null)});
   el.addEventListener('pointerleave',()=>{
     if(indicated!==floor)return;
     const focus=lift.querySelector(':is(.floor,[data-floor]):focus-visible');
     indicate(focus ? floors.find(f=>f.dataset.level===(focus.dataset.level||focus.dataset.floor)) : null);
   });
   if(floor.hasAttribute('data-lobby'))return;
   el.addEventListener('click',e=>{
     if(e.button!==0||e.altKey||e.shiftKey||e.metaKey||e.ctrlKey||!window.Doors)return;
     e.preventDefault();
     if(pending || lift.inert)return;
     point();floor.classList.add('is-lit');
     pending=setTimeout(()=>window.Doors.go(floor.href),motion.matches?35:155);
   });
 }
 // Trial sets travel with this lift visit. Normal arrivals only use confirmed choices.
 const trialSet = new URLSearchParams(location.search).get('inlays');
 if (trialSet && trialSet.split('_').length === 4 &&
     trialSet.split('_').every(pane => /^\d{1,2}-\d{1,3}-\d{1,3}(-[0-2])?$/.test(pane))) {
   for(const link of all('.floor[href],.directory a[href]')) {
     link.setAttribute('href', link.getAttribute('href') + '?inlays=' + trialSet);
   }
   const studio = document.createElement('a');
   studio.className='studio-back';
   studio.href='studio.html?view=floors&panes='+trialSet;
   studio.textContent='← Glass Studio';
   lift.append(studio);
 }
 floors.forEach(a=>bind(a,a));
 all('[data-floor]').forEach(a=>bind(a,floors.find(f=>f.dataset.level===a.dataset.floor)));
})();
