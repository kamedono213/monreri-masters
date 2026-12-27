// 板に描く小さな絵(属性・技・どうぐ)。全部プログラムで描く
import{EC}from'./base.js';import{rr,text}from'./ui.js';import{drawArt}from'./vox.js';import{card}from'./creature.js';
export const pip=(c,x,y,r,col,on=true)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=on?col:'rgba(255,255,255,.16)';c.fill();c.lineWidth=Math.max(1.5,r*.22);c.strokeStyle=on?'rgba(255,255,255,.85)':'rgba(255,255,255,.3)';c.stroke()};
// 属性の印
export function elem(c,el,x,y,r){c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#17121f';c.fill();c.lineWidth=r*.16;c.strokeStyle=EC[el][0];c.stroke();c.fillStyle=EC[el][0];const s=r*.62;c.beginPath();
 if(el==='火'){c.moveTo(0,-s*1.1);c.bezierCurveTo(s*1.1,-s*.1,s,s,0,s);c.bezierCurveTo(-s,s,-s*1.1,0,-s*.35,-s*.3);c.bezierCurveTo(-s*.2,0,0,-s*.4,0,-s*1.1)}
 else if(el==='水'){c.moveTo(0,-s*1.15);c.bezierCurveTo(s*.4,-s*.4,s*.85,0,s*.85,s*.35);c.arc(0,s*.35,s*.85,0,Math.PI);c.bezierCurveTo(-s*.85,0,-s*.4,-s*.4,0,-s*1.15)}
 else if(el==='地'){c.moveTo(-s,s*.75);c.lineTo(-s*.3,-s*.8);c.lineTo(s*.15,0);c.lineTo(s*.45,-s*.45);c.lineTo(s*1.05,s*.75)}
 else if(el==='風'){c.restore();c.save();c.translate(x,y);c.lineWidth=r*.2;c.lineCap='round';c.strokeStyle=EC[el][0];for(const[yy,w]of[[-.35,.6],[.05,.9],[.42,.45]]){c.beginPath();c.moveTo(-s*w,yy*r);c.quadraticCurveTo(0,yy*r-r*.26,s*w,yy*r);c.stroke()}c.restore();return}
 else if(el==='光'){for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?s*.5:s*1.15;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}}
 else{c.arc(0,0,s,.6,5.4);c.arc(s*.45,-s*.05,s*.72,5,1,true)}c.fill();c.restore()}
// 技のしゅるいの絵
export function skIcon(c,s,el,x,y,r){c.save();c.translate(x,y);c.lineCap=c.lineJoin='round';const P=(...a)=>{c.beginPath();a.forEach(([u,v],i)=>i?c.lineTo(u*r,v*r):c.moveTo(u*r,v*r));c.closePath();c.fill()};c.fillStyle='#fff';c.strokeStyle='#fff';c.lineWidth=r*.2;
 if(s.k==='hit'){c.fillStyle=EC[el][0];const n=s.all?3:1;for(let k=0;k<n;k++){const q=s.all?.55:1,ox=s.all?(k-1)*.62*r:0;c.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8-.2,z=(i%2?.45:1)*q*r;c.lineTo(ox+Math.cos(a)*z,Math.sin(a)*z)}c.fill();c.fillStyle='#fff';c.beginPath();c.arc(ox,0,r*.28*q,0,7);c.fill();c.fillStyle=EC[el][0]}}
 else if(s.k==='heal'){c.fillStyle='#7affa0';P([-.28,-.9],[.28,-.9],[.28,-.28],[.9,-.28],[.9,.28],[.28,.28],[.28,.9],[-.28,.9],[-.28,.28],[-.9,.28],[-.9,-.28],[-.28,-.28])}
 else if(s.k==='rev'){c.fillStyle='#ffe27a';P([0,-1],[.8,0],[.35,0],[.35,.9],[-.35,.9],[-.35,0],[-.8,0])}
 else if(s.k==='buff'){c.fillStyle='#ffb04a';P([0,-.95],[.8,-.1],[.3,-.1],[.3,.9],[-.3,.9],[-.3,-.1],[-.8,-.1])}
 else if(s.k==='debuff'){c.fillStyle='#c090ff';P([0,.95],[.8,.1],[.3,.1],[.3,-.9],[-.3,-.9],[-.3,.1],[-.8,.1])}
 else if(s.k==='guard'){c.fillStyle='#8fd0ff';P([0,-1],[.8,-.65],[.7,.35],[0,1],[-.7,.35],[-.8,-.65])}
 else if(s.k==='ki'){c.fillStyle='#ffe27a';P([.2,-1],[-.6,.15],[-.05,.15],[-.25,1],[.6,-.2],[.05,-.2])}
 else{c.fillStyle='#bff4ff';for(const[a,b,q]of[[0,-.35,.5],[-.5,.45,.32],[.5,.45,.32]]){c.beginPath();c.arc(a*r,b*r,q*r,0,7);c.fill()}}
 if(s.all&&s.k!=='hit'){c.lineWidth=r*.12;c.beginPath();c.arc(0,0,r*1.18,0,7);c.stroke()}c.restore()}
export function item(c,k,x,y,r){c.save();c.translate(x,y);const B=(col,f)=>{c.fillStyle=col;c.beginPath();f();c.fill()};if(k==='herb'||k==='herball'){for(const[a,q]of k==='herb'?[[0,1]]:[[-.45,.75],[.45,.75],[0,1]]){B('#5fc46a',()=>{c.moveTo(a*r,r*.8*q);c.quadraticCurveTo((a-.9)*r,0,a*r,-r*q);c.quadraticCurveTo((a+.9)*r,0,a*r,r*.8*q)});c.strokeStyle='#eaffea';c.lineWidth=r*.08;c.beginPath();c.moveTo(a*r,r*.75*q);c.lineTo(a*r,-r*.6*q);c.stroke()}}
 else if(k==='bell'){B('#ffd24a',()=>{c.moveTo(-r*.8,r*.55);c.quadraticCurveTo(-r*.6,-r*.9,0,-r*.9);c.quadraticCurveTo(r*.6,-r*.9,r*.8,r*.55)});B('#c98a22',()=>c.arc(0,r*.65,r*.22,0,7))}
 else{B('#d8783c',()=>c.ellipse(r*.15,-r*.1,r*.75,r*.55,-.5,0,7));B('#fff4e0',()=>{c.rect(-r*.95,r*.35,r*.6,r*.2);c.arc(-r*.95,r*.3,r*.18,0,7);c.arc(-r*.95,r*.6,r*.18,0,7)})}c.restore()}
export const mon=(c,id,x,y,w)=>drawArt(c,card(id),x,y,w,w);
export function bar(c,x,y,w,h,k,col){rr(c,x,y,w,h,h/2);c.fillStyle='rgba(0,0,0,.65)';c.fill();if(k>0){c.save();rr(c,x+2,y+2,w-4,h-4,h/2);c.clip();c.fillStyle=col;c.fillRect(x+2,y+2,(w-4)*k,h-4);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x+2,y+2,(w-4)*k,(h-4)*.35);c.restore()}c.lineWidth=2.5;c.strokeStyle='rgba(255,255,255,.8)';rr(c,x,y,w,h,h/2);c.stroke()}
export const hpCol=k=>k>.5?'#62e07a':k>.22?'#ffc93c':'#ff5a4a';
export{text,rr};
// 仲間にしたことがあるかの印(足あと)。0=なし 1=灰色(今はいない) 2=色つき(今もいる)
export function paw(c,x,y,r,st){if(!st)return;const on=st>1;c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=on?'#1d5a45':'#34323c';c.fill();c.lineWidth=r*.15;c.strokeStyle=on?'#7affd0':'#8a8894';c.stroke();c.fillStyle=on?'#ffe27a':'#a5a3ae';const E=(a,b,p,q)=>{c.beginPath();c.ellipse(a*r,b*r,p*r,q*r,0,0,7);c.fill()};E(0,.3,.4,.31);E(-.52,-.06,.15,.2);E(-.2,-.44,.15,.21);E(.2,-.44,.15,.21);E(.52,-.06,.15,.2);c.restore()}
// 仲間にしやすさ 4段階の輪(1/4ずつ たまる)
export const OCOL=['#ff6a5a','#ffb03c','#ffe95a','#6affa0'];
export function ringLv(c,x,y,r,w,lv){c.save();c.lineWidth=w*1.5;c.strokeStyle='rgba(10,8,20,.85)';c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.lineWidth=w;for(let i=0;i<4;i++){c.strokeStyle=i<=lv?OCOL[lv]:'rgba(255,255,255,.2)';c.beginPath();c.arc(x,y,r,-1.571+i*1.571+.09,-1.571+(i+1)*1.571-.09);c.stroke()}c.restore()}
export const ringX=(c,x,y,r,w)=>{c.save();c.lineWidth=w;c.strokeStyle='#ff3a2a';for(let i=0;i<5;i++){c.beginPath();c.arc(x+Math.cos(i*1.26)*r*.09,y+Math.sin(i*1.26)*r*.09,r,i*1.26+.2,i*1.26+.95);c.stroke()}c.restore()};

// スカウトの光の輪。味方1体ずつの色の光がたまる。たおれた子の分は暗い。L=scoutParts の答え、fill=どこまでたまったか(0〜1)
export const PCOL=['#ffb03c','#5fd0ff','#ff8ad0','#9af05a'];
export function ring4(c,x,y,r,w,L,fill=1,dim=0){const A=(a,b,col)=>{c.strokeStyle=col;c.beginPath();c.arc(x,y,r,-1.571+6.283*a,-1.571+6.283*b);c.stroke()};c.save();c.lineCap='butt';c.lineWidth=w*1.35;A(0,1,'rgba(10,8,20,.85)');c.lineWidth=w;A(0,1,'rgba(255,255,255,.16)');let a=0;const on=L.filter(q=>q.on).reduce((s,q)=>s+q.v,0),top=on*fill;for(const q of L){const b=a+q.v;if(q.on){if(a<top)A(a,Math.min(b,top),dim?'#8a90a8':PCOL[q.i])}else if(fill>=1)A(a,b,'rgba(70,40,60,.95)');a=b}
 c.lineWidth=Math.max(2,w*.14);c.strokeStyle='rgba(10,8,20,.9)';a=0;for(const q of L){a+=q.v;if(a>top&&q.on)break;const z=-1.571+6.283*a;c.beginPath();c.moveTo(x+Math.cos(z)*(r-w/2),y+Math.sin(z)*(r-w/2));c.lineTo(x+Math.cos(z)*(r+w/2),y+Math.sin(z)*(r+w/2));c.stroke()}c.restore()}
// 両方のスティックを押しこむ絵
export function sticksPic(c,W,H,t){rr(c,5,5,W-10,H-10,30);c.fillStyle='rgba(20,15,32,.9)';c.fill();c.lineWidth=5;c.strokeStyle='#ffd46a';c.stroke();for(const s of[-1,1]){const x=W/2+s*W*.2,y=H*.36;c.fillStyle='#4a4468';c.beginPath();c.ellipse(x,y+H*.06,W*.13,H*.24,0,0,7);c.fill();c.fillStyle='#ffe27a';c.beginPath();c.arc(x,y,W*.07,0,7);c.fill();c.lineWidth=7;c.strokeStyle='#fff';c.stroke();c.fillStyle='#d8431f';c.beginPath();c.moveTo(x-16,y-W*.07-34);c.lineTo(x+16,y-W*.07-34);c.lineTo(x,y-W*.07-8);c.fill()}text(c,t,W/2,H*.62,{size:H*.17,align:'center',color:'#ffe9a8'})}
// 本の印
export function bookI(c,x,y,r,col='#7affd0'){c.save();c.translate(x,y);c.lineJoin='round';c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#17121f';c.fill();c.lineWidth=r*.16;c.strokeStyle=col;c.stroke();const L=a=>{c.beginPath();a.forEach(([u,v],i)=>i?c.lineTo(u*r,v*r):c.moveTo(u*r,v*r));c.closePath();c.fill()};c.fillStyle=col;L([[-.08,-.32],[-.62,-.46],[-.62,.36],[-.08,.5]]);L([[.08,-.32],[.62,-.46],[.62,.36],[.08,.5]]);c.restore()}
