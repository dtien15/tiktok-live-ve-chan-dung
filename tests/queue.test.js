const test=require('node:test');
const assert=require('node:assert/strict');
const {Game}=require('../lib/game');

function live(config={}){let now=1e6;const game=new Game({roundSeconds:18,revealSeconds:14,queueLimit:150,normalPerPriority:2,giftPriorityDiamonds:1,giftRoyalDiamonds:1,greetJoins:true,shareBoost:true,likeJoinThreshold:0,...config},()=>now);
  return{game,advance(seconds){for(let i=0;i<seconds*5;i++){now+=200;game.tick();}},now:()=>now};}
const comment=(game,id)=>game.ingest({type:'comment',userId:id,name:'Khách '+id,text:'vẽ'});
const gift=(game,id,diamonds=1,count=1)=>game.ingest({type:'gift',userId:id,name:'Khách '+id,diamonds,count,repeatEnd:true});

// Invariants that must hold after every single event during a LIVE.
function checkInvariants(game){
  const waiting=[...game.normal,...game.priority],ids=waiting.map(p=>p.id);
  if(game.current)ids.push(game.current.person.id);
  assert.equal(new Set(ids).size,ids.length,'một người chỉ có một chỗ');
  assert.ok(game.normal.every(p=>!p.priority),'hàng thường không lẫn người ưu tiên');
  assert.ok(game.priority.every(p=>p.priority),'hàng ưu tiên chỉ có người ưu tiên');
  for(let i=1;i<game.priority.length;i++){const a=game.priority[i-1],b=game.priority[i];assert.ok((a.gifted||0)>(b.gifted||0)||((a.gifted||0)===(b.gifted||0)&&a.priorityAt<b.priorityAt),'ưu tiên xếp theo tổng quà rồi theo thứ tự tặng');}
  assert.ok(game.normal.length<=game.config.queueLimit,'hàng thường không vượt giới hạn');
  assert.ok(waiting.length<=game.config.queueLimit+200,'tổng hàng chờ có trần an toàn');
  const q=game.queue();assert.equal(q.length,waiting.length);assert.deepEqual(new Set(q.map(p=>p.id)),new Set(waiting.map(p=>p.id)));
  if(game.current)assert.ok(!waiting.some(p=>p.id===game.current.person.id));
  assert.ok(game.announcements.length<=12&&game.effects.length<=12);
  JSON.stringify(game.snapshot());
}

test('Gift givers are served by total gift, then by who gave first',()=>{
  const {game}=live();
  ['a','b','c','d','e','f'].forEach(id=>comment(game,id));
  gift(game,'x',1);gift(game,'y',5);gift(game,'z',1);gift(game,'z',10);
  assert.deepEqual(game.priority.map(p=>p.id),['z','y','x']);
  checkInvariants(game);
});

test('Serving order: 2 regular guests, then 1 gift giver, and the queue preview matches reality',()=>{
  const {game,advance}=live();
  ['a','b','c','d','e'].forEach(id=>comment(game,id));
  gift(game,'v1',1);gift(game,'v2',3);
  const preview=[game.current.person.id,...game.queue().map(p=>p.id)];
  const served=[game.current.person.id];
  while(game.current){advance(18.2);if(game.current)served.push(game.current.person.id);}
  assert.deepEqual(served,preview);
  assert.deepEqual(served,['a','b','v2','c','d','v1','e']);
});

test('A gift moves a waiting viewer into priority right away; a gift during their own painting upgrades the frame only',()=>{
  const {game}=live();
  ['a','b','c'].forEach(id=>comment(game,id));
  gift(game,'c',1);
  assert.deepEqual(game.queue().map(p=>p.id),['b','c']);
  assert.equal(game.find('c').priority,true);
  gift(game,'a',1);
  assert.equal(game.current.person.id,'a');assert.equal(game.current.person.tier,3);
  assert.ok(!game.priority.some(p=>p.id==='a'));
  checkInvariants(game);
});

test('Gifts are accepted even when the regular queue is full',()=>{
  const {game}=live({queueLimit:5});
  for(let i=0;i<10;i++)comment(game,'n'+i);
  assert.equal(game.normal.length,5);
  gift(game,'vip',1);
  assert.ok(game.priority.some(p=>p.id==='vip'));
  checkInvariants(game);
});

test('Someone already painted can gift and get a new priority portrait',()=>{
  const {game,advance}=live();
  comment(game,'a');comment(game,'b');
  advance(18.2);
  assert.equal(game.current.person.id,'b');
  gift(game,'a',1);
  assert.equal(game.queue()[0].id,'a');
  checkInvariants(game);
});

test('Share never reorders the gift list',()=>{
  const {game,advance}=live();
  ['a','b','c'].forEach(id=>comment(game,id));
  gift(game,'g1',5);gift(game,'g2',1);
  const before=game.priority.map(p=>p.id);
  game.ingest({type:'share',userId:'g2',name:'g2'});
  assert.deepEqual(game.priority.map(p=>p.id),before);
  assert.deepEqual(before,['g1','g2']);
  checkInvariants(game);
});

test('Every gift event is announced for the voice, including repeated gifts',()=>{
  const {game}=live();
  comment(game,'a');
  gift(game,'b',1);gift(game,'b',1);
  assert.equal(game.announcements.filter(a=>a.kind==='gift'&&a.userId==='b').length,2);
});

test('Stress: 20 000 random TikTok events keep every queue rule intact',()=>{
  const {game,advance}=live({queueLimit:40});
  let seed=12345;const rand=()=>((seed=(seed*1103515245+12345)%2147483648)/2147483648);
  const users=Array.from({length:300},(_,i)=>'u'+i);
  for(let step=0;step<20000;step++){
    const id=users[Math.floor(rand()*users.length)],r=rand();
    if(r<.35)comment(game,id);
    else if(r<.55)game.ingest({type:'like',userId:id,name:id,count:1+Math.floor(rand()*50)});
    else if(r<.63)gift(game,id,1+Math.floor(rand()*20),1+Math.floor(rand()*3));
    else if(r<.66)game.ingest({type:'gift',userId:id,name:id,diamonds:5,count:10,streak:true,repeatEnd:rand()<.5,eventId:'combo'+Math.floor(rand()*50)});
    else if(r<.78)game.ingest({type:'join',userId:id,name:id});
    else if(r<.84)game.ingest({type:'follow',userId:id,name:id});
    else if(r<.9)game.ingest({type:'share',userId:id,name:id});
    else if(r<.93)game.ingest({type:'comment',userId:'',name:'',text:'vẽ'});
    else if(r<.95)game.ingest({type:'unknown',userId:id});
    else advance(rand()*6);
    checkInvariants(game);
  }
  assert.ok(game.completed>0);
});
