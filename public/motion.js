(function(root){
  'use strict';
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  function armIK(shoulder,hand,upper=290,lower=280,bend=1){
    const dx=hand.x-shoulder.x,dy=hand.y-shoulder.y,raw=Math.hypot(dx,dy);
    const stretch=Math.max(1,raw/(upper+lower-1));upper*=stretch;lower*=stretch;
    const distance=clamp(raw,.01,upper+lower-.01),angle=Math.atan2(dy,dx);
    const offset=Math.acos(clamp((upper*upper+distance*distance-lower*lower)/(2*upper*distance),-1,1))*bend;
    return{x:shoulder.x+Math.cos(angle+offset)*upper,y:shoulder.y+Math.sin(angle+offset)*upper};
  }
  // The reveal masks and the painter both consume this exact continuous tool path.
  function strokePose(elapsed,revealSeconds=14){
    const sketchEnd=revealSeconds*.38,paintEnd=revealSeconds*.81;
    let phase,start,end,passes,mode;
    if(elapsed<sketchEnd){phase='sketch';start=0;end=sketchEnd;passes=18;mode=0;}
    else if(elapsed<paintEnd){phase='brush';start=sketchEnd;end=paintEnd;passes=13;mode=1;}
    else{phase='spray';start=paintEnd;end=revealSeconds;passes=12;mode=2;}
    const progress=clamp((elapsed-start)/(end-start),0,1),travel=progress*passes,index=Math.min(passes-1,Math.floor(travel)),u=clamp(travel-index,0,1);
    const direction=index%2?1-u:u;
    let x,y;
    if(mode===0){x=35+direction*570;y=35+(index+.5)*650/passes+Math.sin(direction*20+index)*5;}
    else if(mode===1){x=35+(index+.5)*570/passes+Math.sin(direction*9)*7;y=35+direction*650;}
    else{y=35+(index+.5)*650/passes;x=35+direction*570;}
    return{x,y,phase,progress,done:elapsed>=revealSeconds,angle:phase==='brush'?-1.13+Math.sin(elapsed*4)*.16:-1.03+Math.sin(elapsed*3)*.13};
  }
  const api={armIK,strokePose,clamp};if(typeof module!=='undefined')module.exports=api;else root.AtelierMotion=api;
})(typeof window!=='undefined'?window:globalThis);
