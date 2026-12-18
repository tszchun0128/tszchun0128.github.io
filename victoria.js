/* Victoria Harbour. Coordinates below describe a 1900-unit view of the quay.
   Near objects travel faster than distant ones. The water samples their
   combined light across the waterline of each vessel. No images are warped. */
// Adapted from the portfolio's B · Harbour postcard study. The window,
// paper and immersive view share the painted layers and one set of wave buffers.
window.createVictoriaHarbour = function () {
'use strict';
const {sin,cos,PI,min,max,floor,abs,pow,exp}=Math,tau=PI*2;
const clamp=(n,a=0,b=1)=>min(b,max(a,n));
let seed=550801;
const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),rand=(a,b)=>a+rnd()*(b-a),pick=arr=>arr[floor(rnd()*arr.length)];
const surface=(w,h,read=false)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv.getContext('2d',{willReadFrequently:read})};
const path=(c,d,col,w)=>{const p=new Path2D(d);if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}};
const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
const circle=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
const line=(c,x,y,b,d,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(b,d);c.stroke()};
const colors=(g,t)=>{t.forEach((s,i)=>g.addColorStop(i/(t.length-1),s));return g};
const vert=(c,y,b,t)=>colors(c.createLinearGradient(0,y,0,b),t);
const lamp=(c,x,y,r,col='#ffab53')=>{let g=colors(c.createRadialGradient(x,y,0,x,y,r),[col+'dc',col+'45',col+'00',col+'00']);rect(c,x-r,y-r,r*2,r*2,g)};
const texture=surface(176,176);
const paper=texture.createImageData(176,176);
for(let i=0;i<paper.data.length;i+=4){paper.data[i]=paper.data[i+1]=paper.data[i+2]=rnd()<.48?24:250;paper.data[i+3]=rnd()*58}
texture.putImageData(paper,0,0);
const grain='url("'+texture.canvas.toDataURL()+'")';
let sea,ctx;
const palette=['#ffd89d','#ffb070','#fff1c9','#b3dcdf','#ff9e75','#ffddac'];
const original=1900,span=2500,left=-(span-original)/2,headroom=980;
const noisegrid=Float32Array.from({length:65536},()=>rnd()-.5);
function noise(x,y){
  const a=floor(x),b=floor(y),i=(a+256*b)&65535;
  let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
  return (noisegrid[i]*(1-u)+noisegrid[(i+1)&65535]*u)*(1-v)+(noisegrid[(i+256)&65535]*(1-u)+noisegrid[(i+257)&65535]*u)*v;
}
const sunX=1204,sunY=-358;
function makeSky(){
  const c=surface(span,headroom);c.translate(-left,headroom);
  rect(c,left,-headroom,span,headroom,vert(c,-900,-75,['#171839','#373257','#745274','#d47c77','#f8a36f','#ffdc94']));
  const g=colors(c.createRadialGradient(sunX,sunY,0,sunX,sunY,740),['#fff1b5','#ffb168b4','#ff915b36','#dd645000']);
  rect(c,left,-980,span,980,g);
  // Cirrus, rendered once with turbulence at several different scales.
  let data=c.getImageData(0,0,span,headroom),d=data.data;
  for(let j=0,k=0;j<headroom;j++)for(let i=0;i<span;i++,k+=4){
    const x=i/283,y=j/56+x*.22,xx=x+noise(x,y*.15)*.11;
    const n=noise(xx,y)*.67+noise(xx*2.5,y*1.8)*.22+noise(xx*5,y*4)*.12+noise(x*17,y*12)*.052;
    const a=clamp((n-.045)*2.3)*.58,b=(rnd()-.5)*8+15*clamp(.15-abs(n-.05))*1.9;
    d[k]=d[k]*(1-a)+a*145+b;d[k+1]=d[k+1]*(1-a)+a*77+b;d[k+2]=d[k+2]*(1-a)+a*92+b;
  }
  c.putImageData(data,0,0);
  lamp(c,sunX,sunY,250,'#ffe5a6');lamp(c,sunX,sunY,122,'#ffef9a');
  circle(c,sunX,sunY,40,'#fff5bf');
  for(let i=0;i<110;i++){
    let x=rand(left,span),y=rand(-760,-465);circle(c,x,y,rand(.35,1.45),'#fff9df85');
  }
  for(let i=0;i<92;i++){
    const x=rand(left,span),y=rand(-351,-145);rect(c,x,y,rand(24,210),rand(.35,1.35),'#ffedbc4a');
  }
  return c.canvas;
}
function hills(){
  const c=surface(span,650);c.translate(-left,650);
  for(let i=0;i<4;i++){
    c.beginPath();c.moveTo(left,0);
    for(let x=left;x<=left+span;x++){
      const mountain=90*exp(-(((x-589)/470)**2))+72*exp(-(((x-1750)/290)**2));
      const y=-(203-i*47)-mountain+noise(x/174,3+i)*68+noise(x/33,i)*14+noise(x/7,4+i)*7+(rnd()-.5)*6;
      c.lineTo(x,y);
    }
    c.lineTo(left+span,0);c.fillStyle=['#d5826a','#a5686b','#76566a','#53465e'][i];c.fill();
  }
  for(let x=left;x<=left+span;x+=rand(1.5,9)){
    let y=-60-80*exp(-(((x-589)/470)**2))-19*sin(.043*x)+rand(-18,63);
    c.globalAlpha=rand(.26,.6);rect(c,x,y,rand(1,5),1.2,'#ffd79f');
  }
  c.globalAlpha=1;
  lamp(c,sunX,-232,534,'#ffb070');
  return c.canvas;
}
function city(){
  const c=surface(span*1.4,620*1.4);c.scale(1.4,1.4);c.translate(-left,620);
  function tower(x,y,w,h,i=1,type=0){
    let top=y-h,side=w*rand(.16,.47),wide=w-side,col=pick(palette),ink=pick([['#796075','#51495d','#37384b'],['#85666c','#5e4656','#342d3f'],['#736679','#4c5166','#273747']])[i];
    let wash=[.32,.2,.05][i],step=i===0?3.7:5.5;
    const tint=pick(['#e99b79','#c08b84','#8f87a5']);
    rect(c,x,top,w,h,ink);
    rect(c,x,top,wide,h,vert(c,top,y,[tint+'75','#241b3900','#1c243671']));
    rect(c,x+wide,top,side,h,'#0e142152');
    rect(c,x+(x>sunX?0:w-1.4),top,1.4,h,'#f6b78080');
    if(!type){
      rect(c,x+w*.14,top-6,w*.59,6,ink);
      if(rnd()>.42){
        rect(c,x+w*.6,top-15,1.1,15,ink);
        circle(c,x+w*.6,top-15,1.1,'#ff8a68');
      }
    }
    for(let r=top+3;r<y-3;r+=step){
      const on=rnd(),winColor=pick([col,col,col,'#ffc485','#ffdeb9']);
      rect(c,x+1,r,w-2,step*.46,'#1518343f');
      for(let j=x+1.2;j<x+w-3;j+=4.3){
        if(rnd()+(on>.77?.25:0)>.67){
          c.globalAlpha=rand(.25,.83)-wash;
          rect(c,j,r,rand(1.9,3.5),step*.47,winColor);
        }
      }
      c.globalAlpha=1;
    }
    if(type===1){
      // The stepped silhouette of Two IFC.
      for(let k=0;k<6;k++){
        const h0=k*6.3+3;
        rect(c,x+k*2,top-h0,w-k*4,7,'#594357');
        rect(c,x+3+k*2,top-h0,w-k*4-6,1.4,'#efb388');
      }
      for(let k=0;k<12;k++){
        const px=x+3+(w-6)*k/11,h0=sin(k*PI/11)*34;
        rect(c,px,top-h0,1.4,h+h0,'#1417337d');rect(c,px,top-h0-5,1.8,26,'#ffc88a');
      }
      lamp(c,x+w/2,top-20,66,'#ffb36b');
    }else if(type===2){
      const white='#ffedc9d0';
      c.save();c.translate(x,top);
      path(c,'M0 0V-89L'+w*.52+' 0Z','#443b53');
      [[0,0,w,110],[0,-89,0,h],[w*.52,-42,w*.52,h],[w,0,w,h],[0,-89,w*.52,0],[w,0,0,110],[0,110,w,229],[w,110,0,229],[0,229,w,342],[w,229,0,342]].forEach(([a,b,k,l])=>line(c,a,b,k,l,white,1.9));
      line(c,0,-89,0,-134,ink,1.8);line(c,w*.14,-71,w*.14,-120,ink,1.6);
      circle(c,0,-134,2,'#ff9e7f');lamp(c,0,-134,11);
      c.restore();
    }else if(type===3){
      c.save();c.translate(x,top);
      path(c,'M0 0L'+w*.5+' -40L'+w+' 0Z','#946369');
      path(c,'M0 0L'+w*.5+' -40L'+w+' 0M'+w*.5+' -40V-108','#ffd291',2);
      for(let r=0;r<8;r++)rect(c,r*w/8,0,1.2,h,'#ffd09c8c');
      circle(c,w*.5,-108,2,'#fff3c5');lamp(c,w*.5,-108,21,'#f9a34e');c.restore();
    }else if(rnd()<.22){
      rect(c,x,top+1,w,1.65,col);if(rnd()<.5)rect(c,x,top+1,1.6,h,col+'a3');
    }
  }
  for(let x=left;x<left+span;){let w=rand(10,44);tower(x,0,w,rand(68,184),0);x+=w-rand(1,7)}
  for(let x=left;x<left+span;){let w=rand(24,68);tower(x,0,w,rand(88,234)*(.95-.51*exp(-(((x-sunX)/190)**2))),1);x+=w-rand(1,7)}
  tower(94,-12,86,290,1,3);tower(280,-8,60,255,1);tower(643,-10,71,287,1);tower(791,-8,79,355,1,1);
  tower(899,-10,59,239,1);tower(969,-6,76,288,1,2);tower(1316,-18,76,246,1);tower(1480,-9,71,278,1,3);tower(1678,0,100,411,1,1);
  tower(1808,-8,67,245,1);tower(1856,0,58,212,1);
  for(let x=left;x<left+span;){let w=rand(16,67);tower(x,-5,w,rand(31,105),2);x+=w-rand(1,5)}
  rect(c,left,-21,span,24,'#302537');
  // Promenade, piers and observation wheel.
  c.save();c.translate(1135,-57);c.strokeStyle='#f8b083';c.lineWidth=2;
  c.beginPath();c.arc(0,0,43,0,tau);c.stroke();
  for(let j=0;j<36;j++){c.rotate(tau/36);line(c,0,0,0,42,'#ffca9c69',.75);circle(c,0,43,2.25,'#ffe4a0')}
  path(c,'M-22 47L0 0 22 47','#c5b3ab',4);c.restore();
  for(let x=left;x<left+span;x+=rand(2,9)){
    let y=-rand(5,23),color=pick(palette);
    rect(c,x,y,rand(1,7),rand(1.2,3),color);if(rnd()<.29)lamp(c,x,y,rand(6,26),color)
  }
  rect(c,left,-7,span,2,'#ffb07b98');
  lamp(c,sunX,-188,732,'#ff995a');lamp(c,430,-117,420,'#e08d60');
  return c.canvas;
}
function junk(){
  const c=surface(1220,1240);c.scale(2,2);c.translate(305,585);
  const dark='#241520',wood='#60312b',gold='#edac66',rope='#29141ccb';
  c.lineCap='round';
  function sail(x,y,s,tilt,lit){
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s);
    rect(c,-6,-410,12,467,dark);rect(c,1,-410,1.7,467,'#c68c57');
    circle(c,0,-413,5,'#3f2322');
    path(c,'M1 -402Q-30 -389 -62 -411L-47 -387Q-27 -373 2 -387Z','#a12721');
    const nodes=[[-123,-439,5,-341],[-166,-361,21,-278],[-196,-269,35,-218],[-214,-182,47,-156],[-212,-85,57,-93],[-197,-5,65,-25]];
    for(let i=0;i<nodes.length-1;i++){
      const [a,b,d,e]=nodes[i],[f,g,h,k]=nodes[i+1];
      c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.quadraticCurveTo(d+10,(e+k)/2,h,k);c.lineTo(f,g);
      c.quadraticCurveTo((a+f)/2-13,(b+g)/2,a,b);c.closePath();
      c.fillStyle=colors(c.createLinearGradient(a,b,d,e),[lit?'#7b111b':'#5a1125','#b6241e',lit?'#dd3c1c':'#bf2418',lit?'#f05423':'#e84320','#9d161b']);c.fill();
      c.save();c.clip();
      c.fillStyle=colors(c.createLinearGradient(a,b,f,g),['#220c249e','#ec633616','#ffae5316','#2c060d5e']);c.fill();
      for(let j=0;j<64;j++){
        const t=j/64;
        line(c,a+(d-a)*t,b+(e-b)*t-4,f+(h-f)*t-6,g+(k-g)*t+3,j%9===0?'#2e0a1288':pick(['#4f101020','#f7b37519']),j%9===0?1.1:.65);
      }
      for(let j=0;j<230;j++){
        let x=rand(-222,70),y=rand(b-3,g+43);
        line(c,x,y,x+rand(1,7),y+rand(-3,3),rnd()>.5?'#ffc7a923':'#36092120',.9)
      }
      c.restore();
      c.strokeStyle='#480f18';c.lineWidth=2.6;c.stroke();
    }
    for(let i=0;i<nodes.length;i++){
      const [a,b,d,e]=nodes[i];
      line(c,a-5,b,d+7,e,dark,4.2);line(c,a-4,b-2,d+7,e-2,'#ffb8726c',1.2);
      if(i>0)line(c,a,b,-191,43,rope,.85);
      circle(c,a,b,3,'#271327');
    }
    line(c,0,-341,0,51,'#281516',5.2);
    line(c,-123,-439,0,-365,rope,1.5);
    line(c,0,-410,62,-25,rope,1.2);
    line(c,-123,-439,-193,-4,rope,1);
    c.restore();
  }
  line(c,-65,-399,258,-99,rope,1.6);line(c,106,-515,-239,-88,rope,1.6);
  sail(-111,-121,.62,-.04,false);sail(89,-111,1.01,-.025,true);sail(202,-106,.53,.06,true);
  for(const [x,y,z,k] of [[-114,-373,-210,-67],[77,-511,260,-116],[79,-510,201,-315],[-89,-553,85,-427],[200,-315,219,-82],[194,-119,-218,-100],[-105,-122,-225,-95],[153,-138,99,-76]]){
    line(c,x,y,z,k,rope,1.2)
  }
  // Warm saloon windows and each clinker plank on the hull.
  path(c,'M-216-108H157L191-73H-200Z',dark);
  rect(c,-206,-111,388,12,dark);rect(c,-201,-112,381,2,'#c78857');
  for(let k=0;k<14;k++){
    let x=-181+k*23.7;
    rect(c,x,-98,17,30,vert(c,-98,-68,['#b95d2c','#ffd782','#ef842b']));rect(c,x+9,-98,1.3,30,'#4c1c1a');
    rect(c,x,-91,17,1.6,'#722c28');lamp(c,x+7,-83,29,'#ffad43');
  }
  path(c,'M-263-107Q-173-49 129-73Q205-79 270-113L214-20Q189 1 128 3H-165Q-213 0 -263-107',vert(c,-120,-2,['#92432d','#462126','#1a1626','#120f1b']));
  path(c,'M-262-104Q-187-54 129-73Q209-81 275-116',dark,9);
  path(c,'M-262-109Q-187-59 129-78Q209-86 275-121',gold,1.8);
  path(c,'M-236-73Q-177-42 142-59Q199-64 251-89M-226-58Q-115-27 147-46Q199-50 242-74M-211-42Q-86-17 155-34Q198-37 231-59M-199-29Q-100-8 159-22Q197-25 219-43','#ab554c7a',1.3);
  path(c,'M-252-109L-257-143Q-197-110-148-109M175-79L175-105L271-144L274-116M-241-115L-246-132M-226-104L-230-124M-207-101L-207-118M205-86L201-115M228-92L227-125M249-105L249-135',dark,3);
  circle(c,222,-76,10,dark);circle(c,222,-76,7,'#eac589');circle(c,223,-76,4,'#110c1c');
  for(let k=0;k<13;k++){let x=-187+k*29;line(c,x,-68,x,-39,dark,4.5)}
  for(const [x,y] of [[-229,-121],[-73,-120],[90,-126],[247,-118]]){
    line(c,x,y+7,x,y-23,dark,2);circle(c,x,y,8,'#df551a');lamp(c,x,y,51);circle(c,x,y,4,'#ffefad');
  }
  return c.canvas;
}
function ferry(){
  const c=surface(640,212);c.scale(2,2);c.translate(160,100);
  const hull='#1a2832';
  path(c,'M-158-26L-122 0H106L149-25Z',hull);
  rect(c,-136,-35,257,12,'#be9c75');rect(c,-125,-61,236,28,'#1b3039');
  path(c,'M-105-61L-82-79H71L91-61Z',hull);rect(c,0,-94,3,32,hull);
  for(let i=-115;i<112;i+=12){rect(c,i,-55,9,11,pick(palette));lamp(c,i,-47,15)}
  rect(c,-132,-62,253,4,'#eacda3');rect(c,-148,-35,289,2,'#f2c48e');
  return c.canvas;
}
const sky=makeSky(),peaks=hills(),buildings=city(),boat=junk(),launch=ferry();
const flickers=Array.from({length:160},()=>[rand(left,left+span),-rand(8,42),rand(.7,2.2),rand(0,tau),pick(palette)]);
const flares=Array.from({length:410},()=>[rand(-1,1),rnd(),rand(0,tau),rand(.003,.025)]);
const wave=Float32Array.from({length:4096},(_,i)=>sin(tau*i/4096));
let mirror=surface(1,1,true),water=surface(1,1),ripples;
function reflection(W,H,hz,time,S,sun){
  // Scan rows along the receding horizontal plane. Ripple size grows in
  // proportion to distance from shore. Sample the skyline at changing angles.
  const w=mirror.canvas.width,h=water.canvas.height,mh=mirror.canvas.height;
  const ratio=w/W;
  mirror.drawImage(sea,0,0,W,hz,0,0,w,mh);
  const src=mirror.getImageData(0,0,w,mh).data,d=ripples.data;
  const t=time*69,amp=ratio*S;
  for(let j=0,p=0;j<h;j++){
    const f=(j+1)/h,a=pow(f,.68),j2=amp*(5+52*a);
    const k=floor(3080*Math.log1p(f*8)),z=j*7;
    const drift=wave[(k-t*2.54)&4095]*.64 + wave[(2*k+t*1.6)&4095]*.35;
    const ln=noisegrid[(z+300)&65535]*.5+drift;
    const shade=.77-.43*f,baseR=31+8*a,baseG=21+9*a,baseB=35+12*a;

    for(let i=0;i<w;i++,p+=4){
      const wobble=wave[(i*37-k+t)&4095]*.47+wave[(i*13+k*4.3-t*2.5)&4095]*.46+wave[(i*79-k*6.6+t*3.1)&4095]*.21;
      const amount=ln+wobble+noisegrid[(p>>2)&65535]*.22;
      const sy=clamp((mh-2-(j*1.53*(.82+.57*f)+amount*j2))|0,0,mh-1);
      const sx=clamp((i+wobble*(1.6+6*a))|0,0,w-1);
      const b=4*(w*sy+sx),sh=shade+amount*.068+noisegrid[(j*43+211)&65535]*.067;
      let spec=max(0,src[b]-161)*.44+max(0,wobble+.34*ln-.53)*18;
      let nx=(i-sun*ratio)/(amp*(18+164*a));
      const gold=max(0,(amount+.61)*117)/(1+nx*nx*4);
      d[p]=baseR+src[b]*sh+spec+gold;
      d[p+1]=baseG+src[b+1]*sh+spec*.8+gold*.63;
      d[p+2]=baseB+src[b+2]*sh+spec*.66+gold*.31;
      d[p+3]=255;
    }
  }
  water.putImageData(ripples,0,0);
  ctx.drawImage(water.canvas,0,hz,W,H-hz);
  for(const [x,y,ph,size] of flares){
    const d=y*y,dx=sun+x*(44+d*317)*S;
    const s=sin(ph*15+d*77+time*(3.8+ph*.48));
    if(s>.06){
      ctx.globalAlpha=(.15+.84*s)*(1-abs(x))*(1-d*.46);
      let span=(3+size*2400*d)*S;
      rect(ctx,dx,hz+d*(H-hz)+sin(ph+time)*d*5,span,max(.65,(.9+d)*S),'#ffdda0');
    }
  }
  ctx.globalAlpha=1;
}
function vessel(img,x,y,w,h,t,id){
  const c=ctx,scale=w/(id?610:320);
  // Reflection is cut into wavelets, the hull has its own moving waterline.
  c.save();c.translate(x,y);
  const hei=id?585:100;
  for(let k=0;k<125;k++){
    let r=k/125,u=sin(t*2+k*2.18)*.53+sin(t*3.4-k*.79)*.47;
    let dy=r*h*.74,sy=clamp(floor((hei-r*h*1.3/scale+u*(2+r*69))*2),2,img.height-7);
    c.globalAlpha=(.74-.65*r)*(.92+.08*u);
    const spread=w*(.009+r*.125)*u;
    c.drawImage(img,0,sy-2,img.width,5,-w/2+spread,dy,w,h*.74/125+1);
  }
  c.globalAlpha=1;
  for(let i=0;i<82;i++){
    const q=(i*.714+1.7+t*.26)%1,g=sin(i*54)*.5+.5;
    let dx=(id?-1:1)*w*(q*.86+.15),yy=(g-.45)*(.18*q+.018)*w+q*w*.016;
    c.globalAlpha=.52*pow(1-q,1.3);
    line(c,dx,yy,dx+cos(i*44)*w*.09,yy+q*w*.005,'#ffcb94',max(.6,w*.0035));
  }
  c.globalAlpha=1;
  const bob=w*.0033*sin(t*1.38);
  c.translate(0,bob);c.rotate(sin(t*1.07+.38)*.0076);
  c.drawImage(img,-w/2,-hei*scale,w,h);
  c.restore();
}
function draw(t,zoom){
  const W=sea.width,H=sea.height,ratio=W/H,portrait=clamp((1.42-ratio)/.89);
  ctx.globalAlpha=1;
  const S=max(W/2490,min(W/(1900-800*portrait),H/860));
  const hz=Math.round(H*(.616-.043*zoom+.06*clamp(ratio-2.12)));

  // The camera advances through planes at different depths.
  const center=W/2+zoom*W*.026;
  function lay(img,distance){
    const sc=S/(1-zoom/distance);
    ctx.drawImage(img,center-sc*span/2,hz-img.height*sc*span/img.width,sc*span,img.height*sc*span/img.width);
    return sc;
  }
  rect(ctx,0,0,W,H,vert(ctx,0,H,['#242042','#ffb97e','#1a2338']));
  const sk=S/(1-zoom/75);
  if(hz>headroom*sk){
    // Retain the same solar altitude on a tall phone. Only the upper sky
    // needs extra height, so project its clouds up to the top of the frame.
    const band=460,cut=hz-(headroom-band)*sk,x=center-sk*span/2;
    ctx.drawImage(sky,0,0,span,band,x,0,span*sk,cut+1);
    ctx.drawImage(sky,0,band,span,headroom-band,x,cut,span*sk,hz-cut);
  }else lay(sky,75);
  const sun=center+(sunX-950)*sk;
  lay(peaks,28);const cs=lay(buildings,13);
  circle(ctx,sun,hz+sunY*sk,39*sk,'#fff1b8af');
  for(const [x,y,r,p,col] of flickers){
    ctx.globalAlpha=.42+.38*sin(t*p+2*x);
    circle(ctx,center+(x-950)*cs,hz+y*cs,r*cs,col);
  }
  ctx.globalAlpha=1;
  reflection(W,H,hz,t,S,sun);
  for(let i=0;i<7;i++){
    const z=1+i*.11,dx=((.545+i*.015+t*.008*z)%1.3-.15)*W,yy=hz-S*(425+28*sin(i*3.2)+11*i+sin(i+t*.78)*8);
    const fly=sin(t*(3.7+i*.23)+i*5.37)*5;
    ctx.save();ctx.translate(dx,yy);ctx.scale(S*z*.69,S*z*.69);
    path(ctx,'M-11 '+fly+'Q-3 -3 0 1 Q3 -3 10 '+(fly-1),'#452934',1.63);ctx.restore();
  }
  const otherX=(.832-(t*.010)%1.32)*W;
  const fw=S*(228+zoom*32);
  vessel(launch,(otherX<-.16*W?otherX+W*1.32:otherX)-zoom*.09*W,hz+S*43,fw,fw*106/320,t,false);
  const sc=min(S*(1+.27*zoom)*(1+.25*portrait),H/820),bw=610*sc*(.966-.18*portrait);
  const range=W+bw*1.05;
  const x=(range+W*(.27+portrait*.12)+bw*.53+t*W*.019)%range-bw*.53+zoom*W*.065;
  const y=hz+min(H*(.17+.055*zoom),sc*208);
  vessel(boat,x,y,bw,bw*620/610,t,true);
}

function paint(target,seconds,zoom=0) {
  sea=target;
  ctx=sea.getContext('2d',{alpha:false});
  const {width:w,height:h}=sea;
  // Sample fewer rows on large displays. The drawing itself stays crisp.
  const res=min(1,900/w,Math.sqrt(440000/(w*h)));
  const mw=max(1,Math.round(w*res)), mh=max(2,Math.round(h*res));
  if(!ripples || mirror.canvas.width!==mw || mirror.canvas.height+water.canvas.height!==mh) {
    mirror.canvas.width=water.canvas.width=mw;
    mirror.canvas.height=Math.round(mh*.61);
    water.canvas.height=mh-mirror.canvas.height;
    ripples=water.createImageData(mw,water.canvas.height);
  }
  draw(seconds,zoom);
}
return {paint,grain};
};
