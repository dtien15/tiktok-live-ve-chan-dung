const test=require('node:test'),assert=require('node:assert/strict');
const {portraitPose,portraitRig}=require('../public/plaza-motion');
const {fixedArm}=require('../public/studio-motion');
test('Painter expression blinks, tracks the brush and remains deterministic while paused',()=>{
  const {painterExpression}=require('../public/plaza-motion');
  assert.ok(painterExpression(.09).eyeOpen<.1);
  assert.equal(painterExpression(.5).eyeOpen,1);
  assert.ok(painterExpression(1,{y:800}).gazeY<painterExpression(1,{y:1150}).gazeY);
  const p={y:1100,phase:'brush'};assert.deepEqual(painterExpression(3,p),painterExpression(3,p));
  assert.ok(painterExpression(3,{done:true}).smile>painterExpression(3,p).smile);
});
test('Automatic frame flies continuously from the easel and settles in each gallery slot',()=>{
  const {magicFrame}=require('../public/plaza-motion'),{gallerySlot}=require('../public/studio-motion');
  for(let slot=0;slot<4;slot++){const target=gallerySlot(slot),start=magicFrame(0,target),end=magicFrame(3.2,target);assert.equal(start.x,755);assert.equal(start.y,975);assert.equal(end.x,target.x);assert.equal(end.y,target.y);assert.equal(end.w,target.w);assert.equal(end.h,target.h);assert.ok(end.done&&end.mounted);
    for(const boundary of [.65,2.45,3.15]){const a=magicFrame(boundary-1e-6,target),b=magicFrame(boundary+1e-6,target);for(const k of ['x','y','w','h','angle'])assert.ok(Math.abs(a[k]-b[k])<.01);}
  }
});
test('Profile painter keeps fixed bones and every working arm segment clear of the face',()=>{
  for(let t=.85;t<14;t+=.005){
    const p=portraitPose(t),world={...p,x:560+p.x/640*390,y:750+p.y/720*450};
    if(p.phase==='dip'){world.x+=(250-world.x)*p.dip;world.y+=(1250-world.y)*p.dip+180*Math.sin(Math.PI*p.dip);}
    const r=portraitRig(world,fixedArm);assert.equal(r.feetY,1650);
    for(const [a,b,length] of [[r.root,r.arm.elbow,190],[r.arm.elbow,r.arm.hand,180]]){
      assert.ok(Math.abs(Math.hypot(a.x-b.x,a.y-b.y)-length)<1e-7);
      for(let u=0;u<=1;u+=.05){const x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;assert.ok(!(x>270&&x<435&&y>770&&y<975),'arm crossed face at '+t);}
    }
  }
});
