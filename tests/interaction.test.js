const test=require('node:test');
const assert=require('node:assert/strict');
const {Game}=require('../lib/game');

function clocked(){let now=1e6;const game=new Game({roundSeconds:20,revealSeconds:14,greetJoins:true,shareBoost:true,giftPriorityDiamonds:10,giftRoyalDiamonds:100},()=>now);return{game,advance:ms=>{now+=ms;}};}
const kinds=game=>game.announcements.map(a=>a.kind);

test('Comment that joins the queue announces the position once',()=>{
  const {game}=clocked();
  ['a','b'].forEach(id=>game.ingest({type:'comment',userId:id,name:id,text:'vẽ'}));
  game.ingest({type:'comment',userId:'c',name:'C',text:'vẽ'});
  const last=game.announcements.at(-1);
  assert.equal(last.kind,'queued');assert.equal(last.pos,2);
  game.ingest({type:'comment',userId:'c',name:'C',text:'vẽ'});
  assert.equal(game.announcements.filter(a=>a.userId==='c').length,1);
});

test('Joins are greeted at most every 8 seconds and once per viewer',()=>{
  const {game,advance}=clocked();
  game.ingest({type:'join',userId:'u1',name:'U1'});
  game.ingest({type:'join',userId:'u2',name:'U2'});
  assert.deepEqual(kinds(game),['join']);
  advance(9000);game.ingest({type:'join',userId:'u1',name:'U1'});
  assert.equal(kinds(game).length,1);
  game.ingest({type:'join',userId:'u2',name:'U2'});
  assert.equal(kinds(game).length,2);
});

test('Follow marks the viewer as a fan, now and when they join later',()=>{
  const {game}=clocked();
  game.ingest({type:'follow',userId:'f',name:'F'});
  game.ingest({type:'comment',userId:'f',name:'F',text:'vẽ'});
  assert.equal(game.current.person.fan,true);
});

test('Share moves a waiting viewer up one place, at most once a minute',()=>{
  const {game,advance}=clocked();
  ['a','b','c','d'].forEach(id=>game.ingest({type:'comment',userId:id,name:id,text:'vẽ'}));
  assert.deepEqual(game.queue().map(p=>p.id),['b','c','d']);
  game.ingest({type:'share',userId:'d',name:'d'});
  assert.deepEqual(game.queue().map(p=>p.id),['b','d','c']);
  game.ingest({type:'share',userId:'d',name:'d'});
  assert.deepEqual(game.queue().map(p=>p.id),['b','d','c']);
  advance(61000);game.ingest({type:'share',userId:'d',name:'d'});
  assert.deepEqual(game.queue().map(p=>p.id),['d','b','c']);
  assert.equal(game.announcements.at(-1).moved,true);
});

test('Gift tiers decorate the portrait and feed the top gifters board',()=>{
  const {game}=clocked();
  game.ingest({type:'comment',userId:'a',name:'A',text:'vẽ'});
  game.ingest({type:'gift',userId:'a',name:'A',diamonds:1,count:1,repeatEnd:true});
  assert.equal(game.current.person.tier,1);assert.ok(game.current.person.accessory);
  game.ingest({type:'gift',userId:'b',name:'B',diamonds:100,count:2,repeatEnd:true});
  const b=game.find('b');assert.equal(b.tier,3);assert.equal(b.accessory,'crown');
  game.ingest({type:'gift',userId:'c',name:'C',diamonds:10,count:1,repeatEnd:true});
  assert.equal(game.find('c').accessory,'tiara');
  assert.deepEqual(game.snapshot().top.map(g=>[g.id,g.diamonds]),[['b',200],['c',10],['a',1]]);
});

test('Turning share boost and join greetings off is respected',()=>{
  const {game}=clocked();
  game.setRules({greetJoins:false,shareBoost:false});
  ['a','b','c'].forEach(id=>game.ingest({type:'comment',userId:id,name:id,text:'vẽ'}));
  game.ingest({type:'join',userId:'z',name:'Z'});
  game.ingest({type:'share',userId:'c',name:'c'});
  assert.deepEqual(game.queue().map(p=>p.id),['b','c']);
  assert.ok(!kinds(game).includes('join'));
  assert.throws(()=>game.setRules({greetJoins:'có'}));
});

test('Default rules: any gift (1 coin) gives priority and the royal frame',()=>{
  const game=new Game();
  ['a','b','c'].forEach(id=>game.ingest({type:'comment',userId:id,name:id,text:'vẽ'}));
  game.ingest({type:'gift',userId:'c',name:'C',diamonds:1,count:1,repeatEnd:true});
  const c=game.find('c');
  assert.equal(c.priority,true);assert.equal(c.royal,true);assert.equal(c.tier,3);assert.equal(c.accessory,'crown');
  assert.equal(game.effects.at(-1).kind,'royal');
});
