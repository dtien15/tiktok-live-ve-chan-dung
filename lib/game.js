const {randomUUID}=require('node:crypto');
// Gift tiers decorate the portrait: 1 any gift, 2 priority gift, 3 royal gift.
const ACCESSORIES=['flowers','bow','catears','partyhat'];
function accessoryFor(id,tier){if(tier>=3)return 'crown';if(tier>=2)return 'tiara';let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))|0;return ACCESSORIES[Math.abs(h)%ACCESSORIES.length];}
const defaults=require('../config/game.json');
class Game {
  constructor(config={},clock=()=>Date.now()) {this.config={...defaults,...config};this.clock=clock;this.normal=[];this.priority=[];this.current=null;this.normalTurns=0;this.paused=false;this.elapsed=0;this.last=clock();this.completed=0;this.hearts=0;this.heartTotal=0;this.audio={enabled:true,volume:.55};this.likeCounts=new Map();this.seen=new Map();this.recent=[];this.effects=[];this.announcements=[];this.fans=new Set();this.gifters=new Map();this.shareSeen=new Map();this.joinSeen=new Map();this.lastJoinAt=-1e9;this.prioritySeq=0;this.connection={mode:'demo',status:'demo',username:'',message:'Sự kiện mẫu · Chưa kết nối TikTok'};}
  person(event) {const userId=String(event.userId||event.uniqueId||event.name||'').slice(0,100);if(!userId)return null;return {id:userId,name:String(event.name||userId).slice(0,40),avatar:typeof event.avatar==='string'?event.avatar.slice(0,2000):'',seed:Number(event.seed)||this.completed+this.normal.length+this.priority.length,priority:false,royal:false};}
  find(id){return [this.current?.person,...this.normal,...this.priority].find(p=>p?.id===id);}
  // Queue rules:
  //  - one place per user ID (current painting included);
  //  - gift givers go to the priority list, ordered by total diamonds (then by who gave first);
  //  - gifts are never refused because the normal queue is full (hard cap queueLimit+200 for safety).
  enqueue(event,priority=false,royal=false){
    const person=this.person(event);if(!person)return false;
    const existing=this.find(person.id);
    if(existing){
      if(priority&&this.current?.person.id!==person.id&&!existing.priority){this.normal=this.normal.filter(p=>p.id!==person.id);existing.priority=true;existing.priorityAt=this.prioritySeq++;this.priority.push(existing);this.sortPriority();}
      existing.royal||=royal;return false;
    }
    const waiting=this.normal.length+this.priority.length;
    if(waiting>=this.config.queueLimit+(priority?200:0))return false;
    person.priority=priority;person.royal=royal;person.fan=this.fans.has(person.id);
    if(priority){person.priorityAt=this.prioritySeq++;this.priority.push(person);this.sortPriority();}else this.normal.push(person);
    return true;
  }
  sortPriority(){this.priority.sort((a,b)=>(b.gifted||0)-(a.gifted||0)||(a.priorityAt??0)-(b.priorityAt??0));}
  effect(kind,name,count=1){this.effects.push({id:randomUUID(),kind,name,count,at:this.clock()});this.effects=this.effects.slice(-12);}
  ingest(event){
    if(!event||!['comment','like','gift','join','follow','share'].includes(event.type))return false;
    if(event.type==='gift'&&event.streak&&!event.repeatEnd)return false;
    if(event.eventId){if(this.seen.has(event.eventId))return false;this.seen.set(event.eventId,this.clock());if(this.seen.size>5000)this.seen.delete(this.seen.keys().next().value);}
    const person=this.person(event);if(!person)return false;
    const now=this.clock();
    if(event.type==='comment'){
      const words=String(event.text||'').toLocaleLowerCase('vi').trim().split(/[\s.,!?;:]+/u);
      if(words.some(w=>this.config.commentKeywords.includes(w))){if(this.enqueue(event))this.announce('queued',person,{pos:this.position(person.id)});}
    }
    if(event.type==='like'){
      const count=Math.max(1,Math.min(100000,Number(event.count)||1));this.heartTotal+=count;const nextHearts=this.hearts+count;
      if(nextHearts>=this.config.heartGoal){this.effect('magic','Cả phòng LIVE');this.announce('magic',{id:'room',name:'Cả phòng'});}this.hearts=nextHearts%this.config.heartGoal;
      const total=(this.likeCounts.get(person.id)||0)+count;this.likeCounts.set(person.id,total);
      if(this.config.likeJoinThreshold>0&&total>=this.config.likeJoinThreshold){if(this.enqueue(event))this.announce('queued',person,{pos:this.position(person.id)});this.likeCounts.set(person.id,total%this.config.likeJoinThreshold);}
      if(this.likeCounts.size>10000)this.likeCounts.delete(this.likeCounts.keys().next().value);
    }
    if(event.type==='gift'){
      const count=Math.max(1,Math.min(100000,Number(event.count)||1));const value=Math.max(0,Number(event.diamonds)||0)*count;
      const royal=value>=this.config.giftRoyalDiamonds,priority=value>=this.config.giftPriorityDiamonds,tier=royal?3:priority?2:1;
      this.enqueue(event,priority,royal);
      const target=this.find(person.id);if(target){target.tier=Math.max(target.tier||0,tier);target.gifted=(target.gifted||0)+value;target.accessory=accessoryFor(target.id,target.tier);this.sortPriority();}
      const g=this.gifters.get(person.id)||{id:person.id,name:person.name,avatar:person.avatar,seed:person.seed,diamonds:0,gifts:0};g.name=person.name;g.avatar=person.avatar||g.avatar;g.diamonds+=value;g.gifts+=count;this.gifters.set(person.id,g);
      if(this.gifters.size>5000)this.gifters.delete(this.gifters.keys().next().value);
      this.effect(royal?'royal':priority?'star':'flower',person.name,count);this.announce('gift',person,{count,value,giftKind:royal?'royal':priority?'star':'flower',pos:this.position(person.id)});
    }
    if(event.type==='join'&&this.config.greetJoins){
      // Greet at most one viewer every 8 s, and each viewer at most once per 10 minutes.
      if(now-this.lastJoinAt>=8000&&now-(this.joinSeen.get(person.id)??-1e9)>=600000){this.lastJoinAt=now;this.joinSeen.set(person.id,now);if(this.joinSeen.size>5000)this.joinSeen.delete(this.joinSeen.keys().next().value);this.announce('join',person);}
    }
    if(event.type==='follow'){
      this.fans.add(person.id);const target=this.find(person.id);if(target)target.fan=true;this.announce('follow',person);
    }
    if(event.type==='share'){
      // One reward per viewer per minute so repeated taps cannot jump the whole queue.
      if(now-(this.shareSeen.get(person.id)??-1e9)>=60000){this.shareSeen.set(person.id,now);if(this.shareSeen.size>5000)this.shareSeen.delete(this.shareSeen.keys().next().value);const moved=this.config.shareBoost?this.bump(person.id):false;this.announce('share',person,{moved,pos:this.position(person.id)});}
    }
    if(!this.current)this.next();return true;
  }
  announce(kind,person,extra={}){this.announcements.push({id:randomUUID(),kind,name:person.name,userId:person.id,at:this.clock(),...extra});this.announcements=this.announcements.slice(-12);}
  position(id){const i=this.queue().findIndex(p=>p.id===id);return i<0?0:i+1;}
  bump(id){const list=this.normal,i=list.findIndex(p=>p.id===id);if(i>0){[list[i-1],list[i]]=[list[i],list[i-1]];return true;}return false;}
  topGifters(n=3){return [...this.gifters.values()].sort((a,b)=>b.diamonds-a.diamonds).slice(0,n);}
  next(){let person;if(this.priority.length&&(this.normalTurns>=this.config.normalPerPriority||!this.normal.length)){person=this.priority.shift();this.normalTurns=0;}else if(this.normal.length){person=this.normal.shift();this.normalTurns++;}if(person){this.current={id:randomUUID(),person,finished:false};this.elapsed=0;}else{this.current=null;this.elapsed=0;}}
  tick(){const now=this.clock();const dt=Math.max(0,Math.min((now-this.last)/1000,1));this.last=now;if(!this.paused){if(!this.current)this.next();else{this.elapsed+=dt;if(this.elapsed>=this.config.revealSeconds&&!this.current.finished){this.current.finished=true;this.completed++;this.recent.unshift({...this.current.person,roundId:this.current.id});this.recent=this.recent.slice(0,12);}if(this.elapsed>=this.config.roundSeconds)this.next();}}this.effects=this.effects.filter(e=>now-e.at<6500);this.announcements=this.announcements.filter(a=>now-a.at<15000);}
  queue(){const normals=[...this.normal],priorities=[...this.priority],all=[];let turns=this.normalTurns;while(normals.length||priorities.length){if(priorities.length&&(turns>=this.config.normalPerPriority||!normals.length)){all.push(priorities.shift());turns=0;}else{all.push(normals.shift());turns++;}}return all;}
  snapshot(){return{type:'state',version:2,audio:this.audio,serverTime:this.clock(),connection:this.connection,paused:this.paused,elapsed:this.elapsed,roundSeconds:this.config.roundSeconds,revealSeconds:this.config.revealSeconds,current:this.current,queue:this.queue(),completed:this.completed,hearts:this.hearts,heartTotal:this.heartTotal,heartGoal:this.config.heartGoal,recent:this.recent,effects:this.effects,announcements:this.announcements,top:this.topGifters(),rules:{greetJoins:!!this.config.greetJoins,shareBoost:!!this.config.shareBoost,likeJoinThreshold:this.config.likeJoinThreshold,normalPerPriority:this.config.normalPerPriority,giftPriorityDiamonds:this.config.giftPriorityDiamonds,giftRoyalDiamonds:this.config.giftRoyalDiamonds,roundSeconds:this.config.roundSeconds,revealSeconds:this.config.revealSeconds,queueLimit:this.config.queueLimit,heartGoal:this.config.heartGoal,commentKeywords:this.config.commentKeywords}};}
  // ---- Operator controls (used from /control while LIVE) ----
  skip(){
    if(!this.current)return false;
    this.next();
    return true;
  }
  remove(id){
    const before=this.normal.length+this.priority.length;
    this.normal=this.normal.filter(p=>p.id!==id);
    this.priority=this.priority.filter(p=>p.id!==id);
    return this.normal.length+this.priority.length<before;
  }
  promote(id){
    const person=this.normal.find(p=>p.id===id);
    if(!person)return false;
    this.normal=this.normal.filter(p=>p.id!==id);
    person.priority=true;person.priorityAt=this.prioritySeq++;
    this.priority.push(person);this.sortPriority();
    return true;
  }
  clearQueue(){
    this.normal=[];
    this.priority=[];
    this.normalTurns=0;
  }
  setRules(rules){
    const next={...this.config};
    const int=(key,min,max)=>{
      if(rules[key]===undefined)return;
      const value=Number(rules[key]);
      if(!Number.isInteger(value)||value<min||value>max)throw new Error(`${key} phải là số nguyên từ ${min} đến ${max}.`);
      next[key]=value;
    };
    int('roundSeconds',10,120);
    int('revealSeconds',6,110);
    int('queueLimit',5,500);
    int('normalPerPriority',0,10);
    int('likeJoinThreshold',0,100000); // 0 = hearts never join the queue
    int('heartGoal',10,10000000);
    int('giftPriorityDiamonds',1,1000000);
    int('giftRoyalDiamonds',1,1000000);
    if(rules.commentKeywords!==undefined){
      const words=(Array.isArray(rules.commentKeywords)?rules.commentKeywords:String(rules.commentKeywords).split(','))
        .map(w=>String(w).toLocaleLowerCase('vi').trim()).filter(Boolean).slice(0,20);
      if(!words.length||words.some(w=>w.length>24||/\s/.test(w)))throw new Error('Từ khóa: 1–20 từ, mỗi từ không có khoảng trắng và tối đa 24 ký tự.');
      next.commentKeywords=[...new Set(words)];
    }
    for(const key of ['greetJoins','shareBoost'])if(rules[key]!==undefined){if(typeof rules[key]!=='boolean')throw new Error(`${key} phải là bật/tắt.`);next[key]=rules[key];}
    if(next.revealSeconds>next.roundSeconds-2)throw new Error('Thời gian vẽ phải ngắn hơn thời gian một lượt ít nhất 2 giây.');
    if(next.giftRoyalDiamonds<next.giftPriorityDiamonds)throw new Error('Ngưỡng hoàng gia phải lớn hơn hoặc bằng ngưỡng ưu tiên.');
    this.config=next;
    this.hearts=this.hearts%this.config.heartGoal;
    return this.config;
  }
  reset(){this.normal=[];this.priority=[];this.current=null;this.elapsed=0;this.normalTurns=0;this.paused=false;this.likeCounts.clear();this.seen.clear();this.effects=[];this.announcements=[];this.fans.clear();this.gifters.clear();this.shareSeen.clear();this.joinSeen.clear();this.lastJoinAt=-1e9;this.recent=[];this.completed=0;this.hearts=0;this.heartTotal=0;this.last=this.clock();}
}
module.exports={Game};
