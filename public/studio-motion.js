(function(root){
  'use strict';
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  function fixedArm(shoulder,target,upper=86,lower=80,bend=1){const dx=target.x-shoulder.x,dy=target.y-shoulder.y,raw=Math.hypot(dx,dy),distance=clamp(raw,Math.abs(upper-lower)+.01,upper+lower-.01),angle=Math.atan2(dy,dx),offset=Math.acos(clamp((upper*upper+distance*distance-lower*lower)/(2*upper*distance),-1,1))*bend;return{hand:{x:shoulder.x+Math.cos(angle)*distance,y:shoulder.y+Math.sin(angle)*distance},elbow:{x:shoulder.x+Math.cos(angle+offset)*upper,y:shoulder.y+Math.sin(angle+offset)*upper},upper,lower,clamped:Math.abs(raw-distance)>.1};}
  function gallerySlot(index){const n=((index%4)+4)%4;return{x:n%2?940:770,y:n<2?490:645,w:108,h:125};}
  function groundedPainterRig(tip){const root={x:300,y:1035};if(!tip||tip.done||['idle','prepare','flip'].includes(tip.phase)){const arm=fixedArm(root,{x:355,y:1310},150,145,-1),angle=-1.4;return{root,arm,feetY:1510,idle:true,tip:{x:arm.hand.x+Math.cos(angle)*165,y:arm.hand.y+Math.sin(angle)*165,angle,phase:'idle'}};}
    const grip=tip.phase==='dip'?80:165,angle=Math.atan2(tip.y-root.y,tip.x-root.x),dir={x:Math.cos(angle),y:Math.sin(angle)},arm=fixedArm(root,{x:tip.x-dir.x*grip,y:tip.y-dir.y*grip},150,145,1);return{root,arm,feetY:1510,idle:false,tip:{...tip,x:arm.hand.x+dir.x*grip,y:arm.hand.y+dir.y*grip,angle}};
  }
  function deliveryPose(age,slot=0){const g=gallerySlot(slot),destination=g.x,targetFeet=g.y+380;let stage,progress,personX,feetY=1450,x=755,y=975,w=390,h=450,assembly=1,mounted=false;
    if(age<1.1){stage='frame';progress=clamp(age/1.1);assembly=progress;personX=1130+(755-1130)*smooth(progress);}
    else if(age<2.1){stage='pickup';progress=clamp((age-1.1));const u=smooth(progress);personX=755;x=755;y=975+(1310-975)*u;w=390-220*u;h=450-246*u;}
    else if(age<5.1){stage='carry';progress=clamp((age-2.1)/3);const u=smooth(progress);personX=755+(destination-755)*u;feetY=1450-80*u;x=personX;y=feetY-140;w=170;h=204;}
    else if(age<6.8){stage='hang';progress=clamp((age-5.1)/1.7);const u=smooth(progress);personX=destination;feetY=1370+(targetFeet-1370)*u;x=destination;y=1230+(g.y-1230)*u;w=170+(g.w-170)*u;h=204+(g.h-204)*u;mounted=progress>=1;}
    else{stage=age<8.8?'exit':'done';progress=clamp((age-6.8)/2);const u=smooth(progress);personX=destination+(1130-destination)*smooth((progress-.5)*2);feetY=targetFeet+(1450-targetFeet)*smooth(progress*2);x=destination;y=g.y;w=g.w;h=g.h;mounted=true;}
    return{stage,progress,personX,feetY,x,y,w,h,assembly,mounted,done:age>=8.8,slot:((slot%4)+4)%4};
  }
  const api={fixedArm,groundedPainterRig,gallerySlot,deliveryPose,smooth};if(typeof module!=='undefined')module.exports=api;else root.StudioMotion=api;
})(typeof window!=='undefined'?window:globalThis);
