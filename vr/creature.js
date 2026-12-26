// 1体のモンスター(または人)を、場に立たせる
import{THREE,V,CR,blob}from'./base.js';
import{monster,load,artOf}from'./vox.js';
import{MON}from'../core/calc.js';import{FOLK}from'../core/lands.js';
const FK=Object.keys(FOLK);
export const folkCard=k=>({id:'f_'+k,name:'',sh:'p',sp:FK.indexOf(k),s:1,a:'光',w:'claw',kind:'hito'});
export const card=id=>MON[id]||folkCard(id);
export const loadAll=ids=>Promise.all([...new Set(ids.flatMap(i=>artOf(card(i))))].map(load));
// size=見せたい高さの上限
export function creature(id,{max=0,h=0,up=1}={}){const c=card(id),mon=monster(c),d=mon.userData,g=new THREE.Group(),sz=new THREE.Group();let k=1;if(h)k=h/d.h;else if(max)k=Math.min(up,max/Math.max(d.h,d.w*.8));sz.scale.setScalar(k);sz.add(mon);const b=blob(d.w*1.2,d.w*.9);sz.add(b);g.add(sz);CR.warm(d.kind,d.S);
 const A={g,mon,d,c:{id,w:c.w,a:c.a},sz,k,home:V(),rest:0,i:0,pw:c.god?3:c.hr||c.ex?2:c.r>3?1:0,g_s:()=>k,ep:null,set:0,free:null,ph:Math.random()*6,blob:b,h:d.h*k,w:d.w*k};
 A.idle=t=>{if(A.ep||A.busy||A.gone)return;const r=d.R,s=t*2+A.ph;r.rb.value.x=Math.sin(s)*.09;r.rb.value.y=Math.sin(s*.5)*.05;if(d.move==='fly'){r.ra.value.w=.7;r.ra.value.y=t*7+A.ph;mon.position.y=(.12+.05*Math.sin(s))/1}else if(d.move==='swim'||d.move==='glide'){r.ra.value.z=.35;r.ra.value.y=t*2.6+A.ph;mon.position.y=.1+.05*Math.sin(s)}else r.ra.value.z=d.kind==='hebi'||d.kind==='nuru'?.3:0,r.ra.value.y=t*3+A.ph};
 A.dispose=()=>{A.gone=1;g.parent?.remove(g);d.mat.dispose();d.glow?.dispose?.()};return A}
