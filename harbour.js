/* One crossing, seen through the window or inside the postcard. */
(() => {
  const find=selector=>document.querySelector(selector);
  const reception=find('#reception'), glass=find('.harbour-window');
  const vista=glass.querySelector('canvas'), souvenir=find('.postcard');
  const viewer=find('#victoria-view'), print=find('.harbour-print');
  const picture=print.querySelector('canvas');
  const enter=find('.harbour-enter'), play=find('.harbour-play');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const {min,max,round}=Math;
  let artist, frame=0, last=0, time=0, paused=reduced.matches;
  let zoom=0, inside=false, motion=null;

  // The comparison controls only appear on the reception study link.
  const choices=find('.desk-choices');
  const designs=[...choices.querySelectorAll('[data-room]')];
  const initial=new URLSearchParams(location.search).get('desks');
  function showDesk(name) {
    reception.dataset.desk=name;
    for(const button of designs)button.setAttribute('aria-pressed',String(button.dataset.room===name));
  }
  if(designs.some(button=>button.dataset.room===initial)){
    choices.hidden=false;
    showDesk(initial);
    for(const button of designs)button.addEventListener('click',()=>{
      showDesk(button.dataset.room);
      const address=new URL(location.href);
      address.searchParams.set('desks',button.dataset.room);
      address.hash='reception';
      try {history.replaceState(history.state,'',address.href)} catch {}
      refresh();
    });
  }

  function prepare(){
    if(artist)return;
    artist=window.createVictoriaHarbour();
    viewer.style.setProperty('--paper-grain',artist.grain);
    // A printed frame on the desk, separate from the live window.
    artist.paint(souvenir.querySelector('canvas'),0);
  }
  function render(){
    prepare();
    let canvas=vista, width=glass.clientWidth, height=glass.clientHeight;
    if(viewer.open){
      canvas=picture;
      const w=viewer.clientWidth,h=viewer.clientHeight;
      const ratio=min(1.92,max(1.12,w/h*1.4));
      const base=min(w*.84,(h-min(168,h*.32))/(1/ratio+.178),1490);
      width=base+(w-base)*zoom;
      height=base/ratio+(h-base/ratio)*zoom;
      // Keep the centre of rotation aligned with the source during the lift.
      print.style.width=width+'px';
      print.style.height=height+'px';
      print.style.left=(w-width)/2+'px';
      print.style.top=((h-height)/2-(1-zoom)*base*.042)+'px';
      print.style.transform='rotate('+((zoom-1)*1.8)+'deg)';
      viewer.style.setProperty('--open-sea',zoom);
    }
    if(!width||!height)return;
    const scale=min(2,devicePixelRatio||1,Math.sqrt(1480000/(width*height)),1960/width);
    const w=round(width*scale),h=round(height*scale);
    if(canvas.width!==w || canvas.height!==h){
      canvas.width=w;canvas.height=h;
    }
    artist.paint(canvas,time,viewer.open?zoom:0);
  }

  const visible=()=>!document.hidden && (viewer.open||reception.classList.contains('in-view'));
  function request(){
    if(!frame && visible() && (!paused||motion))frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(!visible())return;
    if(!last || now-last>=31 || motion){
      if(last && !paused)time+=min(.12,(now-last)/1000);
      last=now;
      if(motion){
        const t=min(1,max(0,(now-motion.start)/motion.duration));
        zoom=motion.from+(motion.to-motion.from)*t*t*t*(10+t*(-15+6*t));
        if(t===1)motion=null;
      }
      render();
    }
    request();
  }
  function refresh(){
    cancelAnimationFrame(frame);
    frame=last=0;
    if(visible()){render();request()}
  }
  function setPaused(on){
    paused=on;
    play.textContent=on?'Play':'Pause';
    last=0;request();
  }
  function step(on,instant=false){
    inside=on;
    viewer.classList.toggle('immersed',on);
    enter.setAttribute('aria-expanded',String(on));
    enter.textContent=on?'← Back to postcard':'Step into the postcard →';
    print.setAttribute('aria-label',enter.textContent.replace(/[←→]/g,'').trim());
    const target=Number(on);
    if(instant || reduced.matches){
      motion=null;
      zoom=target;
      refresh();
    } else {
      motion={from:zoom,to:target,start:performance.now(),duration:(on?1680:1250)*max(.2,Math.abs(target-zoom))};
      request();
    }
  }
  // The site's common dialog handler opens the viewer before these listeners.
  function openFrom(source){
    step(source===glass,true);
    if(reduced.matches || !print.animate)return;
    const origin=source.getBoundingClientRect(),destination=print.getBoundingClientRect();
    const dx=origin.x+origin.width/2-(destination.x+destination.width/2);
    const dy=origin.y+origin.height/2-(destination.y+destination.height/2);
    print.animate([
      {translate:dx+'px '+dy+'px',scale:String(origin.width/destination.width),opacity:.45,rotate:source===glass?'0deg':'10deg'},
      {translate:'0 0',scale:'1',opacity:1,rotate:'0deg'}
    ],{duration:640,easing:'cubic-bezier(.22,.75,.21,1)'});
  }
  glass.addEventListener('click',()=>openFrom(glass));
  souvenir.addEventListener('click',()=>openFrom(souvenir));
  viewer.querySelector('.harbour-close').addEventListener('click',()=>viewer.close());
  viewer.addEventListener('close',()=>{
    motion=null;
    zoom=0;
    print.getAnimations().forEach(a=>a.cancel());
    refresh();
  });
  viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close()});
  play.addEventListener('click',()=>setPaused(!paused));
  find('.harbour-replay').addEventListener('click',()=>{time=0;setPaused(false);render()});
  for(const control of [enter,print])control.addEventListener('click',()=>step(!inside));
  reduced.addEventListener('change',()=>{
    setPaused(reduced.matches);
    if(viewer.open)step(inside,true);
  });
  document.addEventListener('visibilitychange',refresh);
  new MutationObserver(refresh).observe(reception,{attributes:true,attributeFilter:['class']});
  const resize=new ResizeObserver(refresh);
  resize.observe(glass);
  resize.observe(viewer);
  setPaused(paused);
  refresh();
  // Paint the static skyline while the lobby is idle so the first scroll stays smooth.
  if ('requestIdleCallback' in window) requestIdleCallback(prepare);

})();
