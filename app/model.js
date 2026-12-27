// The house, built from the project drawings (sheets AR.1 to AR.3 and the elevations). Units: metres.
// x: west to east, z: back of the plot (north) to the street (south), y: up.
// Heights as on the east elevation: street 0.00, yard 0.20, ground floor 0.90, first floor 4.42, roof 7.94.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const F1=.9,F2=4.42,F3=7.94,TOP=11.14,C1=4.22,C2=7.74,YD=.2,PW=25.1,PD=45;
export function rng(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
// the ground floor holds two mirrored flats: MX turns a western x into the eastern one
const MX=24.86;
// plot corners: north-west, north-east, east, south, south-west (wall centre lines)
export const PLOT=[[1.55,0],[23.36,0],[25,28.85],[10.1,43.72],[.06,43.72]];
const inPlot=(x,z)=>{for(let i=0;i<5;i++){const[a,b]=PLOT[i],[c,d]=PLOT[(i+1)%5];if((c-a)*(z-b)-(d-b)*(x-a)<0)return false}return true};
const xW=z=>1.55-1.49*z/43.72,xE=z=>z<28.85?23.36+1.64*z/28.85:25-(z-28.85)*14.9/14.87;

// r = rectangle on the plan; d = size as written on the plan; at = [x, z, look x, look z]; y = floor when it is not the level's own
const FLAT=[
 {id:'couloir',l:0,r:[11.11,15.46,12.35,21.62],d:[1.4,6.3],at:[11.75,21,11.7,15]},
 {id:'suite',l:0,r:[5.26,15.46,10.95,19.26],d:[5.85,3.95],at:[10.4,18.75,6,16]},
 {id:'dressing',l:0,r:[7.33,19.41,10.95,21.62],d:[3.78,2.35],at:[8.3,19.7,10.2,21.4]},
 {id:'bain',l:0,r:[4.33,19.41,7.18,21.62],d:[3,2.35],at:[6.8,19.85,4.7,21.4]},
 {id:'salon-femmes',l:0,r:[7.41,8.56,12.35,15.32],d:[5.1,6.9],at:[8.75,14.2,11.4,9]},
 {id:'veranda',l:0,r:[5.13,8.56,7.26,15.32],d:[2.2,6.9],at:[6.4,14.9,6.3,9],out:1,y:F1},
 {id:'chambre',l:0,r:[8.08,4.57,12.35,8.42],d:[4,4.4],at:[8.7,8,11.3,5]},
 {id:'cuisine',l:0,r:[5.13,4.57,7.93,6.91],d:[2.95,2.5],at:[7.45,6.55,5.5,4.9]},
 {id:'degagement',l:0,r:[5.13,7.07,7.93,8.42],d:[2.9,1.5],at:[5.5,7.75,8,7.6]},
 {id:'cuisine-ext',l:0,r:[5.91,.07,8.86,2.12],d:[3.1,2.2],at:[8.2,1.75,6.3,.4],y:.35},
 {id:'magasin',l:0,r:[9,.07,10.95,2.12],d:[2.1,2.2],at:[9.5,1.75,10.5,.3],y:.35},
 {id:'wc-ext',l:0,r:[11.11,.07,12.35,1.77],d:[1.4,2],at:[11.6,1.45,11.75,0],y:.35}];
const flat=(s,m)=>FLAT.map(r=>({...r,k:r.id,side:s,id:r.id+'-'+s,r:m?[MX-r.r[2],r.r[1],MX-r.r[0],r.r[3]]:r.r,at:m?[MX-r.at[0],r.at[1],MX-r.at[2],r.at[3]]:r.at}));
export const ROOMS=[
 {id:'salon-hommes',l:0,r:[8.53,21.77,18.37,28.11],d:[10,6.5],at:[13.4,27.2,15.6,21.9]},
 {id:'lavabos',l:0,r:[6.33,25.12,8.38,26.61],d:null,at:[7.95,25.5,6.5,26]},
 {id:'wc-salon',l:0,r:[6.33,26.76,8.38,28.11],d:[2.2,3.15],at:[7.75,27.2,6.4,27.6]},
 {id:'entree',l:0,r:[8.53,28.26,14.5,29.9],d:[6.1,1.7],at:[12.6,29.6,13.5,22],out:1,y:F1},
 ...flat('o',0),...flat('e',1),
 {id:'cour',l:0,r:[6.2,31.4,17.5,42],d:null,at:[13.2,38.4,12.5,29],out:1},
 {id:'cour-o',l:0,r:[1.7,8.6,4.2,30],d:null,at:[2.6,24.5,3.4,8],out:1},
 {id:'cour-e',l:0,r:[20.7,8.6,23.6,26],d:null,at:[22.6,24.5,21.2,8],out:1},
 {id:'cour-arriere-o',l:0,r:[1.7,2.3,12.3,4],d:null,at:[2.6,3.1,11,2.6],out:1},
 {id:'cour-arriere-e',l:0,r:[12.5,2.3,23.3,4],d:null,at:[22.4,3.1,13.8,2.6],out:1},
 {id:'garage',l:0,r:[1.42,37.64,5.42,42.5],d:[4,4.2],at:[5.1,38.4,2,41],out:1,y:.6},
 {id:'wc-cour',l:0,r:[1.42,42.64,4.27,43.64],d:[3,1.2],at:[3.8,43.15,1.6,43.1]},
 {id:'salon-etage',l:1,r:[6.33,25.1,12.37,28.11],d:[6.2,3.15],at:[11.8,25.6,7.2,27.4]},
 {id:'palier',l:1,r:[9.1,21.77,12.37,25.1],d:null,at:[11.7,22.4,14.6,27.2]},
 {id:'cuisine-etage',l:1,r:[4.33,19.42,7.2,21.62],d:[3,2.35],at:[6.8,19.9,4.6,21.4]},
 {id:'coin-repas',l:1,r:[7.2,19.42,11.04,21.62],d:[5.18,2.35],at:[10.6,19.8,7.4,21.2]},
 {id:'couloir-etage',l:1,r:[11.12,11.47,12.37,21.62],d:[1.4,10.3],at:[11.75,21,11.75,12]},
 {id:'chambre-etage',l:1,r:[5.27,15.47,10.96,19.27],d:[5.85,3.95],at:[10.3,18.7,5.6,16.2]},
 {id:'suite-etage',l:1,r:[12.52,15.47,19.61,19.27],d:[7.25,3.95],at:[13,18.8,18.4,15.9]},
 {id:'dressing-etage',l:1,r:[12.52,19.42,17.52,21.62],d:[5.18,2.35],at:[14.8,19.9,17,21.6]},
 {id:'bain-etage',l:1,r:[17.68,19.42,20.53,21.62],d:[3,2.35],at:[18.05,19.95,20,21.3]},
 {id:'balcon-suite',l:1,r:[19.77,16.1,21.09,19.27],d:[1.5,3],at:[20.4,16.5,20.4,19.3],out:1},
 {id:'salle-jeux',l:1,r:[5.27,11.47,10.96,15.32],d:[5.85,4],at:[10.5,12.2,6,14.6]},
 {id:'salle-sport',l:1,r:[12.52,9.98,18.61,15.32],d:[6.15,5.5],at:[13,14.6,18,10.6]},
 {id:'balcon-sport',l:1,r:[18.77,9.98,19.61,15.32],d:[1.1,5.5],at:[19.2,14.9,19.2,10],out:1},
 {id:'terrasse',l:1,r:[5.13,4.57,19.7,9.8],d:[14.73,6.9],at:[10.8,9.4,7.2,5],out:1},
 {id:'balcon-facade',l:1,r:[8.53,28.27,11.95,29.3],d:[4.3,1.7],at:[9.6,28.7,13,34],out:1},
 {id:'chambre-annexe',l:1,r:[1.42,37.64,5.27,42.5],d:[4,5],at:[4.8,41.8,1.8,38.2]},
 {id:'balcon-annexe',l:1,r:[5.42,40.55,6.6,44.8],d:[1.6,5.1],at:[5.95,43.6,12,33],out:1},
 {id:'toit',l:2,r:[5.3,9.98,18.6,21.6],d:null,at:[15,19.5,7,11],out:1},
 {id:'toit-avant',l:2,r:[12.55,21.7,18.37,28.1],d:null,at:[13.4,26.9,18,23],out:1},
 {id:'edicule',l:2,r:[6.33,21.8,12.37,25.03],d:[6.2,3.35],at:[11.6,24.2,6.4,22.6]}];

export function build(){
const quads=[],meshes=[],props=[],solids=[],floors=[],lights=[],wallRects=[],doorsPlan=[],glassPlan=[];
let T=null;// local frame for everything that is not square to the house: s along, o outwards
const frame=(p,q,f)=>{const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz);T={x:p[0],z:p[1],dx:dx/L,dz:dz/L};f(L);T=null};
const g2=(x,z)=>T?[T.x+x*T.dx-z*T.dz,T.z+x*T.dz+z*T.dx]:[x,z];
const V=(x,y,z)=>{const p=g2(x,z);return new THREE.Vector3(p[0],y,p[1])};
function Q(a,b,c,d,mat,grp,o={}){quads.push({p:[a,b,c,d],mat,grp,den:o.den??8,nolm:o.nolm,cast:o.cast!==false,two:o.two,skip:o.skip})}
function B(x0,y0,z0,x1,y1,z1,mat,grp='L1',o={}){
 if(x1<x0)[x0,x1]=[x1,x0];if(y1<y0)[y0,y1]=[y1,y0];if(z1<z0)[z0,z1]=[z1,z0];
 if(x1-x0<1e-4||y1-y0<1e-4||z1-z0<1e-4)return;const s=o.no||'';
 if(!s.includes('e'))Q(V(x1,y0,z1),V(x1,y0,z0),V(x1,y1,z0),V(x1,y1,z1),mat,grp,o);
 if(!s.includes('w'))Q(V(x0,y0,z0),V(x0,y0,z1),V(x0,y1,z1),V(x0,y1,z0),mat,grp,o);
 if(!s.includes('s'))Q(V(x0,y0,z1),V(x1,y0,z1),V(x1,y1,z1),V(x0,y1,z1),mat,grp,o);
 if(!s.includes('n'))Q(V(x1,y0,z0),V(x0,y0,z0),V(x0,y1,z0),V(x1,y1,z0),mat,grp,o);
 if(!s.includes('t'))Q(V(x0,y1,z1),V(x1,y1,z1),V(x1,y1,z0),V(x0,y1,z0),mat,grp,o);
 if(!s.includes('b'))Q(V(x0,y0,z0),V(x1,y0,z0),V(x1,y0,z1),V(x0,y0,z1),mat,grp,o);
 if(o.solid)S(x0,y0,z0,x1,y1,z1);if(o.floor)floors.push({x0,x1,z0,z1,y:y1,T})}
const M=(geo,mat,grp,o={})=>meshes.push({geo,mat,grp,...o});
const P=(name,x,y,z,ry=0,s=1,grp='L1',o={})=>props.push({name,x,y,z,ry,s,grp,...o});
const S=(x0,y0,z0,x1,y1,z1)=>solids.push({x0:Math.min(x0,x1),x1:Math.max(x0,x1),y0,y1,z0:Math.min(z0,z1),z1:Math.max(z0,z1),T});
const plan=(lv,x0,z0,x1,z1)=>{for(const l of[lv].flat())wallRects.push([l,[g2(x0,z0),g2(x1,z0),g2(x1,z1),g2(x0,z1)]])};
// convex outline [[u,v]..] pushed along an axis. axis z: (u,v)=(x,y); axis x: (u,v)=(z,y); axis y: (u,v)=(x,z)
function prism(axis,pts,a,b,mat,grp,o={}){if(b<a)[a,b]=[b,a];let A=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];A+=p[0]*q[1]-q[0]*p[1]});
 let r=A<0?[...pts].reverse():pts;const at=axis==='z'?(p,t)=>V(p[0],p[1],t):axis==='x'?(p,t)=>V(t,p[1],p[0]):(p,t)=>V(p[0],t,p[1]);
 // seen from +z an anticlockwise (x,y) outline faces out; the other two axes are the other way round
 const f=axis==='z',hi=b,lo=a;const n=r.length,cap=(t,rev)=>{for(let i=1;i<n-1;i+=2){const k=[r[0],r[i],r[i+1],r[Math.min(i+2,n-1)]].map(p=>at(p,t));if(rev)k.reverse();Q(...k,mat,grp,o)}};
 if(!o.nocap){cap(hi,!f);cap(lo,f)}
 for(let i=0;i<n;i++){const p=r[i],q=r[(i+1)%n];const k=[at(p,hi),at(q,hi),at(q,lo),at(p,lo)];if(f)k.reverse();Q(...k,mat,grp,o)}}

/* ---------- walls with openings ----------
 op: {a,b from..to, s sill, h head (from y0), k: w window, d door, o opening, s sliding glass that stands open; n: panes, side: which way a door swings, hinge: 0|1, leaf: 2 = double} */
function wall(ax,c,a0,a1,y0,y1,t,ops=[],mat='wall',grp='L1',lv=grp==='L2'?1:grp==='roof'?2:0){
 const R=(a,b,ya,yb,m=mat,o={solid:true})=>ax==='x'?B(a,ya,c-t/2,b,yb,c+t/2,m,grp,o):B(c-t/2,ya,a,c+t/2,yb,b,m,grp,o);
 const pl=(a,b)=>ax==='x'?plan(lv,a,c-t/2,b,c+t/2):plan(lv,c-t/2,a,c+t/2,b),pt=(m,n)=>ax==='x'?g2(m,n):g2(n,m);
 let cur=a0;for(const o of [...ops].sort((p,q)=>p.a-q.a)){R(cur,o.a,y0,y1);if(o.a>cur)pl(cur,o.a);const s=y0+(o.s||0),h=y0+o.h;
  if(o.s>0)R(o.a,o.b,y0,s);if(h<y1)R(o.a,o.b,h,y1);cur=o.b;
  if(o.k==='w'){glazing(ax,c,o.a,o.b,s,h,grp,o);for(const l of[lv].flat())glassPlan.push([l,pt(o.a,c),pt(o.b,c)])}
  if(o.k==='s'){const m=(o.a+o.b)/2,lo=o.open?m:o.a,hi=o.open?o.b:m;glazing(ax,c,lo,hi,s,h,grp,{...o,n:1,tr:0});glazing(ax,c+.07,lo+.03,hi+.03,s,h,grp,{...o,n:1,tr:0});glassPlan.push([lv,pt(lo,c),pt(hi,c)]);
   const f=.05;R(o.a,o.b,h-f,h,'alu',{den:4});const e=o.open?o.a:o.b-f;R(e,e+f,s,h-f,'alu',{den:4})}
  if(o.k==='d'){door(ax,c,o,s,h,t,grp);const sd=o.side??1,w=o.b-o.a,arc=(p,q,r)=>{const H=pt(p,c),t2=pt(p,c+sd*r),E=pt(q,c);const x=(t2[0]-H[0])*(E[1]-H[1])-(t2[1]-H[1])*(E[0]-H[0]);doorsPlan.push([lv,H,t2,E,r,x>0?1:0])};
   if(o.leaf===2){arc(o.a,o.a+w/2,w/2);arc(o.b,o.b-w/2,w/2)}else o.hinge?arc(o.b,o.a,w):arc(o.a,o.b,w)}}
 R(cur,a1,y0,y1);if(a1>cur)pl(cur,a1)}
function glazing(ax,c,a,b,s,h,grp,o={}){const f=.055,d=.07,R=(p,q,ya,yb,m='alu',oo={den:4})=>ax==='x'?B(p,ya,c-d/2,q,yb,c+d/2,m,grp,oo):B(c-d/2,ya,p,c+d/2,yb,q,m,grp,oo);
 R(a,a+f,s,h);R(b-f,b,s,h);R(a+f,b-f,h-f,h);R(a+f,b-f,s,s+f);const n=o.n??Math.max(1,Math.round((b-a)/.9));
 for(let i=1;i<n;i++){const m=a+(b-a)*i/n;R(m-f/2,m+f/2,s+f,h-f)}
 for(const y of o.trs||(o.tr?[h-o.tr]:[]))R(a+f,b-f,y-f/2,y+f/2);
 const g=.006;if(ax==='x')B(a+f,s+f,c-g,b-f,h-f,c+g,'glass',grp,{cast:false,nolm:1});else B(c-g,s+f,a+f,c+g,h-f,b-f,'glass',grp,{cast:false,nolm:1});
 if(ax==='x')S(a,s,c-.04,b,h,c+.04);else S(c-.04,s,a,c+.04,h,b)}
function door(ax,c,o,s,h,t,grp){const f=.05,e=t/2+.012,mat=o.mat||'walnut',R=(p,q,ya,yb)=>ax==='x'?B(p,ya,c-e,q,yb,c+e,mat,grp,{den:5}):B(c-e,ya,p,c+e,yb,q,mat,grp,{den:5});
 R(o.a,o.a+f,s,h);R(o.b-f,o.b,s,h);R(o.a+f,o.b-f,h-f,h);
 const leaf=(hx,w,dir)=>{const sd=o.side??1,th=.045,x0=dir>0?hx:hx-th,u0=c+sd*t/2,u1=u0+sd*w;if(ax==='x')B(x0,s+.01,u0,x0+th,h-f,u1,mat,grp,{den:6});else B(u0,s+.01,x0,u1,h-f,x0+th,mat,grp,{den:6});
  const k=u0+sd*(w-.07),ky=s+1;for(const q of[-.045,th+.02]){if(ax==='x')B(x0+q,ky,k-.055,x0+q+.02,ky+.025,k+.055,'brass',grp,{den:2});else B(k-.055,ky,x0+q,k+.055,ky+.025,x0+q+.02,'brass',grp,{den:2})}};
 const w=o.b-o.a-2*f;if(o.leaf===2){leaf(o.a+f,w/2,1);leaf(o.b-f,w/2,-1)}else if(o.hinge)leaf(o.b-f,w,-1);else leaf(o.a+f,w,1)}
// closed leaf that swings open when somebody comes near: hinge at (x,z), w towards +s of the current frame when dir = 1
function leafAuto(x,z,w,y0,y1,dir,swing,grp,parts,near){const th=.06,p=g2(x,z),a=T?Math.atan2(-T.dz,T.dx):0,m=new THREE.Matrix4().makeRotationY(a).setPosition(p[0],y0,p[1]);
 for(const[mat,x0,ya,x1,yb,z0,z1]of parts(w,y1-y0,th)){const g=new THREE.BoxGeometry(x1-x0,yb-ya,z1-z0);g.translate(dir*(x0+x1)/2,(ya+yb)/2,(z0+z1)/2);const c=new THREE.Vector3(dir*w/2,1.3,.35).applyMatrix4(m);M(wuv(g),mat,grp,{m,at:c.toArray(),mover:{swing,at:near,r:3.4}})}}
// boarded timber leaf with a long pull handle
const timber=(w,h,t)=>{const r=[['teak',.005,0,w-.005,h,-t/2,t/2]],n=Math.round(w/.16);for(let i=1;i<n;i++)for(const s of[-1,1])r.push(['dark',w*i/n-.004,.02,w*i/n+.004,h-.02,s*t/2-.001,s*t/2+.001]);for(const s of[-1,1])r.push(['brass',w-.13,.75,w-.1,1.95,s>0?t/2+.02:-t/2-.05,s>0?t/2+.05:-t/2-.02]);return r};
const steel=(w,h,t)=>[['gate',.005,0,w-.005,h,-t/4,t/4],...[[0,0,w,.06],[0,h-.06,w,h],[0,0,.06,h],[w-.06,0,w,h]].map(([a,b,c,d])=>['dark',a+.004,b,c-.004,d,-t/2,t/2]),...[-1,1].map(s=>['brass',w-.14,.9,w-.11,1.5,s>0?t/2+.02:-t/2-.05,s>0?t/2+.05:-t/2-.02])];
/* ---------- ground, streets, plot walls ---------- */
const site='site',far={nolm:1,floor:true};
// flat strip given by its corners (any four-sided outline), top face only
const inPoly=pts=>{let A=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];A+=p[0]*q[1]-q[0]*p[1]});const s=Math.sign(A);return(x,z)=>pts.every((p,i)=>{const q=pts[(i+1)%pts.length];return s*((q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0]))>=-1e-6})};
function pad(pts,y,mat,grp,o={}){const k=pts.map(p=>V(p[0],y,p[1]));const e1=k[1].clone().sub(k[0]),e2=k[2].clone().sub(k[0]);if(e1.cross(e2).y<0)k.reverse();Q(...k,mat,grp,{cast:false,...o});
 const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]);floors.push({x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),y,in:inPoly(pts)})}
B(-160,-.4,-130,190,-.04,180,'sand',site,far);
// streets: along the south, round the corner, up the east side (as on the project's aerial view)
const RD=[[-120,43.8],[10.13,43.8],[25.08,28.88],[23.44,0],[16.6,-120]];
const off=d=>RD.map((p,i)=>{const n=[];for(const[a,b]of[[RD[i-1],p],[p,RD[i+1]]])if(a&&b){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);n.push([-(b[1]-a[1])/L,(b[0]-a[0])/L])}const m=n.length>1?[n[0][0]+n[1][0],n[0][1]+n[1][1]]:n[0],k=d*(n.length>1?2/(m[0]**2+m[1]**2):1);return[p[0]+m[0]*k,p[1]+m[1]*k]});
const band=(a,b,y,mat,o)=>{const A=off(a),C=off(b);for(let i=0;i<4;i++)pad([A[i],A[i+1],C[i+1],C[i]],y,mat,site,o)};
band(-.05,1.9,.1,'paving',{den:.7});band(1.9,2.08,.12,'curb',{den:.7});band(2.08,9.6,0,'asphalt',{den:.5});band(9.6,9.78,.08,'curb',{den:.5});band(9.78,11.6,.06,'paving',{den:.5});
{const A=off(5.76),C=off(5.9);for(let i=0;i<4;i++){const L=Math.hypot(A[i+1][0]-A[i][0],A[i+1][1]-A[i][1]);for(let s=(i?2:L-60);s<Math.min(L-1,i===3?60:1e9);s+=4.2){const f=(P,t)=>[P[i][0]+(P[i+1][0]-P[i][0])*t/L,P[i][1]+(P[i+1][1]-P[i][1])*t/L];const q=[f(A,s),f(A,s+1.8),f(C,s+1.8),f(C,s)];const k=q.map(p=>V(p[0],.012,p[1]));Q(...k.reverse(),'mark',site,{nolm:1,cast:false})}}}
// yard paving, in strips so that the light stays fine
for(let z=.08;z<43.6;z+=2.72){const z1=Math.min(43.64,z+2.72);const L=a=>xW(a)+.07,R=a=>xE(a)-(a<28.85?.07:.1);if(z<28.85&&z1>28.85){pad([[L(z),z],[R(z),z],[R(28.8),28.85],[L(28.85),28.85]],YD,'yard',site,{den:6});pad([[L(28.85),28.85],[R(28.86),28.85],[R(z1),z1],[L(z1),z1]],YD,'yard',site,{den:6})}else pad([[L(z),z],[R(z),z],[R(z1),z1],[L(z1),z1]],YD,'yard',site,{den:6})}
const WH=3.6,cope=L=>B(-.02,WH,-.12,L+.02,WH+.06,.12,'stone',site,{den:3});
frame(PLOT[1],PLOT[0],L=>{wall('x',0,0,L,0,WH,.15,[],'wall',site,[0]);cope(L)});
frame(PLOT[0],PLOT[4],L=>{wall('x',0,0,L,0,WH,.15,[],'wall',site,[0]);cope(L)});
frame(PLOT[2],PLOT[1],L=>{wall('x',0,0,L,0,WH,.15,[],'wall',site,[0]);cope(L);for(let s=2.4;s<L;s+=4.8)B(s,.1,.075,s+.03,WH,.085,'dark',site,{den:2})});
// planted strips along the side walls
for(const[z0,z1]of[[24.4,36.6]]){const p=[[xW(z0)+.08,z0],[xW(z0)+.95,z0],[xW(z1)+.95,z1],[xW(z1)+.08,z1]];pad(p,YD+.16,'soil',site,{den:5});frame([xW(z0)+.95,z0],[xW(z1)+.95,z1],L=>{B(0,YD,-.05,L,YD+.22,.05,'stone',site,{den:5});S(0,0,-.05,L,1.1,.9)})}
{const z0=11.2,z1=26.2,p=[[xE(z0)-.8,z0],[xE(z0)-.08,z0],[xE(z1)-.08,z1],[xE(z1)-.8,z1]];pad(p,YD+.16,'soil',site,{den:5});frame([xE(z1)-.8,z1],[xE(z0)-.8,z0],L=>{B(0,YD,-.05,L,YD+.22,.05,'stone',site,{den:5});S(0,0,-.05,L,1.1,.75)})}
// lawn in the east corner of the front yard
const LAWN=[19.7,28.9,22.9,30.9];B(LAWN[0],YD,LAWN[1],LAWN[2],YD+.05,LAWN[3],'soil',site,{floor:true});for(const[a,b,c,d]of[[19.62,28.82,22.98,28.9],[19.62,30.9,22.98,30.98],[19.62,28.9,19.7,30.9],[22.9,28.9,22.98,30.9]])B(a,YD,b,c,YD+.1,d,'stone',site,{den:5});

/* ---------- street front ---------- */
const st='site',FR='frame';
// pierced screen: outline in metres, organic cells cut out of it
function screen(pts,cs=.25,bar=.036){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),r=rng(41);
 const nx=Math.ceil((x1-x0)/cs)+2,ny=Math.ceil((y1-y0)/cs)+2,c=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)c.push([x0+cs*(i-.5+(r()-.5)*.85),y0+cs*(j-.5+(r()-.5)*.85)]);
 // keep the part of a polygon where (p-o).n <= 0
 const half=(P,ox,oy,ax,ay)=>{const R=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],a=(p[0]-ox)*ax+(p[1]-oy)*ay,b=(q[0]-ox)*ax+(q[1]-oy)*ay;if(a<=0)R.push(p);if(a*b<0){const t=a/(a-b);R.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}});return R};
 let A=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];A+=p[0]*q[1]-q[0]*p[1]});const sg=Math.sign(A);
 for(const p of c){let P=[[p[0]-cs*1.4,p[1]-cs*1.4],[p[0]+cs*1.4,p[1]-cs*1.4],[p[0]+cs*1.4,p[1]+cs*1.4],[p[0]-cs*1.4,p[1]+cs*1.4]];
  for(const q of c){const dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy);if(q===p||d>cs*2.9||P.length<3)continue;P=half(P,p[0]+dx/2-dx/d*bar/2,p[1]+dy/2-dy/d*bar/2,dx/d,dy/d)}
  pts.forEach((a,i)=>{if(P.length<3)return;const b=pts[(i+1)%pts.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),ax=sg*(b[1]-a[1])/d,ay=-sg*(b[0]-a[0])/d;P=half(P,a[0]-ax*.06,a[1]-ay*.06,ax,ay)});
  P=P.filter((a,i)=>{const b=P[(i+1)%P.length];return Math.hypot(a[0]-b[0],a[1]-b[1])>.012});if(P.length<3)continue;let ar=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];ar+=a[0]*b[1]-b[0]*a[1]});if(Math.abs(ar)<.006)continue;
  const h=new THREE.Path();P.forEach((a,i)=>{const b=P[(i+1)%P.length];for(const t of[.2,.8]){const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;i||t>.5?h.lineTo(x,y):h.moveTo(x,y)}});h.closePath();s.holes.push(h)}
 const g=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false,curveSegments:1});g.translate(0,0,-.025);return g}
const hang=(geo,x,y,z,ry,at,grp)=>M(geo,'screen',grp,{m:new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z),at});
const proxy=(pts,grp)=>{const k=pts.map(p=>V(...p));quads.push({p:k,mat:'_hexproxy',grp,den:0,proxy:.45})};
// dark inlaid lines on a panel: l = [[a,y,b,y]..] on the plane given by map(a,y), n = outward direction
function inlay(l,map,n,grp,w=.085){for(const[a,y,b,y2]of l){const L=Math.hypot(b-a,y2-y),u=-(y2-y)/L*w/2,v=(b-a)/L*w/2;const k=[map(a+u,y+v),map(a-u,y-v),map(b-u,y2-v),map(b+u,y2+v)];if(k[1].clone().sub(k[0]).cross(k[2].clone().sub(k[0])).dot(n)<0)k.reverse();Q(...k,'fin',grp,{den:3,cast:false})}}
const portal=(s0,grp)=>{// stepped blind portal, 3.60 wide, with a slatted shutter
 B(s0,0,.075,s0+.4,3.6,.4,FR,grp,{solid:true});B(s0+3.2,0,.075,s0+3.6,3.6,.4,FR,grp,{solid:true});B(s0+.4,3.25,.075,s0+3.2,3.6,.4,FR,grp);
 B(s0+.4,0,.075,s0+.7,3.25,.24,'wall',grp);B(s0+2.9,0,.075,s0+3.2,3.25,.24,'wall',grp);B(s0+.7,2.9,.075,s0+2.9,3.25,.24,'wall',grp);B(s0+.7,0,.075,s0+2.9,2.9,.1,'shutter',grp);for(let y=.32;y<2.85;y+=.29)B(s0+.72,y,.1,s0+2.88,y+.012,.106,'dark',grp,{den:2,cast:false})};
frame([.06,43.72],[10.1,43.72],L=>{wall('x',0,0,L,0,WH,.15,[],'wall',st,[0]);
 for(const a of[-.14,.86])B(a,0,.075,a+.8,3.6,.3,'wall',st,{solid:true});for(let i=0;i<2;i++)B(.68+i*.06,0,.075,.72+i*.06,3.6,.16,'fin',st,{den:3});portal(2.6,st);
 hang(screen([[0,0],[2.15,0],[2.15,3.5],[0,3.5]]),7.22,.1,43.93,0,[8.3,1.8,44.4],st);proxy([[7.16,.1,.21],[9.31,.1,.21],[9.31,3.6,.21],[7.16,3.6,.21]],st);B(7.16,0,.075,9.31,3.6,.08,'fin',st,{den:3,no:'nwe'});
 B(-.16,3.8,-.09,8.6,4.09,.62,FR,st);B(-.1,3.6,-.07,8.6,3.8,.075,'wall',st);B(0,3.785,.5,8.5,3.8,.52,'led',st,{cast:false,nolm:1})});
const GATE=[1.24,4.29],PED=[5.06,6.33];let gateC,pedC;
frame(PLOT[3],PLOT[2],L=>{
 wall('x',0,0,L,0,WH,.15,[{a:GATE[0],b:GATE[1],s:0,h:3.05,k:'o'},{a:PED[0],b:PED[1],s:0,h:3.05,k:'o'}],'wall',st,[0]);
 gateC=g2((GATE[0]+GATE[1])/2,0);pedC=g2((PED[0]+PED[1])/2,0);
 for(const[a,b]of[GATE,PED]){for(const[x,y]of[[a,a+.07],[b-.07,b]])B(x,.1,-.1,y,3.05,.1,'dark',st,{den:4});B(a,2.98,-.1,b,3.05,.1,'dark',st,{den:4});B(a,YD-.2,-.2,b,YD-.04,.2,'stone',st,{floor:true})}
 // deep beam over both entrances on two cheeks
 B(0,0,.075,.62,3.6,.95,'wall',st,{solid:true});B(0,3.6,-.1,6.64,4.25,.95,'wall',st);B(6.44,0,.075,6.64,3.6,.5,FR,st,{solid:true});B(.62,3.585,.8,6.44,3.6,.83,'led',st,{cast:false,nolm:1});B(4.45,.1,.075,4.95,3.6,.1,'teak',st);
 // long panel with the inlaid lines
 B(6.64,.4,.075,10.35,3.2,.2,'wall',st,{solid:true});B(6.64,3.2,.075,10.85,3.6,.32,FR,st);B(10.35,0,.075,10.85,3.2,.32,FR,st,{solid:true});
 {const n=new THREE.Vector3(.707,0,.707);inlay([[6.7,1.05,9.3,3.18],[6.7,2.3,8.3,2.9],[6.7,1.6,10.3,.45],[7.7,3.18,8.2,.42],[8.7,3.0,10.33,1.05],[10.0,3.15,9.0,.42]],(a,y)=>V(a,y,.205),n,st,.075)}
 portal(12.2,st);for(let i=0;i<4;i++)B(17.2+i,0,.075,18+i-.02,3.6,.34,'wall',st,{solid:true});
 B(6.64,3.8,-.09,L+.05,4.09,.62,FR,st);B(6.64,3.6,-.07,L,3.8,.075,'wall',st);B(6.9,3.785,.5,L-.2,3.8,.52,'led',st,{cast:false,nolm:1});
 for(const s of[.9,5,11.5,16.5]){const p=g2(s,1.0);lights.push({p:[p[0],3.5,p[1]],n:[0,-1,0],i:4,c:.3})}});
for(const x of[1.8,6.6])lights.push({p:[x,3.75,44.35],n:[0,-1,0],i:3,c:.3});

/* ---------- ground floor ---------- */
const t15=.15,EW=(ax,c,a,b,ops,m)=>wall(ax,c,a,b,F1,F2-.008,t15,ops,m||'wall','L1'),IW=(ax,c,a,b,ops)=>wall(ax,c,a,b,F1,C1,t15,ops,'paint','L1');
// west wall and its mirror image
const mo=o=>({...o,a:MX-o.b,b:MX-o.a,hinge:o.leaf===2?0:o.hinge?0:1}),ms=o=>({...o,side:-(o.side??1)});
const EW2=(ax,c,a,b,ops=[],opsE)=>{EW(ax,c,a,b,ops);if(ax==='z')EW(ax,MX-c,a,b,(opsE||ops).map(ms));else EW(ax,c,MX-b,MX-a,(opsE||ops.map(mo)))};
const IW2=(ax,c,a,b,ops=[])=>{IW(ax,c,a,b,ops);if(ax==='z')IW(ax,MX-c,a,b,ops.map(ms));else IW(ax,c,MX-b,MX-a,ops.map(mo))};
const B2=(x0,y0,z0,x1,y1,z1,...r)=>{B(x0,y0,z0,x1,y1,z1,...r);B(MX-x1,y0,z0,MX-x0,y1,z1,...r)};
// plinths, then finished floors
const PL=(x0,z0,x1,z1,m='wall')=>B(x0,0,z0,x1,F1-.02,z1,m,'L1',{den:6});
PL(4.98,4.42,19.88,8.56);PL(5.13,8.56,19.73,15.32);PL(5.11,15.32,19.75,19.26);PL(4.18,19.26,20.68,21.77);PL(6.18,21.77,18.52,28.26);
const fl=(x0,z0,x1,z1,y=F1,m='marblefloor',g='L1')=>B(x0,y-.02,z0,x1,y,z1,m,g,{floor:true,den:8,no:'b'});
fl(5.05,4.5,19.81,8.5);fl(7.33,8.5,17.53,15.39);fl(5.18,15.39,19.68,19.33);fl(4.25,19.33,20.61,21.7);fl(6.25,21.7,18.45,28.2);
for(const m of[0,1]){const X=x=>m?MX-x:x;fl(Math.min(X(5.05),X(7.3)),8.56,Math.max(X(5.05),X(7.3)),15.32,F1,'stone');
 for(let i=0;i<3;i++)B(X(4.84-.3*i),0,10.13,X(5.13-.3*i),.725-.175*i,15.2+.0*i,'stone','L1',{floor:true})}
EW('x',4.495,4.98,12.35,[{a:8.33,b:9.93,s:.5,h:2.3,k:'w'}]);EW('x',4.495,12.35,19.85,[{a:14.83,b:16.43,s:.5,h:2.3,k:'w'}]);
EW2('z',5.055,4.42,8.56,[{a:5.49,b:6.5,s:.5,h:2.3,k:'w'}],[{a:5.81,b:6.91,s:.5,h:2.3,k:'w'}]);
EW2('x',8.49,5.13,7.41,[{a:5.93,b:7.13,s:0,h:2.4,k:'d',side:-1,leaf:2}]);IW2('x',8.49,7.41,12.36);
EW2('z',7.335,8.56,15.32,[{a:9.24,b:10.54,s:.5,h:2.3,k:'w'},{a:11.79,b:13.09,s:.5,h:2.3,k:'w'},{a:13.54,b:14.94,s:0,h:2.4,k:'d',side:1,leaf:2,mat:'teak'}]);
EW2('x',15.39,5.11,7.41);IW2('x',15.39,7.41,12.36,[{a:11.24,b:12.24,s:0,h:2.2,k:'d',side:1,hinge:1}]);
EW2('z',5.185,15.46,19.26,[{a:16.94,b:18.54,s:.5,h:2.3,k:'w'}],[{a:17.14,b:18.74,s:.5,h:2.3,k:'w'}]);
EW2('x',19.335,4.18,5.26);IW2('x',19.335,5.26,11.03,[{a:7.85,b:8.87,s:0,h:2.3,k:'o'}]);
EW2('z',4.255,19.41,21.62,[{a:20.2,b:20.8,s:1.2,h:2.3,k:'w',n:1}]);
EW2('x',21.69,4.18,6.25);IW2('x',21.69,6.25,12.36,[{a:11.2,b:12.2,s:0,h:2.2,k:'d',side:-1,hinge:1}]);
IW2('x',6.99,5.13,8.005,[{a:6.73,b:7.73,s:0,h:2.2,k:'d',side:-1,hinge:1}]);IW2('z',8.005,4.57,8.42,[{a:7.34,b:8.34,s:0,h:2.2,k:'d',side:1,hinge:1}]);
IW2('z',7.255,19.41,21.62,[{a:19.69,b:20.49,s:0,h:2.2,k:'d',side:-1}]);IW2('z',11.03,15.46,21.62,[{a:18.16,b:19.16,s:0,h:2.2,k:'d',side:-1,hinge:1}]);
IW('z',12.43,4.57,21.62);
// front block: the men's salon rises through both floors on its east side
EW('z',6.255,21.77,28.11,[{a:22.76,b:23.89,s:1.2,h:2.9,k:'w',n:1}]);
EW('x',28.185,6.18,12.46,[{a:6.4,b:7,s:1.2,h:2.7,k:'w',n:1},{a:9.29,b:11.49,s:.5,h:3,k:'w',n:2}]);
wall('x',28.185,12.46,18.52,F1,F3+.6,t15,[{a:12.6,b:14.15,s:0,h:6.6,k:'o'},{a:16.01,b:17.71,s:.5,h:6.5,k:'w',n:2,trs:[3.8,6.2]}],'wall','L1',[0,1]);
wall('z',18.445,21.77,28.11,F1,F3+.6,t15,[{a:24.82,b:26.02,s:.5,h:6.5,k:'w',n:1,trs:[3.8,6.2]}],'wall','L1',[0,1]);
IW('x',25.04,6.33,8.455,[{a:7.45,b:8.35,s:0,h:2.1,k:'o'}]);IW('x',26.685,6.33,8.38,[{a:7.45,b:8.3,s:0,h:2.1,k:'d',side:1,hinge:1}]);IW('z',8.455,24.97,28.11);
B(8.38,0,28.26,8.53,F2,29.89,'wall','L1',{solid:true});plan(0,8.38,28.26,8.53,29.89);
// tall timber door frame
for(const[a,b]of[[12.6,12.66],[14.09,14.15]])B(a,F1,28.09,b,F1+6.6,28.28,'teak','L1');B(12.66,F1+6.54,28.09,14.09,F1+6.6,28.28,'teak','L1');
// entrance steps, as drawn: four risers, treads of 0.50 turning the east corner
B(8.53,0,28.26,14.54,F1,29.9,'stone','L1',{floor:true});for(let i=1;i<4;i++)B(8.53,0,28.26,14.54+.5*i,F1-.175*i,29.9+.5*i,'stone','L1',{floor:true});
// pillars that lean outwards beside the verandas (0.45 thick)
for(const m of[0,1]){const X=x=>m?MX-x:x;prism('z',[[X(6.03),0],[X(4.24),0],[X(3.55),4.9],[X(6.03),4.9]],9.68,10.13,FR,'facade');prism('z',[[X(5.1),4.9],[X(3.55),4.9],[X(2.98),9.32],[X(5.1),9.32]],9.68,10.13,FR,'facade');S(X(4.1),0,9.68,X(6.03),F2,10.13);plan(0,X(4.24),9.68,X(6.03),10.13)}

/* ---------- service rooms at the back of the yard ---------- */
const F0=.35,OW=(ax,c,a,b,ops)=>wall(ax,c,a,b,.2,3.6,t15,ops,'wall','L1');
B(5.76,.2,.07,19.1,F0,2.27,'stone','L1',{floor:true});
for(const m of[0,1]){const f=o=>m?mo(o):o,W=(ax,c,a,b,ops=[])=>ax==='z'?OW(ax,m?MX-c:c,a,b,ops):OW(ax,c,m?MX-b:a,m?MX-a:b,ops.map(f));
 W('z',5.835,.07,2.12);W('z',8.93,.07,2.12);W('z',11.03,.07,2.12);
 W('x',2.195,5.76,11.105,[{a:6.18,b:7.28,s:1.1,h:2.3,k:'w',n:2},{a:7.71,b:8.71,s:.15,h:2.3,k:'d',side:-1,hinge:1},{a:9.13,b:9.93,s:.15,h:2.3,k:'d',side:-1}]);
 W('x',1.845,11.105,12.36,[{a:11.21,b:12.03,s:.15,h:2.3,k:'d',side:-1}])}
OW('z',12.43,.07,1.92);wall('z',12.43,1.92,4.42,.2,3.3,t15,[],'wall','L1');
B(5.76,3.6,.0,19.1,3.78,2.42,'wall','L1',{den:5});B(5.76,3.78,2.17,19.1,4.35,2.32,'wall','L1');B(5.76,3.78,0,5.91,4.35,2.17,'wall','L1');B(18.95,3.78,0,19.1,4.35,2.17,'wall','L1');
// outdoor sinks between two short walls
for(const x of[11.03,MX-11.03]){B(x-.075,YD,3.82,x+.075,2.1,4.42,'wall','L1',{solid:true});plan(0,x-.075,3.82,x+.075,4.42)}

/* ---------- stairs: 25 risers in four parts, as drawn (11 + landing + 4 + landing + 7) ---------- */
function rail(a,b,grp,mat='walnutH'){const w=.022,h=.045,ax=Math.abs(b.x-a.x)>Math.abs(b.z-a.z),o=ax?new THREE.Vector3(0,0,w):new THREE.Vector3(w,0,0),u=new THREE.Vector3(0,h,0);const f=(p,s,t)=>p.clone().addScaledVector(o,s).addScaledVector(u,t);
 for(const s of[-1,1]){const q=[f(a,s,0),f(b,s,0),f(b,s,1),f(a,s,1)];Q(...q,mat,grp,{den:4,two:1});Q(...[...q].reverse(),mat,grp,{den:4,two:1})}
 const q=[f(a,-1,1),f(b,-1,1),f(b,1,1),f(a,1,1)];Q(...q,mat,grp,{den:4,two:1});Q(...[...q].reverse(),mat,grp,{den:4,two:1})}
const bar=(x,z,y,grp,h=.92)=>B(x-.007,y,z-.007,x+.007,y+h,z+.007,'dark',grp,{den:1});
const tread=(x0,z0,x1,z1,y,r,grp,m='walnutH')=>{B(x0,y-.04,z0,x1,y,z1,m,grp,{floor:true,den:10});B(x0+.012,y-.2-r*.4,z0+.012,x1-.012,y-.04,z1-.012,'paint',grp,{den:6})};
function stairs(ya,yb,grp){const r=(yb-ya)/25,X0=6.33,X1=7.34,XE=10.7,Z0=21.77,Z1=22.75,Z2=23.97,Z3=24.965,a=(XE-X1)/11,b=(Z2-Z1)/4,c=(9.52-X1)/7,y=i=>ya+r*i;
 for(let i=1;i<=11;i++)tread(XE-a*i,Z0,XE-a*(i-1)+.02,Z1,y(i),r,grp);tread(X0,Z0,X1+.02,Z1,y(12),r,grp);
 for(let i=1;i<=4;i++)tread(X0,Z1+b*(i-1)-.02,X1,Z1+b*i,y(12+i),r,grp);tread(X0,Z2-.02,X1,Z3,y(17),r,grp);
 for(let i=1;i<=7;i++)tread(X1+c*(i-1)-.02,Z2,X1+c*i,Z3,y(17+i),r,grp);
 for(let i=1;i<=11;i++){for(const k of[.08,.23])bar(XE-a*(i-1)-k,Z1-.03,y(i),grp);S(XE-a*i,y(i),Z1-.05,XE-a*(i-1),y(i)+1,Z1+.02)}
 for(let i=1;i<=4;i++){for(const k of[.08,.23])bar(X1-.03,Z1+b*(i-1)+k,y(12+i),grp);S(X1-.05,y(12+i),Z1+b*(i-1),X1+.02,y(12+i)+1,Z1+b*i)}
 for(let i=1;i<=7;i++){for(const k of[.08,.23])bar(X1+c*(i-1)+k,Z2+.03,y(17+i),grp);S(X1+c*(i-1),y(17+i),Z2-.02,X1+c*i,y(17+i)+1,Z2+.05)}
 rail(V(XE,y(.6)+.92,Z1-.03),V(X1,y(11.6)+.92,Z1-.03),grp);rail(V(X1-.03,y(12.6)+.92,Z1),V(X1-.03,y(16.6)+.92,Z2),grp);rail(V(X1,y(17.6)+.92,Z2+.03),V(9.52,y(24.8)+.92,Z2+.03),grp)}
stairs(F1,F2,'L1');stairs(F2,F3,'L2');
const guard=(x0,z0,x1,z1,y,grp)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/.12);for(let i=0;i<=n;i++)bar(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n,y,grp);rail(V(x0,y+.92,z0),V(x1,y+.92,z1),grp);S(Math.min(x0,x1)-.03,y,Math.min(z0,z1)-.03,Math.max(x0,x1)+.03,y+1,Math.max(z0,z1)+.03)};
guard(9.12,22.78,9.12,23.94,F2,'L2');guard(9.12,23.94,9.5,23.94,F2,'L2');
guard(9.12,22.78,9.12,23.94,F3,'roof');guard(9.12,23.94,9.5,23.94,F3,'roof');guard(9.12,22.78,10.73,22.78,F3,'roof');guard(10.73,22.78,10.73,21.8,F3,'roof');

// corners where the wide back block meets the front block
B2(6.18,F1,21.7,6.33,C2,21.78,'wall','L1');
// inside faces of the outer walls, same paint as the rest of the room
B2(5.26,F1,15.465,7.42,C1,15.47,'paint','L1');B2(7.41,F1,8.41,7.93,C1,8.415,'wall','L1');
/* ---------- slabs ---------- */
function slab(x0,z0,x1,z1,yb,yt,top,grp,under='ceil',walk=true,e='paint'){Q(V(x0,yb,z0),V(x1,yb,z0),V(x1,yb,z1),V(x0,yb,z1),under,grp);
 Q(V(x0,yt,z1),V(x1,yt,z1),V(x1,yt,z0),V(x0,yt,z0),top,grp);
 Q(V(x0,yb,z1),V(x1,yb,z1),V(x1,yt,z1),V(x0,yt,z1),e,grp,{den:4});Q(V(x1,yb,z0),V(x0,yb,z0),V(x0,yt,z0),V(x1,yt,z0),e,grp,{den:4});
 Q(V(x1,yb,z1),V(x1,yb,z0),V(x1,yt,z0),V(x1,yt,z1),e,grp,{den:4});Q(V(x0,yb,z0),V(x0,yb,z1),V(x0,yt,z1),V(x0,yt,z0),e,grp,{den:4});
 if(walk)floors.push({x0,x1,z0,z1,y:yt})}
const wood='oakfloor';
{const s=(a,b,c,d,m='marblefloor')=>slab(a,b,c,d,C1,F2,m,'L2');
 s(4.98,4.42,19.85,9.9,'terrace');s(5.12,9.9,12.44,11.4,'terrace');s(12.44,9.9,18.69,15.4,wood);s(18.69,9.9,19.77,15.4,'terrace');
 s(5.12,11.4,11.04,19.35,wood);s(11.04,11.4,12.44,21.7);s(12.44,15.4,19.69,19.35,wood);s(4.18,19.35,11.04,21.7);s(12.44,19.35,17.6,21.7,wood);s(17.6,19.35,20.68,21.7);
 // round the stair well
 s(10.7,21.7,12.52,25.04);s(9.09,22.75,10.7,23.97);s(9.52,23.97,10.7,25.04);s(6.25,25.04,12.52,28.2,wood);
 const r=(a,b,c,d)=>slab(a,b,c,d,C2,F3,'rooftile','roof');for(const[a,b,c,d]of[[12.24,10,12.36,21.6],[5.3,15.9,18.6,16.02],[15.4,16.02,15.52,21.6],[8.9,16.02,9.02,21.6]])B(a,F3,b,c,F3+.006,d,'joint','roof',{cast:false,den:4});
 r(5.12,9.9,18.77,19.35);slab(18.77,15.3,19.77,19.35,C2,F3,'rooftile','roof','ceil',false);r(4.18,19.35,20.68,21.7);r(10.7,21.7,18.52,25.04);r(9.09,22.75,10.7,23.97);r(9.52,23.97,10.7,25.04);r(6.25,25.04,18.52,28.2)}

/* ---------- first floor ---------- */
const E2=(ax,c,a,b,ops,y1=C2)=>wall(ax,c,a,b,F2,y1,t15,ops,'wall','L2'),I2=(ax,c,a,b,ops)=>wall(ax,c,a,b,F2,C2,t15,ops,'paint','L2');
E2('z',5.19,9.9,19.27,[{a:11.95,b:13.55,s:.5,h:2.3,k:'w'},{a:16.95,b:18.55,s:.5,h:2.3,k:'w'}]);
E2('x',11.4,5.27,12.37,[{a:11.22,b:12.22,s:0,h:2.4,k:'d',side:1,hinge:1}]);
E2('x',9.9,12.365,19.77,[{a:13.22,b:14.72,s:.5,h:2.3,k:'w'},{a:16.34,b:17.84,s:.5,h:2.3,k:'w'}]);
wall('z',12.44,9.97,21.62,F2,C2,t15,[{a:13.94,b:15.15,s:0,h:2.3,k:'d',side:1,leaf:2},{a:18.13,b:19.15,s:0,h:2.2,k:'d',side:1,hinge:1}],'wall','L2');
I2('z',11.04,11.47,19.35,[{a:11.7,b:12.7,s:0,h:2.2,k:'d',side:-1}]);I2('x',15.4,5.27,10.97);I2('x',15.4,12.52,19.69);
E2('z',18.69,9.97,15.33,[{a:11.4,b:13.9,s:0,h:2.4,k:'s'}]);
E2('z',19.69,9.97,15.33,[{a:10.2,b:14.1,s:2.15,h:2.83,k:'w',n:3}]);E2('z',19.69,15.33,19.27,[{a:17.15,b:18.75,s:0,h:2.4,k:'s',open:1}]);
E2('x',19.35,4.18,5.27);I2('x',19.35,5.27,11.04,[{a:9.9,b:10.9,s:0,h:2.2,k:'d',side:-1,hinge:1}]);I2('x',19.35,12.52,19.69,[{a:14.05,b:15.67,s:0,h:2.4,k:'o'}]);E2('x',19.35,19.69,20.68);
E2('z',4.255,19.42,21.62,[{a:20.1,b:21,s:1.1,h:2.3,k:'w',n:1}]);E2('z',20.605,19.42,21.62,[{a:20.2,b:20.8,s:1.2,h:2.3,k:'w',n:1}]);
E2('x',21.7,4.18,6.25);I2('x',21.7,6.25,18.45,[{a:11.12,b:12.24,s:0,h:2.4,k:'d',side:-1,leaf:2}]);E2('x',21.7,18.45,20.68);
I2('z',7.26,20.83,21.62);I2('z',17.6,19.42,21.62,[{a:19.57,b:20.35,s:0,h:2.2,k:'d',side:1}]);
E2('z',6.255,21.77,28.11,[{a:22.73,b:23.83,s:1.2,h:2.9,k:'w',n:1}]);I2('x',25.03,6.33,9.54);
E2('x',28.185,6.18,12.46,[{a:6.4,b:7,s:1.2,h:2.7,k:'w',n:1},{a:9.29,b:11.49,s:0,h:3.1,k:'s'}]);
// parapet over the men's salon
B(12.375,F2,21.77,12.525,F2+1.02,28.11,'wall','L2',{solid:true});B(12.35,F2+1.02,21.77,12.55,F2+1.06,28.11,'walnutH','L2');plan(1,12.375,21.77,12.525,28.11);
// terrace parapets: 1.60 high at the back, 2.15 beside the gym
B(4.98,F2,4.42,19.85,6.02,4.57,'wall','L2',{solid:true});B2(4.98,F2,4.57,5.13,6.02,8.4,'wall','L2',{solid:true});B2(5.05,F2,8.4,5.2,6.57,9.9,'wall','L2',{solid:true});plan(1,4.98,4.42,19.85,4.57);for(const m of[0,1]){const X=x=>m?MX-x:x;plan(1,X(4.98),4.57,X(5.13),9.9)}
for(let i=0;i<4;i++)lights.push({p:[7+i*3.6,F2+2.2,6.6],n:null,i:1.4,c:0});

/* ---------- facades ---------- */
const fc='facade';
// stepped frames round the back block, one inside the other
for(const[d,a,b,y0,y1]of[[.46,3.99,4.84,5.22,6.02],[.31,4.84,5.24,4.82,5.22],[.16,5.24,5.64,4.42,4.82]]){const m=d>.3&&d<.32?'wall':FR;
 for(const s of[0,1]){const X=x=>s?MX-x:x;B(X(4.98),0,Math.max(a,4.42-d),X(4.98-d),y1,b,m,fc);B(X(4.98),y0,b,X(4.98-d),y1,8.42,m,fc);S(X(4.98),0,4,X(4.98-d),3,b)}
 const w=d>.4?.92:.42,x0=d>.4?4.52:d>.2?5.44:5.86;for(const s of[0,1]){const X=x=>s?MX-x:x;B(X(x0),0,4.42,X(x0+w),y1,4.42-d,m,fc);B(X(x0+w),y0,4.42,X(12.43),y1,4.42-d,m,fc);S(X(x0),0,4.42-d,X(x0+w),3,4.42)}}
// canopy round the terrace: beam, slats, coping
for(const s of[0,1]){const X=x=>s?MX-x:x;B(X(3.9),7.23,8.4,X(4.2),8.65,13.4,'tan',fc);B(X(4.2),7.23,8.4,X(5.115),7.4,13.4,'tan',fc);B(X(4.2),7.23,13.18,X(5.115),8.65,13.4,'tan',fc);B(X(4.0),7.215,8.6,X(4.03),7.23,13.2,'led',fc,{cast:false,nolm:1});B(X(3.53),8.65,8.28,X(5.115),8.86,13.5,FR,fc);lights.push({p:[X(4.6),7.18,11.6],n:[0,-1,0],i:2,c:.3})}
B(3.9,7.23,8.28,20.96,8.65,8.6,'wall',fc);B(3.53,8.65,8.15,21.33,8.86,8.6,FR,fc);for(let i=0;i<45;i++)B(5.35+i*.3,8.3,8.6,5.5+i*.3,8.5,9.83,'fin',fc,{den:4});B(5.2,8.3,9.7,18.7,8.65,9.83,'wall',fc);
// tower beside the verandas, split by a deep groove
for(const s of[0,1]){const X=x=>s?MX-x:x;B(X(4.66),0,15.42,X(5.11),9.13,16.05,FR,fc,{solid:true});B(X(4.66),F2-.2,14.1,X(5.115),9.13,15.22,'tan',fc);B(X(4.9),0,15.22,X(5.115),9.13,15.42,'fin',fc,{den:4});B(X(5.11),F3+.1,14.7,X(6),9.13,16.05,FR,'roof',{solid:true})}
// overhanging boxes on both sides: slab, face with inlaid lines, slot, fins on the street side
for(const s of[0,1]){const X=x=>s?x:MX-x,n=new THREE.Vector3(s?1:-1,0,0),bx=s?'trav':'char',W=(z0,y0,z1,y1)=>B(X(21.09),y0,z0,X(21.24),y1,z1,bx,fc,{solid:true});B(X(21.0),4.075,16.2,X(21.05),4.09,22.1,'led',fc,{cast:false,nolm:1});
 W(16.05,4.09,22.15,4.9);W(16.05,5.4,22.15,8.23);W(16.05,4.9,17.9,5.4);
 inlay([[20.62,8.21,22.13,5.52],[18.27,8.21,21.05,5.42],[19.37,7.04,16.07,5.2],[22.13,7.13,18.45,5.42],[17.38,8.21,16.38,4.11],[16.4,8.21,18.12,4.11]],(a,y)=>V(X(21.246),y,a),n,fc,s?.085:.05);
 const G=(z0,z1,x0)=>{B(X(x0),4.09,z0,X(21.09),F2-.01,z1,'wall',fc);slab(Math.min(X(x0),X(21.09)),z0,Math.max(X(x0),X(21.09)),z1,F2-.01,F2,'terrace',fc,'ceil')};G(16.2,19.27,19.77);G(19.27,21.77,20.68);G(21.77,22.15,18.52);
 B(X(19.77),4.09,16.05,X(21.09),6.02,16.2,bx,fc,{solid:true});B(X(19.77),7.6,16.05,X(21.09),8.23,16.2,bx,fc);
 B(X(18.52),F2,22,X(21.09),4.9,22.15,bx,fc);for(let i=0;i<15;i++)B(X(18.72+i*.165),4.9,22.02,X(18.8+i*.165),8.65,22.12,'fin',fc,{den:4});B(X(18.52),8.1,21.95,X(21.24),8.23,22.02,'fin',fc,{den:4});
 lights.push({p:[X(20.4),4.05,18],n:[0,-1,0],i:2.4,c:.3},{p:[X(20.4),4.05,21],n:[0,-1,0],i:2.4,c:.3});plan(1,X(21.09),16.05,X(21.24),22.15)}
// south-west corner: dark fins between two posts under a deep beam
B(5.88,0,28.26,5.97,8.6,28.62,'fin',fc);for(let i=0;i<9;i++)B(6.02+i*.183,.2,28.42,6.11+i*.183,8.6,28.52,'fin',fc,{den:4});B(7.72,0,28.26,8.38,8.6,28.62,FR,fc,{solid:true});B(5.88,8.6,28.26,8.38,9.44,28.62,FR,fc);B(5.88,8.6,23.92,6.18,9.44,28.26,FR,fc);S(5.88,0,28.26,7.72,3,28.62);
// chimney-like pier and the folded roof of the stairhead
B(5.73,0,21.65,6.18,TOP,22.5,'fin',fc,{solid:true});
prism('z',[[5.73,TOP],[13.8,TOP],[13.97,11.75],[5.73,11.75]],21.6,26.6,FR,'roof',{den:5});
for(const[a,b]of[[21.6,22.01],[22.5,22.9],[23.35,23.75],[24.25,24.73],[25.23,25.63],[26.12,26.6]]){prism('z',[[13.8,TOP],[15.69,10.03],[16.34,10.37],[13.97,11.75]],a,b,FR,'roof',{den:5});B(15.69,F3,a,16.34,10.03,b,FR,'roof',{solid:true,den:5});prism('z',[[15.69,10.03],[16.34,10.03],[16.34,10.37]],a,b,FR,'roof',{den:5});plan(2,15.69,a,16.34,b)}
// balcony portal: beam that runs on over the door, splayed soffit, sloping sill
prism('x',[[28.26,7.78],[29.9,8.53],[29.9,9],[28.26,9]],7.93,14.55,FR,fc,{den:7});B(7.93,4.14,28.62,8.53,7.78,29.9,FR,fc,{solid:true});prism('x',[[28.62,7.78],[29.9,7.78],[29.9,8.53]],7.93,8.53,FR,fc);B(8.38,F2,28.26,8.53,7.78,28.62,FR,fc,{solid:true});
B(8.53,4.14,28.26,12.51,F2-.01,29.9,FR,fc);slab(8.5,28.2,12.1,29.4,F2-.01,F2,'terrace',fc);slab(9.29,28.1,11.49,28.27,F2-.01,F2,'terrace',fc);
prism('x',[[29.9,F2-.01],[29.42,5.17],[29.3,5.17],[29.3,F2-.01]],8.53,11.95,FR,fc);prism('z',[[12.51,F2-.01],[11.95,5.17],[11.83,5.17],[11.83,F2-.01]],28.26,29.3,FR,fc);prism('y',[[11.83,29.3],[11.95,29.3],[11.95,29.42]],F2,5.17,FR,fc);
Q(V(11.95,5.17,29.42),V(12.51,F2-.01,29.9),V(12.51,F2-.01,29.3),V(11.95,5.17,29.3),FR,fc);Q(V(11.95,5.17,29.42),V(11.95,F2-.01,29.9),V(12.51,F2-.01,29.9),V(12.51,F2-.01,29.9),FR,fc);
S(8.5,F2,29.28,12.5,F2+1.25,29.9);S(11.8,F2,28.26,12.5,F2+1.25,29.9);const gl0={cast:false,nolm:1};
B(8.56,5.17,29.355,11.89,5.67,29.367,'glass',fc,gl0);B(11.88,5.17,28.3,11.892,5.67,29.36,'glass',fc,gl0);B(8.56,5.67,29.34,11.91,5.7,29.38,'dark',fc);B(11.865,5.67,28.3,11.905,5.7,29.34,'dark',fc);plan(1,8.53,29.3,12.4,29.42);plan(1,11.83,28.26,11.95,29.3);
B(8.7,8.15,28.28,14.5,8.17,28.3,'led',fc,gl0);for(const x of[12.3,13.4,14.3])spot(x,8.08,28.95,fc,5);for(const x of[9.4,10.4,11.4])spot(x,8.08,28.95,fc,2);
B(7.93,9,28.26,15.16,9.39,28.42,'wall',fc);B(14.55,0,28.26,15.16,9.13,28.5,FR,fc);
B(6.0,TOP-.015,26.5,13.7,TOP,26.53,'led',fc,gl0);B(8.62,5.0,28.3,11.8,5.012,28.32,'led',fc,gl0);
// up-lights at the foot of the walls
for(const[x,z,nx,nz]of[[5.38,24.3,1,0],[5.38,27.2,1,0],[19.36,27.4,-1,0],[7.95,29.0,0,-1],[14.86,28.9,0,-1],[15.5,29.35,0,-1],[20.05,17.2,-1,0],[4.8,17.2,1,0],[20.05,20.2,-1,0],[21.0,22.6,-1,0]]){const y=YD;B(x-.05,y,z-.05,x+.05,y+.1,z+.05,'dark',fc,{den:2});B(x-.035,y+.1,z-.035,x+.035,y+.104,z+.035,'lamp',fc,gl0);lights.push({p:[x,y+.16,z],n:[nx*.3,.95,nz*.3],i:11,c:.45})}
for(let z=3;z<41;z+=4.75)for(const s of[0,1]){if(s&&z>28)continue;const x=s?xE(z)-.13:xW(z)+.13,q=s?-1:1;if(!s&&z>24&&z<37||s&&z>11&&z<26.4){B(x-.03,1.9,z-.05,x+.03,2.05,z+.05,'dark',site,{den:2});lights.push({p:[x+q*.09,1.86,z],n:[q*.2,-.98,0],i:5,c:.5});continue}B(x-.04,YD,z-.05,x+.04,YD+.1,z+.05,'dark',site,{den:2});lights.push({p:[x+q*.12,YD+.16,z],n:[-q*.35,.93,0],i:7,c:.5})}
// lines of light high on the side faces, washing the stone below
for(const s of[0,1]){const X=x=>s?x:MX-x,q=s?1:-1,o={cast:false,nolm:1},line=(x,y,a,b,i=3)=>{B(X(x),y,a,X(x+.03),y+.03,b,'led',fc,o);const n=Math.max(1,Math.round((b-a)/1.5));for(let k=0;k<n;k++)lights.push({p:[X(x+.16),y-.04,a+(b-a)*(k+.5)/n],n:[-q*.2,-.98,0],i,c:.2})};
 line(21.24,8.1,16.15,22.1);line(18.68,8.6,s?24.9:22.6,28.1);line(20.96,8.6,8.5,13.4,2.5);line(19.66,F3-.35,15.4,16,1)}
for(const x of[9.6,10.6,13.4])lights.push({p:[x,8.1,29.2],n:[0,-1,.1],i:4,c:.2});B(6.2,F3+2.9,25.16,12.4,F3+2.93,25.19,'led','roof',gl0);for(const x of[7.5,9.5,11.5])lights.push({p:[x,F3+2.85,25.35],n:[0,-1,0],i:2.5,c:.2});
// corner canopy over the pierced screens
const CP=[[15.16,28.26],[15.16,29.12],[19.98,30.06],[19.2,23.7],[18.52,23.7],[18.52,28.26]],ins=(a,b,c)=>[[15.16+a,28.26],[15.16+a,29.12-b],[19.98-c,30.06-b-a*.1],[19.2-c,23.7+a],[18.52,23.7+a],[18.52,28.26]];
const crown=(p,y0,y1,m)=>{prism('y',[p[0],p[1],p[2],p[5]],y0,y1,m,fc,{den:6});prism('y',[p[5],p[2],p[3],p[4]],y0,y1,m,fc,{den:6})};
crown(CP,9.13,9.39,FR);crown(ins(.25,.3,.35),8.81,9.13,'wall');crown(ins(.1,.12,.12),8.64,8.81,'fin');crown(ins(.02,.05,.05),8.15,8.64,FR);
B(15.16,0,28.26,15.96,8.15,29.05,FR,fc,{solid:true});B(18.52,0,23.85,19.14,8.15,24.76,FR,fc,{solid:true});
B(15.96,0,28.26,19.14,.72,29,'stone',fc,{solid:true});B(18.52,0,24.76,19.14,.72,28.26,'stone',fc,{solid:true});B(17.75,.72,28.26,18.64,8.15,28.34,'wall',fc);B(18.52,.72,26.05,18.6,8.15,28.34,'wall',fc);
hang(screen([[0,1.6],[2.85,0],[2.85,3.79],[0,3.79]]),15.97,4.36,28.72,0,[17.4,5.6,29.4],fc);hang(screen([[0,0],[2.9,2],[2.9,3.79],[0,3.79]]),18.84,4.36,28.72,Math.PI/2,[19.5,5.6,27.3],fc);
proxy([[15.97,5.96,28.72],[18.82,4.36,28.72],[18.82,8.15,28.72],[15.97,8.15,28.72]],fc);proxy([[18.84,4.36,28.72],[18.84,6.36,25.82],[18.84,8.15,25.82],[18.84,8.15,28.72]],fc);
B(18.79,4.33,28.67,18.89,8.15,28.77,'fin',fc);for(const[x,z]of[[16.8,28.6],[17.9,28.6]])lights.push({p:[x,.95,z],n:[0,1,0],i:4,c:.2});lights.push({p:[18.9,.95,27],n:[0,1,0],i:4,c:.2});
// roof edge
const par=(x0,z0,x1,z1,y=8.65)=>{B(x0,F3-.2,z0,x1,y,z1,'wall','roof',{solid:true});S(x0,F3,z0,x1,F3+1.2,z1);B(x0-.02,y,z0-.02,x1+.02,y+.04,z1+.02,'stone','roof',{den:4});plan(2,x0,z0,x1,z1)};
par(5.12,9.83,18.77,9.98);par(5.12,9.98,5.27,19.42);par(18.62,9.98,18.77,19.42);par(4.18,19.27,5.12,19.42);par(18.77,19.27,20.68,19.42);par(4.18,19.42,4.33,21.77);par(20.53,19.42,20.68,21.77);par(4.33,21.62,6.18,21.77);par(18.52,21.62,20.53,21.77);par(18.37,21.77,18.52,28.11,9.13);par(6.18,28.11,18.52,28.26,9.39);par(6.18,25.1,6.33,28.11,8.9);
// stairhead
{const H=(ax,c,a,b,ops)=>wall(ax,c,a,b,F3,TOP,t15,ops,'wall','roof');H('x',21.7,6.18,12.52);H('x',25.08,6.18,12.52);H('z',6.255,21.77,25.0,[{a:22.8,b:23.9,s:1,h:2.7,k:'w',n:1}]);H('z',12.45,21.77,25.0,[{a:23.58,b:24.78,s:0,h:2.4,k:'d',side:-1,leaf:2}]);
 B(6.25,TOP-.02,21.7,12.52,TOP,25.1,'ceil','roof',{no:'t',den:7});for(const x of[8,10,11.6])spot(x,TOP-.02,24.4,'roof',3)}
for(const[x,z]of[[8,14],[15.5,13],[8,18.5],[16.5,18.5],[15,25]])lights.push({p:[x,F3+2.2,z],n:null,i:1.8,c:0});
// wall lamps
for(const[x,z,nx]of[[20.75,20.9,1],[MX-20.75,20.9,-1],[19.8,8.3,1],[MX-19.8,8.3,-1]]){B(x-.05,2.6,z-.05,x+.05,2.86,z+.05,'dark',fc,{den:3});lights.push({p:[x+nx*.1,2.92,z],n:[.12*nx,1,0],i:3.4,c:.75},{p:[x+nx*.1,2.54,z],n:[.12*nx,-1,0],i:3.4,c:.75})}

/* ---------- annex: covered parking, stairs, guest room ---------- */
const ax='annex',AW=(d,c,a,b,ops,y0=0,y1=F2,l=0)=>wall(d,c,a,b,y0,y1,t15,ops,'wall',ax,l);
AW('x',37.57,.32,5.42,[{a:.42,b:1.17,s:.2,h:2.4,k:'o'}]);AW('z',1.345,38.54,42.5);AW('x',42.57,1.27,5.42);AW('z',5.345,37.64,38.0);AW('z',5.345,42.14,42.5);AW('z',1.345,42.64,43.64,[],0,2.25);AW('z',4.345,42.64,43.64,[{a:42.72,b:43.56,s:F1,h:F1+2.1,k:'d',side:-1}],0,3.5);
B(1.42,.2,37.64,5.42,.6,42.5,'stone',ax,{floor:true});prism('z',[[5.42,.2],[6.35,.2],[5.42,.6]],37.9,42.2,'stone',ax);for(let i=0;i<8;i++)floors.push({x0:5.42+i*.116,x1:5.54+i*.116,z0:37.9,z1:42.2,y:.57-i*.05});
B(1.42,.2,42.64,4.42,F1,43.64,'marblefloor',ax,{floor:true});for(let i=0;i<3;i++)B(4.42+.3*i,.2,42.64,4.72+.3*i,F1-.175*(i+1),43.64,'stone',ax,{floor:true});
// stairs from the yard: 24 risers with three landings, over the small toilet
{const r=(F2-YD)/24,y=i=>YD+r*i,x0=.24,x1=1.27,z0=42.64,z1=43.64;const td=(a,b,c,d,i)=>tread(a,b,c,d,y(i),r,ax,'stone');
 for(let i=1;i<=6;i++)td(x0,38.55+.277*(i-1)-.02,x1,38.55+.277*i,i);td(x0,40.19,x1,41.37,7);for(let i=1;i<=4;i++)td(x0,41.37+.29*(i-1)-.02,x1,41.37+.29*i,7+i);td(x0-.08,42.51,x1+.02,z1,12);
 for(let i=1;i<=4;i++)td(x1+.277*(i-1),z0,x1+.277*i+.02,z1,12+i);td(2.38,z0,3.4,z1,17);for(let i=1;i<=6;i++)td(3.38+.275*(i-1),z0,3.38+.275*i+.02,z1,17+i);
 B(1.2,YD,38.5,1.27,YD+.01,38.6,'stone',ax)}
slab(1.27,37.5,5.42,42.64,C1,F2,wood,ax,'ceil');slab(5.03,42.64,5.42,43.64,C1,F2,'terrace',ax);
// upper walls; the west one stands on the slanting plot wall
frame([PLOT[0][0]-1.49*37.5/43.72,37.5],PLOT[4],L=>{wall('x',0,0,L+.08,WH,9.12,.15,[],'wall',ax,[1])});
AW('x',37.57,.2,5.42,[{a:.5,b:1.15,s:1.2,h:2.7,k:'w',n:1}],F2,9.12,1);AW('z',1.345,37.64,42.5,[],F2,C2,1);AW('x',42.57,1.27,5.42,[],F2,C2,1);
AW('z',5.345,37.64,42.5,[{a:38.23,b:39.83,s:.49,h:2.79,k:'w'},{a:41.25,b:42.25,s:0,h:2.2,k:'d',side:-1,hinge:1}],F2,9.12,1);AW('x',43.72,-.02,5.42,[{a:.65,b:1.45,s:.3,h:3.3,k:'w',n:1,tr:.6}],WH,9.12,1);
B(5.27,C2-.3,42.5,5.42,9.12,43.8,'wall',ax);slab(.1,37.6,5.35,43.7,C2,F3,'rooftile',ax,'ceil',false);B(5.27,F3,37.5,5.42,9.12,43.8,'wall',ax,{no:'e'});
// frames and fins
B(5.42,8.47,37.5,5.73,9.12,44.1,FR,ax);B(5.42,4.1,37.5,5.73,8.47,38.12,FR,ax);B(5.42,4.1,38.12,5.73,4.68,40,FR,ax);B(1.5,8.47,43.8,5.42,9.12,44.1,FR,ax);B(1.5,4.09,43.8,2.07,8.47,44.1,FR,ax);B(2.07,4.09,43.8,3.1,4.42,44.1,FR,ax);
for(let i=0;i<9;i++)B(-.05+i*.173,4.09,44.0,.03+i*.173,8.8,44.09,'fin',ax,{den:4});B(-.09,8.8,43.8,1.5,8.96,44.38,FR,ax);
// wrap-round balcony
slab(5.42,40,6.95,45.2,4.2,F2,'terrace',ax,'ceil',true,FR);slab(3.1,43.8,5.42,45.2,4.2,F2,'terrace',ax,'ceil',true,FR);
prism('x',[[45.2,F2],[44.88,5.02],[44.76,5.02],[44.76,F2]],3.43,6.63,FR,ax);prism('z',[[6.95,F2],[6.63,5.02],[6.51,5.02],[6.51,F2]],40.54,44.76,FR,ax);
Q(V(6.63,5.02,44.88),V(6.63,F2,45.2),V(6.95,F2,45.2),V(6.95,F2,45.2),FR,ax);Q(V(6.63,5.02,44.88),V(6.95,F2,45.2),V(6.95,F2,44.76),V(6.63,5.02,44.76),FR,ax);
B(5.42,F2,40,6.95,7.72,40.54,FR,ax,{solid:true});B(3.1,F2,43.8,3.43,7.72,45.2,FR,ax,{solid:true});
B(5.42,7.72,40,6.95,8.1,45.2,FR,ax);B(3.1,7.72,43.8,5.42,8.1,45.2,FR,ax);prism('x',[[45.2,7.72],[44.88,7.1],[44.3,7.1],[43.8,7.1],[43.8,7.72]],3.43,6.63,FR,ax);prism('z',[[6.95,7.72],[6.63,7.1],[5.42,7.1],[5.42,7.72]],40.54,43.8,FR,ax);Q(V(6.63,7.1,44.88),V(6.63,7.1,43.8),V(6.95,7.72,43.8),V(6.95,7.72,45.2),FR,ax);Q(V(6.63,7.1,44.88),V(6.95,7.72,45.2),V(6.63,7.72,45.2),V(6.63,7.72,45.2),FR,ax);
S(3.1,F2,44.74,6.95,F2+1.3,45.2);S(6.49,F2,40,6.95,F2+1.3,45.2);B(3.45,5.02,44.81,6.6,5.73,44.822,'glass',ax,gl0);B(6.565,5.02,40.56,6.577,5.73,44.8,'glass',ax,gl0);B(3.45,5.73,44.795,6.6,5.76,44.835,'dark',ax);B(6.55,5.73,40.56,6.59,5.76,44.8,'dark',ax);
plan(1,3.1,44.76,6.63,44.88);plan(1,6.51,40.54,6.63,44.76);plan(1,5.42,40,6.63,40.54);plan(1,3.1,43.8,3.43,44.88);
for(const[x,z]of[[6,41.6],[6,43.4],[4.6,44.3]])spot(x,7.095,z,ax,2.4);for(const[x,z]of[[2.4,39],[4.2,39],[2.4,41],[4.2,41]]){spot(x,C1,z,ax,2);spot(x,C2,z,ax)}spot(2.9,2.88,43.1,ax,1);lights.push({p:[.75,3.8,39.2],n:null,i:1,c:0},{p:[.75,7.2,42.8],n:null,i:1,c:0});

/* ---------- ceilings: cove light and downlights ---------- */
function cove(x0,z0,x1,z1,C,grp,w=.5){const y=C-.24,o={den:7};B(x0,y,z0,x1,C,z0+w,'ceil',grp,o);B(x0,y,z1-w,x1,C,z1,'ceil',grp,o);B(x0,y,z0+w,x0+w,C,z1-w,'ceil',grp,o);B(x1-w,y,z0+w,x1,C,z1-w,'ceil',grp,o);
 const a=.012,g={cast:false,nolm:1},yl=C-.09;B(x0+w,yl,z0+w,x1-w,yl+.02,z0+w+a,'led',grp,g);B(x0+w,yl,z1-w-a,x1-w,yl+.02,z1-w,'led',grp,g);B(x0+w,yl,z0+w,x0+w+a,yl+.02,z1-w,'led',grp,g);B(x1-w-a,yl,z0+w,x1-w,yl+.02,z1-w,'led',grp,g);
 const L=(p,n)=>lights.push({p,n,i:.42,c:0});for(let x=x0+w+.3;x<x1-w;x+=.6){L([x,yl,z0+w+.06],[0,.75,.65]);L([x,yl,z1-w-.06],[0,.75,-.65])}for(let z=z0+w+.3;z<z1-w;z+=.6){L([x0+w+.06,yl,z],[.65,.75,0]);L([x1-w-.06,yl,z],[-.65,.75,0])}
 const h=w/2;for(let x=x0+.9;x<x1-.5;x+=1.5){spot(x,y,z0+h,grp);spot(x,y,z1-h,grp)}for(let z=z0+1.7;z<z1-1.2;z+=1.5){spot(x0+h,y,z,grp);spot(x1-h,y,z,grp)}}
function spot(x,y,z,grp,i=1.5){B(x-.045,y-.008,z-.045,x+.045,y+.002,z+.045,'lamp',grp,{cast:false,nolm:1});lights.push({p:[x,y-.03,z],n:[0,-1,0],i,c:.45})}

// recessed lights room by room
const grid=(r,C,grp,i=1.5,sp=1.7)=>{const w=r[2]-r[0],d=r[3]-r[1],nx=Math.max(1,Math.round(w/sp)),nz=Math.max(1,Math.round(d/sp));for(let a=0;a<nx;a++)for(let b=0;b<nz;b++)spot(r[0]+w*(a+.5)/nx,C,r[1]+d*(b+.5)/nz,grp,i)};
const COVE={'salon-femmes-o':1,'salon-femmes-e':1,'suite-o':1,'suite-e':1,'suite-etage':1,'salon-etage':1};
for(const r of ROOMS){if(r.out||r.l>1||r.id==='wc-cour'||r.id==='chambre-annexe'||r.id==='palier')continue;const C=r.y===.35?3.6:r.l?C2:C1,g=r.l?'roof':r.y===.35?'L1':'L2';
 if(r.id==='salon-hommes'){cove(12.6,21.77,18.37,28.11,C2,'roof',.55);grid([8.6,22,12.3,28],C1,'L2');for(const[x,z]of[[14,23.6],[17,23.6],[14,26.6],[17,26.6]])lights.push({p:[x,C2-.3,z],n:[0,-1,0],i:7,c:.35});continue}
 COVE[r.id]?cove(...r.r,C,g,r.l?.4:.5):grid(r.r,C,g,/cuisine|dressing/.test(r.id)?3.4:1.5)}
grid([9.6,21.9,12.3,25],C2,'roof');for(const r of[[5.2,8.7,7.2,15.2],[17.66,8.7,19.66,15.2]])grid(r,C1,'L2',1.6,2);

/* ---------- furniture ---------- */
const ni=g=>g.index?g.toNonIndexed():g;
const box=(w,h,d,x,y,z,r=.04,seg=2)=>{const g=new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2.01,h/2.01,d/2.01));g.translate(x,y+h/2,z);return g};
const puff=(w,h,d,x,y,z,amt=.05)=>{const g=new RoundedBoxGeometry(w,h,d,3,Math.min(h/2.02,.07));const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/(w/2),v=p.getZ(i)/(d/2);p.setY(i,p.getY(i)+(p.getY(i)>0?1:0)*amt*(1-u*u)*(1-v*v))}g.computeVertexNormals();g.translate(x,y+h/2,z);return g};
const pillow=(w,h,t)=>{const n=12,a=[],idx=[];for(const sd of[1,-1])for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n*2-1,v=j/n*2-1,k=Math.pow((1-u**4)*(1-v**4),.55),pin=1-.06*(1-Math.abs(u*v));a.push(u*w/2*pin,v*h/2*pin,sd*k*t/2)}
 const N=(n+1)*(n+1);for(let s2=0;s2<2;s2++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=s2*N+j*(n+1)+i,b=q+1,c=q+n+1,d=c+1;s2?idx.push(q,c,b,b,c,d):idx.push(q,b,c,b,d,c)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(a.length/3*2),2));g.setIndex(idx);g.computeVertexNormals();return g};
const wuv=g=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i+=3){const a=Math.abs(n.getX(i)+n.getX(i+1)+n.getX(i+2)),b=Math.abs(n.getY(i)+n.getY(i+1)+n.getY(i+2)),c=Math.abs(n.getZ(i)+n.getZ(i+1)+n.getZ(i+2));
 for(let k=i;k<i+3;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k);if(a>b&&a>c)uv[k*2]=z,uv[k*2+1]=y;else if(b>c)uv[k*2]=x,uv[k*2+1]=z;else uv[k*2]=x,uv[k*2+1]=y}}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g};
// put a set of {mat: [geometries]} at x,y,z turned by quarter turns r (front faces +z when r = 0, then east, north, west)
function put(parts,x,y,z,r,grp,solid){const m=new THREE.Matrix4().makeRotationY(r*Math.PI/2).setPosition(x,y,z);let top=.5;for(const k in parts)M(wuv(mergeGeometries(parts[k].map(ni))),k,grp,{m,at:[x+Math.sin(r*Math.PI/2)*.3,y+.6,z+Math.cos(r*Math.PI/2)*.3],furn:1});
 if(solid){const[w,d,h=.8]=solid,odd=r&1;const a=(odd?d:w)/2,b=(odd?w:d)/2;S(x-a,y,z-b,x+a,y+h,z+b)}}
function sofa(L,n,x,y,z,r,grp,mat='linen',cush='linenD'){const D=.92,g={},add=(m,o)=>(g[m]||=[]).push(o);add(mat,box(L,.24,D-.06,0,.13,0,.03));
 const a=.16;for(const q of[-1,1])add(mat,box(a,.46,D,q*(L/2-a/2),.13,0,.05));add(mat,box(L-2*a,.5,.18,0,.28,-D/2+.11,.06));
 const w=(L-2*a)/n;for(let i=0;i<n;i++){const cx=-L/2+a+w*(i+.5);add(mat,puff(w-.012,.17,D-.24,cx,.355,.1,.035));const b=puff(w-.02,.16,.42,0,0,0,.05);b.rotateX(Math.PI/2-.2);b.translate(cx,.72,-D/2+.3);add(mat,b)}
 for(const q of[-1,1]){const p=pillow(.46,.46,.17);p.rotateX(-.3);p.rotateY(q*-.35);p.translate(q*(L/2-a-.27),.75,-.02);add(cush,p)}
 for(const q of[-1,1])for(const k of[-1,1])add('dark',box(.04,.13,.04,q*(L/2-.1),0,k*(D/2-.1),.005,1));put(g,x,y,z,r,grp,[L,D])}
function bed(w,len,x,y,z,r,grp,tone='linenD',head=1.05){const g={},add=(m,o)=>(g[m]||=[]).push(o);add('oakfurn',box(w+.06,.2,len+.04,0,.1,0,.02));add('linenW',box(w,.24,len,0,.3,0,.07,4));add('linenG',box(w+.12,head,.09,0,.05,-len/2-.05,.04));
 const d=puff(w+.12,.13,len*.66,0,.46,len*.18,.05);{const p=d.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i);p.setY(i,p.getY(i)+(.012*Math.sin(X*9+Z*4)+.008*Math.sin(Z*17-X*5)))}d.computeVertexNormals()}add('linenW',d);
 add(tone,puff(w+.14,.05,len*.2,0,.575,len*.33,.03));const n=w>1.3?2:1;for(let i=0;i<n;i++){const p=pillow(w/n-.12,.46,.19);p.rotateX(-Math.PI/2+.42);p.translate(n>1?(i-.5)*w/2:0,.66,-len/2+.27);add('linenW',p);if(n>1){const q=pillow(.42,.42,.16);q.rotateX(-.55);q.translate((i-.5)*w/2,.75,-len/2+.5);add(tone,q)}}
 put(g,x,y,z,r,grp,[w,len,.6])}
const rug=(x,y,z,w,d,grp,mat='rug')=>B(x-w/2,y,z-d/2,x+w/2,y+.012,z+d/2,mat,grp,{den:9,no:'b'});
function majlis(L,x,y,z,r,grp){const g={},add=(m,o)=>(g[m]||=[]).push(o),n=Math.round(L/.8),w=L/n;for(let i=0;i<n;i++){const c=-L/2+w*(i+.5);add('kilim',puff(w-.01,.2,.78,c,0,.06,.02));const p=puff(w-.03,.17,.42,0,0,0,.04);p.rotateX(Math.PI/2-.16);p.translate(c,.38,-.3);add('kilim',p)}put(g,x,y,z,r,grp,[L,.85,.6])}
function chairs(cx,y,cz,R,n,grp){for(let i=0;i<n;i++){const a=i/n*6.283,g={oakfurn:[],linen:[]};g.linen.push(puff(.46,.06,.44,0,.43,0,.015));const b=box(.44,.34,.035,0,.58,-.21,.015);b.rotateX(-.08);g.oakfurn.push(b);for(const p of[-1,1]){g.oakfurn.push(box(.035,.9,.035,p*.2,0,-.2,.008,1),box(.035,.43,.035,p*.2,0,.18,.008,1),box(.03,.05,.36,p*.2,.38,0,.008,1))}
 const m=new THREE.Matrix4().makeRotationY(a+Math.PI).setPosition(cx+Math.sin(a)*R,y,cz+Math.cos(a)*R);for(const k in g)M(wuv(mergeGeometries(g[k].map(ni))),k,grp,{m,at:[cx+Math.sin(a)*R,y+.6,cz+Math.cos(a)*R],furn:1})}S(cx-R,y,cz-R,cx+R,y+.75,cz+R)}
const counter=(x0,z0,x1,z1,y,front,grp,h=.88)=>{const o={den:7};B(x0,y+.08,z0,x1,y+h-.04,z1,'oakfurn',grp,{...o,solid:true});B(x0-.01,y+h-.04,z0-.01,x1+.01,y+h,z1+.01,'marbleW',grp,o);const horiz=x1-x0>z1-z0,L=horiz?x1-x0:z1-z0,n=Math.max(1,Math.round(L/.6));for(let i=1;i<n;i++){const t=i/n;if(horiz){const z=front>0?z1:z0;B(x0+L*t-.003,y+.09,z-.003,x0+L*t+.003,y+h-.05,z+.003,'dark',grp,{den:1})}else{const x=front>0?x1:x0;B(x-.003,y+.09,z0+L*t-.003,x+.003,y+h-.05,z0+L*t+.003,'dark',grp,{den:1})}}};
const cabinet=(x0,z0,x1,z1,y,h,grp,mat='oakfurn')=>{B(x0,y,z0,x1,y+h,z1,mat,grp,{solid:true});const horiz=x1-x0>z1-z0,L=horiz?x1-x0:z1-z0,n=Math.round(L/.55);for(let i=1;i<n;i++){const t=i/n;for(const s2 of[0,1])if(horiz)B(x0+L*t-.004,y+.04,(s2?z1:z0)-.002,x0+L*t+.004,y+h-.04,(s2?z1:z0)+.002,'dark',grp,{den:1});else B((s2?x1:x0)-.002,y+.04,z0+L*t-.004,(s2?x1:x0)+.002,y+h-.04,z0+L*t+.004,'dark',grp,{den:1})}};
function wc(x,y,z,r,grp){const g={ceramic:[box(.37,.36,.5,0,.05,.06,.12,5),box(.38,.05,.5,0,.41,.06,.024,4),box(.4,.42,.18,0,.42,-.24,.03,3)]};put(g,x,y,z,r,grp,[.4,.65,.8])}
function basin(x0,z0,x1,z1,y,side,grp){// vanity against a wall; side n|s|e|w = the wall behind it
 counter(x0,z0,x1,z1,y,side==='n'||side==='w'?1:-1,grp,.84);const cx=(x0+x1)/2,cz=(z0+z1)/2;M(wuv(box(.46,.13,.34,cx,y+.84,cz,.06,4)),'ceramic',grp,{at:[cx,y+1.1,cz],furn:1});
 const w=Math.min(1.1,Math.max(x1-x0,z1-z0)-.1)/2;if(side==='n')B(cx-w,y+1.1,z0-.0,cx+w,y+2,z0+.02,'mirror',grp);if(side==='s')B(cx-w,y+1.1,z1-.02,cx+w,y+2,z1,'mirror',grp);if(side==='w')B(x0,y+1.1,cz-w,x0+.02,y+2,cz+w,'mirror',grp);if(side==='e')B(x1-.02,y+1.1,cz-w,x1,y+2,cz+w,'mirror',grp);
 B(cx-.012,y+.84,side==='n'?z0+.05:side==='s'?z1-.08:cz-.012,cx+.012,y+1.1,side==='n'?z0+.075:side==='s'?z1-.055:cz+.012,'brass',grp,{den:2})}
const shower=(x0,z0,x1,z1,y,grp,ax,c)=>{B(x0,y,z0,x1,y+.02,z1,'stone',grp);if(ax==='x')B(x0,y+.02,c-.005,x1,y+2.1,c+.005,'glass',grp,{cast:false,nolm:1});else B(c-.005,y+.02,z0,c+.005,y+2.1,z1,'glass',grp,{cast:false,nolm:1})};
function curtain(ax,c,a,b,y0,y1,grp){const H=y1-y0;for(const[m,w]of[[a+.02,.42],[b-.02,.42]]){const g=new THREE.PlaneGeometry(w,H,56,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),t=.5-p.getY(i)/H;p.setZ(i,Math.sin(x*48+Math.sin(x*13)*.8)*(.026+.012*t))}g.computeVertexNormals();if(ax==='z')g.rotateY(Math.PI/2);g.translate(ax==='x'?m:c,(y0+y1)/2,ax==='x'?c:m);M(wuv(g),'drape',grp,{at:[ax==='x'?m:c,(y0+y1)/2,ax==='x'?c:m],furn:1,thin:1})}
 if(ax==='x')B(a-.3,y1,c-.012,b+.3,y1+.024,c+.012,'dark',grp,{den:2});else B(c-.012,y1,a-.3,c+.012,y1+.024,b+.3,'dark',grp,{den:2})}
const pic=(ax,c,m,y,w,h,dir,grp,mat)=>{if(ax==='x'){B(m-w/2-.025,y-.025,c,m+w/2+.025,y+h+.025,c+dir*.03,'dark',grp,{den:5});B(m-w/2,y,c+dir*.03,m+w/2,y+h,c+dir*.033,mat,grp)}else{B(c,y-.025,m-w/2-.025,c+dir*.03,y+h+.025,m+w/2+.025,'dark',grp,{den:5});B(c+dir*.03,y,m-w/2,c+dir*.033,y+h,m+w/2,mat,grp)}};
const plant=(n,x,y,z,s,grp,ry=0)=>P(n,x,y,z,ry,s,grp,{plant:1});

/* ---------- rooms ---------- */
const chair=(x,y,z,a,grp)=>{const g={oakfurn:[],linen:[]};g.linen.push(puff(.46,.06,.44,0,.43,0,.015));const b=box(.44,.34,.035,0,.58,-.21,.015);b.rotateX(-.08);g.oakfurn.push(b);for(const p of[-1,1])g.oakfurn.push(box(.035,.9,.035,p*.2,0,-.2,.008,1),box(.035,.43,.035,p*.2,0,.18,.008,1),box(.03,.05,.36,p*.2,.38,0,.008,1));
 const m=new THREE.Matrix4().makeRotationY(a).setPosition(x,y,z);for(const k in g)M(wuv(mergeGeometries(g[k].map(ni))),k,grp,{m,at:[x,y+.6,z],furn:1});S(x-.2,y,z-.2,x+.2,y+.8,z+.2)};
const PI=Math.PI,tv=(ax2,c,m,y,dir,grp,w=1.7)=>{// low unit and screen on a wall
 if(ax2==='x'){cabinet(m-w*.75,Math.min(c,c+dir*.42),m+w*.75,Math.max(c,c+dir*.42),y,.45,grp);B(m-w/2,y+.85,c,m+w/2,y+.85+w*.56,c+dir*.05,'screenoff',grp)}else{cabinet(Math.min(c,c+dir*.42),m-w*.75,Math.max(c,c+dir*.42),m+w*.75,y,.45,grp);B(c,y+.85,m-w/2,c+dir*.05,y+.85+w*.56,m+w/2,'screenoff',grp)}};
const tub=(x,y,z,r,grp)=>{const g={ceramic:[]},o=new THREE.SphereGeometry(1,28,14,0,PI*2,PI/2,PI/2),i=o.clone();o.scale(.82,.56,.37);o.translate(0,.58,0);i.scale(.76,.44,.31);i.index.array.reverse();i.computeVertexNormals();i.translate(0,.58,0);const t=new THREE.RingGeometry(.9,1.02,36,1);t.rotateX(-PI/2);t.scale(.82,1,.37);t.translate(0,.581,0);g.ceramic.push(o,i,t);put(g,x,y,z,r,grp,[1.64,.74,.6])};

/* the two flats: same furniture, mirrored */
for(const m of[0,1]){const X=x=>m?MX-x:x,R=r=>m&&(r&1)?4-r:r,A=a=>m?-a:a,bx=(a,b)=>m?[MX-b,MX-a]:[a,b],G='L1',tone=m?['linenG','linenW']:['linen','linenR'];
 // women's salon: seats on three sides, screen on the south wall
 sofa(1.5,2,X(8.62),F1,9.02,0,G,...tone);sofa(1.5,2,X(10.22),F1,9.02,0,G,...tone);sofa(1.5,2,X(11.86),F1,10.35,R(3),G,...tone);sofa(1.5,2,X(11.86),F1,11.95,R(3),G,...tone);sofa(1.4,2,X(7.93),F1,11.15,R(1),G,...tone);
 rug(X(9.85),F1,11.2,2.7,3.2,G);P('coffee',X(9.85),F1+.012,11.2,0,1.05,G,{solid:[.35,.65,.45]});P('pendant',X(9.85),C1,11.2,0,1.7,'L2',{hang:1});tv('x',15.315,X(9.4),F1,-1,G,1.6);plant('plantpot',X(11.9),F1,9.0,1.35,G,1);P('side',X(11.98),F1,13.1,0,.95,G);
 for(const[a,b]of[[9.24,10.54],[11.79,13.09]])curtain('z',X(7.52),a-.1,b+.1,F1+.02,C1-.26,G);pic('z',X(12.35),14.2,F1+1.2,1,1.3,m?1:-1,G,'art2');
 // parents' room, dressing, bathroom
 bed(1.7,2.05,X(6.45),F1,16.6,0,G,m?'linenG':'linenR',1.15);P('side',X(5.45),F1,15.72,0,.85,G);P('side',X(7.5),F1,15.72,0,.85,G);rug(X(6.6),F1,17.5,2.6,1.5,G,'rugplain');sofa(1.4,2,X(9.4),F1,15.95,0,G,'linenG','linenW');sofa(1.3,2,X(10.46),F1,17.1,R(3),G,'linenG','linenW');P('roundtable',X(9.1),F1,17.15,0,.85,G,{solid:[.4,.4,.45]});curtain('z',X(5.4),16.8,18.7,F1+.02,C1-.26,G);
 cabinet(...[bx(7.33,10.4)].flatMap(([a,b])=>[a,21.05,b,21.62]),F1,2.45,G);cabinet(...[bx(10.4,10.95)].flatMap(([a,b])=>[a,19.45,b,21.62]),F1,2.45,G);
 tub(X(4.78),F1,20.35,1,G);wc(X(5.55),F1,21.27,2,G);{const[a,b]=bx(6.1,7);basin(a,21.2,b,21.62,F1,'s',G)}
 // bedroom
 bed(.98,2,X(8.72),F1,5.75,0,G,m?'linenG':'linenD');bed(.98,2,X(11.6),F1,5.75,0,G,m?'linenG':'linenD');P('side',X(9.6),F1,4.8,0,.8,G);rug(X(10.15),F1,6.5,1.3,1.9,G,'rugplain');curtain('x',4.65,X(9.13)-.95,X(9.13)+.95,F1+.02,C1-.26,G);{const[a,b]=bx(9.6,12.2);cabinet(a,7.85,b,8.4,F1,2.4,G)}
 // kitchen, corridor
 {const[a,b]=bx(5.14,7.9),[c,d]=bx(5.14,5.74);counter(a,4.58,b,5.16,F1,1,G);counter(c,5.18,d,6.9,F1,m?-1:1,G);cabinet(a,4.575,b,4.92,F1+1.5,.75,G);B(X(6.6)-.3,F1+.88,4.66,X(6.6)+.3,F1+.885,5.08,'screenoff',G);const[e,f]=bx(7.25,7.92);cabinet(e,4.95,f,5.62,F1,1.95,G,'ceramic')}
 pic('z',X(12.35),18.6,F1+1.25,1.2,.9,m?1:-1,G,m?'art1':'art3');P('console',X(11.75),F1,15.62+.0,0,.01,G);
 // back rooms
 {const[a,b]=bx(5.95,8.8);counter(a,.09,b,.66,F0,1,G);cabinet(a,.085,b,.42,F0+1.5,.7,G);const[c,d]=bx(9.05,10.9);cabinet(c,.09,d,.55,F0,2.2,G)}
 wc(X(11.75),F0,.42,0,G);{const[a,b]=bx(11.12,12.34);counter(a,3.9,b,4.4,YD,-1,G);for(const q of[11.42,12.03])M(wuv(box(.44,.12,.36,X(q),YD+.86,4.12,.05,4)),'ceramic',G,{at:[X(q),1.5,4.0],furn:1})}
 // verandas
 P('armchair',X(5.75),F1,12.2,A(1.57),1,G,{solid:[.35,.35,.8]});P('armchair',X(5.75),F1,13.4,A(1.57),1,G,{solid:[.35,.35,.8]});plant('plantpot',X(6.95),F1,8.9,1.35,G,2);plant('plantpot',X(5.45),F1,15.0,1.3,G,.5)}
/* men's salon and dining */
sofa(1.42,2,17.86,F1,24.0,3,'L1');sofa(1.42,2,17.86,F1,25.5,3,'L1');sofa(1.42,2,15.2,F1,27.62,2,'L1');sofa(1.42,2,16.7,F1,27.62,2,'L1');sofa(1.42,2,17.86,F1,27.05,3,'L1');
rug(15.55,F1,25.1,3.4,2.5,'L1');P('coffee',15.55,F1+.012,25.15,PI/2,1.15,'L1',{solid:[.7,.38,.45]});P('armchair',13.9,F1+.012,24.6,1.3,1,'L1',{solid:[.35,.35,.8]});P('armchair',13.9,F1+.012,25.7,1.8,1,'L1',{solid:[.35,.35,.8]});
tv('x',21.775,16.2,F1,1,'L1',2.1);plant('plantpot',17.95,F1,22.25,1.15,'L1',1);plant('plantpot',12.2,F1,27.75,1.45,'L1',2);P('side',18,F1,23.0,0,.9,'L1');
for(const[dx,dz,h,s]of[[0,0,2.0,2.6],[.75,.45,2.7,2.1],[-.7,.5,1.55,2.1],[.5,-.65,1.15,1.9],[-.5,-.55,2.45,1.9]]){const x=15.5+dx,z=25+dz;P('pendant',x,C2-h+1.17*0,z,0,s,'roof',{hang:1});B(x-.006,C2-h,z-.006,x+.006,C2,z+.006,'dark','roof',{den:1})}
{const x=10.45,z=24.5,g={oakfurn:[box(1,.05,2.2,0,.71,0,.02),box(.08,.71,.7,-.0,0,-.7,.02),box(.08,.71,.7,0,0,.7,.02)]};put(g,x,F1,z,0,'L1',[1,2.2,.76]);for(const k of[-.72,0,.72]){chair(x-.72,F1,z+k,PI/2,'L1');chair(x+.72,F1,z+k,-PI/2,'L1')}chair(x,F1,z-1.35,0,'L1');chair(x,F1,z+1.35,PI,'L1');P('vase',x,F1+.76,z,0,.7,'L1');for(const k of[-.6,.6])P('pendant',x,C1,z+k,0,1.3,'L2',{hang:1})}
curtain('x',28.0,9.15,11.6,F1+.02,C1-.26,'L1');for(const m of[15.9,17.8]){const g=new THREE.PlaneGeometry(.45,6.4,40,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*48+Math.sin(x*13)*.8)*.035)}g.computeVertexNormals();g.translate(m,F1+3.24,28.0);M(wuv(g),'drape','L1',{at:[m,3.5,27.8],furn:1,thin:1})}
pic('x',21.775,13.0,F1+1.3,0,0,1,'L1','art1');
basin(6.34,25.6,6.8,26.5,F1,'w','L1');wc(6.7,F1,27.45,1,'L1');
/* first floor */
sofa(1.4,2,6.85,F2,26.5,1,'L2','linenG','linenR');sofa(1.45,2,8.3,F2,27.6,2,'L2','linenG','linenR');sofa(1.3,2,11.86,F2,26.9,3,'L2','linenG','linenR');rug(9,F2,26.4,2.4,1.6,'L2');P('coffee',9,F2+.012,26.3,PI/2,1,'L2',{solid:[.62,.33,.45]});plant('plantpot',6.75,F2,25.5,1.3,'L2',1);P('pendant',9.1,C2,26.4,0,1.5,'roof',{hang:1});pic('x',25.105,7.9,F2+1.2,1.4,1,1,'L2','art1');curtain('x',28.0,9.1,11.7,F2+.02,C2-.26,'L2');
bed(.98,2,6.4,F2,16.3,1,'L2','linenD');bed(.98,2,6.4,F2,18.55,1,'L2','linenD');P('side',5.6,F2,17.42,0,.85,'L2');rug(8.4,F2,17.4,1.7,2.2,'L2','rugplain');curtain('z',5.4,16.85,18.65,F2+.02,C2-.2,'L2');cabinet(8.2,15.485,10.9,16.03,F2,2.4,'L2');
bed(1.8,2.1,17.45,F2,16.63,0,'L2','linenR',1.2);P('side',16.3,F2,15.72,0,.9,'L2');P('side',18.62,F2,15.72,0,.9,'L2');rug(17.3,F2,17.6,2.6,1.6,'L2','rugplain');sofa(1.45,2,14.6,F2,16.0,0,'L2','linen','linenR');sofa(1.4,2,13.05,F2,17.05,1,'L2','linen','linenR');P('roundtable',14.7,F2,17.35,0,.95,'L2',{solid:[.45,.45,.45]});curtain('z',19.5,17.0,18.9,F2+.02,C2-.26,'L2');plant('plantpot',13.05,F2,15.95,1.3,'L2',2);
cabinet(12.95,21.05,17.5,21.62,F2,2.5,'L2');cabinet(12.52,19.95,12.95,21.62,F2,2.5,'L2');cabinet(15.75,19.43,16.75,19.85,F2,2.5,'L2');B(14.3,F2+.012,20.0,15.6,F2+.02,20.7,'rugplain','L2');
wc(20.18,F2,19.95,3,'L2');tub(19.65,F2,21.12,0,'L2');basin(17.7,21.2,18.75,21.62,F2,'s','L2');
counter(4.335,19.5,4.93,21.6,F2,1,'L2');counter(4.95,21.03,7.18,21.61,F2,-1,'L2');cabinet(4.335,19.5,4.68,20.0,F2+1.5,.75,'L2');cabinet(5.0,21.27,7.18,21.615,F2+1.5,.75,'L2');B(5.7,F2+.88,21.1,6.3,F2+.885,21.52,'screenoff','L2');cabinet(5.3,19.43,5.97,20.05,F2,1.95,'L2','ceramic');
P('dining',8.95,F2,20.75,0,.78,'L2');chairs(8.95,F2,20.75,.78,4,'L2');P('pendant',8.95,C2,20.75,0,1.5,'roof',{hang:1});
pic('z',12.36,16.6,F2+1.25,1.3,1,-1,'L2','art3');pic('z',11.12,14.2,F2+1.25,1,1.2,1,'L2','art2');
// games: billiard table, benches, screen
{const g={walnut:[box(2.54,.16,1.42,0,.66,0,.03),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>box(.13,.68,.13,a*1.08,0,b*.52,.02))],cloth:[box(2.24,.02,1.12,0,.81,0,.005,1)]};put(g,7.9,F2,13.35,0,'L2',[2.54,1.42,.82]);const r=rng(4),c=['linenW','linenR','brass','dark'];for(let i=0;i<9;i++){const s=new THREE.SphereGeometry(.028,12,8);s.translate(7.0+r()*1.8,F2+.858,12.95+r()*.8);M(wuv(s),c[i%4],'L2',{at:[7.9,F2+1.1,13.3],furn:1})}for(const k of[-.6,.6])P('pendant',7.9+k,C2,13.35,0,1.3,'roof',{hang:1})}
sofa(1.5,2,9.3,F2,14.85,2,'L2','linenG','linenR');tv('z',10.955,14.2,F2,-1,'L2',1.0);curtain('z',5.4,11.85,13.65,F2+.02,C2-.2,'L2');P('side',5.65,F2,14.9,0,.9,'L2');
// gym: two treadmills, bench, rack, mats, mirror wall
for(const x of[14.0,15.3]){const g={dark:[box(.78,.16,1.75,0,.03,0,.03),box(.06,1.15,.06,-.34,.15,-.72,.02),box(.06,1.15,.06,.34,.15,-.72,.02),box(.74,.05,.07,0,1.02,-.5,.02),box(.05,.05,.5,-.35,.95,-.5,.02),box(.05,.05,.5,.35,.95,-.5,.02)],rubber:[box(.52,.02,1.6,0,.19,.03,.005,1)],screenoff:[box(.6,.34,.05,0,1.2,-.74,.02)]};put(g,x,F2,11.1,0,'L2',[.8,1.8,.9])}
{const g={dark:[box(.05,.4,.05,-.0,0,-.5,.01),box(.05,.4,.05,0,0,.45,.01),box(.5,.05,.05,0,0,-.5,.01),box(.5,.05,.05,0,0,.45,.01),box(.05,1.1,.05,-.5,0,-.62,.01),box(.05,1.1,.05,.5,0,-.62,.01)],linenG:[box(.3,.08,1.25,0,.4,0,.03)],alu:[(()=>{const c=new THREE.CylinderGeometry(.014,.014,1.9,10);c.rotateZ(PI/2);c.translate(0,1.12,-.62);return c})()],rubber:[-1,1].map(s=>{const c=new THREE.CylinderGeometry(.2,.2,.1,28);c.rotateZ(PI/2);c.translate(s*.72,1.12,-.62);return c})};put(g,16.9,F2,12.9,0,'L2',[1.1,1.4,.9])}
{const g={dark:[box(1.5,.05,.4,0,.35,0,.01),box(1.5,.05,.4,0,.75,0,.01),box(.05,.8,.4,-.74,0,0,.01),box(.05,.8,.4,.74,0,0,.01)],rubber:[]};for(const y of[.4,.8])for(let i=0;i<6;i++)for(const q of[-.09,.09]){const c=new THREE.CylinderGeometry(.06,.06,.1,14);c.rotateX(PI/2);c.translate(-.6+i*.24,y+.06,q);g.rubber.push(c)}put(g,16.2,F2,15.08,2,'L2',[1.5,.4,.9])}
B(13.2,F2+.0,13.0,14.9,F2+.02,13.65,'rubber','L2');B(14.2,F2+.25,15.305,15.2,F2+2.3,15.325,'mirror','L2');B(17.2,F2+.25,15.305,18.5,F2+2.3,15.325,'mirror','L2');
// balconies and terrace
P('armchair',20.4,F2,18.6,PI,.95,'L2',{solid:[.33,.33,.8]});plant('plantpot',20.8,F2,16.5,1.2,'L2',2);plant('plantpot',19.3,F2,10.3,1.1,'L2',2);
majlis(5.6,8.3,F2,4.98,0,'L2');majlis(3.4,5.57,F2,7.1,1,'L2');rug(8.4,F2,6.9,3.4,2.4,'L2','kilim');P('coffee',8.4,F2+.012,6.8,PI/2,1,'L2',{solid:[.65,.35,.45]});P('dining',15.6,F2,7.2,0,.95,'L2');chairs(15.6,F2,7.2,1,6,'L2');for(const[x,z,r]of[[19.3,5.1,0],[13,5.0,1],[19.3,9.3,2],[12.0,9.2,3]])plant('plantpot',x,F2,z,1.6,'L2',r);
// guest room over the parking
bed(1.6,2.05,3.4,F2,38.78,0,ax,'linenG',1.15);P('side',2.35,F2,37.95,0,.85,ax);P('side',4.45,F2,37.95,0,.85,ax);rug(3.4,F2,39.7,2.4,1.5,ax,'rugplain');cabinet(1.43,40.2,1.98,42.45,F2,2.45,ax);P('armchair',3.1,F2,41.6,2.6,1,ax,{solid:[.35,.35,.8]});P('side',2.45,F2,41.95,0,.9,ax);curtain('z',5.2,38.13,39.93,F2+.02,C2-.2,ax);pic('x',42.49,3.6,F2+1.25,1.2,.9,-1,ax,'art1');P('pendant',3.4,C2,40.3,0,1.5,'roof',{hang:1});
wc(2.0,F1,43.14,1,ax);basin(2.7,42.65,3.4,43.0,F1,'n',ax);P('armchair',4.4,F2,44.2,PI/2,.9,ax,{solid:[.3,.3,.8]});
// roof seating
{const g='roof',y=F3,a=6.3,b=11,c=11.1,d=14.9,h=2.55,k=.11,m='dark';// steel pergola over four armchairs
 for(const x of[a,b-k])for(const z of[c,d-k])B(x,y,z,x+k,y+h,z+k,m,g,{solid:true,den:4});for(const z of[c,d-k])B(a,y+h,z,b,y+h+.16,z+k,m,g,{den:4});for(const x of[a,b-k])B(x,y+h,c+k,x+k,y+h+.16,d-k,m,g,{den:4});for(let i=1;i<20;i++){const x=a+k+(b-a-k)*i/20;B(x-.02,y+h+.03,c+k,x+.02,y+h+.13,d-k,m,g,{den:3})}
 B(a+k,y+h+.0,c+k,b-k,y+h+.012,c+k+.02,'led',g,{cast:false,nolm:1});B(a+k,y+h,d-k-.02,b-k,y+h+.012,d-k,'led',g,{cast:false,nolm:1});lights.push({p:[7.4,y+h-.1,13],n:[0,-1,0],i:3,c:.2},{p:[9.9,y+h-.1,13],n:[0,-1,0],i:3,c:.2});
 rug(8.65,y,13,3.5,2.9,g,'rugplain');for(const[x,z,r]of[[7.35,12.35,1],[7.35,13.65,1],[9.95,12.35,3],[9.95,13.65,3]])sofa(.92,1,x,y,z,r,g,'linen','linenD');P('coffee',8.65,y+.012,13,PI/2,1,g,{solid:[.65,.35,.45]})}
// long planters with grasses against the parapets
for(const[x0,z0,x1,z1]of[[5.45,10.12,11.2,10.58],[5.42,11.5,5.86,15.2],[18.02,13.6,18.48,19.4]]){B(x0,F3,z0,x1,F3+.48,z1,'trav','roof',{solid:true,den:5});B(x0+.04,F3+.44,z0+.04,x1-.04,F3+.485,z1-.04,'soil','roof',{den:3});const w=x1-x0>z1-z0,L=w?x1-x0:z1-z0,n=Math.round(L/.62);for(let i=0;i<n;i++){const t=(i+.5)/n;plant(i%4===2?'shrub':'reed',w?x0+L*t:(x0+x1)/2,F3+.47,w?(z0+z1)/2:z0+L*t,i%4===2?.85:.9+.2*(i%3)/2,'roof',i*2.1)}}
P('dining',15.6,F3,13.2,0,1,'roof');chairs(15.6,F3,13.2,1.05,6,'roof');for(const[x,z,r]of[[5.8,20.9,1],[18.1,20.9,2],[17.7,27.4,3],[13.1,27.5,1.5]])plant('plantpot',x,F3,z,1.7,'roof',r);

/* ---------- car: Land Cruiser 200 V8, 4.95 m long. The shelter is 4.00 m deep, so it is backed in and its nose stands out under the balcony ---------- */
const car={p:[3.91,.6,40.05],ry:0};S(1.5,.2,39.02,6.55,2.4,41.08);
/* ---------- doors that open as you come near ---------- */
{const fd=[13.37,28.18];leafAuto(12.665,28.185,.713,F1+.012,F1+6.53,1,1.5,'L1',timber,fd);leafAuto(14.085,28.185,.713,F1+.012,F1+6.53,-1,-1.5,'L1',timber,fd);
 frame(PLOT[3],PLOT[2],()=>{leafAuto(GATE[0]+.08,0,1.44,.2,2.96,1,1.45,site,steel,gateC);leafAuto(GATE[1]-.08,0,1.44,.2,2.96,-1,-1.45,site,steel,gateC);leafAuto(PED[0]+.08,0,1.1,.2,2.96,1,1.45,site,timber,pedC)});doorsPlan.push([0,[12.6,28.18],[12.6,27.45],[13.33,28.18],.73,0],[0,[14.15,28.18],[14.15,27.45],[13.42,28.18],.73,1]);
 const pd=(s,e,w)=>{let H,T2,E;frame(PLOT[3],PLOT[2],()=>{H=g2(s,0);T2=g2(s,-w);E=g2(e,0)});const x=(T2[0]-H[0])*(E[1]-H[1])-(T2[1]-H[1])*(E[0]-H[0]);doorsPlan.push([0,H,T2,E,w,x>0?1:0])};pd(GATE[0],GATE[0]+1.52,1.52);pd(GATE[1],GATE[1]-1.52,1.52);pd(PED[0],PED[1],1.27)}

/* ---------- planting ---------- */
const palms=[[xW(27)+.5,YD+.16,27,5.4,.3,2],[xW(33.8)+.5,YD+.16,33.8,6.2,.35,3],[xE(22)-.45,YD+.16,22,4.6,.2,4],[33.2,.05,34,8,.4,5],[36.5,.05,14,7.6,.5,6],[-14,.05,54.8,8,.5,7],[-26,.05,54.9,7.4,.4,8],[34.9,.05,29.5,8.2,.4,9]];
for(let i=0;i<9;i++){const z=25+i*1.4;plant(['anthurium','fern','pachira','fern'][i%4],xW(z)+.5,YD+.15,z,[1.6,1.2,.95,1.2][i%4],site,i)}
for(let i=0;i<10;i++){const z=11.8+i*1.5;plant(['fern','anthurium','fern','pachira'][i%4],xE(z)-.5,YD+.15,z,[.85,1.0,.85,.55][i%4],site,i*2)}
plant('plantpot',14.1,F1,29.5,1.5,'L1',2);
B(9.2,F1,28.32,11.55,F1+.36,28.74,'trav','L1',{solid:true,den:7});B(9.24,F1+.3,28.36,11.51,F1+.365,28.7,'soil','L1',{den:4});for(let i=0;i<4;i++)plant(i%2?'shrub':'reed',9.5+i*.58,F1+.35,28.53,i%2?.75:.8,'L1',i*1.9);
// stone planters along the house: shrubs and grasses to the west, olive trees to the east
B(5.42,0,23.2,6.12,YD+.42,27.6,'trav',site,{solid:true,den:5});B(5.47,YD+.36,23.25,6.1,YD+.425,27.55,'soil',site,{den:4});for(let i=0;i<7;i++)plant(i%3===1?'reed':'shrub',5.77,YD+.4,23.55+i*.62,i%3===1?1:1.05,site,i*2.3);
for(const[x,z,s,r]of[[20.75,6.9,1.05,0],[20.35,24.4,1.12,2],[3.1,6.9,1,4]]){B(x-.5,0,z-.5,x+.5,YD+.55,z+.5,'trav',site,{solid:true,den:6});B(x-.45,YD+.5,z-.45,x+.45,YD+.555,z+.45,'soil',site,{den:5});plant('olive',x,YD+.54,z,s,site,r);for(let i=0;i<3;i++)plant('reed',x+Math.cos(r+i*2.09)*.3,YD+.54,z+Math.sin(r+i*2.09)*.3,.55,site,i)}for(const[x,z,n,s]of[[16.4,28.7,'fern',1],[17.2,28.7,'anthurium',1.2],[18.1,28.7,'fern',1],[18.85,27.6,'anthurium',1.1],[18.85,26.6,'fern',.9]])plant(n,x,.72,z,s,fc,x*3);
for(const[x,z,r]of[[34.5,24,1],[-20,54.4,2],[36.8,2,0]])plant('pachira',x,.05,z,2.1,site,r);
plant('pachira',21.2,YD+.05,29.9,.85,site,2);
const climbers=[[xW(14)+.12,14,2.7,1],[xW(18.5)+.12,18.5,2.8,2],[xW(31)+.12,31,2.7,3],[xE(13)-.12,13,2.7,4],[xE(17.5)-.12,17.5,2.8,5],[xE(25)-.12,25,2.7,6]];
const lawn=[[LAWN[0]+.05,LAWN[1]+.05,LAWN[2]-.05,LAWN[3]-.05,YD+.05]];

/* ---------- neighbours: plain massing only ---------- */
const nb=(x0,z0,x1,z1,h,m='near')=>{B(x0,-.2,z0,x1,h,z1,m,'near',{den:.8});B(x0-.25,h,z0-.25,x1+.25,h+.35,z1+.25,FR,'near',{den:.5});const w=(z1-z0)/4,v=(x1-x0)/4;for(let f=0;f<Math.round(h/3.4);f++)for(let i=0;i<3;i++){const y=1+f*3.3;B(x1,y,z0+w*(i+.75),x1+.03,y+1.5,z0+w*(i+1.25),'glassdark','near',{nolm:1,cast:false});B(x0-.03,y,z0+w*(i+.75),x0,y+1.5,z0+w*(i+1.25),'glassdark','near',{nolm:1,cast:false});B(x0+v*(i+.75),y,z1,x0+v*(i+1.25),y+1.5,z1+.03,'glassdark','near',{nolm:1,cast:false});B(x0+v*(i+.75),y,z0-.03,x0+v*(i+1.25),y+1.5,z0,'glassdark','near',{nolm:1,cast:false})}};
const yard=(x0,z0,x1,z1,h=2.6)=>{for(const[a,b,c,d]of[[x0,z0,x1,z0+.2],[x0,z1-.2,x1,z1],[x0,z0,x0+.2,z1],[x1-.2,z0,x1,z1]])B(a,-.2,b,c,h,d,'near','near',{den:.8})};
yard(-23,1,-1.6,43.4);nb(-19,8,-7,22,7);nb(-17,28,-8,38,3.8);yard(-46,1,-24,43.4);nb(-41,10,-29,26,7);yard(-3,-26,21.5,-1);nb(2,-20,16,-7,7);yard(-29,-26,-4,-1);nb(-24,-20,-10,-8,3.8);
yard(37.5,-26,62,10);nb(42,-18,55,2,7);yard(37.5,11,62,33);nb(42,15,56,28,3.8);yard(-46,55.6,-16,82);nb(-40,61,-24,75,7);yard(-15,55.6,13,82);nb(-8,61,8,75,3.8);nb(48,42,62,56,10.4);

/* ---------- lightmap layout: one rectangle per quad, packed in rows ---------- */
const W=4096,items=[];// the room side of an outer wall gets the same paint as the inner walls
{const inn=ROOMS.filter(r=>!r.out).map(r=>{const y=r.y??[F1,F2,F3][r.l];return[...r.r,y,r.id==='salon-hommes'||r.id==='palier'?C2:y+3.4]});
for(const q of quads)if(q.mat==='wall'&&/^(L1|L2|annex)$/.test(q.grp)){const c=q.p[0].clone().add(q.p[2]).multiplyScalar(.5),n=q.p[1].clone().sub(q.p[0]).cross(q.p[3].clone().sub(q.p[0])).normalize();if(Math.abs(n.y)>.5)continue;c.addScaledVector(n,.12);const h=q.p[1].clone().sub(q.p[0]);h.y=0;if([-.42,0,.42].some(t=>{const x=c.x+h.x*t,z=c.z+h.z*t;return inn.some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]&&c.y>r[4]-.1&&c.y<r[5]+.1)}))q.mat='paint'}}
// stone cladding on the side faces of the front block
for(const q of quads)if(q.mat==='wall'&&/^(L1|L2|roof)$/.test(q.grp)){const c=q.p[0].clone().add(q.p[2]).multiplyScalar(.5),n=q.p[1].clone().sub(q.p[0]).cross(q.p[3].clone().sub(q.p[0])).normalize();if(Math.abs(n.x)>.9&&c.z>21.7&&c.z<28.4&&c.y<F3+1.6&&(n.x<0?c.x<6.25:c.x>18.4))q.mat='trav'}
// skirting boards: along every painted wall that stands on a finished floor
for(const q of quads.slice())if(q.mat==='paint'&&/^(L1|L2|annex)$/.test(q.grp)){const[a,b,,d]=q.p,y=a.y;if(Math.abs(b.y-y)>.001||d.y-y<1||![F0,F1,F2].some(f=>Math.abs(f-y)<.02))continue;const L=Math.hypot(b.x-a.x,b.z-a.z);if(L<.2)continue;
 const o=new THREE.Vector3((b.z-a.z)/-L,0,(b.x-a.x)/L).multiplyScalar(.014),up=new THREE.Vector3(0,.1,0);const f=(p,k,t)=>{const r=p.clone();if(k)r.add(o);if(t)r.add(up);return r};
 Q(f(a,1,0),f(b,1,0),f(b,1,1),f(a,1,1),'skirt',q.grp,{den:5,cast:false});Q(f(a,1,1),f(b,1,1),f(b,0,1),f(a,0,1),'skirt',q.grp,{den:3,cast:false})}
let LH=0;for(let k=1.7;;k*=.94){items.length=0;quads.forEach(q=>{if(q.nolm||q.proxy)return;const u=q.p[1].distanceTo(q.p[0]),w=Math.max(q.p[3].distanceTo(q.p[0]),q.p[2].distanceTo(q.p[1])),lim=q.den<1?160:500;q.tw=Math.min(lim,Math.max(2,Math.ceil(u*q.den*k)+1));q.th=Math.min(lim,Math.max(2,Math.ceil(w*q.den*k)+1));q.rot=q.th>q.tw;items.push(q)});
items.sort((a,b)=>Math.min(b.tw,b.th)-Math.min(a.tw,a.th));let X=4,Y=0,rowH=4;for(const q of items){const w=Math.max(q.tw,q.th)+2,h=Math.min(q.tw,q.th)+2;if(X+w>W){X=0;Y+=rowH;rowH=0}rowH=Math.max(rowH,h);q.lx=X+1;q.ly=Y+1;X+=w}
LH=Math.ceil((Y+rowH)/8)*8;if(LH*3<=4096)break}
return{car,inPlot,quads,meshes,props,solids,floors,lights,wallRects,doorsPlan,glassPlan,palms,climbers,lawn,lm:[W,LH]}}

// lightmap coordinates of corner k (0..3) of a quad
export function lmUV(q,k,W,H){const cu=[0,1,1,0][k],cv=[0,0,1,1][k];const a=q.rot?cv:cu,b=q.rot?cu:cv,w=Math.max(q.tw,q.th),h=Math.min(q.tw,q.th);return[(q.lx+.5+a*(w-1))/W,(q.ly+.5+b*(h-1))/H]}
