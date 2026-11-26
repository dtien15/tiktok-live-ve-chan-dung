'use strict';
// DELUXE — golden-hour Manhattan art corner.
// Loaded last: restyles scene, gallery, easel, HUD and adds a particle/celebration layer.
// Motion, drawing masks and painter rig from earlier layers are untouched.
(function(){
  const TAU=Math.PI*2;
  const GOLD='#f2c867',PLUM='#2a1640',PLUM2='#3a1f57',CREAM='#fff1d6',ROSE='#ff6f9c';
  const lerp=(a,b,u)=>a+(b-a)*u;
  const sat=u=>Math.max(0,Math.min(1,u));
  const easeOutBack=u=>{const k=1.70158;u=sat(u)-1;return 1+(k+1)*u*u*u+k*u*u;};
  function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  function lin(x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([o,col])=>g.addColorStop(o,col));return g;}
  function rad(x,y,r0,r1,stops,x1=x,y1=y){const g=c.createRadialGradient(x,y,r0,x1,y1,r1);stops.forEach(([o,col])=>g.addColorStop(o,col));return g;}
  function fill(x,y,w,h,style){c.fillStyle=style;c.fillRect(x,y,w,h);}
  function display(str,x,y,size,color,stroke=null,lw=0,align='center',maxW){
    c.font=`800 ${size}px "Baloo 2", Itim, sans-serif`;c.textAlign=align;c.textBaseline='middle';
    if(stroke&&lw){c.lineJoin='round';c.strokeStyle=stroke;c.lineWidth=lw;c.strokeText(String(str),x,y,maxW);}
    c.fillStyle=color;c.fillText(String(str),x,y,maxW);
  }
  function label(str,x,y,size,color,align='center',maxW,weight=700){
    c.font=`${weight} ${size}px "Baloo 2", Itim, sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(String(str),x,y,maxW);
  }
  function goldText(w,y,h){return lin(0,y-h/2,0,y+h/2,[[0,'#fff6c9'],[.45,'#ffd66b'],[.55,'#f0a93a'],[1,'#ffe39a']]);}
  function outline(x,y,w,h,stroke,width=2,r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  function glow(x,y,r,color,alpha=1){c.save();c.globalAlpha=alpha;c.fillStyle=rad(x,y,0,r,[[0,color],[1,color.slice(0,7)+'00']]);c.fillRect(x-r,y-r,r*2,r*2);c.restore();}

  // ---------- Vector icons ----------
  function heartShape(x,y,s,color,stroke=null,lw=0){c.beginPath();const t=y-s*.5;c.moveTo(x,t+s*.3);c.bezierCurveTo(x,t,x-s*.5,t,x-s*.5,t+s*.3);c.bezierCurveTo(x-s*.5,t+s*.6,x,t+s*.78,x,t+s);c.bezierCurveTo(x,t+s*.78,x+s*.5,t+s*.6,x+s*.5,t+s*.3);c.bezierCurveTo(x+s*.5,t,x,t,x,t+s*.3);c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
  function starShape(x,y,r,color,rot=0,inner=.46,stroke=null,lw=0){c.beginPath();for(let i=0;i<10;i++){const a=rot-Math.PI/2+i*Math.PI/5,rr=i%2?r*inner:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.stroke();}}
  function crownShape(x,y,w,color='#ffd45e'){const h=w*.62;c.save();c.translate(x,y);c.beginPath();c.moveTo(-w/2,h*.45);c.lineTo(-w/2,-h*.25);c.lineTo(-w/4,h*.08);c.lineTo(0,-h*.5);c.lineTo(w/4,h*.08);c.lineTo(w/2,-h*.25);c.lineTo(w/2,h*.45);c.closePath();c.fillStyle=lin(0,-h/2,0,h/2,[[0,'#fff3b0'],[.5,color],[1,'#c9861f']]);c.fill();c.strokeStyle='#5a2a1a';c.lineWidth=Math.max(2,w*.05);c.lineJoin='round';c.stroke();
    for(const [jx,jy,col] of [[-w/2,-h*.25,'#ff5c8a'],[0,-h*.5,'#7fe0ff'],[w/2,-h*.25,'#ff5c8a']])ellipse(jx,jy,w*.07,w*.07,col,'#5a2a1a',Math.max(1.5,w*.03));
    box(-w/2,h*.3,w,h*.2,'#e9a93a','#5a2a1a',Math.max(1.5,w*.04),2);ellipse(0,h*.4,w*.06,w*.06,'#5fd3a0',null);c.restore();}
  function flowerShape(x,y,r,petal='#ff8fb1',center='#ffd45e'){c.save();c.translate(x,y);for(let i=0;i<5;i++){c.save();c.rotate(i*TAU/5);ellipse(0,-r*.55,r*.36,r*.55,petal,'#7a2c47',Math.max(1.5,r*.06));c.restore();}ellipse(0,0,r*.3,r*.3,center,'#7a2c47',Math.max(1.5,r*.06));c.restore();}

  // ---------- Background (cached) ----------
  function skylineBuilding(x,base,w,h,color,lit,r,litColor='#ffcf7a'){fill(x,base-h,w,h,color);for(let wy=base-h+12;wy<base-14;wy+=22)for(let wx=x+7;wx<x+w-10;wx+=15){if(r()<lit){fill(wx,wy,7,11,litColor);}}}
  function brownstone(x,y,w,base,i,r){const cols=['#c8664c','#e49a5c','#a94a66','#cf7d58'];const col=cols[i%4];
    fill(x,y,w,base-y,lin(x,0,x+w,0,[[0,col],[.85,col],[1,'#00000033']]));fill(x,y,w,base-y,lin(0,y,0,base,[[0,'#ffd1a033'],[1,'#00000022']]));
    box(x-5,y-12,w+10,16,'#5b3a35',null,0,3);box(x-2,y+4,w+4,6,'#7d5148',null);
    for(let row=0;row<3;row++)for(let col=0;col<3;col++){const wx=x+19+col*42,wy=y+28+row*56;const lit=r()<.5;
      box(wx-3,wy-3,30,42,'#f3dfc0',null,0,3);
      if(lit){fill(wx,wy,24,36,lin(0,wy,0,wy+36,[[0,'#ffe7a6'],[1,'#ffb85a']]));glow(wx+12,wy+18,40,'#ffcf7a',.35);}
      else fill(wx,wy,24,36,lin(0,wy,0,wy+36,[[0,'#f7a27a'],[.35,'#6d3b5c'],[1,'#3b2240']]));
      line([[wx+12,wy],[wx+12,wy+36]],'#f3dfc0',2);line([[wx,wy+18],[wx+24,wy+18]],'#f3dfc0',2);}
    if(i%2===0){for(const fy of [y+88,y+144]){line([[x+12,fy],[x+w-12,fy]],'#2e2430',4);for(let k=0;k<8;k++)line([[x+14+k*17,fy],[x+14+k*17,fy-14]],'#2e2430',2);line([[x+12,fy-14],[x+w-12,fy-14]],'#2e2430',2);}line([[x+30,y+88],[x+100,y+144]],'#2e2430',3);line([[x+38,y+88],[x+108,y+144]],'#2e2430',2);}
    if(i===1){const ay=base-60;for(let k=0;k<6;k++){const ax=x+8+k*(w-16)/6;line([[ax,ay],[ax+(w-16)/6,ay],[ax+(w-16)/6,ay+26],[ax,ay+26]],'#00000000',1,true,k%2?'#fff3dc':'#d8344f');}for(let k=0;k<6;k++)ellipse(x+8+(k+.5)*(w-16)/6,ay+26,(w-16)/12,7,k%2?'#fff3dc':'#d8344f',null);box(x+40,ay-24,70,20,'#2a1640','#f2c867',2,4);label('CAFÉ',x+75,ay-14,14,GOLD);}
    if(i===3){box(x+12,base-52,w-24,46,'#ffcf7a','#5b3a35',3,3);glow(x+w/2,base-30,90,'#ffcf7a',.5);line([[x+w/2,base-52],[x+w/2,base-6]],'#5b3a35',3);}
  }
  background=function(){
    const cache=document.createElement('canvas');cache.width=1080;cache.height=1920;const target=cache.getContext('2d');
    c.save();c.setTransform(1,0,0,1,0,0);
    // Sunset sky.
    fill(0,0,1080,830,lin(0,0,0,830,[[0,'#1f1543'],[.25,'#4f2569'],[.5,'#b7466c'],[.74,'#f28856'],[1,'#ffd389']]));
    const sr=rng(7);for(let i=0;i<70;i++){c.globalAlpha=.2+sr()*.6;ellipse(sr()*1080,sr()*300,.8+sr()*1.6,.8+sr()*1.6,'#fff3d6',null);}c.globalAlpha=1;
    // Sun with retro bands and long rays.
    c.save();c.globalAlpha=.16;for(let i=0;i<9;i++){const a=.25+i*TAU/9;c.beginPath();c.moveTo(985,85);c.lineTo(985+Math.cos(a-.06)*1400,85+Math.sin(a-.06)*1400);c.lineTo(985+Math.cos(a+.06)*1400,85+Math.sin(a+.06)*1400);c.closePath();c.fillStyle='#ffe2a8';c.fill();}c.restore();
    fill(0,0,1080,830,rad(985,85,10,600,[[0,'#fff4c8'],[.1,'#ffd98acc'],[.38,'#ff9a6a44'],[1,'#ff9a6a00']]));
    ellipse(985,85,66,66,lin(0,19,0,151,[[0,'#fff7d0'],[1,'#ffb86a']]),null);
    c.save();c.beginPath();c.arc(985,85,66,0,TAU);c.clip();for(let k=0;k<5;k++)fill(910,94+k*12,160,2+k*1.5,'#f59a62');c.restore();
    // Far haze skyline with an Empire State and a Chrysler silhouette.
    const fr=rng(21);let x=-20;while(x<1100){const w=46+fr()*70,h=120+fr()*190;skylineBuilding(x,712,w,h,'#9a4a77',.12,fr,'#ffc97a88');x+=w+3;}
    c.fillStyle='#8a3f6e';fill(232,430,96,282,'#8a3f6e');fill(248,392,64,40,'#8a3f6e');fill(262,360,36,34,'#8a3f6e');fill(274,318,12,44,'#8a3f6e');line([[280,318],[280,262]],'#8a3f6e',4);
    fill(760,420,64,292,'#8a3f6e');for(let k=0;k<4;k++){c.beginPath();c.ellipse(792,420-k*26,32-k*7,30-k*6,0,Math.PI,0);c.fillStyle='#8a3f6e';c.fill();}line([[792,316],[792,250]],'#8a3f6e',4);
    // Mid skyline, darker and lit.
    const mr=rng(5);x=-10;while(x<1100){const w=64+mr()*80,h=70+mr()*130;skylineBuilding(x,716,w,h,'#5a2a58',.32,mr);x+=w+mr()*8;}
    fill(0,600,1080,120,lin(0,600,0,720,[[0,'#ff9f6a00'],[1,'#ff9f6a44']]));
    // Brownstone row.
    const br=rng(11);[[0,470],[152,500],[304,478],[456,505]].forEach(([bx,by],i)=>brownstone(bx,by,150,712,i,br));
    // Water tower on the last roof.
    line([[478,505],[470,450]],'#3a2a33',5);line([[530,505],[538,450]],'#3a2a33',5);box(466,404,76,52,'#7b5a44','#2e2430',3,3);for(let k=0;k<4;k++)line([[470,414+k*12],[538,414+k*12]],'#5e4334',2);line([[460,404],[504,378],[548,404]],'#2e2430',3,true,'#5e4a40');
    // Street and crosswalk.
    fill(0,712,1080,104,lin(0,712,0,816,[[0,'#3b2b44'],[1,'#5a4559']]));
    for(let k=0;k<12;k++)fill(20+k*96,761,52,5,'#f3c35a');
    for(let k=0;k<6;k++)fill(318+k*28,720,16,86,'#ffffff22');
    fill(0,806,1080,18,'#efd9b0');fill(0,822,1080,7,'#b4835a');
    // Sidewalk with warm light pool.
    fill(0,829,1080,1091,lin(0,829,0,1920,[[0,'#f3cd98'],[.45,'#dfa874'],[1,'#c08356']]));
    for(let row=0;row<11;row++){const y=845+row*64+row*row*4;line([[0,y],[1080,y]],'#b8906a88',2);}
    for(let col=-3;col<9;col++)line([[460+col*90,829],[460+col*260,1920]],'#b8906a88',2);
    fill(0,829,1080,1091,rad(760,1240,40,640,[[0,'#fff2c855'],[1,'#fff2c800']]));
    // Paint cart between painter and easel.
    box(452,1335,112,20,'#a86d43','#3a2030',4,5);line([[466,1355],[460,1474]],'#6d4630',9);line([[550,1355],[560,1474]],'#6d4630',9);line([[462,1430],[556,1430]],'#6d4630',6);
    for(let i=0;i<4;i++){const px=462+i*24,py=1286-i%2*9;box(px,py,18,50,['#ff7aa2','#5ec8d8','#b58cf0','#ffc94d'][i],'#3a2030',3,4);box(px+4,py-10,10,12,'#fff4db','#3a2030',2,2);fill(px+3,py+6,4,30,'#ffffff55');}
    box(520,1252,30,34,'#e7d3b0','#3a2030',3,4);for(let k=0;k<3;k++)line([[527+k*8,1254],[522+k*11,1208-k*6]],'#c98d4e',4);
    // Flower tub at lower right.
    box(948,1762,112,86,lin(948,0,1060,0,[[0,'#b4593f'],[1,'#7d3a2c']]),'#3a2030',4,10);box(940,1752,128,18,'#c96c4c','#3a2030',4,6);
    const fl=rng(3);for(let i=0;i<9;i++){const fx=958+i*12,fy=1690+fl()*40;curve([1004,1752,fx-10,1730,fx+8,1712,fx,fy],'#3d7a52',5);flowerShape(fx,fy,15,['#ff8fb1','#ffd45e','#ffffff','#c9a2ff'][i%4]);}
    // Gentle global vignette.
    fill(0,0,1080,1920,rad(540,980,520,1250,[[0,'#00000000'],[1,'#1a0b2a77']]));
    c.restore();target.drawImage(canvas,0,0);sceneCache=cache;sceneTheme=(snapshot?.completed||0)%2;
  };

  // ---------- Ambient life (every frame, drawn before the marquee) ----------
  function cloud(x,y,s,alpha){c.save();c.globalAlpha=alpha;c.fillStyle='#ffd6df';for(const [dx,dy,rx,ry] of [[0,0,62,24],[44,-14,46,28],[-44,-6,40,20],[90,4,40,16]]){c.beginPath();c.ellipse(x+dx*s,y+dy*s,rx*s,ry*s,0,0,TAU);c.fill();}c.globalAlpha=alpha*.6;c.fillStyle='#b9658d';c.beginPath();c.ellipse(x+20*s,y+16*s,96*s,9*s,0,0,TAU);c.fill();c.restore();}
  function taxi(x,y,t){c.save();c.translate(x,y);ellipse(0,26,96,8,'#00000044',null);
    c.beginPath();c.moveTo(-50,-20);c.lineTo(-30,-50);c.lineTo(38,-50);c.lineTo(62,-20);c.closePath();c.fillStyle='#f4c94b';c.fill();c.strokeStyle=INK;c.lineWidth=3;c.stroke();
    box(-28,-46,30,24,'#8fc6da',INK,2,3);box(8,-46,30,24,'#8fc6da',INK,2,3);box(-84,-22,170,40,lin(0,-22,0,18,[[0,'#ffd552'],[1,'#e6a91c']]),INK,3,11);
    for(let k=0;k<10;k++)fill(-76+k*16,-4,8,6,k%2?'#2a1d1d':'#fff3cf');box(-16,-64,34,14,'#fff4d0',INK,2,3);label('TAXI',1,-57,10,'#2a1d1d');
    for(const wx of [-50,52]){ellipse(wx,18,15,15,'#2a2730',INK,2);c.save();c.translate(wx,18);c.rotate(t*12);line([[-8,0],[8,0]],'#bcbcbc',2);line([[0,-8],[0,8]],'#bcbcbc',2);c.restore();}
    ellipse(84,-6,6,6,'#fff3b0',null);c.globalAlpha=.35;c.beginPath();c.moveTo(86,-10);c.lineTo(240,-34);c.lineTo(240,22);c.lineTo(86,0);c.closePath();c.fillStyle=lin(86,0,240,0,[[0,'#fff3b0'],[1,'#fff3b000']]);c.fill();c.globalAlpha=1;ellipse(-84,-4,5,5,'#ff5a5a',null);c.restore();}
  function pigeon(x,y,t,flip){c.save();c.translate(x,y);c.scale(flip,1);const peck=Math.pow(Math.max(0,Math.sin(t*2.6)),10);ellipse(0,18,22,4,'#00000033',null);line([[-4,10],[-6,18]],'#d6736b',3);line([[6,10],[8,18]],'#d6736b',3);
    line([[-20,-2],[-36,-8],[-34,4]],INK,3,true,'#6e6a82');ellipse(0,0,22,13,'#9894ad',INK,3);c.beginPath();c.ellipse(-2,-1,14,8,.2,0,TAU);c.fillStyle='#86829c';c.fill();
    const hx=16+peck*9,hy=-13+peck*16;line([[10,-4],[hx,hy]],'#6fa79a',9);ellipse(hx,hy,8,8,'#7d7893',INK,3);line([[hx+7,hy-1],[hx+13,hy+2],[hx+7,hy+3]],INK,1.5,true,'#e9b36a');ellipse(hx+3,hy-2,1.6,1.6,INK,null);c.restore();}
  function lamp(t){const flick=.85+.15*Math.sin(t*13)*Math.sin(t*3.1);
    glow(123,390,170,'#ffcf7a',.45*flick);
    line([[48,380],[48,826]],'#241c2b',13);line([[44,380],[44,826]],'#4a3d55',3);box(30,800,36,28,'#241c2b',null,0,4);box(36,600,24,14,'#3a2d45',null,0,3);
    curve([48,400,47,362,100,350,123,372],'#241c2b',9);
    c.beginPath();c.moveTo(108,376);c.lineTo(138,376);c.lineTo(132,404);c.lineTo(114,404);c.closePath();c.fillStyle='#ffe2a0';c.fill();c.strokeStyle='#241c2b';c.lineWidth=3;c.stroke();box(104,370,38,8,'#241c2b',null,0,3);
    box(12,436,178,36,'#1f6b52','#e8dcb2',3,4);label('WASHINGTON SQ',101,455,17,'#fff1d4');}
  function stringLights(t){const a={x:123,y:400},b={x:582,y:420},cp={x:350,y:520};
    c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(cp.x,cp.y,b.x,b.y);c.strokeStyle='#2a1d2a';c.lineWidth=2.5;c.stroke();
    const cols=['#ffd76a','#ff8fb1','#8fe3ff','#ffd76a','#b9ff9a'];
    for(let i=1;i<16;i++){const u=i/16,x=(1-u)*(1-u)*a.x+2*(1-u)*u*cp.x+u*u*b.x,y=(1-u)*(1-u)*a.y+2*(1-u)*u*cp.y+u*u*b.y+6;const on=.55+.45*Math.sin(t*2.4+i*1.7);
      line([[x,y-6],[x,y]],'#2a1d2a',2);glow(x,y+6,22,cols[i%5],.5*on);ellipse(x,y+6,5,7,cols[i%5],'#2a1d2a',1.5);}}
  const motes=Array.from({length:22},(_,i)=>({x:480+((i*137)%560),y:820+((i*251)%640),s:1+i%3,p:i*1.3}));
  function ambient(){const t=animationClock;
    cloud(((t*9+120)%1400)-160,108,1.1,.5);cloud(((t*6+700)%1400)-160,250,.8,.45);cloud(((t*12+1100)%1400)-160,360,.65,.4);
    for(let i=0;i<3;i++){const bx=((t*34+i*420)%1500)-200,by=150+i*46+Math.sin(t*1.3+i)*12,f=Math.sin(t*9+i*2)*8;c.beginPath();c.moveTo(bx-12,by-f);c.quadraticCurveTo(bx-5,by-4,bx,by);c.quadraticCurveTo(bx+5,by-4,bx+12,by-f);c.strokeStyle='#3b1f45';c.lineWidth=2.5;c.stroke();}
    glow(985,85,230,'#ffe3a0',.18+.08*Math.sin(t*.8));
    const cycle=t%17;if(cycle<5.5)taxi(-240+cycle/5.5*1560,752,t);
    lamp(t);stringLights(t);
    for(const m of motes){const y=m.y-((t*14+m.p*40)%120);c.globalAlpha=.25+.25*Math.sin(t*2+m.p);ellipse(m.x+Math.sin(t*.7+m.p)*14,y,m.s,m.s,'#fff3c4',null);}c.globalAlpha=1;
    pigeon(780,1575,t,1);pigeon(856,1612,t+1.7,-1);
  }

  // ---------- Marquee header ----------
  header=function(){ambient();const t=animationClock,x=196,y=156,w=688,h=132;
    c.save();c.shadowColor='#12061faa';c.shadowBlur=34;c.shadowOffsetY=12;box(x,y,w,h,lin(0,y,0,y+h,[[0,'#3c2060'],[1,PLUM]]),GOLD,6,28);c.restore();
    outline(x+14,y+14,w-28,h-28,'#f2c86766',2,18);
    const pts=[];const step=34;for(let s=0;s<w-40;s+=step)pts.push([x+20+s,y+7]);for(let s=0;s<h-28;s+=step)pts.push([x+w-7,y+20+s]);for(let s=0;s<w-40;s+=step)pts.push([x+w-20-s,y+h-7]);for(let s=0;s<h-28;s+=step)pts.push([x+7,y+h-20-s]);
    const chase=Math.floor(t*7);pts.forEach(([bx,by],i)=>{const on=(i+chase)%3!==0;if(on)glow(bx,by,13,'#ffe08a',.8);ellipse(bx,by,4.2,4.2,on?'#fff6cf':'#8a6a3a',null);});
    display('VẼ CHÂN DUNG ONLINE',540,y+54,58,goldText(0,y+54,58),'#1a0b26',10,'center',630);
    const likes=snapshot?.rules.likeJoinThreshold||30,kw=(snapshot?.rules.commentKeywords||['vẽ'])[0];
    label(`Bình luận “${kw}” để xếp hàng vẽ chân dung`,540,y+102,26,'#ffe3c2','center',620,600);
  };

  // ---------- Queue: chalkboard sign + guests ----------
  function chalkboard(){const people=snapshot?.queue||[],x=14,y=858,w=148,h=212;
    line([[x+18,y+h-6],[x+4,y+h+38]],'#5b3a2a',8);line([[x+w-18,y+h-6],[x+w-4,y+h+38]],'#5b3a2a',8);ellipse(x+w/2,y+h+40,74,8,'#00000033',null);
    c.save();c.shadowColor='#0006';c.shadowBlur=14;c.shadowOffsetY=6;box(x,y,w,h,'#8a5a36','#3a2030',4,10);c.restore();box(x+9,y+9,w-18,h-18,lin(0,y,0,y+h,[[0,'#2f4440'],[1,'#22332f']]),null,0,6);
    label('HÀNG CHỜ',x+w/2,y+34,22,'#ffe7a8');display(people.length,x+w/2,y+84,62,'#ffffff');label('khách',x+w/2,y+118,18,'#cfe3d9','center',undefined,600);
    c.save();c.setLineDash([6,6]);line([[x+22,y+138],[x+w-22,y+138]],'#cfe3d988',2);c.restore();
    if(people.length){label('TIẾP THEO',x+w/2,y+158,15,'#ffadc2');label((people[0].priority?'★ ':'')+shortName(people[0].name,10),x+w/2,y+184,20,'#ffffff','center',w-24);}
    else{label('Bình luận',x+w/2,y+160,17,'#ffadc2');label('“vẽ” nhé ♡',x+w/2,y+184,19,'#ffffff');}
  }
  queue=function(time){chalkboard();const people=snapshot?.queue||[];
    for(let i=Math.min(people.length,6)-1;i>=0;i--){const [x,y,s]=streetQueue[i];const enter=i===Math.min(people.length,6)-1?1-smooth(sat((performance.now()-queuedEntryAt)/650)):0;
      const gt=tierOf(people[i]);if(gt)glow(x,y-22*s,52,FRAME[gt].glow,.55+.2*Math.sin(time*4+i));
      if(i===0){glow(x,y-22*s,58,'#ffe08a',.55+.2*Math.sin(time*4));c.save();c.strokeStyle='#ffd45e';c.lineWidth=4;c.setLineDash([6,5]);c.lineDashOffset=-time*20;c.beginPath();c.arc(x,y-22*s,31*s+9,0,TAU);c.stroke();c.restore();}
      c.save();c.globalAlpha=1-enter*.7;streetGuest(people[i],x+enter*30,y-enter*20,s,i,time,enter>0);c.restore();}
    drawSeatedModel(time);canvas.dataset.queueGrounded='true';
  };
  drawSeatedModel=function(time){const x=120,headY=1190;ellipse(x+12,1473,84,12,'#3a1a2a33',null);
    // Bistro chair: iron frame, rattan seat.
    line([[82,1240],[78,1350],[66,1470]],'#2a2330',7);line([[160,1240],[163,1350],[176,1470]],'#2a2330',7);line([[86,1400],[168,1400]],'#2a2330',4);
    box(76,1230,92,96,lin(0,1230,0,1326,[[0,'#c99a5f'],[1,'#9c7040']]),'#2a2330',4,14);for(let k=0;k<4;k++)line([[86,1250+k*20],[158,1250+k*20]],'#7a5432',2);box(72,1320,104,16,'#d7a96b','#2a2330',4,6);
    const p=snapshot?.current?.person;if(!p)return;const e=show.entrance;
    if(e<.8){const u=e/.8;tinyGuest(p,185+(120-185)*u,1030+(1212-1030)*u,.85+.15*u,0,time*4);canvas.dataset.modelPose='walking-to-chair';return;}
    const settle=(1-smooth((e-.8)/.2))*12;c.save();c.translate(0,-settle);
    line([[113,1310],[177,1343],[183,1442]],INK,14);line([[145,1312],[194,1338],[204,1439]],INK,14);line([[113,1310],[177,1343],[183,1442]],'#5b6fa8',9);line([[145,1312],[194,1338],[204,1439]],'#5b6fa8',9);ellipse(185,1447,18,8,'#3a2a33',INK,3);ellipse(209,1445,18,8,'#3a2a33',INK,3);
    line([[97,1246],[90,1310],[151,1310],[144,1246]],INK,4,true,p.royal?'#ffd45e':p.priority?'#ff9ec0':'#a8d69b');line([[98,1255],[83,1302],[123,1319]],INK,6);line([[144,1254],[161,1300],[126,1319]],INK,6);ellipse(123,1319,8,6,'#f4d6b5',INK,2);
    glow(x,headY,80,'#fff0b0',.35+.15*Math.sin(time*2));drawAvatar(p,x,headY,51);if(p.royal)crownShape(x,headY-62,52);c.restore();
    c.font='700 22px "Baloo 2", Itim, sans-serif';const nw=Math.min(210,c.measureText(p.name).width)+34;box(123-nw/2,1494,nw,36,PLUM,GOLD,2.5,18);label(shortName(p.name,17),123,1513,22,CREAM,'center',200);canvas.dataset.modelPose='seated';
    const leaving=plaza.outgoing;if(leaving){const u=sat((animationClock-leaving.at)/1.1);if(u<1){c.save();c.globalAlpha=1-u;tinyGuest(leaving.person,120-240*u,1212,1,0,time*4);c.restore();}}
  };

  // ---------- Gallery ----------
  wallSlot=function(index){const n=((index%4)+4)%4;return{x:n%2?934:726,y:n<2?442:604,w:160,h:136,angle:0};};
  // ---------- Gift-tier frames: 0 walnut · 1 rose-gold · 2 sapphire gold · 3 royal gold ----------
  const tierOf=p=>Math.max(p?.tier||0,p?.royal?3:p?.priority?2:0);
  const FRAME={
    0:{stops:[[0,'#8a5636'],[.5,'#5a321f'],[1,'#3a1f14']],lip:'#e2b45c',glow:null},
    1:{stops:[[0,'#ffe3dc'],[.3,'#e89a8c'],[.55,'#fff0e8'],[.8,'#c9716a'],[1,'#ffd6cc']],lip:'#fff4f0',glow:'#ff9ec0',gem:['#ff6f9c','#ffffff']},
    2:{stops:[[0,'#fff3b0'],[.3,'#e0a43a'],[.55,'#fff2c0'],[.8,'#b8752a'],[1,'#ffe7a0']],lip:'#dff1ff',glow:'#7cc8ff',gem:['#3d8bff','#b06bff']},
    3:{stops:[[0,'#fffbe0'],[.25,'#f4c24a'],[.5,'#fff3b8'],[.75,'#c8861f'],[1,'#fff6c8']],lip:'#fffbe6',glow:'#ffd45e',gem:['#ff3b6b','#2fd39a','#7cc8ff']}};
  function gem(x,y,r,color){c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.8,y);c.lineTo(x,y+r);c.lineTo(x-r*.8,y);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#3a1a10';c.lineWidth=Math.max(1,r*.18);c.stroke();c.beginPath();c.moveTo(x,y-r*.7);c.lineTo(x+r*.35,y-r*.1);c.lineTo(x-r*.2,y-r*.1);c.closePath();c.fillStyle='#ffffffaa';c.fill();}
  function twinkle(x,y,r,a){if(a<.05)return;c.save();c.globalAlpha=a;glow(x,y,r*2.6,'#fff6cf',.7);c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.fillStyle='#fffdf0';c.fill();c.restore();}
  function laurel(x,y,s,dir){for(let k=0;k<5;k++){c.save();c.translate(x+dir*k*7*s,y-k*6*s);c.rotate(dir*(-.6-k*.15));ellipse(0,0,7*s,3.2*s,k%2?'#3fbf6f':'#2fa35d','#14502e',Math.max(1,s*.8));c.restore();}}
  // Behind the frame: tinted aura, and rotating light rays for tiers 2 and 3.
  function luxeAura(w,h,tier,t,s){const F=FRAME[tier];if(!F.glow)return;const R=Math.max(w,h)*.85;glow(0,0,R,F.glow,.25+.12*Math.sin(t*2.2));
    if(tier>=2){c.save();c.rotate(t*.35);c.globalAlpha=tier>=3?.22:.14;for(let i=0;i<14;i++){c.rotate(TAU/14);c.beginPath();c.moveTo(0,0);c.lineTo(-R*.09,-R*1.15);c.lineTo(R*.09,-R*1.15);c.closePath();c.fillStyle=i%2?F.glow:'#ffffff';c.fill();}c.restore();}}
  function luxeFrameBase(w,h,tier,b){const F=FRAME[tier];box(-w/2-b,-h/2-b,w+b*2,h+b*2,lin(-w/2,-h/2,w/2,h/2,F.stops),'#1b0d12',Math.max(2,b*.2),Math.max(3,b*.35));
    if(tier>=3)outline(-w/2-b*.55,-h/2-b*.55,w+b*1.1,h+b*1.1,'#a9711c',Math.max(1.5,b*.12),3);}
  // On top of the frame ring: lip, beads/gems, corner ornaments, shimmer sweep and orbiting sparkles.
  function luxeFrameTop(w,h,tier,t,s,b){const F=FRAME[tier];outline(-w/2-2,-h/2-2,w+4,h+4,F.lip,Math.max(1.5,s*1.4),2);if(!tier)return;
    const mid=b/2,step=Math.max(14,22*s),edge=(x0,y0,x1,y1,fn)=>{const len=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.floor(len/step));for(let i=1;i<n;i++){const u=i/n;fn(x0+(x1-x0)*u,y0+(y1-y0)*u,i);}};
    const ox=w/2+mid,oy=h/2+mid,deco=(x,y,i)=>{if(tier===1){ellipse(x,y,2.6*s,2.6*s,i%2?'#fff4f6':'#ffc2d4','#a3345a',Math.max(.8,s*.5));ellipse(x-.8*s,y-.8*s,.9*s,.9*s,'#ffffff',null);}else gem(x,y,(tier>=3?3.6:3)*s,F.gem[i%F.gem.length]);};
    edge(-ox,-oy,ox,-oy,deco);edge(ox,-oy,ox,oy,deco);edge(ox,oy,-ox,oy,deco);edge(-ox,oy,-ox,-oy,deco);
    for(const [cx,cy] of [[-ox,-oy],[ox,-oy],[-ox,oy],[ox,oy]]){if(tier===1)flowerShape(cx,cy,9*s,'#ff8fb1','#ffd45e');else{starShape(cx,cy,(tier>=3?10:8)*s,lin(0,cy-10*s,0,cy+10*s,[[0,'#fffbe6'],[1,'#e0a43a']]),t*.6,.45,'#5a2a1a',Math.max(1,s*.7));gem(cx,cy,(tier>=3?4.5:3.5)*s,F.gem[0]);}}
    if(tier>=3){laurel(-w/2-b*.2,h/2+b*.9,s,1);laurel(w/2+b*.2,h/2+b*.9,s,-1);}
    // Shimmer sweep across the ring only.
    const period=tier>=3?2.2:3.2,u=(t%period)/period;c.save();c.beginPath();c.rect(-w/2-b,-h/2-b,w+b*2,h+b*2);c.rect(-w/2,-h/2,w,h);c.clip('evenodd');const bx=-w/2-b-w*.4+u*(w*1.8+b*2);c.beginPath();c.moveTo(bx,-h/2-b);c.lineTo(bx+w*.12,-h/2-b);c.lineTo(bx-w*.18,h/2+b);c.lineTo(bx-w*.3,h/2+b);c.closePath();c.fillStyle='#ffffffb0';c.fill();c.restore();
    const n=tier*4;for(let i=0;i<n;i++){const a=i/n*TAU+t*(.35+tier*.08),rx=w/2+b+7*s,ry=h/2+b+7*s;twinkle(Math.cos(a)*rx,Math.sin(a)*ry,(2.5+tier)*s*.9,Math.pow(.5+.5*Math.sin(t*3+i*1.7),2));}}
  function fanBadge(x,y,s){c.save();c.translate(x,y);glow(0,0,16*s,'#ff6f9c',.5);ellipse(0,0,10*s,10*s,'#fff0f5','#7a1840',Math.max(1.2,s));heartShape(0,1*s,12*s,'#ff3b6b','#7a1840',Math.max(.8,s*.5));c.restore();if(s>1.4){box(x-17*s,y+10*s,34*s,11*s,'#ff3b6b','#fff1d6',Math.max(1,s*.6),5*s);label('FAN',x,y+15.7*s,8.5*s,'#fff');}}
  // Portrait accessories sit on the top of the head area (avatars vary, so only head-top items are used).
  function accessory(kind,cx,top,wd,t){const s=wd/100;c.save();c.translate(cx,top);
    if(kind==='crown')crownShape(0,0,wd*.62);
    else if(kind==='tiara'){c.beginPath();c.ellipse(0,18*s,46*s,22*s,0,Math.PI*1.08,Math.PI*1.92);c.strokeStyle='#e0a43a';c.lineWidth=5*s;c.stroke();for(let i=0;i<5;i++){const a=Math.PI*1.15+i*Math.PI*.175;gem(Math.cos(a)*46*s,18*s+Math.sin(a)*22*s,(i===2?7:4.5)*s,['#7cc8ff','#b06bff','#ffffff','#b06bff','#7cc8ff'][i]);}starShape(0,-12*s,7*s,'#fff6cf',t,.45,'#5a2a1a',1);}
    else if(kind==='flowers'){for(let i=0;i<7;i++){const a=Math.PI*1.1+i*Math.PI*.8/6;c.save();c.translate(Math.cos(a)*48*s,22*s+Math.sin(a)*26*s);flowerShape(0,0,11*s,['#ff8fb1','#ffd45e','#ffffff','#c9a2ff'][i%4],'#ffd45e');c.restore();}for(const sx of [-30,30])ellipse(sx*s,4*s,7*s,3.5*s,'#3fbf6f','#14502e',1);}
    else if(kind==='bow'){c.translate(30*s,0);c.rotate(.25);for(const d of [-1,1]){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(d*30*s,-24*s,d*42*s,8*s,0,0);c.fillStyle='#ff5c8a';c.fill();c.strokeStyle='#7a1840';c.lineWidth=2.5*s;c.stroke();}ellipse(0,0,7*s,7*s,'#ff8fb1','#7a1840',2.5*s);}
    else if(kind==='catears'){for(const d of [-1,1]){c.beginPath();c.moveTo(d*22*s,22*s);c.lineTo(d*40*s,-18*s);c.lineTo(d*54*s,26*s);c.closePath();c.fillStyle='#3b2230';c.fill();c.strokeStyle='#1a0b12';c.lineWidth=2.5*s;c.stroke();c.beginPath();c.moveTo(d*30*s,20*s);c.lineTo(d*40*s,-4*s);c.lineTo(d*48*s,22*s);c.closePath();c.fillStyle='#ff9ec0';c.fill();}}
    else if(kind==='partyhat'){c.rotate(-.2);c.beginPath();c.moveTo(-24*s,22*s);c.lineTo(0,-40*s);c.lineTo(24*s,22*s);c.closePath();c.fillStyle=lin(-24*s,0,24*s,0,[[0,'#5ec8d8'],[.5,'#b58cf0'],[1,'#ff6f9c']]);c.fill();c.strokeStyle='#2a1640';c.lineWidth=2.5*s;c.stroke();for(let k=0;k<3;k++)ellipse(-8*s+k*8*s,(-8+k*10)*s,3*s,3*s,'#ffd45e',null);ellipse(0,-42*s,7*s,7*s,'#ffd45e','#2a1640',2*s);}
    c.restore();}
  picture=function(image,person,x,y,w,h){c.save();c.translate(x,y);const tier=tierOf(person),t=animationClock,s=Math.max(.7,w/150),b=Math.max(6,Math.min(16,w*.06))*(tier>=3?1.35:tier?1.15:1);
    const delivering=!!c.shadowBlur;if(!delivering)luxeAura(w,h,tier,t,s);
    if(!delivering){c.shadowColor='#0b0414aa';c.shadowBlur=16;c.shadowOffsetY=7;}
    luxeFrameBase(w,h,tier,b);c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
    const src=image||(()=>{const img=getImage(avatarSrc(person));return img.ready?img:null;})();
    fill(-w/2,-h/2,w,h,'#f7ead2');
    if(src){const sw=src.width,sh=src.height,ratio=w/h;let cw=sw,ch=sw/ratio;if(ch>sh){ch=sh;cw=sh*ratio;}c.drawImage(src,(sw-cw)/2,(sh-ch)/2,cw,ch,-w/2,-h/2,w,h);}
    fill(-w/2,-h/2,w,h,lin(-w/2,-h/2,w/2,h/2,[[0,'#ffffff30'],[.35,'#ffffff00'],[.6,'#ffffff00'],[1,'#00000022']]));
    if(person?.accessory)accessory(person.accessory,0,-h/2+h*.12,w*.62,t);
    const strip=Math.max(16,h*.17);fill(-w/2,h/2-strip,w,strip,'#1d0f26cc');label(shortName(person?.name||'',16),0,h/2-strip/2+1,Math.max(11,strip*.68),'#ffe9c4','center',w-10);
    luxeFrameTop(w,h,tier,t,s,b);
    if(tier>=3&&w>60)crownShape(0,-h/2-b-10*s,Math.min(52,w*.32));
    if(person?.fan)fanBadge(w/2+b*.2,h/2+b*.2,s);
    c.restore();};
  function galleryBoard(time){const x=606,y=330,w=448,h=370;
    for(const lx of [648,1012]){line([[lx,y+h-6],[lx,880]],'#2a1622',16);line([[lx,y+h-6],[lx,880]],lin(lx-8,0,lx+8,0,[[0,'#e0a43a'],[1,'#9a6420']]),10);}
    c.save();c.shadowColor='#0b0414cc';c.shadowBlur=34;c.shadowOffsetY=14;box(x-14,y-14,w+28,h+28,lin(x,y,x+w,y+h,[[0,'#fff1a8'],[.25,'#d99a35'],[.5,'#ffe9a0'],[.75,'#c98428'],[1,'#ffe19a']]),'#1b0d12',3,18);c.restore();
    box(x,y,w,h,rad(x+w/2,y+h/2,20,h*.8,[[0,'#7e2149'],[1,'#3a0a24']]),'#1b0d12',3,8);
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.globalAlpha=.09;c.strokeStyle=GOLD;c.lineWidth=1.5;for(let k=-20;k<30;k++){c.beginPath();c.moveTo(x+k*34,y);c.lineTo(x+k*34+h,y+h);c.stroke();c.beginPath();c.moveTo(x+k*34,y+h);c.lineTo(x+k*34+h,y);c.stroke();}c.restore();
    outline(x+6,y+6,w-12,h-12,'#f2c86766',2,6);
    const pts=[];for(let s=0;s<=w+8;s+=30)pts.push([x-7+s,y-7]);for(let s=30;s<=h+8;s+=30)pts.push([x+w+7,y-7+s]);for(let s=30;s<=w+8;s+=30)pts.push([x+w+7-s,y+h+7]);for(let s=30;s<h+8;s+=30)pts.push([x-7,y+h+7-s]);
    const chase=Math.floor(time*8);pts.forEach(([bx,by],i)=>{const on=(i+chase)%4!==0;if(on)glow(bx,by,12,'#fff2b0',.85);ellipse(bx,by,3.8,3.8,on?'#fffbe6':'#8a5a1a',null);});
    for(const [cx,cy] of [[x-7,y-7],[x+w+7,y-7],[x-7,y+h+7],[x+w+7,y+h+7]]){ellipse(cx,cy,15,15,lin(0,cy-15,0,cy+15,[[0,'#fff3b0'],[1,'#c98428']]),'#1b0d12',3);ellipse(cx,cy,7,7,'#ff5c8a','#7a1840',2);glow(cx,cy,26,'#ffd45e',.4+.3*Math.sin(time*3+cx));}
    for(let i=0;i<4;i++){const g=wallSlot(i);glow(g.x,g.y,135,'#ffd9a0',.22+.06*Math.sin(time*1.7+i));box(g.x-g.w/2-10,g.y-g.h/2-10,g.w+20,g.h+20,'#2a0616cc',null,0,6);c.save();c.setLineDash([8,6]);c.lineDashOffset=-time*12;outline(g.x-g.w/2,g.y-g.h/2,g.w,g.h,'#f2c86788',2,4);c.restore();starShape(g.x,g.y-12,14,'#f2c86788',time*.5);label('chờ tranh',g.x,g.y+22,15,'#f2c867aa');}
    const px=x+w/2,py=y-12;line([[px-150,py-6],[px-176,py-6],[px-162,py+8],[px-176,py+22],[px-150,py+22]],'#5a1430',3,true,'#a8284f');line([[px+150,py-6],[px+176,py-6],[px+162,py+8],[px+176,py+22],[px+150,py+22]],'#5a1430',3,true,'#a8284f');
    c.save();c.shadowColor='#000a';c.shadowBlur=14;c.shadowOffsetY=5;box(px-156,py-22,312,48,lin(0,py-22,0,py+26,[[0,'#fff1a8'],[.5,'#f0b84a'],[1,'#c98428']]),'#3a1a10',3,12);c.restore();
    display('✦ PHÒNG TRANH ✦',px,py+3,28,'#3a1240',null,0,'center',290);
  }
  function pictureLights(time){for(let i=0;i<4;i++){const g=wallSlot(i);const top=g.y-g.h/2-12;
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.18+.05*Math.sin(time*2+i);c.beginPath();c.moveTo(g.x-14,top);c.lineTo(g.x+14,top);c.lineTo(g.x+g.w/2+14,g.y+g.h/2+8);c.lineTo(g.x-g.w/2-14,g.y+g.h/2+8);c.closePath();c.fillStyle=lin(0,top,0,g.y+g.h/2,[[0,'#fff1c0'],[1,'#fff1c000']]);c.fill();c.restore();
      line([[g.x,top-14],[g.x,top-4]],'#3a1a10',3);box(g.x-22,top-8,44,10,lin(0,top-8,0,top+2,[[0,'#ffe9a0'],[1,'#b8752a']]),'#3a1a10',2,4);glow(g.x,top+4,22,'#fff3c0',.8);}
    for(let i=0;i<10;i++){const sx=618+((i*167)%424),sy=344+((i*97)%340),a=Math.pow(.5+.5*Math.sin(time*2.2+i*1.9),3),r=5+i%3*3;c.save();c.globalAlpha=a;glow(sx,sy,r*3,'#fff2b0',.6);c.beginPath();c.moveTo(sx,sy-r);c.quadraticCurveTo(sx,sy,sx+r,sy);c.quadraticCurveTo(sx,sy,sx,sy+r);c.quadraticCurveTo(sx,sy,sx-r,sy);c.quadraticCurveTo(sx,sy,sx,sy-r);c.fillStyle='#fffbe6';c.fill();c.restore();}}
  postcards=function(time){galleryBoard(time);const recent=snapshot?.recent||[],placed=new Set();
    recent.slice(0,5).forEach((p,i)=>{const n=((snapshot.completed-1-i)%4+4)%4;if(placed.has(n))return;const moving=studio.delivery?.roundId===p.roundId&&!studio.delivery.pose?.mounted&&!studio.delivery.pose?.done;if(moving||p.roundId===roundId&&displayElapsed<snapshot.revealSeconds)return;placed.add(n);const g=wallSlot(n);
      if(i===0){c.save();c.shadowColor='#ffd45e';c.shadowBlur=26+12*Math.sin(time*4);outline(g.x-g.w/2-14,g.y-g.h/2-14,g.w+28,g.h+28,'#ffd45e',3,8);c.restore();}
      picture(gallery.get(p.roundId),p,g.x,g.y,g.w,g.h);
      if(i===0){const u=(time*.55)%1.8;if(u<1){c.save();c.beginPath();c.rect(g.x-g.w/2,g.y-g.h/2,g.w,g.h);c.clip();const bx=g.x-g.w/2-80+u*(g.w+160);c.beginPath();c.moveTo(bx,g.y-g.h/2);c.lineTo(bx+36,g.y-g.h/2);c.lineTo(bx-24,g.y+g.h/2);c.lineTo(bx-60,g.y+g.h/2);c.closePath();c.fillStyle='#ffffff55';c.fill();c.restore();}
        c.save();c.translate(g.x+g.w/2-6,g.y-g.h/2+4);c.rotate(.32);box(-28,-13,56,26,lin(0,-13,0,13,[[0,'#ff5c7a'],[1,'#c8203f']]),'#fff1d6',2.5,8);label('MỚI',0,1,16,'#fff');c.restore();}});
    pictureLights(time);
  };

  // ---------- Timeline: draw → showcase on the easel → carry to the gallery ----------
  function timeline(){const reveal=snapshot?.revealSeconds||14,round=snapshot?.roundSeconds||18,drawEnd=Math.min(8,reveal);return{drawEnd,frameAt:Math.max(drawEnd+2.5,Math.min(reveal,round-3.3))};}
  function showcasing(){if(!snapshot?.current)return false;const {drawEnd,frameAt}=timeline();return displayElapsed>=drawEnd&&displayElapsed<frameAt;}
  deliveryUpdate=function(){const {frameAt}=timeline();if(snapshot?.current&&displayElapsed>=frameAt&&gallery.has(roundId)&&!studio.seen.has(roundId)){studio.seen.add(roundId);studio.delivery={roundId,person:snapshot.current.person,image:gallery.get(roundId),startedAt:animationClock-Math.max(0,displayElapsed-frameAt),slot:(snapshot.completed+(snapshot.current.finished?0:1)-1+4)%4};studio.lastDeliveryStage='';}
    const d=studio.delivery;if(!d)return;d.age=Math.max((d.age||0)+Math.max(0,animationClock-(d.lastClock??animationClock)),roundId===d.roundId?displayElapsed-frameAt:0);d.lastClock=animationClock;d.pose=PlazaMotion.magicFrame(d.age,wallSlot(d.slot));if(d.pose.stage!==studio.lastDeliveryStage&&!snapshot?.paused){if(d.pose.stage==='frame')sound.event('frame');if(d.pose.stage==='carry')sound.event('paper');if(d.pose.stage==='hang')sound.event('hang');studio.lastDeliveryStage=d.pose.stage;}if(studio.seen.size>200)studio.seen.delete(studio.seen.values().next().value);};

  // ---------- Easel ----------
  function woodLine(points,w){line(points,'#2a1622',w+8);line(points,'#9a6238',w);line(points.map(([x,y])=>[x-w*.22,y]),'#d1955a',Math.max(2,w*.25));}
  easel=function(){const t=animationClock,person=snapshot?.current?.person,royal=!!person?.royal;
    ellipse(764,1490,248,26,'#2a102033',null);
    woodLine([[756,770],[764,1470]],10);woodLine([[628,1114],[569,1480]],16);woodLine([[880,1114],[970,1480]],16);line([[600,1390],[940,1390]],'#5b3a28',8);
    const tier=tierOf(person),fb=tier>=3?20:tier?17:15;c.save();c.translate(755,975);luxeAura(400,460,tier,t,2.4);
    if(showcasing()){c.save();c.shadowColor=FRAME[tier].glow||'#fff0b0';c.shadowBlur=30+18*Math.sin(t*5);outline(-200-fb,-230-fb,400+fb*2,460+fb*2,FRAME[tier].glow||'#fff0b0',8,10);c.restore();}
    luxeFrameBase(400,460,tier,fb);c.restore();fill(555,745,400,460,'#fffaf0');
    box(735,712,40,26,'#c9944f','#2a1622',3,6);
    const d=studio.delivery,gone=d?.roundId===roundId&&d.pose&&['pickup','carry','hang','exit','done'].includes(d.pose.stage);
    if(layers&&!gone)drawPaper(layers.composite);else{fill(555,745,400,460,lin(555,745,955,1205,[[0,'#fffaf0'],[1,'#f3e6cf']]));c.save();c.globalAlpha=.5;c.translate(755,930);c.rotate(-.6);box(-70,-9,120,18,'#e8b04a','#7a5a3a',2,3);line([[50,-9],[74,0],[50,9]],'#7a5a3a',2,true,'#f3d9b0');c.restore();label(gone?'Đang treo tranh của bạn ♡':'Mời khách tiếp theo',755,1015,28,'#a58e74');}
    fill(555,745,400,460,rad(700,820,20,420,[[0,'#fff8dc22'],[1,'#fff8dc00']]));
    if(layers&&!gone&&person?.accessory&&displayElapsed>=timeline().drawEnd){const key=roundId+person.accessory;if(mood.accKey!==key){mood.accKey=key;mood.accAt=t;}const u=easeOutBack(Math.min(1,(t-mood.accAt)/.5));c.save();c.translate(755,810);c.scale(u,u);accessory(person.accessory,0,0,250,t);c.restore();if(t-mood.accAt<.8)for(let k=0;k<8;k++)twinkle(755+Math.cos(k*.785)*150*u,810+Math.sin(k*.785)*60*u,9,1-(t-mood.accAt)/.8);}
    c.save();c.translate(755,975);luxeFrameTop(400,460,tier,t,2.4,fb);c.restore();if(person?.fan)fanBadge(955+fb*.3,1205+fb*.3,2.2);
    box(520,1218,470,26,lin(0,1218,0,1244,[[0,'#c98d4e'],[1,'#8a5a32']]),'#2a1622',4,5);
    if(tier>=3)crownShape(755,683,84);else if(tier===2)starShape(755,694,24,'#ffd45e',t*.5,.46,'#5a2a1a',3);
    c.save();c.translate(767,1294);c.rotate(-.02);c.shadowColor='#0b0414aa';c.shadowBlur=16;c.shadowOffsetY=6;box(-210,-40,420,82,lin(0,-40,0,42,[[0,PLUM2],[1,PLUM]]),GOLD,4,18);c.shadowColor='transparent';
    label(person?'ĐANG VẼ CHO':'NÀNG THƠ TIẾP THEO',0,-18,16,GOLD);display(person?.name||'Chờ khách ♡',0,13,34,CREAM,null,0,'center',380);c.restore();
  };

  // ---------- HUD ----------
  let heartPulseAt=-10;
  function diamondIcon(x,y,r){c.beginPath();c.moveTo(x-r,y-r*.3);c.lineTo(x-r*.5,y-r*.8);c.lineTo(x+r*.5,y-r*.8);c.lineTo(x+r,y-r*.3);c.lineTo(x,y+r);c.closePath();c.fillStyle=lin(0,y-r,0,y+r,[[0,'#bdf3ff'],[1,'#3d8bff']]);c.fill();c.strokeStyle='#123a6a';c.lineWidth=2;c.stroke();}
  function topBoard(time){const top=snapshot?.top||[],x=18,y=294,w=556,h=78;
    c.save();c.shadowColor='#0b0414aa';c.shadowBlur=16;c.shadowOffsetY=6;box(x,y,w,h,lin(0,y,0,y+h,[[0,'#3c2060f2'],[1,'#2a1640f2']]),GOLD,3,18);c.restore();
    crownShape(x+46,y+30,40);label('TOP QUÀ',x+46,y+60,15,GOLD);line([[x+90,y+12],[x+90,y+h-12]],'#f2c86744',2);
    if(!top.length){label('Tặng quà để lên bảng vàng ✦',x+90+(w-90)/2,y+h/2,24,'#ffe3c2');return;}
    const medals=[['#fff3b0','#e0a43a'],['#f4f6fb','#9aa3b5'],['#ffd9b0','#c27a3a']],cw=(w-96)/3;
    top.forEach((g,i)=>{const cx=x+96+i*cw;if(i===0)glow(cx+30,y+h/2,46,'#ffd45e',.35+.15*Math.sin(time*3));drawAvatar(g,cx+30,y+h/2,24);ellipse(cx+48,y+h/2+18,11,11,lin(0,y+h/2+7,0,y+h/2+29,[[0,medals[i][0]],[1,medals[i][1]]]),'#3a1a10',2);label(i+1,cx+48,y+h/2+19,13,'#3a1a10');
      label(shortName(g.name,8),cx+62,y+h/2-11,19,CREAM,'left',cw-66);diamondIcon(cx+70,y+h/2+15,8);label(g.diamonds.toLocaleString('vi'),cx+82,y+h/2+15,18,'#bdf3ff','left',cw-86);});}
  hud=function(time){topBoard(time);const p=toolPose(displayElapsed),person=snapshot?.current?.person;
    const total=Math.min(8,snapshot?.revealSeconds||14),pct=sat(displayElapsed/total);
    box(566,1346,380,14,'#2a1640','#f2c86788',2,7);if(person&&pct>0){c.save();c.beginPath();c.roundRect(568,1348,376*pct,10,5);c.clip();fill(568,1348,376,10,lin(568,0,944,0,[[0,'#ff6f9c'],[.6,'#ffb36a'],[1,'#ffe27a']]));const sh=568+((time*220)%420)-40;fill(sh,1348,40,10,lin(sh,0,sh+40,0,[[0,'#ffffff00'],[.5,'#ffffffaa'],[1,'#ffffff00']]));c.restore();ellipse(568+376*pct,1353,9,9,'#fff6cf','#2a1640',2);}
    const n=snapshot?.hearts||0,goal=snapshot?.heartGoal||1000,hp=Math.max(0,1-(animationClock-heartPulseAt)/.5);
    c.save();c.shadowColor='#0b0414aa';c.shadowBlur=18;c.shadowOffsetY=6;box(34,1706,384,98,lin(0,1706,0,1804,[[0,'#3c2060ee'],[1,'#2a1640ee']]),GOLD,3,24);c.restore();
    const beat=1+.08*Math.pow(Math.max(0,Math.sin(time*3.2)),12)+.25*hp;glow(88,1755,46,ROSE,.5+hp*.4);c.save();c.translate(88,1755);c.scale(beat,beat);heartShape(0,0,50,lin(0,-25,0,25,[[0,'#ff9ab8'],[1,'#e8346a']]),'#5a1030',3);fill(-12,-16,8,8,'#ffffff88');c.restore();
    label('TIM CẢ PHÒNG',134,1733,16,'#ffadc2','left');display(n.toLocaleString('vi')+' / '+goal.toLocaleString('vi'),134,1764,32,CREAM,null,0,'left',270);
    box(134,1784,262,9,'#1a0b26',null,0,5);if(n>0){c.save();c.beginPath();c.roundRect(134,1784,262*sat(n/goal),9,5);c.clip();fill(134,1784,262,9,lin(134,0,396,0,[[0,'#ff6f9c'],[1,'#ffc36a']]));c.restore();}
    c.save();c.shadowColor='#000a';c.shadowBlur=8;label('Một góc phố · Một bức chân dung ♡',540,1878,24,'#fff0d8','center',undefined,600);c.restore();
  };
  finishEffects=function(){};

  // ---------- Painter: "Mây" — a cheerful street artist girl on the same arm rig ----------
  // The front (brush) arm still comes from studioRig, so painted strokes stay exactly under the brush.
  const SKIN='#ffdcc4',SKIN_D='#f0b896',HAIR='#3b2230',HAIR_L='#5a3446',SWEATER='#f3b84a',SWEATER_D='#d6952c',APRON='#5b7fc7',APRON_D='#46649f',PANTS='#2b5560',PANTS_D='#1f3f48';
  const mood={face:1,wave:0,talk:0,last:0,bubble:'',bubbleA:0,heartAt:-99,lastHearts:null,annSeen:new Set(),annQueue:[],ann:null,annEnd:-99,accKey:'',accAt:0};
  const approach=(v,target,rate,dt)=>v+(target-v)*Math.min(1,dt*rate);
  // ---------- Script: greetings, banter, wishes and thanks. Voice only, no text on screen. ----------
  // Lines avoid English loanwords except “live”, so the Vietnamese voice reads them naturally.
  const SCRIPT={
    welcome:['Chào mừng {n} đã đến với góc vẽ! Ngồi xuống đây, mình vẽ tặng bạn liền nha!','A, {n} tới lượt rồi nè! Cười thật tươi lên, mình bắt đầu vẽ đây!','Xin chào {n}! Hôm nay để mình biến bạn thành một tác phẩm thật lung linh nha!','{n} ơi, mời bạn ngồi! Giữ nguyên nụ cười đó giúp mình nhé!','Rất vui được gặp {n}! Chuẩn bị đón bức chân dung siêu xinh nha!','Mời {n} lên ghế mẫu! Hôm nay bạn chính là nhân vật chính của góc vẽ đó!','Ồ, {n} đây rồi! Chờ mình vài giây, tranh của bạn sẽ đẹp bất ngờ luôn!','Chào {n} nha! Cả nhà cùng xem mình vẽ tặng {n} nào!','Đến lượt {n} rồi! Cọ đã sẵn sàng, màu đã sẵn sàng, mình vẽ thôi!','{n} ơi, ngồi thật thoải mái nha, mình vẽ bạn thật đáng yêu cho mà xem!'],
    banter:['Nét này phải thật mềm mại mới đúng thần thái của {n}!','Thêm chút má hồng cho {n} nè!','Đôi mắt của {n} có hồn ghê, mình phải vẽ thật kỹ mới được!','Cả nhà thấy tranh của {n} đang đẹp dần lên chưa nè?','Một chút màu nắng, một chút màu hồng, xinh quá đi thôi!','Mình đang dồn hết tâm huyết vào bức này cho {n} đó nha!','Xịt thêm chút lấp lánh cho tranh thật nổi bật nào!','Sắp xong rồi, {n} chờ mình thêm xíu xíu nữa thôi!','Ai đang xếp hàng thì chuẩn bị nha, sắp tới lượt các bạn rồi!','Tay mình đang múa cọ đây, cả nhà thả tim tiếp sức cho mình nha!'],
    showcase:['Hoàn thành rồi! Tặng {n} bức chân dung này, chúc bạn luôn xinh tươi và rạng rỡ!','Tèn ten! Tuyệt tác dành riêng cho {n}, chúc bạn một ngày ngập tràn niềm vui!','Xong rồi nè! Chúc {n} luôn mạnh khỏe, bình an và gặp thật nhiều may mắn!','Bức tranh này là quà tặng {n}! Chúc mọi điều ước của bạn đều thành sự thật!','Chúc mừng {n} đã có bức chân dung siêu đáng yêu! Chúc bạn luôn vui vẻ và thành công!','Tặng {n} nè! Chúc bạn lúc nào cũng tươi cười như trong bức tranh này nha!','Đẹp lung linh luôn! Chúc {n} làm gì cũng thuận lợi, tiền vào như nước!','Xong rồi! Chúc {n} luôn được bao quanh bởi những người thương yêu!','Tác phẩm hoàn thành! Chúc {n} luôn tràn đầy năng lượng và hạnh phúc mỗi ngày!','Món quà nhỏ dành cho {n}! Chúc bạn gặp thật nhiều điều tốt đẹp và may mắn bất ngờ!','Hoàn thành! Chúc {n} xinh đẹp, giỏi giang và luôn được mọi người yêu quý!','Bức chân dung của {n} sắp được treo lên phòng tranh rồi! Chúc bạn vạn sự như ý nha!'],
    gift:['Ôi, cảm ơn {n} đã tặng quà! Bạn được vẽ ưu tiên với khung vàng hoàng gia luôn nha!','Cảm ơn {n} nhiều lắm! Chúc bạn phát tài phát lộc, khung vàng lộng lẫy đang chờ bạn đó!','Quà của {n} làm mình vui quá! Chúc bạn luôn may mắn, tranh của bạn sẽ có vương miện nha!','Cả nhà ơi, {n} vừa tặng quà! Cảm ơn bạn, chúc bạn tiền vào như nước!','Yêu {n} quá đi! Cảm ơn món quà, bạn sẽ được vẽ sớm với khung hoàng gia nha!','Cảm ơn {n}! Chúc bạn luôn rực rỡ, mình sẽ vẽ bạn thật đặc biệt!','Trời ơi, cảm ơn {n} nha! Món quà này tiếp thêm năng lượng cho mình vẽ cả buổi luôn!','Cảm ơn {n} đã ủng hộ góc vẽ! Chúc bạn luôn bình an và hạnh phúc!'],
    giftMany:['Cảm ơn {n} đã tặng tới {c} món quà! Chúc bạn phát tài phát lộc, may mắn ngập tràn!','Trời ơi, {c} món quà từ {n}! Cảm ơn bạn rất nhiều, chúc bạn vạn sự như ý!','Cả nhà ơi, {n} vừa tặng {c} món quà liền! Cảm ơn bạn, khung vàng hoàng gia chắc chắn dành cho bạn!'],
    giftNow:['Cảm ơn {n}! Mình gắn khung vàng hoàng gia cho tranh của bạn ngay đây!','Ôi, {n} tặng quà ngay lúc đang được vẽ! Cảm ơn bạn, tranh của bạn sẽ lộng lẫy hơn nữa!'],
    magic:['Cả nhà thả đủ tim rồi! Cảm ơn mọi người nhiều lắm, chúc cả nhà thật nhiều sức khỏe!','Hoan hô! Cả phòng đã đủ tim, cảm ơn mọi người, chúc cả nhà luôn vui vẻ!','Tuyệt vời quá, đủ tim rồi! Cảm ơn cả nhà đã tiếp sức cho góc vẽ!'],
    follow:['Cảm ơn {n} đã theo dõi kênh! Tranh của bạn sẽ có huy hiệu fan nha!','Chào mừng {n} gia nhập gia đình góc vẽ! Cảm ơn bạn đã theo dõi!','Yêu {n} quá, cảm ơn bạn đã theo dõi nha!','Cảm ơn {n} đã nhấn theo dõi! Chúc bạn một ngày thật nhiều niềm vui!','{n} vừa theo dõi kênh! Cảm ơn bạn, góc vẽ có thêm một người bạn mới rồi!'],
    shareUp:['Cảm ơn {n} đã chia sẻ! Bạn được lên một bậc hàng chờ rồi nè!','{n} vừa chia sẻ live! Cảm ơn bạn, mình cho bạn lên trước một bậc nha!','Cảm ơn {n} đã lan tỏa góc vẽ! Bạn được nhích lên một bậc rồi đó!'],
    shareTop:['Cảm ơn {n} đã chia sẻ! Bạn sắp tới lượt rồi nha!','Cảm ơn {n} đã chia sẻ live, chờ mình chút xíu nữa là tới bạn rồi!'],
    shareOut:['Cảm ơn {n} đã chia sẻ live nha! Bình luận “{kw}” để được vẽ nhé!','{n} vừa chia sẻ live! Cảm ơn bạn, nhớ bình luận “{kw}” để có tranh nha!','Cảm ơn {n} đã giới thiệu góc vẽ cho bạn bè! Chúc bạn một ngày thật vui!'],
    queued:['{n} đã vào hàng, đang xếp thứ {pos} nha!','Mình đã ghi tên {n} rồi, bạn đứng thứ {pos} trong hàng!','Chào {n}! Bạn xếp thứ {pos}, chờ mình chút xíu nha!','Đã nhận! {n} đang ở vị trí thứ {pos} nha!','Có tên {n} rồi nè, bạn xếp thứ {pos} trong hàng chờ!'],
    queuedNext:['{n} ơi, bạn là người tiếp theo đó nha!','Đã ghi tên {n}! Bạn là người tiếp theo luôn, chuẩn bị nha!'],
    join:['Chào {n} vừa vào phòng nha!','Xin chào {n}! Bình luận “{kw}” để được vẽ chân dung nha!','{n} ơi, chào mừng bạn đến với góc vẽ!','A, {n} đã tới! Chúc bạn xem live thật vui nha!','Chào {n}, ở lại chơi với mình nha!','Hoan nghênh {n}! Muốn có tranh thì bình luận “{kw}” nhé!'],
    greet:['Xin chào cả nhà! Chúc mọi người có một buổi xem live thật vui nha!','Chào mọi người! Hôm nay ai muốn có một bức chân dung xinh xắn nào?','Cảm ơn cả nhà đã ghé góc vẽ của mình! Ở lại chơi với mình thật lâu nha!','Xin chào những người bạn mới! Góc vẽ đang mở cửa, vào chơi nào!','Chào cả nhà yêu! Mình đã sẵn sàng cọ và màu rồi nè!','Góc vẽ chân dung đây! Ai đi ngang qua thì ghé vào chơi nha!'],
    comment:['Bình luận “{kw}” để được mình vẽ chân dung tặng nhé!','Muốn có tranh thì gõ “{kw}” vào bình luận là được nha!','Chỉ cần bình luận “{kw}”, mình sẽ vẽ bạn ngay khi tới lượt!','Hàng chờ đang trống đó, bình luận “{kw}” là được vẽ liền luôn!','Ai chưa có tranh thì bình luận “{kw}” nha, hoàn toàn miễn phí!','Gõ “{kw}” vào bình luận, rồi xem mình biến bạn thành tác phẩm nghệ thuật nha!'],
    hype:['Cả nhà thả tim thật nhiều để góc vẽ thêm rực rỡ nha!','Tặng một món quà nhỏ là được vẽ ưu tiên với khung vàng hoàng gia đó!','Nhớ theo dõi kênh để tranh có huy hiệu fan thật xinh nha!','Chia sẻ live cho bạn bè cùng vào vẽ chân dung nào!','Phòng tranh đang chờ những gương mặt mới, cả nhà vào chơi nha!','Ai sẽ là người tiếp theo được treo tranh lên phòng tranh đây ta?'],
    paused:['Mình nghỉ tay một xíu, quay lại liền nha!','Chờ mình chút xíu, mình pha thêm màu rồi vẽ tiếp nha!']};
  // Shuffle bags: every line of a pool is used once before any repeats, never the same line twice in a row.
  const bags=new Map(),lastPick=new Map();
  function drawLine(kind){let bag=bags.get(kind);if(!bag||!bag.length){bag=SCRIPT[kind].map((_,i)=>i);for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}if(bag.length>1&&bag[bag.length-1]===lastPick.get(kind))[bag[0],bag[bag.length-1]]=[bag[bag.length-1],bag[0]];bags.set(kind,bag);}const i=bag.pop();lastPick.set(kind,i);return SCRIPT[kind][i];}
  // Names are read aloud: drop emoji/symbols, keep at most 3 words; unreadable names become “bạn”.
  function speakName(name){const clean=String(name||'').normalize('NFC').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim().split(' ').slice(0,3).join(' ');return !clean||/^[\d\s]+$/.test(clean)?'bạn':clean.slice(0,24);}
  function fillLine(t,vars){return t.replaceAll('{pos}',vars.pos||1).replaceAll('{n}',vars.n||'bạn').replaceAll('{kw}',vars.kw||'vẽ').replaceAll('{c}',vars.c||'');}
  const keyword=()=>(snapshot?.rules.commentKeywords||['vẽ'])[0];
  // One plan per guest so their welcome, banter and wish can be voiced before their turn.
  const plans=new Map();
  function planFor(p){if(!plans.has(p.id)){const v={n:speakName(p.name),kw:keyword()};plans.set(p.id,{welcome:fillLine(drawLine('welcome'),v),banter:fillLine(drawLine('banter'),v),showcase:fillLine(drawLine('showcase'),v)});if(plans.size>60)plans.delete(plans.keys().next().value);}return plans.get(p.id);}
  // Idle lines are picked one step ahead so they are ready (voiced) before being needed.
  const idleNext={};function peekIdle(kind){if(!idleNext[kind])idleNext[kind]=fillLine(drawLine(kind),{kw:keyword()});return idleNext[kind];}
  function takeIdle(kind){const t=peekIdle(kind);idleNext[kind]=null;loadVoice(peekIdle(kind),0,120);return t;}
  function painterState(time){
    const person=snapshot?.current?.person,playing=voiceLine.playing;
    if(snapshot?.paused)return{face:1,sleepy:1};
    if(playing)return{face:playing.face??1,wave:playing.wave||0,heart:playing.heart,happy:1,talking:1};
    if(!person){const beat=idleBeat(time);return beat.look;}
    const {drawEnd,frameAt}=timeline();
    if(displayElapsed<3.6)return{face:1,wave:.6,happy:1};
    if(displayElapsed>=drawEnd&&displayElapsed<frameAt)return{face:1,wave:1,happy:1};
    if(displayElapsed>=frameAt)return{face:.8,happy:1};
    const g=displayElapsed%5.5;return g>4.4&&g<5.3?{face:1,wink:1,happy:1}:{face:0};
  }
  const BEATS=[{d:6,kind:'greet',look:{face:1,wave:1,happy:1}},{d:6,kind:'comment',look:{face:1,wink:1}},{d:5,look:{face:.1,hum:1}},{d:6,kind:'hype',look:{face:1,heart:1,happy:1}},{d:4,look:{face:.55}}];
  function idleBeat(time){const total=BEATS.reduce((s,b)=>s+b.d,0);let u=time%total,i=0;for(const b of BEATS){if(u<b.d)return{...b,index:Math.floor(time/total)*BEATS.length+i};u-=b.d;i++;}return BEATS[0];}
  function drawBubble(){} // Speech is voice only.
  function cuteHand(x,y,r=15){ellipse(x,y,r,r*1.05,SKIN,INK,4);ellipse(x-r*.45,y-r*.55,r*.38,r*.32,SKIN,INK,3);}
  function chunkyArm(sh,el,hd,cuffW=40){line([sh,el],INK,44);line([sh,el],SWEATER,34);line([el,hd],INK,34);line([el,hd],SKIN,25);
    const ux=hd[0]-el[0],uy=hd[1]-el[1],l=Math.hypot(ux,uy)||1,cuff=[[el[0]-ux/l*4,el[1]-uy/l*4],[el[0]+ux/l*12,el[1]+uy/l*12]];line(cuff,INK,cuffW+8);line(cuff,SWEATER_D,cuffW);}
  frontTool=function(rig){const {root,arm,tip}=rig;chunkyArm([root.x,root.y],[arm.elbow.x,arm.elbow.y],[arm.hand.x,arm.hand.y]);
    const sprayTool=tip.phase==='spray',off=sprayTool?90:0;c.save();c.translate(tip.x-Math.cos(tip.angle)*off,tip.y-Math.sin(tip.angle)*off);c.rotate(tip.angle);
    if(sprayTool){box(-58,-18,54,36,lin(0,-18,0,18,[[0,'#ff9ec0'],[1,'#d9507e']]),INK,3,6);fill(-52,-12,6,24,'#ffffff66');box(-22,-14,13,28,'#fff2d3',INK,2);box(-9,-7,11,14,'#3a3a48',INK,2);box(-25,-26,16,10,'#3a3a48',INK,2);}
    else{line([[-148,0],[-19,0]],INK,10);line([[-144,0],[-19,0]],lin(-144,0,-19,0,[[0,'#e2574c'],[.6,'#ff8a5c'],[1,'#ffd07a']]),6);box(-25,-8,15,16,'#d9dde0',INK,2,2);line([[-11,-6],[4,0],[-11,6]],INK,2,true,tip.phase==='sketch'?'#3d3a40':'#e0507e');}
    c.restore();cuteHand(arm.hand.x,arm.hand.y);};
  function drawHead(hx,hy,time,st,ex,tip){const f=mood.face,dx=lerp(26,0,f),sp=lerp(36,46,f),tilt=(st.wave?Math.sin(time*3)*.05:0)+(st.hum?Math.sin(time*2.4)*.07:0)+ex.headAngle;
    c.save();c.translate(hx,hy+60);c.rotate(tilt);c.translate(-hx,-hy-60);
    // Back hair (bob) and ears.
    c.beginPath();c.moveTo(hx-104,hy-10);c.bezierCurveTo(hx-118,hy-120,hx+106,hy-136,hx+104,hy-10);c.lineTo(hx+100,hy+70);c.quadraticCurveTo(hx+70,hy+84,hx+44,hy+72);c.lineTo(hx-48,hy+72);c.quadraticCurveTo(hx-80,hy+86,hx-102,hy+68);c.closePath();c.fillStyle=HAIR;c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke();
    ellipse(hx-86+dx*.5,hy+12,14,19,SKIN,INK,4);if(f>.4){c.save();c.globalAlpha=sat((f-.4)/.4);ellipse(hx+86+dx*.5,hy+12,14,19,SKIN,INK,4);c.restore();}
    // Face.
    c.beginPath();c.ellipse(hx+dx*.35,hy+8,86,82,0,0,TAU);c.fillStyle=lin(0,hy-74,0,hy+90,[[0,SKIN],[1,'#ffd0b4']]);c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke();
    // Fringe.
    c.beginPath();c.moveTo(hx-88+dx*.4,hy-6);c.bezierCurveTo(hx-90+dx,hy-96,hx+92+dx,hy-104,hx+90+dx*.4,hy-6);c.quadraticCurveTo(hx+58+dx,hy-40,hx+28+dx,hy-30);c.quadraticCurveTo(hx+dx,hy-52,hx-24+dx,hy-30);c.quadraticCurveTo(hx-60+dx,hy-46,hx-88+dx*.4,hy-6);c.closePath();c.fillStyle=HAIR;c.fill();c.stroke();
    curve([hx-40+dx,hy-74,hx-20+dx,hy-86,hx+10+dx,hy-88,hx+40+dx,hy-76],HAIR_L,5);
    // Eyes follow the brush when painting, look straight out when facing viewers.
    const cx=hx+dx,ey=hy+14,gx=f>.6?0:clamp(((tip?.x||760)-hx)/220,-1,1)*6,gy=f>.6?1:clamp(((tip?.y||950)-hy)/260,-1,1)*5,open=st.sleepy?.25:ex.eyeOpen;
    for(const side of [-1,1]){const x=cx+side*sp/2+(side<0?-dx*.18:0),wink=st.wink&&side>0;
      if(wink||st.happy&&mood.talk<.2&&f>.8&&Math.sin(time*1.3)>.6){curve([x-13,ey+3,x-6,ey-9,x+6,ey-9,x+13,ey+3],INK,5);continue;}
      c.save();c.beginPath();c.ellipse(x,ey,12,17*open,0,0,TAU);c.clip();ellipse(x+gx*.6,ey+gy*.6,12,17,'#2b1a24',null);ellipse(x+gx*.6+3,ey+gy*.6-6,4.5,5.5,'#ffffff',null);ellipse(x+gx*.6-4,ey+gy*.6+7,2.2,2.2,'#ffffffaa',null);c.restore();
      line([[x-12,ey-15*open],[x-17,ey-15*open-6]],INK,3);}
    const br=st.happy?4:0;curve([cx-sp/2-14,ey-30-br,cx-sp/2-6,ey-36-br,cx-sp/2+6,ey-36-br,cx-sp/2+12,ey-31-br],HAIR,5);curve([cx+sp/2-12,ey-31-br,cx+sp/2-6,ey-36-br,cx+sp/2+6,ey-36-br,cx+sp/2+14,ey-30-br],HAIR,5);
    c.save();c.globalAlpha=.55+.25*(st.happy||0);ellipse(cx-sp/2-14,ey+26,15,9,'#ff8fa3',null);ellipse(cx+sp/2+14,ey+26,15,9,'#ff8fa3',null);c.restore();
    line([[cx+3,ey+18],[cx+6,ey+26]],SKIN_D,3);
    // Mouth: talking opens and closes; happy keeps an open smile.
    const mo=Math.max(mood.talk*(.45+.55*Math.abs(Math.sin(time*13))),st.happy?.35:0);
    if(mo>.12){c.save();c.beginPath();c.moveTo(cx-14,ey+38);c.quadraticCurveTo(cx,ey+38+28*mo,cx+14,ey+38);c.closePath();c.fillStyle='#8a2a3a';c.fill();c.strokeStyle=INK;c.lineWidth=3.5;c.stroke();c.clip();ellipse(cx,ey+38+22*mo,9,7,'#ff7f8f',null);c.restore();}
    else curve([cx-12,ey+38,cx-4,ey+46,cx+4,ey+46,cx+12,ey+38],INK,4);
    // Beret, cheek paint smudge and a tiny gold earring.
    c.save();c.translate(hx-6,hy-88);c.rotate(-.16+Math.sin(time*1.25)*.015);ellipse(0,0,112,34,lin(0,-34,0,34,[[0,'#ff5a6e'],[1,'#c8283f']]),INK,5);ellipse(-24,-12,44,9,'#ffffff40',null);ellipse(24,-32,10,12,'#c8283f',INK,3);line([[-94,20],[98,16]],'#8e1c30',8);c.restore();
    ellipse(cx-sp/2-30,ey+44,6,4,'#5ec8d8',null);ellipse(hx-86+dx*.5,hy+36,5,5,'#ffd45e',INK,2);
    c.restore();}
  const rigFromPlaza=studioRig;
  studioRig=function(tip){const r=rigFromPlaza(tip);if(!r.idle)return r;const root=r.root,u=Math.sin(animationClock*1.6)*6,arm=StudioMotion.fixedArm(root,{x:660+u,y:1064-u},190,180,1),angle=-1.15;return{...r,arm,tip:{x:arm.hand.x+Math.cos(angle)*145,y:arm.hand.y+Math.sin(angle)*145,angle,phase:'idle'}};};
  // ---------- Voice (VieNeu-TTS via /api/voice): one ordered queue, lines never overlap or get cut off ----------
  // Priority: gifts/room goal 5 · welcome/wish 4 · follow/share 3 · queue position 2 · join/banter 1 · idle 0.
  // Each line has a freshness limit, so a busy LIVE never plays stale lines late.
  const voiceLine={cache:new Map(),pending:new Map(),queue:[],source:null,playing:null,loading:false,prefetchKey:'',voice:null,seenAnn:new Set(),welcomed:'',showcased:'',bantered:'',banterCount:0,idleIndex:-1,pausedSaid:false};
  const speechText=t=>String(t||'').replace(/[♡“”✦]/g,'').replace(/\s+/g,' ').trim();
  const clockNow=()=>performance.now()/1000;
  // prio: generation order on the voice server (higher first); ttl: seconds the line is still useful.
  function loadVoice(text,prio=0,ttl=60){const key=speechText(text);if(!key)return Promise.resolve(null);if(voiceLine.cache.has(key))return Promise.resolve(voiceLine.cache.get(key));const old=voiceLine.pending.get(key);if(old&&old.prio>=prio)return old;
    const job=(async()=>{try{const r=await fetch('/api/voice?text='+encodeURIComponent(key)+'&prio='+prio+'&ttl='+Math.round(ttl));if(!r.ok)return null;const buf=await r.arrayBuffer();if(!sound.context)return null;const audio=await sound.context.decodeAudioData(buf);voiceLine.cache.set(key,audio);if(voiceLine.cache.size>120)voiceLine.cache.delete(voiceLine.cache.keys().next().value);return audio;}catch{return null;}finally{if(voiceLine.pending.get(key)===job)voiceLine.pending.delete(key);}})();
    job.prio=prio;voiceLine.pending.set(key,job);return job;}
  function say(text,o={}){const t=speechText(text);if(!t)return;if(o.tag&&(voiceLine.queue.some(q=>q.tag===o.tag)||voiceLine.playing?.tag===o.tag))return;
    const item={text:t,prio:o.prio??1,tag:o.tag||'',face:o.face??1,wave:o.wave||0,heart:!!o.heart,at:clockNow(),maxWait:o.maxWait??8};
    // A gift interrupts small talk, never another gift, welcome or wish.
    if(item.prio>=5&&voiceLine.source&&(voiceLine.playing?.prio??0)<=1){try{voiceLine.source.stop();}catch{}}
    voiceLine.queue.push(item);voiceLine.queue.sort((a,b)=>b.prio-a.prio||a.at-b.at);
    while(voiceLine.queue.length>6)voiceLine.queue.pop();
    loadVoice(t,item.prio+1,item.maxWait+2);pump();}
  async function pump(){if(voiceLine.source||voiceLine.loading)return;
    while(voiceLine.queue.length&&clockNow()-voiceLine.queue[0].at>voiceLine.queue[0].maxWait)voiceLine.queue.shift();
    const item=voiceLine.queue.shift();if(!item)return;
    voiceLine.loading=true;const audio=await loadVoice(item.text,item.prio+1,item.maxWait+2);voiceLine.loading=false;
    if(!audio||sound.status!=='ready'||!(snapshot?.audio?.enabled??true)||clockNow()-item.at>item.maxWait+5){setTimeout(pump,30);return;}
    const src=sound.context.createBufferSource(),gain=sound.context.createGain();src.buffer=audio;gain.gain.value=1.8;src.connect(gain).connect(sound.master);
    voiceLine.source=src;voiceLine.playing=item;
    src.onended=()=>{if(voiceLine.source===src){voiceLine.source=null;voiceLine.playing=null;}setTimeout(pump,350);};
    src.start();canvas.dataset.voiceSaid=item.text;canvas.dataset.voiceCount=String(Number(canvas.dataset.voiceCount||0)+1);}
  // When the operator picks another voice, drop decoded lines so the new voice is used.
  setInterval(async()=>{try{const info=await fetch('/api/voice/info').then(r=>r.json());if(voiceLine.voice&&info.voice!==voiceLine.voice){voiceLine.cache.clear();voiceLine.prefetchKey='';}voiceLine.voice=info.voice;}catch{}},10000);
  // Prepared lines use the lowest priority: the current guest's wish and banter, the next guest's welcome and wish.
  function prefetchVoices(){const cur=snapshot?.current?.person,next=snapshot?.queue?.[0],key=(cur?.id||'')+'|'+(next?.id||'')+keyword();if(key===voiceLine.prefetchKey)return;voiceLine.prefetchKey=key;
    const lines=[];if(cur){const pl=planFor(cur);lines.push(pl.showcase,pl.banter);}if(next){const pl=planFor(next);lines.push(pl.welcome,pl.showcase);}if(!cur)for(const k of ['greet','comment','hype'])lines.push(peekIdle(k));
    (async()=>{for(const l of lines)await loadVoice(l,0,90);})();}
  // Turns game moments and TikTok events into spoken lines.
  function director(time){if(!snapshot)return;const kw=keyword();
    for(const a of snapshot.announcements||[]){if(voiceLine.seenAnn.has(a.id))continue;voiceLine.seenAnn.add(a.id);
      if((snapshot.serverTime||0)-a.at>5000)continue; // backlog from before this page opened
      const v={n:speakName(a.name),kw,pos:a.pos,c:a.count};
      if(a.kind==='gift'){const kind=snapshot.current?.person.id===a.userId?'giftNow':a.count>1?'giftMany':'gift';say(fillLine(drawLine(kind),v),{prio:5,tag:'gift:'+a.userId,wave:1,maxWait:14});}
      else if(a.kind==='magic')say(fillLine(drawLine('magic'),v),{prio:5,tag:'magic',wave:1,heart:true,maxWait:12});
      else if(a.kind==='follow')say(fillLine(drawLine('follow'),v),{prio:3,tag:'follow:'+a.userId,heart:true,maxWait:10});
      else if(a.kind==='share')say(fillLine(drawLine(a.moved?'shareUp':a.pos?'shareTop':'shareOut'),v),{prio:3,tag:'share:'+a.userId,wave:.5,maxWait:10});
      else if(a.kind==='queued'&&voiceLine.queue.length<2&&(a.pos||0)<=10)say(fillLine(drawLine(a.pos===1?'queuedNext':'queued'),v),{prio:2,tag:'queued:'+a.userId,wave:.4,maxWait:8});
      else if(a.kind==='join'&&!voiceLine.queue.length)say(fillLine(drawLine('join'),v),{prio:1,tag:'join',wave:1,maxWait:6});}
    if(voiceLine.seenAnn.size>400)voiceLine.seenAnn=new Set([...voiceLine.seenAnn].slice(-150));
    if(snapshot.paused){if(!voiceLine.pausedSaid){voiceLine.pausedSaid=true;say(drawLine('paused'),{prio:3,maxWait:4});}return;}voiceLine.pausedSaid=false;
    const person=snapshot.current?.person;
    if(person){const plan=planFor(person),{drawEnd,frameAt}=timeline();
      if(voiceLine.welcomed!==roundId&&displayElapsed<2.5){voiceLine.welcomed=roundId;say(plan.welcome,{prio:4,tag:'welcome',wave:.8,maxWait:6});}
      if(voiceLine.bantered!==roundId&&displayElapsed>=4&&displayElapsed<5.5&&!voiceLine.source&&!voiceLine.queue.length){voiceLine.bantered=roundId;if(voiceLine.banterCount++%2===0)say(plan.banter,{prio:1,face:.3,maxWait:1.5});}
      if(voiceLine.showcased!==roundId&&displayElapsed>=drawEnd&&displayElapsed<frameAt-1){voiceLine.showcased=roundId;say(plan.showcase,{prio:4,tag:'showcase',wave:1,maxWait:5});}}
    else{const beat=idleBeat(time);if(beat.kind&&beat.index!==voiceLine.idleIndex){voiceLine.idleIndex=beat.index;if(!voiceLine.source&&!voiceLine.queue.length)say(takeIdle(beat.kind),{prio:0,face:1,wave:beat.look.wave||0,heart:!!beat.look.heart,maxWait:3});}}
  }
  artist=function(pose,time,done,frontOnly=false){const rig=studioRig(pose);studio.rig=rig;if(frontOnly){frontTool(rig);return;}
    const dt=Math.min(.1,Math.max(0,time-mood.last));mood.last=time;const st=painterState(time),ex=PlazaMotion.painterExpression(time,pose);
    mood.face=approach(mood.face,st.face??0,7,dt);mood.wave=approach(mood.wave,st.wave||0,6,dt);mood.talk=approach(mood.talk,voiceLine.source?1:0,10,dt);
    director(time);
    prefetchVoices();
    if(st.heart&&time-mood.heartAt>1.2)mood.heartAt=time;
    canvas.dataset.eyeOpen=ex.eyeOpen.toFixed(3);canvas.dataset.headAngle=ex.headAngle.toFixed(3);canvas.dataset.painterFace=mood.face.toFixed(2);
    const bounce=(st.happy?Math.abs(Math.sin(time*5))*6:0)+(st.hum?Math.abs(Math.sin(time*3.2))*4:0),sway=st.hum?Math.sin(time*1.6)*6:0;
    ellipse(352,1488,140,20,'#2a102044',null);
    // Wide-leg trousers and sneakers stay planted.
    for(const [hipX,footX,dir] of [[322,300,-1],[396,420,1]]){c.beginPath();c.moveTo(hipX-36,1226);c.lineTo(hipX+36,1226);c.lineTo(footX+dir*6+42,1446);c.lineTo(footX+dir*6-42,1446);c.closePath();c.fillStyle=lin(0,1226,0,1446,[[0,PANTS],[1,PANTS_D]]);c.fill();c.strokeStyle=INK;c.lineWidth=5;c.lineJoin='round';c.stroke();line([[footX+dir*6-42,1432],[footX+dir*6+42,1432]],'#f3b84a',5);line([[hipX+dir*8,1260],[footX+dir*2,1420]],PANTS_D,3);
      box(footX-48+dir*14,1440,96,38,'#fffaf0',INK,4,19);box(footX-48+dir*14,1463,96,15,'#e8344f',INK,3,7);for(let k=0;k<3;k++)line([[footX-16+dir*14+k*12,1446],[footX-10+dir*14+k*12,1456]],INK,2);}
    c.save();c.translate(sway*.3,-bounce);
    // Sweater torso with ribbing, denim apron with paint splashes.
    c.save();c.translate(370,1000);c.scale(1+ex.breath,1+ex.breath*.6);c.translate(-370,-1000);
    c.beginPath();c.moveTo(304,980);c.quadraticCurveTo(360,958,418,978);c.lineTo(440,1236);c.quadraticCurveTo(362,1252,286,1236);c.closePath();c.fillStyle=lin(0,960,0,1246,[[0,SWEATER],[1,SWEATER_D]]);c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke();
    for(let k=0;k<7;k++)line([[298+k*23,1220],[298+k*23,1240]],SWEATER_D,4);
    c.beginPath();c.moveTo(322,1040);c.lineTo(400,1038);c.lineTo(418,1232);c.quadraticCurveTo(362,1246,306,1232);c.closePath();c.fillStyle=lin(0,1040,0,1240,[[0,APRON],[1,APRON_D]]);c.fill();c.stroke();
    line([[324,1042],[340,972]],INK,4);line([[398,1040],[384,970]],INK,4);box(336,1120,56,44,APRON_D,INK,3,8);line([[340,1120],[388,1120]],'#ffd45e',3);
    [[322,1200,9,'#ff7aa2'],[394,1212,7,'#ffd45e'],[358,1080,6,'#7ee08a'],[404,1170,6,'#ffffff'],[330,1066,5,'#ff9b5c']].forEach(p=>ellipse(p[0],p[1],p[2],p[2]*.8,p[3],null));
    c.beginPath();c.moveTo(330,975);c.quadraticCurveTo(362,1002,394,972);c.strokeStyle=SWEATER_D;c.lineWidth=12;c.stroke();
    c.restore();
    // Back arm: holds the palette, or waves at the viewers.
    const w=smooth(mood.wave),wv=Math.sin(time*9)*w,sh=[310,1002],el=[lerp(254,222,w),lerp(1104,936,w)],hd=[lerp(266,186+wv*26,w),lerp(1184,832+Math.abs(wv)*8,w)];
    chunkyArm(sh,el,hd,40);
    if(w<.5){c.save();c.globalAlpha=1-w*2;ellipse(250,1196,60,35,lin(0,1162,0,1230,[[0,'#f0c88a'],[1,'#c9934e']]),INK,4);ellipse(272,1206,9,7,'#b98348',INK,2);for(let i=0;i<5;i++){const a=Math.PI+i*.57;ellipse(250+Math.cos(a)*37,1194+Math.sin(a)*21,9,8,['#ff7aa2','#ffc94d','#5ec8d8','#7ee08a','#b58cf0'][i],INK,2);}c.restore();}
    cuteHand(hd[0],hd[1],w>.5?17:15);
    if(w>.5){for(let k=0;k<3;k++){line([[hd[0]-10+k*10,hd[1]-14],[hd[0]-12+k*10,hd[1]-30]],INK,9);line([[hd[0]-10+k*10,hd[1]-14],[hd[0]-12+k*10,hd[1]-30]],SKIN,5);}c.save();c.globalAlpha=w*.7;for(const s of [-1,1])curve([hd[0]+s*30,hd[1]-30,hd[0]+s*38,hd[1]-18,hd[0]+s*38,hd[1]-2,hd[0]+s*30,hd[1]+8],'#fff6cf',3);c.restore();}
    // Neck and head.
    box(354,944,34,34,SKIN,INK,4,10);fill(356,962,30,8,SKIN_D);
    c.save();c.translate(370,958);c.scale(1.22,1.22);c.translate(-370,-935);drawHead(370,846,time,st,ex,pose);c.restore();
    c.restore();
    // Little extras: humming notes and heart pops (also when viewers send likes).
    if(st.hum){for(let k=0;k<3;k++){const u=(time*.7+k/3)%1;c.save();c.globalAlpha=Math.sin(u*Math.PI);label(k%2?'♫':'♪',300+k*40+Math.sin(u*6+k)*14,760-u*120,30+k*4,'#ffe08a');c.restore();}}
    const hearts=snapshot?.heartTotal||0;if(mood.lastHearts!==null&&hearts>mood.lastHearts)mood.heartAt=time;mood.lastHearts=hearts;
    const hu=(time-mood.heartAt)/1.2;if(hu>=0&&hu<1){c.save();c.globalAlpha=1-hu;const s=easeOutBack(Math.min(1,hu*3));heartShape(470,740-hu*60,40*s,'#ff6f9c','#7a1840',3);c.restore();}
  };

  // ---------- Particles, banners and camera ----------
  const fx={parts:[],banners:[],flashAt:-10,zoomAt:-10,stampAt:-10,stage:'',round:'',hearts:null,effect:null,last:0};
  const PAL={party:['#ff6f9c','#ffd45e','#5ec8d8','#b58cf0','#7ee08a','#ffffff'],gold:['#ffd45e','#fff3b0','#f0a93a','#ffe9a0'],rose:['#ff8fb1','#ffc2d4','#ff5c8a','#ffffff']};
  function add(p){if(fx.parts.length<420)fx.parts.push({rot:Math.random()*TAU,vr:(Math.random()-.5)*8,drag:.985,g:520,life:3,age:0,...p});}
  function burst(x,y,n,pal,speed=700,kind='confetti'){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=speed*(.35+Math.random()*.75);add({kind,x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-speed*.35,size:7+Math.random()*9,color:pal[i%pal.length],life:2.4+Math.random()*1.6});}}
  function cannon(x,y,dir,n,pal){for(let i=0;i<n;i++){const a=-Math.PI/2+dir*(.25+Math.random()*.45),s=900+Math.random()*500;add({kind:'confetti',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,size:8+Math.random()*9,color:pal[i%pal.length],life:3+Math.random()});}}
  function rain(kind,n,pal){for(let i=0;i<n;i++)add({kind,x:Math.random()*1080,y:-40-Math.random()*600,vx:(Math.random()-.5)*60,vy:120+Math.random()*160,g:40,drag:1,size:kind==='heart'?22+Math.random()*20:12+Math.random()*12,color:pal[i%pal.length],life:5.5});}
  function drawPart(p){const fade=sat((p.life-p.age)/.6);c.save();c.globalAlpha=fade;c.translate(p.x,p.y);c.rotate(p.rot);
    if(p.kind==='confetti'){c.scale(1,Math.cos(p.age*9+p.rot));fill(-p.size/2,-p.size*.3,p.size,p.size*.6,p.color);}
    else if(p.kind==='star')starShape(0,0,p.size,p.color,0,.46,'#7a4a12',1.5);
    else if(p.kind==='heart'){c.rotate(-p.rot*.8);heartShape(0,0,p.size,p.color,'#7a1840',1.5);}
    else if(p.kind==='petal'){c.scale(1,.55+.45*Math.cos(p.age*5));ellipse(0,0,p.size*.5,p.size*.8,p.color,'#a3345a',1);}
    else if(p.kind==='coin'){c.scale(Math.cos(p.age*8),1);ellipse(0,0,p.size*.6,p.size*.6,'#ffd45e','#9a5a10',2);label('★',0,1,p.size*.6,'#c98428');}
    else{glow(0,0,p.size*2,p.color,1);}
    c.restore();}
  function step(dt){for(let i=fx.parts.length-1;i>=0;i--){const p=fx.parts[i];p.age+=dt;if(p.age>=p.life){fx.parts.splice(i,1);continue;}p.vx*=Math.pow(p.drag,dt*60);p.vy=p.vy*Math.pow(p.drag,dt*60)+p.g*dt;if(p.kind!=='confetti'&&p.g<100)p.vx+=Math.sin(p.age*2+p.rot)*30*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;drawPart(p);}}
  const BANNERS={flower:['CẢM ƠN MÓN QUÀ!','vừa tặng quà cho xưởng vẽ ♡',['#ff8fb1','#c2416a']],star:['LƯỢT ƯU TIÊN','được vẽ sớm hơn ✦',['#ffd45e','#c97a1f']],royal:['KHUNG HOÀNG GIA','nhận khung vàng lộng lẫy!',['#ffe27a','#b8752a']],magic:['CẢ PHÒNG ĐỦ TIM!','Cảm ơn mọi người đã thả tim ♥',['#ff6f9c','#8a2a6a']]};
  function drawBanner(b,t){const age=t-b.at,dur=3.8,[title,sub,[c1,c2]]=BANNERS[b.kind]||BANNERS.flower;if(age>dur)return true;
    const inU=easeOutBack(age/.45),out=sat((age-(dur-.4))/.4),s=inU*(1-out*.25),alpha=1-out,cy=560;
    c.save();c.globalAlpha=alpha;
    if(b.kind==='royal'||b.kind==='star'||b.kind==='magic'){c.save();c.translate(540,cy);c.rotate(age*.6);for(let i=0;i<16;i++){c.rotate(TAU/16);c.beginPath();c.moveTo(0,0);c.lineTo(-40,-700);c.lineTo(40,-700);c.closePath();c.fillStyle=i%2?c1+'2a':'#ffffff18';c.fill();}c.restore();}
    c.translate(540,cy);c.scale(s,s);c.shadowColor='#0b0414cc';c.shadowBlur=40;c.shadowOffsetY=14;
    box(-420,-92,840,184,lin(0,-92,0,92,[[0,PLUM2],[1,PLUM]]),c1,6,30);c.shadowColor='transparent';outline(-406,-78,812,156,c1+'66',2,22);
    ellipse(-320,0,70,70,lin(0,-70,0,70,[[0,c1],[1,c2]]),'#fff1d6',5);
    if(b.kind==='royal')crownShape(-320,6,96);else if(b.kind==='star')starShape(-320,4,48,'#fff6cf',Math.sin(age*3)*.2,.46,'#7a4a12',3);else if(b.kind==='magic')heartShape(-320,2,74,'#fff0f5','#7a1840',3);else flowerShape(-320,0,50,'#fff0f5','#ffd45e');
    display(title,-226,-30,50,goldText(0,-30,50),'#1a0b26',8,'left',600);
    label((b.kind==='magic'?'':shortName(b.name,18)+' ')+sub+(b.count>1?'  ×'+b.count:''),-226,32,28,CREAM,'left',600,700);
    c.restore();return false;}
  function drawStamp(t){const age=t-fx.stampAt;if(age<0||age>1.9)return;const s=easeOutBack(age/.35)*(1-sat((age-1.5)/.4)*.2),a=1-sat((age-1.5)/.4),royal=!!snapshot?.current?.person.royal;c.save();c.globalAlpha=a;c.translate(755,688);c.rotate(-.12);c.scale(s,s);c.shadowColor='#0009';c.shadowBlur=18;box(-190,-44,380,88,royal?'#ffd45e':'#e8344f','#fff1d6',5,16);c.shadowColor='transparent';display(royal?'TUYỆT TÁC VÀNG!':'TUYỆT TÁC!',0,4,52,'#fff','#5a1030',7);c.restore();}
  function detect(t){if(!snapshot)return;
    if(roundId!==fx.round){fx.round=roundId;fx.stage=show.stage;}
    const tl=timeline();if(snapshot.current&&!snapshot.paused&&displayElapsed>=tl.drawEnd+.1&&displayElapsed<tl.drawEnd+1.5&&fx.celebrated!==roundId){fx.celebrated=roundId;const royal=!!snapshot.current.person.royal,pal=royal?PAL.gold:PAL.party;fx.zoomAt=t;fx.flashAt=t;fx.stampAt=t;burst(755,975,royal?140:100,pal,760);cannon(560,1230,-1,40,pal);cannon(950,1230,1,40,pal);sound.event('confetti');}
    fx.stage=show.stage;
    const total=snapshot.heartTotal||0;if(fx.hearts===null)fx.hearts=total;if(total>fx.hearts){const n=Math.min(12,Math.ceil((total-fx.hearts)/4));for(let i=0;i<n;i++)add({kind:'heart',x:88+(Math.random()-.5)*40,y:1730,vx:(Math.random()-.5)*120,vy:-260-Math.random()*220,g:-30,drag:.99,size:16+Math.random()*16,color:PAL.rose[i%4],life:2+Math.random()});heartPulseAt=animationClock;}fx.hearts=total;
    if(effect&&effect!==fx.effect&&performance.now()<effectUntil){fx.effect=effect;fx.banners.push({kind:effect.kind,name:effect.name,count:effect.count||1,at:null});particles.length=0;
      if(effect.kind==='royal'){rain('coin',60,PAL.gold);burst(540,560,90,PAL.gold,900,'star');fx.flashAt=t;sound.event('royal');}
      else if(effect.kind==='star')burst(540,560,70,PAL.gold,800,'star');
      else if(effect.kind==='magic'){rain('heart',80,PAL.rose);sound.event('magic');}
      else rain('petal',70,PAL.rose);}
  }
  const baseFrame=frame;
  frame=function(now){const t=now/1000,dt=fx.last?Math.min(.05,t-fx.last):0;fx.last=t;
    const zu=sat((t-fx.zoomAt)/1.6),z=zu>0&&zu<1?1+.045*Math.sin(Math.PI*zu)*(1-zu*.3):1;
    if(z!==1)c.setTransform(z,0,0,z,755*(1-z),975*(1-z));
    baseFrame(now);
    c.setTransform(1,0,0,1,0,0);
    detect(t);step(dt);
    if(fx.banners.length){const b=fx.banners[0];if(b.at===null)b.at=t;if(drawBanner(b,t))fx.banners.shift();}
    drawStamp(t);
    const fl=1-sat((t-fx.flashAt)/.45);if(fl>0){c.save();c.globalAlpha=fl*.35;fill(0,0,1080,1920,'#fff6e0');c.restore();}
    canvas.dataset.fxParticles=String(fx.parts.length);
  };

  // ---------- Extra sounds ----------
  const baseEvent=DrawingSound.prototype.event;
  DrawingSound.prototype.event=function(kind){
    if(kind==='royal'){[523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>this.tone(f,.45,.07,'triangle',i*.09));this.tone(130.8,.9,.08,'sine');return;}
    if(kind==='magic'){for(let i=0;i<10;i++)this.tone(880*Math.pow(2,i/6),.18,.035,'sine',i*.05);return;}
    if(kind==='confetti'){this.rustle(.5,.18);[1046.5,1318.5,1568].forEach((f,i)=>this.tone(f,.22,.045,'sine',.05+i*.06));return;}
    return baseEvent.call(this,kind);
  };

  // Debug hook for QA: trigger visuals without sending server events.
  window.deluxeDebug={celebrate(){const t=performance.now()/1000;fx.zoomAt=fx.flashAt=fx.stampAt=t;burst(755,975,100,PAL.party,760);cannon(560,1230,-1,40,PAL.party);cannon(950,1230,1,40,PAL.party);},banner(kind='royal',name='Khách VIP'){fx.banners.push({kind,name,count:1,at:null});if(kind==='royal')rain('coin',60,PAL.gold);if(kind==='magic')rain('heart',80,PAL.rose);if(kind==='flower')rain('petal',70,PAL.rose);if(kind==='star')burst(540,560,70,PAL.gold,800,'star');}};
  // Keep the 9:16 stage fitted even when the host (OBS, iframe preview) resizes without a window resize event.
  if(window.ResizeObserver)new ResizeObserver(()=>fit()).observe(document.documentElement);
  addEventListener('load',fit);fit();
  sceneCache=null;
})();
