const test=require('node:test');
const assert=require('node:assert/strict');
const {Game}=require('../lib/game');

function seeded(){
  const game=new Game({roundSeconds:20,revealSeconds:14});
  ['a','b','c','d'].forEach(id=>game.enqueue({userId:id,name:id}));
  game.next();
  return game;
}

test('Skip moves straight to the next guest without counting a finished painting',()=>{
  const game=seeded();
  assert.equal(game.current.person.id,'a');
  assert.equal(game.skip(),true);
  assert.equal(game.current.person.id,'b');
  assert.equal(game.completed,0);
});

test('Remove and promote act only on waiting guests',()=>{
  const game=seeded();
  assert.equal(game.remove('c'),true);
  assert.deepEqual(game.queue().map(p=>p.id),['b','d']);
  assert.equal(game.remove('missing'),false);
  assert.equal(game.promote('d'),true);
  assert.equal(game.queue().find(p=>p.id==='d').priority,true);
  assert.equal(game.promote('d'),false);
});

test('Clear queue keeps the painting in progress',()=>{
  const game=seeded();
  game.clearQueue();
  assert.equal(game.queue().length,0);
  assert.equal(game.current.person.id,'a');
});

test('Rules update validates ranges and keeps timing consistent',()=>{
  const game=seeded();
  game.setRules({likeJoinThreshold:50,commentKeywords:'vẽ, Paint ,ve'});
  assert.equal(game.config.likeJoinThreshold,50);
  assert.deepEqual(game.config.commentKeywords,['vẽ','paint','ve']);
  assert.equal(game.snapshot().rules.likeJoinThreshold,50);
  assert.throws(()=>game.setRules({revealSeconds:19}));
  assert.throws(()=>game.setRules({giftPriorityDiamonds:500,giftRoyalDiamonds:100}));
  assert.throws(()=>game.setRules({queueLimit:'nhiều'}));
  assert.equal(game.config.revealSeconds,14);
});

test('New comment keyword takes effect immediately',()=>{
  const game=new Game();
  game.setRules({commentKeywords:['paint']});
  game.ingest({type:'comment',userId:'x',name:'X',text:'vẽ'});
  assert.equal(game.current,null);
  game.ingest({type:'comment',userId:'y',name:'Y',text:'paint please'});
  assert.equal(game.current.person.id,'y');
});
