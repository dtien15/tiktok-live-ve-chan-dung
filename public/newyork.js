'use strict';
// Street artist on a New York sidewalk. Queue anchors are on the pavement, never on the skyline.
const streetQueue=[[185,1030,.85],[192,960,.76],[199,895,.68],[206,832,.60],[213,786,.52],[220,760,.46]];
function streetGuest(person,x,y,scale,index,time,walking=false){c.save();c.translate(x,y);c.scale(scale,scale);const step=walking?Math.sin(time*11)*13:0,color=CLOTH[index%6];ellipse(0,132,33,7,'#35465340',null);line([[-10,81],[-13-step*.3,107],[-26-step,126]],INK,5);line([[12,81],[15+step*.3,107],[27+step,126]],INK,5);line([[-14,10],[-30,77],[29,77],[16,10]],INK,4,true,color);line([[-14,18],[-38,58+step*.25]],INK,6);line([[16,18],[38,58-step*.25]],INK,6);ellipse(-38,60+step*.25,5,5,'#f9ddc1',INK,3);ellipse(38,60-step*.25,5,5,'#f9ddc1',INK,3);drawAvatar(person,0,-22,31);if(person.priority)text('★',0,-64,26,'#c38a20');c.restore();}
tinyGuest=function(person,x,y,scale,index,time){streetGuest(person,x,y,scale,index,time,true);};
queue=function(time){const people=snapshot?.queue||[];for(let i=Math.min(people.length,6)-1;i>=0;i--){const [x,y,s]=streetQueue[i];streetGuest(people[i],x,y,s,i,time,false);}if(people.length>6){ellipse(128,809,37,23,'#fff1ca',INK,2);text('+'+(people.length-6),128,809,23);}drawSeatedModel(time);canvas.dataset.queueGrounded='true';};
background=function(){const cache=document.createElement('canvas');cache.width=1080;cache.height=1920;const target=cache.getContext('2d');c.save();
  const sky=c.createLinearGradient(0,0,0,750);sky.addColorStop(0,'#f5ad69');sky.addColorStop(1,'#ffe9b0');c.fillStyle=sky;c.fillRect(0,0,1080,1920);
  ellipse(921,191,74,74,'#ffe9a8',null);for(let i=0;i<3;i++)ellipse(85+i*390,134+i*54,95,17,'#fff6df',null);
  // Layered skyline and the stepped crown of a Manhattan skyscraper.
  for(let i=0;i<12;i++){const x=i*101-35,h=150+(i*71)%185;box(x,676-h,87,h,'#c896aa',null);for(let row=0;row<4;row++)for(let col=0;col<3;col++)box(x+14+col*21,696-h+row*39,8,15,'#ffe4ba',null);}
  box(431,393,104,286,'#b5788b',null);box(446,355,75,46,'#b5788b',null);box(461,320,45,43,'#b5788b',null);box(474,280,20,46,'#b5788b',null);line([[484,281],[484,234]],'#925972',4);for(let i=0;i<4;i++)line([[444+i*23,410],[444+i*23,665]],'#ecc49a',5);
  // Brownstone block with stoops and fire escapes on the opposite side of the street.
  for(let i=0;i<4;i++){const x=22+i*153,y=475+(i%2)*28;box(x,y,146,233,['#d87552','#efae65','#bd5972','#d78f64'][i],INK,3);box(x-5,y-8,156,17,'#705749',INK,2);for(let row=0;row<3;row++)for(let col=0;col<3;col++){const wx=x+18+col*43,wy=y+29+row*58;box(wx,wy,23,35,'#755267','#694f42',3);line([[wx+11,wy],[wx+11,wy+35]],'#c7b294',2);}line([[x+14,y+87],[x+132,y+87]],'#403f40',4);line([[x+14,y+146],[x+132,y+146]],'#403f40',4);line([[x+30,y+87],[x+108,y+146],[x+30,y+203]],'#403f40',3);}
  // Water tower, iron fence and recognizable yellow cab, kept behind the pedestrian lane.
  line([[830,496],[816,593]],'#4a5554',6);line([[904,496],[919,593]],'#4a5554',6);box(827,427,80,74,'#8b7159',INK,3);line([[818,427],[867,401],[916,427]],INK,3,true,'#6e6256');
  box(0,710,1080,105,'#8c747b',null);line([[0,757],[1080,757]],'#d6c997',4);for(let i=0;i<5;i++)box(20+i*56,780,34,12,'#e4dfc9',null);
  c.save();c.translate(490,739);box(-71,-20,150,36,'#efbd36',INK,3,9);line([[-43,-22],[-18,-48],[39,-48],[63,-22]],INK,3,true,'#f4c94b');box(-14,-43,26,20,'#d6b5ab',INK,2);box(17,-43,24,20,'#d6b5ab',INK,2);box(-5,-59,33,10,'#e5b72c',INK,2);for(const x of [-42,49]){ellipse(x,18,15,15,'#34444b',INK,2);ellipse(x,18,6,6,'#adb7b4',null);}c.restore();
  // Sidewalk occupies the entire ground below the curb, including every waiting guest's feet.
  box(0,815,1080,1105,'#e2bd87',null);line([[0,815],[1080,815]],'#e5d8bd',15);for(let row=0;row<11;row++){const y=830+row*65+row*row*4;line([[0,y],[1080,y]],'#b49472',2);}for(let col=-3;col<9;col++)line([[460+col*90,815],[460+col*260,1920]],'#b49472',2);
  // Clearly bounded queue lane, connected to the model chair rather than floating against buildings.
  line([[185,805],[275,805],[268,1050],[207,1150],[71,1454],[17,1430],[115,1132],[135,990]],'#00000000',1,true,'#e7d6b35c');line([[185,805],[135,990],[115,1132],[17,1430]],'#f8edce',4);line([[275,805],[268,1050],[207,1150]],'#f8edce',4);
  for(let i=0;i<5;i++){const y=862+i*59,x=218-i*7;line([[x-9,y-6],[x,y],[x+10,y-7]],'#8d795d',3);}
  // Metal street display, with framed portraits on the right and no surrounding app panel.
  for(const x of [613,1053])line([[x,405],[x,787]],'#3b4c51',8);line([[613,420],[1053,420]],'#3b4c51',10);line([[613,777],[1053,777]],'#3b4c51',6);
  // Lamp and NYC street sign anchor the scene in an outdoor city setting.
  line([[48,390],[48,817]],'#354c50',11);curve([48,405,47,366,100,354,123,376],'#354c50',9);ellipse(123,385,20,14,'#f4d78d',INK,3);box(15,438,172,34,'#2d735c','#e0d2a9',2,2);text('WASHINGTON SQ',101,455,16,'#fff1d4');
  // Foreground supplies and a grounded planter.
  box(459,1339,99,17,'#b68058',INK,4,3);line([[472,1357],[467,1474]],'#805d42',9);line([[548,1357],[558,1474]],'#805d42',9);for(let i=0;i<4;i++){box(466+i*22,1289-i%2*9,16,48,['#da849f','#78b9ca','#b18ac7','#e4b750'][i],INK,3,3);box(470+i*22,1280-i%2*9,8,12,'#fff4db',INK,2,2);}
  box(20,1720,97,100,'#a9624c',INK,4,8);for(let i=0;i<6;i++){curve([68,1725,35+i*11,1680,66+i*6,1630,25+i*15,1599],'#35644d',6);ellipse(25+i*15,1599,23,12,i%2?'#6b995a':'#8aab68',INK,2);}
  c.restore();target.drawImage(canvas,0,0);sceneCache=cache;sceneTheme=(snapshot?.completed||0)%2;
};
header=function(){box(211,180,658,99,'#fff7dd','#79533f',3,7);text('GÓC VẼ NEW YORK',540,214,41,'#753b47');text('Bình luận “vẽ” để xếp hàng · '+(snapshot?.rules.likeJoinThreshold||30)+' tim để tham gia',540,253,23,'#805b42','center',620);const live=snapshot?.connection.mode==='live',label=live&&snapshot.connection.status==='connected'?'LIVE · @'+snapshot.connection.username:live?'TIKTOK · CHƯA KẾT NỐI':'BẢN XEM THỬ';box(340,291,400,38,'#fff3d9','#c99659',2,19);text(label,540,310,20,'#805246','center',370);};
const goldEasel=easel;
easel=function(){goldEasel();const x=540,y=730,w=430,h=490;c.save();const gold=c.createLinearGradient(x,y,x+w,y+h);gold.addColorStop(0,'#fff0a3');gold.addColorStop(.3,'#d39b38');gold.addColorStop(.6,'#ffe9a0');gold.addColorStop(1,'#b9762b');c.strokeStyle=gold;c.lineWidth=6;c.strokeRect(x+4,y+4,w-8,h-8);for(const [cx,cy,sx,sy] of [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]]){line([[cx+sx*8,cy+sy*31],[cx+sx*8,cy+sy*8],[cx+sx*31,cy+sy*8]],'#ffe8a0',4);ellipse(cx+sx*15,cy+sy*15,3,3,'#fff4cf',null);}c.restore();sparkle(x+12,y+8,5,animationClock*1.8,0);sparkle(x+w-9,y+h-12,4,animationClock*1.8,2);};
sceneCache=null;
