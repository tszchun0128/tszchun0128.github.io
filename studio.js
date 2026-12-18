/* Shared renderer for the studio and the room thresholds. Each floor stores
   its mosaic ID, backlight, wall lamps and frame ID, in that order. */
(() => {
  const by = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const rooms = {
    4: ['profile', 'About Me',      1, 100, 100, 2],
    3: ['work',    'Selected Work', 9, 100, 100, 2],
    2: ['question','Cloud Isles',   2, 100, 100, 2],
    1: ['unknown', 'Turbo Tails',   8, 100, 100, 2]
  };
  const frames = [
    ['inset', 'Full pane'],
    ['split', 'Twin panels'],
    ['arch', 'High arch']
  ];
  const patterns = [
    [3, 'wisteria', 'Wisteria'],
    [4, 'moth', 'Luna Moth'],
    [5, 'rose', 'Rose Window'],
    [6, 'iris', 'Blue Iris'],
    [7, 'prism', 'Frosted Lace'],
    [8, 'tide', 'Sea Glass'],
    [9, 'poppy', 'Wild Poppies'],
    [10, 'check', 'Harlequin'],
    [11, 'lemon', 'Lemon Grove'],
    [12, 'rhythm', 'Counterpoint'],
    [1, 'garden', 'Peony Garden'],
    [2, 'deco', 'Deco Sunburst']
  ];
  const pattern = id => patterns.find(item => item[0] === id);
  const lighting = [[97,18], [74,70], [42,90]];
  const args = new URLSearchParams(location.search);
  const studio = document.body.classList.contains('studio');
  const editing = args.has('panes');
  // Keep previews from the earlier full-pane study separate from the installed arches.
  const drafts = 'tori-chow:portfolio:glass-draft-v2';
  const active = 'tori-chow:portfolio:glass-v2';
  // Follow the new lighting only for saved copies of the previous defaults.
  // Tag new saves so a guest can deliberately choose those dimmer lights again.
  const previousDoors = '1-100-100-2_9-100-100-2_2-7-70-2_8-7-70-2';
  function read(key) {
    let value;
    try {value=localStorage.getItem(key)} catch {value=window.portfolioAudio?.[key]}
    return value===previousDoors ? null : value?.replace(/^custom:/,'');
  }
  function save(key,value) {
    if (value) value='custom:'+value;
    if (window.portfolioAudio) window.portfolioAudio[key]=value;
    try {
      if (value) localStorage.setItem(key,value);
      else localStorage.removeItem(key);
      return true;
    } catch {return false}
  }
  const roomsByFloor=[4,3,2,1];
  const defaults = f => {
    const [, , design,light,lamp,frame]=rooms[f];
    return {design,light,lamp,frame};
  };
  let floor=roomsByFloor.includes(Number(args.get('floor')))?Number(args.get('floor')):4;
  let view=['one','all','floors','frames'].includes(args.get('view'))?args.get('view'):'frames';
  let format=args.get('format')==='desktop'?'desktop':'phone';
  let bare=args.get('wood')==='1';
  // Trials and drafts never override the built-in choices for other visitors.
  const archive = args.get('panes') || args.get('inlays') || (studio && read(drafts)) || read(active);
  const state={};
  for (const f of roomsByFloor) {
    const data=(archive || '').split('_')[4-f] || '';
    // Links saved before the framing study have three fields.
    const [design,light,lamp,frame=0]=data.split('-').map(Number);
    state[f] = /^\d{1,2}-\d{1,3}-\d{1,3}(-[0-2])?$/.test(data) && pattern(design) && light<=100 && lamp<=100 ?
      {design,light,lamp,frame} : defaults(f);
  }
  const serialize = getFloor => roomsByFloor.map(f=>{
    const {design,light,lamp,frame}=getFloor(f);
    return [design,light,lamp,frame].join('-');
  }).join('_');
  const siteDoors=serialize(defaults);
  const code = () => serialize(f=>state[f]);
  const query = () => '?floor='+floor+'&panes='+code()+'&view='+view+'&format='+format+(bare?'&wood=1':'');
  function fit(scene, design, scheme) {
    if (!scene.classList.contains('glazed')) {
      scene.classList.add('glazed');
      const panel = scene.querySelector('.door-panel');
      const joinery = document.createElement('span');
      joinery.className='joinery';
      joinery.setAttribute('aria-hidden','true');
      joinery.innerHTML='<span class="veneer"></span><span class="inlay">'+
        '<span class="glass-seat"><span></span></span><span class="glass-seat"><span></span></span>'+
        '</span><span class="escutcheon"></span>';
      panel.prepend(joinery);
      const soft = document.createElement('span');
      soft.className = 'wall-light';
      scene.querySelector('.door-jamb').append(soft);
      scene.addEventListener('pointermove', e => {
        if(e.pointerType!=='mouse' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
        const b=scene.getBoundingClientRect();
        scene.style.setProperty('--shine', ((e.clientX-b.left)/b.width*100).toFixed(1)+'%');
      });
      scene.addEventListener('pointerleave',()=>scene.style.removeProperty('--shine'));
    }
    scene.dataset.pattern = pattern(design)[1];
    scene.dataset.frame = frames[scheme.frame][0];
    scene.classList.toggle('wood-only',bare);
    // Light passing through the glass, light falling on the jamb and
    // the warm reflection on the brass are three separate contributions.
    const lamp = scheme.lamp / 100, light = scheme.light / 100;
    const ambient = .61 + .29*lamp + .18*light;
    scene.style.setProperty('--ambient',ambient);
    scene.style.setProperty('--transmission',(.24+1.05*light)/ambient);
    scene.style.setProperty('--spill',light*.22);
    scene.style.setProperty('--lantern',lamp);
    scene.style.setProperty('--wall',.52+.52*lamp+.22*light);
  }

  if (!studio) {
    window.doorInlay=(scene,gate)=>{
      const entry=roomsByFloor.find(f=>document.body.classList.contains(rooms[f][0]));
      if (!entry) return;
      floor=entry;
      fit(scene,state[floor].design,state[floor]);
      const back = gate.querySelector('.return-lift');
      if (args.has('inlays')) back.href='index.html?inlays='+code()+'#lift';
      if (!editing) return;
      const home='studio.html'+query();
      back.href=home;
      back.textContent='← Studio';
      const mark=by('.room-mark');
      mark.href=home;
      mark.querySelector('span').textContent='Studio';
      mark.setAttribute('aria-label','Return to Glass Studio');
    };
    return;
  }

  const models=by('.models');
  const controls=[by('#light'),by('#lamp')];
  const formats=all('[data-format]');
  const switches=all('[data-view]'), presets=all('[data-preset]');
  const press=(el,on)=>el.setAttribute('aria-pressed',String(on));
  const indexOf=id=>patterns.findIndex(p=>p[0]===id);
  const group=()=>Math.floor(indexOf(state[floor].design)/3);
  let page=group(), undo, timer;
  function message(text){
    clearTimeout(timer);
    by('.status').textContent=text;
    timer=setTimeout(()=>by('.status').textContent='',4000);
  }
  function setFloor(f){
    floor=f; bare=false; page=group();
    render();
  }
  function choose(id){
    state[floor].design=id;
    bare=false;page=group();
    render();
  }
  function chooseFrame(i) {
    state[floor].frame=i;
    bare=false;
    render();
  }
  function changePage(offset) {
    if(view==='frames'){
      chooseFrame((state[floor].frame+offset+frames.length)%frames.length);
    } else if(view==='all'){
      page=(page+offset+patterns.length/3)%(patterns.length/3);
      render();
    } else if(view==='floors') {
      setFloor(roomsByFloor[(roomsByFloor.indexOf(floor)+offset+4)%4]);
    } else {
      choose(patterns[(indexOf(state[floor].design)+offset+patterns.length)%patterns.length][0]);
    }
  }
  const floorTabs=roomsByFloor.map(f=>{
    const tab=document.createElement('button');
    tab.type='button';
    tab.dataset.room=f;
    tab.innerHTML='<span class="floor-chip"></span><span><small>Floor 0'+f+'</small>'+rooms[f][1]+'</span>';
    tab.addEventListener('click',()=>setFloor(f));
    by('.room-picker').append(tab);
    return tab;
  });
  const swatches=patterns.map(([id,key,label])=>{
    const button=document.createElement('button');
    button.type='button';button.className='sample';
    button.dataset.pattern=key;
    button.title=label;button.setAttribute('aria-label',label);
    button.innerHTML='<span class="chip"></span><span class="tick" aria-hidden="true">✓</span>';
    button.addEventListener('click',()=>choose(id));
    button.addEventListener('mouseenter',()=>by('.swatch-label').textContent=label);
    button.addEventListener('mouseleave',()=>by('.swatch-label').textContent=pattern(state[floor].design)[2]);
    by('.samples').append(button);
    return button;
  });
  // Reuse four actual door models. This also allows several rooms to use the same pane.
  const previews=roomsByFloor.map((f,i)=>{
    const model=by('#model').content.firstElementChild.cloneNode(true);
    model.addEventListener('click',()=>{
      if(view==='one'||bare) by('.try-room').click();
      else if(view==='floors') setFloor(f);
      else if(view==='frames') chooseFrame(i);
      else {
        view='one';
        choose(patterns[page*3+i][0]);
        by('[data-view=one]').focus({preventScroll:true});
      }
    });
    models.append(model);
    return model;
  });
  function render(){
    const setting=state[floor], compare=view==='all'&&!bare, lineup=view==='floors'&&!bare;
    const selected=pattern(setting.design), framing=view==='frames'&&!bare;
    document.body.classList.toggle('desktop',format==='desktop');
    formats.forEach(b=>press(b,format===b.dataset.format));
    document.body.classList.toggle('framing',framing);
    document.body.classList.toggle('comparing',compare||lineup||framing);
    document.body.classList.toggle('lineup',lineup);
    by('#design-title').textContent=bare?'Original walnut':compare?
      'Designs '+(page*3+1)+' – '+(page*3+3)+' of '+patterns.length:lineup?'Editing floor 0'+floor:selected[2]+' · '+frames[setting.frame][1];
    const cycle=framing?'frame':lineup?'floor':compare?'designs':'design';
    by('.prev').setAttribute('aria-label','Previous '+cycle);
    by('.next').setAttribute('aria-label','Next '+cycle);
    by('.prev').hidden=by('.next').hidden=bare;
    by('.swatch-label').textContent=selected[2];
    press(by('.before'),bare);
    by('.before').textContent=bare?'Show glass':'Original door';
    switches.forEach(b=>press(b,!bare&&view===b.dataset.view));
    presets.forEach((b,i)=>press(b,lighting[i][0]===setting.light && lighting[i][1]===setting.lamp));
    swatches.forEach((b,i)=>press(b,!bare&&patterns[i][0]===setting.design));
    for(const [i,tab] of floorTabs.entries()){
      const f=roomsByFloor[i];
      const [,key,label]=pattern(state[f].design);
      tab.dataset.pattern=key;
      tab.title='Floor 0'+f+' · '+label;
      tab.setAttribute('aria-label','Floor 0'+f+', '+rooms[f][1]+', '+label);
      press(tab,floor===f);
    }
    for(const [i,model] of previews.entries()){
      model.hidden=i>=(lineup?4:framing?frames.length:compare?3:1);
      if(model.hidden)continue;
      const f=lineup?roomsByFloor[i]:floor;
      const [id,,name]=compare?patterns[3*page+i]:pattern(state[f].design);
      model.querySelector('.nameplate-level').textContent='Floor 0'+f;
      model.querySelector('.nameplate-title').textContent=rooms[f][1];
      const chosen=framing?setting.frame===i:lineup?floor===f:id===setting.design;
      model.querySelector('.sample-name').textContent=framing?frames[i][1]:name;
      model.classList.toggle('chosen',chosen);
      if(framing||lineup) press(model,chosen);
      else model.removeAttribute('aria-pressed');
      model.setAttribute('aria-label',framing?frames[i][1]+', '+name+', floor 0'+floor:lineup?'Edit floor 0'+f+', '+name:compare?'Inspect '+name:'Preview door to '+rooms[f][1]);
      fit(model.querySelector('.door-art'),id,framing?{...setting,frame:i}:state[f]);
    }
    for(const input of controls){
      const value=setting[input.id];
      input.value=value;
      input.style.setProperty('--v',value+'%');
      input.parentNode.querySelector('output').value=value+'%';
    }
    controls[0].disabled=bare;
    const params=query();
    by('.try-room').href=rooms[floor][0]+'.html'+params+'#door';
    by('.lift-test').href='index.html?inlays='+code()+'#lift';
    const applied=read(active);
    const unchanged=!applied && code()===siteDoors;
    if (undo && undo.after!==code()) undo=null;
    by('.apply').textContent=unchanged?'Portfolio defaults':applied===code()||code()===siteDoors?'Restore site defaults':'Use in this browser';
    by('.apply').disabled=bare||unchanged;
    by('.to-all').textContent=undo?'Undo all floors':framing?'Frame all floors':'Apply to all floors';
    by('.to-all').disabled=bare;
    save(drafts,code());
    try {history.replaceState(history.state,'','studio.html'+params)}catch {}
  }
  by('.prev').addEventListener('click',()=>changePage(-1));
  by('.next').addEventListener('click',()=>changePage(1));
  formats.forEach(b=>b.addEventListener('click',()=>{format=b.dataset.format;render()}));
  switches.forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;page=group();bare=false;render()}));
  by('.before').addEventListener('click',()=>{bare=!bare;render()});
  presets.forEach((button,i)=>button.addEventListener('click',()=>{
    [state[floor].light,state[floor].lamp]=lighting[i];
    render();
  }));
  for (const input of controls) input.addEventListener('input',()=>{
    state[floor][input.id]=input.valueAsNumber;
    render();
  });
  by('.reset').addEventListener('click',()=>{
    state[floor]=defaults(floor);setFloor(floor);message('Floor 0'+floor+' reset.');
  });
  by('.to-all').addEventListener('click',()=>{
    if(undo){
      Object.assign(state,undo.before);undo=null;message('Previous choices restored.');
    } else {
      const before={};
      for(const f of roomsByFloor){
        before[f]={...state[f]};
        if(view==='frames') state[f].frame=state[floor].frame;
        else state[f]={...state[floor]};
      }
      undo={before,after:code()};
      message(view==='frames'?'Frame copied. Glass and lighting kept.':'Copied to all four studio doors.');
    }
    setFloor(floor);
  });
  by('.apply').addEventListener('click',()=>{
    const restore=read(active)===code() || code()===siteDoors;
    const ok=save(active,restore?'':code());
    if(ok) undo=null;
    if(ok && restore){
      for(const f of roomsByFloor) state[f]=defaults(f);
      page=group();
    }
    message(ok?(restore?'Site defaults restored.':'Saved to this browser’s portfolio.'):'Storage unavailable. Try your set in the lift.');
    render();
  });
  render();
})();
