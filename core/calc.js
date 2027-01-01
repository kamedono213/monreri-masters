// 強さ・経験値・ダメージ・スカウト・配合の計算。画面のことは知らない
import{MONS}from'./mons.js';import{SKILL,skillOf}from'./skills.js';
export const MON=Object.fromEntries(MONS.map(m=>[m.id,m]));
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// 体のしゅるいごとの くせ [体力,力,守り,技,速さ]
const KIND={ryu:[1.1,1.1,1.05,1,.9],kemono:[1,1.12,.95,.8,1.1],tori:[.9,.95,.85,1.05,1.3],mushi:[.92,1.05,1.1,.85,1.1],hebi:[1,1.05,.9,1,1],sakana:[1.1,1,.95,1.05,1],hito:[.95,1,.95,1.15,1.05],kyojin:[1.28,1.18,1.05,.7,.68],kikai:[1.05,1,1.28,.85,.82],rei:[.88,.8,.88,1.32,1.12],tama:[.85,.8,.95,1.36,1.1],shoku:[1.15,.88,1.05,1.1,.75],nuru:[1.2,.85,1.1,1.05,.7],kaeru:[1.05,.95,.95,1,1.05],kame:[1.18,.85,1.42,.85,.55],hone:[.95,1.1,1,.95,.98],akuma:[.92,1.05,.9,1.2,1.12]};
// ランクと世代の書き方: ☆4+3
export const rk=(r,g)=>'☆'+r+(g?'+'+g:'');
export const KNAME={ryu:'竜',kemono:'けもの',tori:'鳥',mushi:'虫',hebi:'へび',sakana:'海の子',hito:'人の形',kyojin:'巨人',kikai:'からくり',rei:'霊',tama:'玉',shoku:'草木',nuru:'やわらか',kaeru:'かえる',kame:'かめ',hone:'骨',akuma:'悪魔'};
const RQ=[0,1,1.07,1.15,1.25,1.36,1.48,1.62,1.85];
// 1体の仲間: {u:番号,id,lv,xp,cap:レベルの上限,up:生まれつきの強さ(%),gen:配合の深さ,sk:覚えた技,eq:付けた技(4つまで),lock,par:[親]}
export function stats(m){const c=MON[m.id],k=KIND[c.kind],q=RQ[c.r]*(1+(m.up||0)/100),L=.62+m.lv*.115,ap=c.p/(c.p+c.g)*2,a=Math.pow(ap,.55),d=Math.pow(2-ap+.25,.4);
 return{hp:Math.round(46*k[0]*q*L),atk:Math.round(17*k[1]*q*L*a),def:Math.round(14*k[2]*q*L*d),tec:Math.round(16*k[3]*q*L),spd:Math.round(14*k[4]*Math.sqrt(q)*L)}}
export const need=lv=>Math.round(16+lv*9+lv*lv*.16);
export const foeXp=(m,own)=>{const c=MON[m.id],b=(9+m.lv*3.6)*(.8+c.r*.1)*(m.boss?2.6:1),k=clamp(Math.pow((m.lv+3)/(own+3),1.7),.12,3.2);return b*k};
// レベルを上げて、覚えた技を返す
export function gain(m,xp){const got={lv:0,sk:[]};if(m.lv>=m.cap){m.xp=0;return got}m.xp=(m.xp||0)+xp;while(m.lv<m.cap&&m.xp>=need(m.lv)){m.xp-=need(m.lv);m.lv++;got.lv++;for(const[l,s]of MON[m.id].sk)if(l===m.lv)learn(m,s)&&got.sk.push(s)}if(m.lv>=m.cap)m.xp=0;m.xp=Math.round(m.xp);return got}
export function learn(m,s){if(m.sk.includes(s))return false;m.sk.push(s);if(m.man){if(m.eq.length<4)m.eq.push(s)}else autoEq(m);return true}
const worth=s=>{const k=SKILL[s];return(k.tier||1)*(k.k==='hit'?1.2:1)};
// はじめに付ける4つ: 強い攻撃・まとめて攻撃・助ける技がまざるように
export function autoEq(m){const L=[...m.sk].sort((a,b)=>worth(b)-worth(a)),hit=L.filter(s=>SKILL[s].k==='hit'),one=hit.filter(s=>!SKILL[s].all),all=hit.filter(s=>SKILL[s].all),sup=L.filter(s=>SKILL[s].k!=='hit'),cheap=one.filter(s=>SKILL[s].cost<=1);const o=[];for(const s of[one[0],sup.find(s=>/heal|rev/.test(s))||sup[0],all[0],cheap[0],one[1],sup[1],all[1],...L])if(s&&o.length<4&&!o.includes(s))o.push(s);m.eq=o}
let UID=1;export const setUid=n=>UID=n;export const uid=()=>UID++;
export const WILDCAP=30;
export function make(id,lv,o={}){const m={u:uid(),id,lv,xp:0,cap:Math.max(WILDCAP,Math.min(99,lv+6)),up:0,gen:0,sk:MON[id].sk.filter(([l])=>l<=lv).map(q=>q[1]),eq:[],...o};autoEq(m);return m}
// 属性の相性: 火→風→地→水→火、光⇔闇
const BEAT={火:'風',風:'地',地:'水',水:'火',光:'闇',闇:'光'};
export const eff=(a,b)=>BEAT[a]===b?1.5:BEAT[b]===a&&a!=='光'&&a!=='闇'?.7:1;
export const elemOf=(s,c)=>s.el||c.a;
export function dmg(A,B,s,rnd=Math.random){const st=s.stat==='tec'?A.S.tec*A.m.tec*1.02:A.S.atk*A.m.atk,d=B.S.def*B.m.def,e=eff(elemOf(s,A.c),B.c.a),base=st*st/(st+d)*1.18*s.pw;return Math.max(1,Math.round(base*e*(B.guard?.4:1)*(.93+rnd()*.14)))}
// スカウト: 4体が見せた力 → 光の輪のたまり(0〜.95)
// 力は、立っている味方だけ。ごちそうと くり返しは、その力に掛ける(力が足りない時は、おまけも小さい)
export const scoutPow=a=>Math.max(a.S.atk*a.m.atk,a.S.tec*a.m.tec);
export function scoutRate(P,T,o={}){const c=T.c,pow=P.filter(a=>o.all||a.hp>0).reduce((s,a)=>s+scoutPow(a),0),lack=1-T.hp/T.S.hp,hard=[0,.8,.9,1,1.15,1.3,1.6,2.1,9][c.r]*(c.sp1?1.25:1);
 const x=pow/(T.S.hp*1.15*hard)*(.42+.75*lack)*(o.treat?1.5:1)*(1+(o.tries||0)*.15);
 // 上に行くほど のびにくい曲線。1体たおれた・数が足りない、がいつでも見える
 return clamp(.96*(1-Math.exp(-Math.pow(1.9*x,1.2))),.02,.95)}
// 光の輪の分け前: [{i:何番目の味方,v:長さ,on:立っているか}]。たおれた子の分は、暗い長さ
export function scoutParts(P,T,o={}){const R=scoutRate(P,T,o),A=scoutRate(P,T,{...o,all:1}),sum=f=>P.filter(f).reduce((s,a)=>s+scoutPow(a),0),up=sum(a=>a.hp>0)||1,dn=sum(a=>a.hp<=0)||1;return P.map((a,i)=>({i,on:a.hp>0,v:a.hp>0?R*scoutPow(a)/up:Math.max(0,A-R)*scoutPow(a)/dn})).sort((a,b)=>b.on-a.on)}
// ---- 配合
const GROUP=/^(火|水|地|風|光|闇|[a-z]+?)(\d?)$/;
export const fits=(r,m)=>{const[,g,n]=r.match(GROUP),c=MON[m.id];return(c.a===g||c.kind===g)&&(!n||c.r>=+n)};
const RECS=MONS.filter(m=>m.rec);
// あとの弾で足した子。前からいる子どうしの配合の候補は変えず、決まりの子だけが1つ増える
export const isNew=m=>+m.sh>=22;
const byKE={};for(const m of MONS)if(m.hab&&!m.sp1&&m.r<6)(byKE[m.kind+m.a]??=[]).push(m);
// 2体から生まれる候補。いちばん先が特別な子。どの2体でも、かならず2つ以上ある
export function births(a,b,S){const o=[],nr=[],put=(id,t)=>{if(!o.some(q=>q.id===id))o.push({id,t})},A=MON[a.id],B=MON[b.id];
 for(const m of RECS){const[r0,r1]=m.rec;if((a.id===r0&&fits(r1,b))||(b.id===r0&&fits(r1,a))){if(m.god&&!(S?.clear))continue;isNew(m)?nr.push({id:m.id,t:'rec'}):put(m.id,'rec')}}
 const nx=isNew(A)||isNew(B),okm=m=>nx||!isNew(m),k0=o.length;
 // 体は片方、属性はもう片方から
 const top=Math.min(5,Math.max(A.r,B.r)+(Math.min(a.lv,b.lv)>=20?1:0));for(const[p,q]of[[A,B],[B,A]]){const L=(byKE[p.kind+q.a]||[]).filter(m=>okm(m)&&m.r<=top&&m.id!==A.id&&m.id!==B.id).sort((x,y)=>y.r-x.r||(x.id<y.id?-1:1));if(L[0])put(L[0].id,'mix')}
 if(!A.god||S?.clear)put(A.id,'same');if(!B.god||S?.clear)put(B.id,'same');
 if(o.length<2){const L=MONS.filter(m=>okm(m)&&m.hab&&!m.sp1&&m.r<=top&&m.kind===A.kind&&m.id!==A.id&&m.id!==B.id).sort((x,y)=>y.r-x.r||(x.id<y.id?-1:1));if(L[0])put(L[0].id,'mix')}const q=o.slice(0,6).filter(z=>!nr.some(r=>r.id===z.id));q.splice(Math.min(k0,6),0,...nr);return q}
export const BREEDLV=10;
export const canBreed=(a,b)=>a&&b&&a.u!==b.u&&!a.lock&&!b.lock&&a.lv>=BREEDLV&&b.lv>=BREEDLV;
export function child(a,b,id){const gen=Math.max(a.gen,b.gen)+1,lv=Math.max(1,Math.floor((a.lv+b.lv)/4)),up=Math.min(120,Math.round((a.up+b.up)/2+Math.abs(a.up-b.up)*.3+3+(a.lv+b.lv)/22)),cap=Math.min(99,Math.max(a.cap,b.cap)+8);
 const m={u:uid(),id,lv,xp:0,cap,up,gen,sk:MON[id].sk.filter(([l])=>l<=lv).map(q=>q[1]),eq:[],par:[a,b].map(p=>({id:p.id,lv:p.lv,g:p.gen,par:p.par?.map(q=>({id:q.id}))}))};
 for(const s of[...a.eq,...b.eq])if(!m.sk.includes(s)&&!SKILL[s].god)m.sk.push(s);autoEq(m);return m}
