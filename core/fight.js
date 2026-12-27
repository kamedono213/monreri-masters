// 戦いの決まり。1ターン分の命令を受けとり、起きた事を順にならべて返す(画面はそれを見せるだけ)
import{MON,stats,dmg,eff,elemOf,scoutRate,scoutParts,clamp}from'./calc.js';import{skillOf,ATK}from'./skills.js';
const KIMAX=6;
export class Fight{
 // party=仲間(もとの記録) foes=相手 o:{boss,god,scout:できるか,rnd}
 constructor(party,foes,o={}){this.o=o;this.rnd=o.rnd||Math.random;let n=0;const mk=(m,i)=>{const S=stats(m);if(m.hpx)S.hp=Math.round(S.hp*m.hpx);return{k:n++,i,m0:m,c:MON[m.id],lv:m.lv,S,hp:m.hp===undefined?S.hp:clamp(m.hp,0,S.hp),ki:i?1:2,m:{atk:1,def:1,tec:1,spd:1},guard:0,psn:0,stun:0,eq:[...m.eq],mad:m.mad||0}};
  this.P=party.slice(0,4).map(m=>mk(m,0));this.F=foes.map(m=>mk(m,1));this.turn=0;this.over=null;this.tries=0;this.got=null;for(const a of this.F)if(a.mad)a.m.atk=1.2}
 // まだ声をかけられる相手。人が連れている子・神・主は、できない。怒った子は、この戦いではもう仲間にならない
 canScout(a){return!!this.o.scout&&!!a&&a.i===1&&a.hp>0&&!a.mad}
 // 逃げられるか。野生と特別な子だけ
 canRun(){return!this.o.boss||!!this.o.scout}
 live(i){return(i?this.F:this.P).filter(a=>a.hp>0)}
 // 使える技(気が足りるか)
 can(a,id){return a.ki>=skillOf(id).cost}
 power(a,s,t){const st=s.stat==='tec'?a.S.tec*a.m.tec*1.02:a.S.atk*a.m.atk,d=t.S.def*t.m.def;return st*st/(st+d)*1.18*s.pw*eff(elemOf(s,a.c),t.c.a)*(t.guard?.4:1)}
 // おまかせ・相手の考え
 think(a){const E=this.live(1-a.i),L=this.live(a.i),dead=(a.i?this.F:this.P).filter(q=>q.hp<=0&&!q.gone);let best={v:-1};const put=(v,s,t)=>{if(v>best.v)best={v,s,t:t?.k}};
  for(const id of['atk',...a.eq]){if(!this.can(a,id))continue;const s=skillOf(id),ko=(d,t)=>Math.min(d,t.hp)/t.S.hp+(d>=t.hp?.45:0);const pay=s.cost*.07;
   if(s.k==='hit'){if(s.all)put(E.reduce((v,t)=>v+ko(this.power(a,s,t),t),0)-pay,id,E[0]);else for(const t of E)put(ko(this.power(a,s,t),t)+(s.fx?.08:0)-pay,id,t)}
   else if(s.k==='heal'){const H=t=>{const l=1-t.hp/t.S.hp;return l>.35?Math.min(l,a.S.tec*s.pw/t.S.hp)*1.7*(l>.6?1.35:1):0};if(s.all)put(L.reduce((v,t)=>v+H(t),0)*.8-pay,id,a);else for(const t of L)put(H(t)-pay,id,t)}
   else if(s.k==='rev'){if(dead[0])put(1.15,id,dead[0])}
   else if(s.k==='buff'){const b=L.length>1&&this.turn<=2||this.o.boss&&this.turn%4===1;if(b)put((s.all?L.length*.13:.2)*(a.m[s.st]>1.2?.2:1)*(this.o.boss?1.9:.8),id,s.all?a:L.reduce((x,y)=>y.S.atk>x.S.atk?y:x))}
   else if(s.k==='debuff'){const g=E.filter(t=>s.st==='psn'?!t.psn:s.st==='stun'?!t.stun:t.m[s.st]>.8);if(g.length)put((s.all?g.length*.13:.24)*(this.o.boss?1.5:.7),id,g[0])}
   else if(s.k==='guard'){if(this.o.boss)put(s.all?.3:.16,id,L.reduce((x,y)=>x.hp/x.S.hp<y.hp/y.S.hp?x:y))}
   else if(s.k==='ki'){const t=L.filter(q=>q!==a&&q.ki<3)[0];if(t)put(.2,id,t)}
   else if(s.k==='cure'){const n=L.filter(q=>q.psn||q.m.atk<1||q.m.def<1).length;if(n>1)put(n*.13,id,a)}}
  return{s:best.s||'atk',t:best.t??E[0]?.k}}
 at(k){return[...this.P,...this.F].find(a=>a.k===k)}
 // cmd: {k:{s,t}} 決めていない子は おまかせ。sp:{scout:相手の番号,treat} / {item,t} / {run}
 round(cmd={},sp=null){const ev=this.ev=[];if(this.over||sp?.scout!==undefined&&!this.canScout(this.at(sp.scout)))return ev;this.turn++;ev.push({t:'turn',n:this.turn});const skipP=!!sp;
  if(sp?.run){if(this.canRun()){ev.push({t:'run',ok:1});this.over='run';return ev}ev.push({t:'run',ok:0})}
  if(sp?.item)this.item(sp);
  if(sp?.scout!==undefined){const T=this.at(sp.scout),L=this.live(0),O={treat:sp.treat,tries:this.tries},R=scoutRate(this.P,T,O),parts=scoutParts(this.P,T,O),ok=this.rnd()<R;ev.push({t:'scout',k:T.k,who:L.map(a=>a.k),rate:R,parts,ok});
   if(ok){T.gone=1;T.hp0=T.hp;T.hp=0;this.got=T;this.gots=[...(this.gots||[]),T.m0];ev.push({t:'join',k:T.k});/* 1体仲間にしたら、そこで終わり。のこった子は走って帰る */const L2=this.live(1).map(a=>a.k);if(L2.length)ev.push({t:'flee',k:L2});this.over='win';return ev}
   else{this.tries++;if(this.rnd()<.35){T.m.atk=Math.min(1.8,T.m.atk*1.2);T.mad++;ev.push({t:'mad',k:T.k})}}}
  const Q=[...(skipP?[]:this.live(0)),...this.live(1)].map(a=>[a,a.S.spd*a.m.spd*(.9+this.rnd()*.2)]).sort((x,y)=>y[1]-x[1]);
  for(const[a]of Q){if(a.hp<=0||this.over)continue;if(a.stun){a.stun=0;ev.push({t:'stun',k:a.k});continue}
   const c0=cmd[a.k],n=this.o.god&&a.i?2:1;for(let j=0;j<n&&!this.over;j++){let c=a.i===0&&c0&&this.can(a,c0.s)?c0:this.think(a);this.act(a,c)}}
  if(!this.over)for(const a of[...this.P,...this.F])if(a.hp>0){a.guard=0;if(a.psn){a.psn--;const d=Math.max(1,Math.round(a.S.hp*(this.o.boss&&a.i?.03:.07)));ev.push({t:'psn',k:a.k,n:Math.min(d,a.hp-(a.i?0:0))});this.hurt(a,d)}a.ki=Math.min(KIMAX,a.ki+1);for(const s of['atk','def','spd','tec'])a.m[s]+=(1-a.m[s])*.18}
  this.check();ev.push({t:'end',st:this.snap()});return ev}
 snap(){return Object.fromEntries([...this.P,...this.F].map(a=>[a.k,{hp:a.hp,ki:a.ki,psn:a.psn,stun:a.stun,atk:a.m.atk,def:a.m.def,spd:a.m.spd,guard:a.guard}]))}
 hurt(a,d){a.hp=Math.max(0,a.hp-d);if(!a.hp){a.psn=a.stun=a.guard=0;a.m={atk:1,def:1,tec:1,spd:1};this.ev.push({t:'down',k:a.k});this.check()}}
 check(){if(this.over)return;if(!this.live(1).length)this.over='win';else if(!this.live(0).length)this.over='lose'}
 fx(a,t,f){if(t.hp<=0)return null;const b=this.o.boss&&t.i;if(f==='psn'){t.psn=3;return'psn'}if(f==='stun'){if(this.rnd()<(b?.15:.4)){t.stun=1;return'stun'}return null}const s=f.slice(0,3);t.m[s]=Math.max(b?.75:.55,t.m[s]*.8);return f}
 act(a,c){const s=skillOf(c.s),ev=this.ev,E=this.live(1-a.i),L=this.live(a.i);let t=this.at(c.t);a.ki=Math.max(0,a.ki-s.cost);if(c.s==='atk')a.ki=Math.min(KIMAX,a.ki+1);const e={t:'act',k:a.k,s:c.s,to:[]};ev.push(e);
  if(s.k==='hit'){if(!t||t.hp<=0||t.i===a.i)t=E[this.rnd()*E.length|0];if(!t)return;const T=s.all?E:[t];const after=[];let sum=0;for(const q of T){const cr=this.rnd()<.05,d=Math.round(dmg(a,q,s,this.rnd)*(cr?1.5:1));sum+=Math.min(d,q.hp);const r={k:q.k,n:d,e:eff(elemOf(s,a.c),q.c.a),cr,g:q.guard?1:0};q.guard=0;e.to.push(r);after.push([q,d,r])}
   for(const[q,d,r]of after){r.hp=Math.max(0,q.hp-d);this.hurt(q,d);if(s.fx)r.fx=this.fx(a,q,s.fx)}
   if(s.drain&&a.hp>0){const h=Math.round(Math.min(sum*s.drain,a.S.hp*.4));a.hp=Math.min(a.S.hp,a.hp+h);e.self={n:h,hp:a.hp}}return}
  if(s.k==='rev'){t=(a.i?this.F:this.P).find(q=>q.hp<=0&&!q.gone&&(c.t===undefined||q.k===c.t))||(a.i?this.F:this.P).find(q=>q.hp<=0&&!q.gone);if(t){t.hp=Math.round(t.S.hp*s.pw);t.ki=1;e.to.push({k:t.k,up:1,hp:t.hp})}return}
  if(s.k==='debuff'){const T=s.all?E:[t&&t.i!==a.i&&t.hp>0?t:E[0]];for(const q of T)if(q)e.to.push({k:q.k,fx:this.fx(a,q,s.st==='psn'||s.st==='stun'?s.st:s.st+'dn')});return}
  const T=s.all?L:[t&&t.i===a.i&&t.hp>0?t:a];for(const q of T){const r={k:q.k};if(s.k==='heal'){r.h=Math.round(a.S.tec*s.pw*(.95+this.rnd()*.1));q.hp=Math.min(q.S.hp,q.hp+r.h);r.hp=q.hp}else if(s.k==='buff'){q.m[s.st]=Math.min(1.7,q.m[s.st]*1.3);r.fx=s.st+'up'}else if(s.k==='guard'){q.guard=1;r.fx='guard'}else if(s.k==='ki'){q.ki=Math.min(KIMAX,q.ki+s.n);r.fx='ki'}else if(s.k==='cure'){q.psn=q.stun=0;for(const z of['atk','def','spd'])q.m[z]=Math.max(1,q.m[z]);r.fx='cure'}e.to.push(r)}}
 item({item,t}){const q=this.at(t),r={t:'item',id:item,to:[]},T=item==='herball'?this.live(0):[q];for(const a of T){if(!a)continue;if(item==='bell'){if(a.hp<=0){a.hp=Math.round(a.S.hp*.6);a.ki=1;r.to.push({k:a.k,up:1,hp:a.hp})}}else if(a.hp>0){const h=Math.round(a.S.hp*(item==='herb'?.6:.45));a.hp=Math.min(a.S.hp,a.hp+h);r.to.push({k:a.k,h,hp:a.hp})}}this.ev.push(r)}
}
