(function(root){
  'use strict';
  const clamp=x=>Math.max(0,Math.min(1,x));
  function performancePose(elapsed,reveal=14,round=18){
    const intro=Math.min(.85,reveal*.08),flipStart=Math.max(reveal+.9,round-1.35),entrance=clamp(elapsed/intro),flip=clamp((elapsed-flipStart)/Math.max(.1,round-flipStart));
    const drawingTime=clamp((elapsed-intro)/(reveal-intro))*reveal;
    return{entrance,drawingTime,flip,celebrate:clamp((elapsed-reveal)/.65),stage:elapsed<intro?'prepare':elapsed<reveal?'drawing':elapsed<flipStart?'celebrate':'flip',intro};
  }
  // Trace connected edge pixels rather than pretending that a vertical wipe draws a face.
  function traceContours(pixels,width,height,step=4){
    const cols=Math.ceil(width/step),rows=Math.ceil(height/step),edge=new Uint8Array(cols*rows),visited=new Uint8Array(cols*rows),segments=[];
    for(let y=1;y<rows-1;y++)for(let x=1;x<cols-1;x++){const i=((y*step)*width+x*step)*4;edge[y*cols+x]=pixels[i]<215?1:0;}
    const offsets=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
    for(let start=0;start<edge.length;start++){if(!edge[start]||visited[start])continue;const points=[];let at=start,lastDir=0;
      while(at>=0){visited[at]=1;const x=at%cols,y=Math.floor(at/cols);points.push({x:x*step,y:y*step});let next=-1,best=Infinity,nextDir=0;for(let k=0;k<offsets.length;k++){const [dx,dy]=offsets[k],nx=x+dx,ny=y+dy;if(nx<0||nx>=cols||ny<0||ny>=rows)continue;const ni=ny*cols+nx;if(!edge[ni]||visited[ni])continue;const turn=Math.min(Math.abs(k-lastDir),8-Math.abs(k-lastDir));if(turn<best){best=turn;next=ni;nextDir=k;}}at=next;lastDir=nextDir;}
      if(points.length>=5)segments.push(points);
    }
    segments.sort((a,b)=>b.length-a.length);const points=[],distances=[];let total=0,last=null;
    for(const segment of segments.slice(0,220)){for(let i=0;i<segment.length;i++){const p=segment[i],lift=i===0;if(last)total+=Math.hypot(p.x-last.x,p.y-last.y)*(lift?.18:1);points.push({...p,lift});distances.push(total);last=p;}}
    return{points,distances,total};
  }
  function contourPose(route,progress){if(!route?.points.length||route.total<=0)return null;const target=clamp(progress)*route.total;let lo=0,hi=route.distances.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(route.distances[mid]<target)lo=mid+1;else hi=mid;}const b=route.points[lo],a=route.points[Math.max(0,lo-1)],start=route.distances[Math.max(0,lo-1)],end=route.distances[lo],u=end>start?(target-start)/(end-start):1;return{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,contact:!b.lift};}
  const api={performancePose,traceContours,contourPose};if(typeof module!=='undefined')module.exports=api;else root.AtelierShow=api;
})(typeof window!=='undefined'?window:globalThis);
