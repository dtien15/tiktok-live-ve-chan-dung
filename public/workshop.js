'use strict';
// Indoor artist's workshop. The people and easel keep their original stage coordinates.
wallSlot=function(index){return[{x:682,y:522,w:103,h:127,angle:-.035},{x:825,y:555,w:106,h:132,angle:.025},{x:963,y:506,w:102,h:126,angle:-.025},{x:975,y:662,w:100,h:112,angle:.035}][((index%4)+4)%4];};
picture=function(image,person,x,y,w,h){c.save();c.translate(x,y);c.shadowColor='#142b3855';c.shadowBlur=10;c.shadowOffsetY=5;
  box(-w/2-7,-h/2-7,w+14,h+14,'#ad6c2c',null,0,2);c.shadowBlur=0;c.shadowOffsetY=0;
  const gold=c.createLinearGradient(-w/2,-h/2,w/2,h/2);gold.addColorStop(0,'#fff2b4');gold.addColorStop(.28,'#d5a04b');gold.addColorStop(.6,'#ffe5a0');gold.addColorStop(1,'#bd7b30');box(-w/2-5,-h/2-5,w+10,h+10,gold,null);box(-w/2,-h/2,w,h,'#fff5dd',null);
  const inset=Math.max(8,w*.095),ih=h-inset*2-13,iw=w-inset*2;
  if(image)c.drawImage(image,-iw/2,-h/2+inset,iw,ih);else{const src=getImage(avatarSrc(person));if(src.ready){const side=Math.min(src.width,src.height);c.drawImage(src,(src.width-side)/2,(src.height-side)/2,side,side,-iw/2,-h/2+inset,iw,ih);}}
  line([[-w/2-5,-h/2-5],[w/2+5,-h/2-5]],'#ead2a0',1.5);text(shortName(person?.name||'',14),0,h/2-9,Math.max(10,w*.08),'#675347','center',w-12);c.restore();
};
postcards=function(time){const recent=snapshot?.recent||[],placed=new Set();for(let i=0;i<4;i++){const g=wallSlot(i);line([[g.x,423],[g.x-27,g.y-g.h/2],[g.x+27,g.y-g.h/2],[g.x,423]],'#b99b70',1.5);}
  recent.slice(0,5).forEach((p,i)=>{const n=((snapshot.completed-1-i)%4+4)%4;if(placed.has(n))return;placed.add(n);const moving=studio.delivery?.roundId===p.roundId&&!studio.delivery.pose?.mounted&&!studio.delivery.pose?.done;if(moving||p.roundId===roundId&&displayElapsed<snapshot.revealSeconds)return;const g=wallSlot(n);c.save();c.translate(g.x,g.y);c.rotate(g.angle);picture(gallery.get(p.roundId),p,0,0,g.w,g.h);sparkle(-g.w/2-3,-g.h/2-3,5,time*1.6,n);sparkle(g.w/2+2,g.h/2+2,3,time*1.6,n+2);c.restore();});
};
background=function(){const cache=document.createElement('canvas');cache.width=1080;cache.height=1920;const target=cache.getContext('2d');c.save();
  c.fillStyle='#285a66';c.fillRect(0,0,1080,1920);const wall=c.createLinearGradient(0,0,1080,1100);wall.addColorStop(0,'#326d77');wall.addColorStop(1,'#183e50');c.fillStyle=wall;c.fillRect(0,0,1080,1110);
  // Painted plaster, picture rail and generous uninterrupted space around the paintings.
  box(0,0,1080,145,'#c87555',null);line([[0,144],[1080,144]],'#e3aa73',10);for(let i=0;i<5;i++)line([[i*270,0],[i*270+80,144]],'#a8584340',23);
  line([[615,420],[1050,420]],'#ba8b55',9);line([[615,426],[1050,426]],'#153746',4);
  // A tall square studio window lights the waiting area; no garden arch or market backdrop.
  box(20,461,550,600,'#153645',null,0,5);box(36,477,518,568,'#be9766',INK,4,3);box(52,493,486,536,'#8bc1cb',null);
  c.save();c.beginPath();c.rect(52,493,486,536);c.clip();const sky=c.createLinearGradient(0,493,0,1029);sky.addColorStop(0,'#6aaab9');sky.addColorStop(1,'#e9d4ab');c.fillStyle=sky;c.fillRect(52,493,486,536);
  ellipse(431,593,43,43,'#ffe6a2',null);for(let i=0;i<7;i++){const x=40+i*83,y=790-(i%3)*30;box(x,y,74,260,['#688f98','#759d9d','#537b89'][i%3],null);for(let k=0;k<3;k++)box(x+14,y+30+k*55,16,25,'#b8cac0',null);}
  c.restore();line([[296,493],[296,1029]],'#be9766',12);line([[52,756],[538,756]],'#be9766',10);box(19,1030,555,28,'#d7af7b',INK,4,3);
  // Rolled linen blind, paint marks and a small shelf of brushes make this a working studio.
  box(27,472,540,51,'#ddc28b',INK,3,3);for(let i=0;i<12;i++)line([[40+i*44,479],[40+i*44,516]],'#bea274',2);line([[550,514],[550,720]],'#dfc28b',2);ellipse(550,725,4,6,'#dfc28b',null);
  box(35,982,502,24,'#765238',INK,3,2);for(let i=0;i<5;i++){box(380+i*29,934-i%2*12,23,47,['#be665d','#d5aa54','#6c9e8c','#ae7d9e','#e6c991'][i],INK,2,2);line([[391+i*29,937-i%2*12],[382+i*30,891-i*5]],'#d2b27c',4);}
  // Warm wooden floor, with perspective boards and window light.
  box(0,1080,1080,840,'#b97d52',null);line([[0,1080],[1080,1080]],'#e0b77f',13);for(let i=-4;i<11;i++)line([[480+i*81,1085],[480+i*215,1920]],'#845b40',2);for(let row=0;row<7;row++){const y=1120+row*93+row*row*5;line([[0,y],[1080,y]],'#996744',2);}
  line([[45,1090],[445,1090],[1060,1740],[390,1740]],'#00000000',1,true,'#ffe5a127');line([[282,1090],[302,1090],[755,1740],[727,1740]],'#00000000',1,true,'#80674b28');
  box(459,1339,99,17,'#b68058',INK,4,3);line([[472,1357],[467,1474]],'#805d42',9);line([[548,1357],[558,1474]],'#805d42',9);for(let i=0;i<4;i++){box(466+i*22,1289-i%2*9,16,48,['#da849f','#78b9ca','#b18ac7','#e4b750'][i],INK,3,3);box(470+i*22,1280-i%2*9,8,12,'#fff4db',INK,2,2);}
  box(20,1720,97,100,'#ac604d',INK,4,8);for(let i=0;i<6;i++){curve([68,1725,35+i*11,1680,66+i*6,1630,25+i*15,1599],'#35644d',6);ellipse(25+i*15,1599,23,12,i%2?'#6b995a':'#8aab68',INK,2);}
  c.restore();target.drawImage(canvas,0,0);sceneCache=cache;sceneTheme=(snapshot?.completed||0)%2;
};
sceneCache=null;
