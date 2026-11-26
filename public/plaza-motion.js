(function(root){
  'use strict';
  const clamp=x=>Math.max(0,Math.min(1,x));
  function portraitPose(elapsed,reveal=14){const intro=.85,t=clamp((elapsed-intro)/(reveal-intro)),done=elapsed>=reveal;let x,y,phase,progress;
    if(elapsed<intro)return{x:300,y:300,phase:'prepare',contact:false,done:false};
    if(t<.38){phase='sketch';progress=t/.38;if(progress<.65){const a=-Math.PI/2+progress/.65*Math.PI*2;x=320+170*Math.cos(a);y=320+215*Math.sin(a);}else{const points=[[245,270],[285,265],[365,265],[405,275],[330,330],[310,370],[342,375],[292,430],[365,430]],v=(progress-.65)/.35*(points.length-1),i=Math.min(points.length-2,Math.floor(v)),u=clamp(v-i),s=u*u*(3-2*u);x=points[i][0]+(points[i+1][0]-points[i][0])*s;y=points[i][1]+(points[i+1][1]-points[i][1])*s;}}
    else if(t<.81){phase='brush';progress=(t-.38)/.43;const v=progress*6,i=Math.min(5,Math.floor(v)),u=clamp(v-i),s=u*u*(3-2*u);x=165+i*62+Math.sin(s*Math.PI)*8;y=165+(i%2?1-s:s)*440;}
    else{phase='spray';progress=(t-.81)/.19;const v=progress*4,i=Math.min(3,Math.floor(v)),u=clamp(v-i),s=u*u*(3-2*u);x=155+(i%2?1-s:s)*370;y=180+i*112+Math.sin(s*Math.PI)*9;}
    const dipStart=intro+(reveal-intro)*.38;if(elapsed>=dipStart&&elapsed<dipStart+.8){const u=(elapsed-dipStart)/.8,v=u<.5?u*2:2-u*2,s=v*v*(3-2*v);return{x,y,phase:'dip',contact:false,done:false,dip:s};}
    return{x,y,phase,progress,contact:!done,done};
  }
  function portraitRig(tip,fixedArm){const root={x:400,y:1000},feetY=1650;if(!tip||tip.done||tip.phase==='prepare'||tip.phase==='idle'){const arm=fixedArm(root,{x:445,y:1270},190,180,-1),angle=-1.35;return{root,feetY,arm,idle:true,tip:{x:arm.hand.x+Math.cos(angle)*145,y:arm.hand.y+Math.sin(angle)*145,angle,phase:'idle'}};}
    const angle=Math.atan2(tip.y-root.y,tip.x-root.x),grip=145-75*(tip.dip||0),dir={x:Math.cos(angle),y:Math.sin(angle)},arm=fixedArm(root,{x:tip.x-dir.x*grip,y:tip.y-dir.y*grip},190,180,1);return{root,feetY,arm,idle:false,tip:{...tip,x:arm.hand.x+dir.x*grip,y:arm.hand.y+dir.y*grip,angle}};
  }
  function magicFrame(age,slot){const u=clamp((age-.65)/1.8),s=u*u*(3-2*u),settle=clamp((age-2.45)/.7);return{x:755+(slot.x-755)*s,y:975+(slot.y-975)*s-110*Math.sin(Math.PI*u),w:390+(slot.w-390)*s,h:450+(slot.h-450)*s,stage:age<.65?'frame':age<2.45?'carry':age<3.15?'hang':'done',progress:age<.65?clamp(age/.65):age<2.45?u:settle,mounted:age>=2.45,done:age>=3.15,angle:Math.sin(Math.PI*u)*.09,glow:age<2.45?Math.sin(Math.PI*clamp(age/2.45)):1-settle};}
  function painterExpression(time,tip){const cycle=((time%4.7)+4.7)%4.7,blink=cycle<.18?Math.sin(cycle/.18*Math.PI):0,look=tip&&!tip.done?Math.max(-1,Math.min(1,(tip.y-975)/250)):0,joy=tip?.done?1:0;return{eyeOpen:1-.96*blink,gazeY:look*7,gazeX:tip?.phase==='dip'?-4:5,headAngle:look*.035+Math.sin(time*1.25)*.009,headY:Math.sin(time*2.1)*2-joy*3,breath:Math.sin(time*2.1)*.007,brow:joy*4+Math.sin(time*.9)*2,smile:joy*5};}
  const api={portraitPose,portraitRig,magicFrame,painterExpression};if(typeof module!=='undefined')module.exports=api;else root.PlazaMotion=api;
})(typeof window!=='undefined'?window:globalThis);
