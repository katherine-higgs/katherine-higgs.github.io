(()=>{'use strict';
const prismKinds=['Triangular prism','Trapezium prism','Parallelogram prism','Pentagonal prism','Hexagonal prism'];
const kinds=['Cube','Cuboid',...prismKinds,'Square-based pyramid'];
const isPrism=q=>prismKinds.includes(q.solid);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));const fmt=n=>Number(n.toFixed(3)).toString().replace('-', '−');
const defaults={solid:'Cuboid',cross:'Equilateral',trap:'Isosceles',w:5,d:3,h:4,top:3,fold:0,yaw:35,pitch:55,labels:true,foldedLabels:"visible",status:false,summary:false};
function clean(o){if(!o||!kinds.includes(o.solid))return null;const q={...defaults,solid:o.solid};for(const k of ['w','d','h','top'])q[k]=Number.isFinite(+o[k])&&+o[k]>0?clamp(+o[k],1,k==='w'||k==='top'?10:12):defaults[k];for(const [k,lo,hi] of [['fold',0,100],['yaw',-360,360],['pitch',-80,80]])if(Number.isFinite(+o[k]))q[k]=clamp(+o[k],lo,hi);q.cross=['Equilateral','Isosceles','Scalene','Right-angled'].includes(o.cross)?o.cross:defaults.cross;q.trap=['Isosceles','Right-angled'].includes(o.trap)?o.trap:defaults.trap;q.labels=o.labels!==false;q.foldedLabels=o.foldedLabels==="off"?"off":"visible";q.status=o.status===true;q.summary=o.summary===true;return q;}
const faceColors=['#d8c8f0','#b6dcd8','#e8c3ce','#c9d8f3','#f2d4a8','#c9c0ea'];
const boxColors=['#ed928e','#f4cf67','#92c7df'];
const boxPair=[0,1,1,2,2,0];
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
function prismSection(q){const {w,h,top}=q;let pts,area,kind=q.solid.replace(' prism',''),altitude=null;
if(q.solid==='Triangular prism'){const H=q.cross==='Equilateral'?w*Math.sqrt(3)/2:h;const apex=q.cross==='Right-angled'?0:q.cross==='Scalene'?w*.25:w/2;pts=[[0,0],[w,0],[apex,H]];area=w*H/2;altitude=H;kind=q.cross.toLowerCase()+' triangle';}
else if(q.solid==='Trapezium prism'){const offset=q.trap==='Right-angled'?0:(w-top)/2;pts=[[0,0],[w,0],[offset+top,h],[offset,h]];area=(w+top)*h/2;altitude=h;kind=q.trap.toLowerCase()+' trapezium';}
else if(q.solid==='Parallelogram prism'){const offset=w*.3;pts=[[0,0],[w,0],[w+offset,h],[offset,h]];area=w*h;altitude=h;kind='parallelogram';}
else{const n=q.solid==='Pentagonal prism'?5:6;pts=[[0,0]];for(let j=0;j<n-1;j++){const last=pts.at(-1),ang=2*Math.PI*j/n;pts.push([last[0]+w*Math.cos(ang),last[1]+w*Math.sin(ang)])}area=n*w*w/(4*Math.tan(Math.PI/n));kind='regular '+(n===5?'pentagon':'hexagon');}
const edges=pts.map((p,i)=>{const n=pts[(i+1)%pts.length];return [n[0]-p[0],n[1]-p[1]]});const lengths=edges.map(e=>Math.hypot(...e)),perimeter=lengths.reduce((a,b)=>a+b,0);return {pts,area,edges,lengths,perimeter,kind,altitude};}
const approx=n=>Math.abs(n-Math.round(n))<1e-8?fmt(n):'≈ '+fmt(n);
function prismInfo(q,c){const n=c.pts.length,sa=2*c.area+c.perimeter*q.d,v=c.area*q.d;return `${n+2} faces • ${3*n} edges • ${2*n} vertices | Cross-sectional area ${approx(c.area)} cm² • Surface area ${approx(sa)} cm² • Volume ${approx(v)} cm³`;}
function prismNet(q,face){const c=prismSection(q),n=c.pts.length;let x=0;for(let i=0;i<n;i++){const len=c.lengths[i],e=c.edges[i],prev=c.edges[i-1];let angle=i?Math.atan2(prev[0]*e[1]-prev[1]*e[0],prev[0]*e[0]+prev[1]*e[1])*180/Math.PI:0;face(rect(x,0,len,q.d),`${approx(len)} × ${q.d}`,i-1,i?[[x,0],[x,q.d]]:null,angle);x+=len;}
// Both congruent ends hinge to the same side of the prism. Their colour is shared.
face(c.pts.map(([x,y])=>[x,-y]),'Cross-section',0,[[0,0],[q.w,0]],90,'#ded0f1','ends');face(c.pts.map(([x,y])=>[x,q.d+y]),'Cross-section',0,[[0,q.d],[q.w,q.d]],90,'#ded0f1','ends');return prismInfo(q,c);}
function makeSolid(q){let w=q.w,d=q.d,h=q.h,F=[];const face=(points,label,parent=-1,hinge=null,angle=0,color=faceColors[F.length%faceColors.length],pair=null)=>{F.push({points,label,parent,hinge,angle,color,pair});return F.length-1};let info;
if(q.solid==='Cube'||q.solid==='Cuboid'){if(q.solid==='Cube')d=h=w;face(rect(0,0,w,d),`${w} × ${d}`);face(rect(-h,0,h,d),`${h} × ${d}`,0,[[0,0],[0,d]],90);face(rect(w,0,h,d),`${h} × ${d}`,0,[[w,0],[w,d]],90);const top=face(rect(0,-h,w,h),`${w} × ${h}`,0,[[0,0],[w,0]],90);face(rect(0,d,w,h),`${w} × ${h}`,0,[[0,d],[w,d]],90);face(rect(0,-h-d,w,d),`${w} × ${d}`,top,[[0,-h],[w,-h]],90);F.forEach((f,i)=>{f.pair=boxPair[i];f.color=boxColors[f.pair]});info=`6 faces • 12 edges • 8 vertices | Surface area = ${2*(w*d+w*h+d*h)} cm² • Volume = ${w*d*h} cm³`;}
else if(isPrism(q)){info=prismNet(q,face);}
else{const l=Math.hypot(h,w/2),ang=Math.acos(-w/2/l)*180/Math.PI;face(rect(0,0,w,w),`${w} × ${w}`);face([[0,0],[0,w],[-l,w/2]],'Triangle',0,[[0,0],[0,w]],ang);face([[w,0],[w,w],[w+l,w/2]],'Triangle',0,[[w,0],[w,w]],ang);face([[0,0],[w,0],[w/2,-l]],'Triangle',0,[[0,0],[w,0]],ang);face([[0,w],[w,w],[w/2,w+l]],'Triangle',0,[[0,w],[w,w]],ang);info=`5 faces • 8 edges • 5 vertices | Slant height ≈ ${fmt(l)} cm • Surface area ≈ ${fmt(w*w+2*w*l)} cm² • Volume ${w*w*h%3===0?'=':'≈'} ${fmt(w*w*h/3)} cm³`;}
return {F,info};}
function projectNet(q){const {F,info}=makeSolid(q),t=q.fold/100,rad=Math.PI/180;function hingeRotate(p,f){if(!f.hinge)return p;const [[ax,ay],[bx,by]]=f.hinge,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),u=dx/len,v=dy/len;const c=f.points.reduce((r,p)=>[r[0]+p[0]/f.points.length,r[1]+p[1]/f.points.length],[0,0]);const sign=Math.sign(u*(c[1]-ay)-v*(c[0]-ax));const a=f.angle*rad*t*sign,co=Math.cos(a),si=Math.sin(a),x=p[0]-ax,y=p[1]-ay,z=p[2],dot=u*x+v*y;return [ax+x*co+v*z*si+u*dot*(1-co),ay+y*co-u*z*si+v*dot*(1-co),z*co+(u*y-v*x)*si]}
const transform=(p,i)=>{let v=[p[0],p[1],0];while(i>=0){v=hingeRotate(v,F[i]);i=F[i].parent}return v};let faces=F.map((f,i)=>({...f,i,xyz:f.points.map(p=>transform(p,i))}));let all=faces.flatMap(f=>f.xyz);const centre=[0,1,2].map(k=>(Math.min(...all.map(p=>p[k]))+Math.max(...all.map(p=>p[k])))/2);const yaw=q.yaw*rad*t,pitch=q.pitch*rad*t;const project=p=>{let [x,y,z]=p.map((v,i)=>v-centre[i]);let X=x*Math.cos(yaw)-y*Math.sin(yaw),Y=x*Math.sin(yaw)+y*Math.cos(yaw);return [X,Y*Math.cos(pitch)-z*Math.sin(pitch),Y*Math.sin(pitch)+z*Math.cos(pitch)]};faces.forEach(f=>{f.xy=f.xyz.map(project);f.depth=f.xy.reduce((a,p)=>a+p[2],0)/f.xy.length});all=faces.flatMap(f=>f.xy);const minX=Math.min(...all.map(p=>p[0])),maxX=Math.max(...all.map(p=>p[0])),minY=Math.min(...all.map(p=>p[1])),maxY=Math.max(...all.map(p=>p[1]));const sc=Math.min(690/(maxX-minX||1),340/(maxY-minY||1)),X=x=>400+(x-(minX+maxX)/2)*sc,Y=y=>255+(y-(minY+maxY)/2)*sc;
return {faces,info,X,Y,sc};}
const txt=(x,y,s,size=20)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" fill="#30283d" text-anchor="middle" dominant-baseline="middle" font-weight="600" paint-order="stroke" stroke="white" stroke-width="2.5" stroke-linejoin="round">${s}</text>`;
// Determine the outward normal by testing against an interior point.
function frontFaces(faces){
 const vertices=faces.flatMap(f=>f.xy),centre=[0,1,2].map(k=>vertices.reduce((sum,p)=>sum+p[k],0)/vertices.length);
 return faces.filter(f=>{
  const [a,b,c]=f.xy,u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const orientation=n.reduce((sum,x,k)=>sum+x*(a[k]-centre[k]),0);
  return Math.sign(orientation)*n[2]>Math.hypot(...n)*1e-8;
 });
}
// Compare projected depth at a point against each convex face. Positive depth is nearer.
function occluded(p,faces){for(const f of faces){const a=f.xy[0];for(let i=1;i<f.xy.length-1;i++){const b=f.xy[i],c=f.xy[i+1],ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1],det=ux*vy-uy*vx;if(Math.abs(det)<1e-9)continue;const dx=p[0]-a[0],dy=p[1]-a[1],u=(dx*vy-dy*vx)/det,v=(ux*dy-uy*dx)/det;if(u>=-1e-7&&v>=-1e-7&&u+v<=1+1e-7){const z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);if(z>p[2]+1e-6)return true;}}}return false;}
const uniqueLengths=ns=>ns.filter((n,i)=>ns.findIndex(m=>Math.abs(n-m)<1e-7)===i);
// At a rotation, group box edges by direction, not numeric length: a cube
// has three directions even though all three numbers match. Draw no rear edges.
function edgeMeasurements(q,{faces,X,Y}){
 const box=q.solid==='Cube'||q.solid==='Cuboid', candidates=new Map();
 const key3=p=>p.map(v=>Math.round(v*1e6)).join(',');
 for(const f of faces)for(let i=0;i<f.xy.length;i++){
  const j=(i+1)%f.xy.length,a=f.xy[i],b=f.xy[j],va=f.xyz[i],vb=f.xyz[j];
  const edgeKey=[key3(va),key3(vb)].sort().join('|');
  if(candidates.has(edgeKey))continue;
  const local=f.points[i],next=f.points[j],len=Math.hypot(local[0]-next[0],local[1]-next[1]);
  const axis=box?va.map((v,k)=>Math.abs(v-vb[k])).reduce((best,v,k,all)=>v>all[best]?k:best,0):null;
  const x1=X(a[0]),y1=Y(a[1]),x2=X(b[0]),y2=Y(b[1]),span=Math.hypot(x2-x1,y2-y1);
  if(span<10)continue; // skip directions pointing straight into the screen
  const samples=[.5,.35,.65].map(t=>a.map((v,k)=>v+(b[k]-v)*t));
  const at=samples.find(p=>!occluded(p,faces));if(!at)continue;
  const x=X(at[0]),y=Y(at[1]);candidates.set(edgeKey,{len,axis,x,y,nx:-(y2-y1)/span,ny:(x2-x1)/span,score:span+Math.hypot(x-400,y-255)*.5});
 }
 const list=[...candidates.values()];
 const groups=box?[0,1,2].map(axis=>list.filter(c=>c.axis===axis)):uniqueLengths(list.map(c=>c.len)).sort((a,b)=>a-b).map(len=>list.filter(c=>Math.abs(c.len-len)<1e-7));
 const used=[];let out='';
 for(const group of groups){
  if(!group.length)continue;
  const {axis,len}=group[0],label=approx(len)+' cm',size=24,w=label.length*size*.57+12,h=32;let best=null;
  for(const c of group)for(const sign of [1,-1])for(const gap of [27,42,57,72]){
   const x=c.x+sign*c.nx*gap,y=c.y+sign*c.ny*gap;
   if(x-w/2<8||x+w/2>792||y-h/2<(q.status?46:8)||y+h/2>(q.summary?439:492))continue;
   if(used.some(r=>Math.abs(x-r.x)<(w+r.w)/2+6&&Math.abs(y-r.y)<(h+r.h)/2+5))continue;
   const score=c.score+Math.hypot(x-400,y-255)*.85-gap*.8;
   if(!best||score>best.score)best={...c,lx:x,ly:y,score};
  }
  if(!best)continue;const {x,y,lx,ly}=best;used.push({x:lx,y:ly,w,h});
  out+=`<g data-net-measure="edge" data-length="${len}"${box?` data-axis="${axis}"`:''}><path d="M${x},${y} L${lx},${ly}" fill="none" stroke="#51456b" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="2.7" fill="#51456b"/><rect x="${lx-w/2}" y="${ly-h/2}" width="${w}" height="${h}" rx="4" fill="white" fill-opacity=".96" stroke="#d9d0e5"/>${txt(lx,ly,label,size)}</g>`;
 }
 return out;
}
function measurementSummary(q){let lines;if(q.solid==='Cube')lines=[`Edge: ${fmt(q.w)} cm`];else if(q.solid==='Cuboid')lines=[`Length: ${fmt(q.w)} cm  ·  Depth: ${fmt(q.d)} cm  ·  Height: ${fmt(q.h)} cm`];else if(isPrism(q)){const c=prismSection(q);lines=[`Cross-section sides (cm): ${uniqueLengths(c.lengths).map(approx).join(' / ')}  ·  Prism length: ${fmt(q.d)} cm`];if(c.altitude!==null)lines.push(`Perpendicular cross-section height: ${approx(c.altitude)} cm`);}else lines=[`Base edge: ${fmt(q.w)} cm  ·  Slant height: ${approx(Math.hypot(q.h,q.w/2))} cm`,`Sloping edge: ${approx(Math.hypot(q.h,q.w/Math.sqrt(2)))} cm  ·  Vertical height: ${fmt(q.h)} cm`];return `<g data-net-measure="summary">${lines.map((line,i)=>txt(400,lines.length===1?474:461+23*i,line,Math.min(24,740/(line.length*.56)))).join('')}</g>`;}
function markup(input){
 const q=clean(input);if(!q)return '';
 const projected=projectNet(q),{X,Y,sc}=projected,flat=q.fold===0;
 const faces=q.fold===100?frontFaces(projected.faces):projected.faces;
 let out=q.status?`<g data-net-text="status">${txt(400,30,flat?'Flat net':q.fold===100?'Folded solid':'Folding · '+Math.round(q.fold)+'%',22)}</g>`:'';
 for(const f of faces.sort((a,b)=>a.depth-b.depth)){
  out+=`<polygon data-net-face="${f.i}"${f.pair!=null?` data-face-pair="${f.pair}"`:''} points="${f.xy.map(p=>`${X(p[0])},${Y(p[1])}`).join(' ')}" fill="${f.color}" stroke="#51456b" stroke-width="2.5" stroke-linejoin="round"/>`;
  if(!q.labels||!flat)continue;
  // On a triangular net the repeated end doesn't need a second block of text.
  if(q.solid==='Triangular prism'&&f.i===4)continue;
  const cx=f.xy.reduce((a,p)=>a+p[0],0)/f.xy.length,cy=f.xy.reduce((a,p)=>a+p[1],0)/f.xy.length;
  let label=f.label;if(label==='Triangle')label=`b ${fmt(q.w)} · h ${approx(Math.hypot(q.h,q.w/2))}`;
  if(label==='Cross-section'){
   const c=prismSection(q);
   if(q.solid==='Triangular prism'||q.solid==='Parallelogram prism')label=`b ${fmt(q.w)} · h ${approx(c.altitude)}`;
   else if(q.solid==='Trapezium prism')label=`${fmt(q.w)}, ${fmt(q.top)} · h ${fmt(q.h)}`;
   else label=c.kind;
  }
  const span=Math.max(...f.xy.map(p=>p[0]))-Math.min(...f.xy.map(p=>p[0])),height=Math.max(...f.xy.map(p=>p[1]))-Math.min(...f.xy.map(p=>p[1]));
  const size=Math.min(clamp(Math.min(span,height)*sc*.32,9,23),Math.max(8,span*sc/(Math.max(1,label.length)*.62)));
  out+=`<g data-net-measure="face">${txt(X(cx),Y(cy),label,size)}</g>`;
 }
 // Keep transition frames uncluttered: edges have a stable physical direction once the fold is complete.
 if(q.labels&&q.fold===100&&q.foldedLabels!=='off')out+=edgeMeasurements(q,{...projected,faces});
 return out+(q.summary?measurementSummary(q):'');
}
async function png(q){let url;try{url=URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 800 500"><rect width="800" height="500" fill="white"/>${markup(q)}</svg>`],{type:'image/svg+xml'}));const im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=1600;c.height=1000;c.getContext('2d').drawImage(im,0,0);return c.toDataURL('image/png');}finally{if(url)URL.revokeObjectURL(url)}}
window.EmmyNets={kinds,defaults,clean,markup,png,projectNet,makeSolid,prismSection,frontFaces};})();
