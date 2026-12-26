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
