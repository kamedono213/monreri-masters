// 旅の記録と、できる事。画面はここをよぶだけ(自動の旅も同じ物を使う)
import{MONS}from'./mons.js';import{LANDS,LAND,MAIN}from'./lands.js';import{GUARD,SEABOSS,GODF,CUP,GIFT,POSTB}from'./teams.js';
import{MON,isNew,make,gain,foeXp,stats,child,births,canBreed,setUid,autoEq,clamp,uid,learn,BREEDLV,scoutRate,scoutParts}from'./calc.js';import{Fight}from'./fight.js';import{readN,allLibs,books}from'./books.js';import{SKILL}from'./skills.js';
export const BOXMAX=150,AREAS={main:3,side:2,post:3,top:1},LAMPS={main:3,side:3,post:4},SEALEN=5;
export const ITEMS={herb:{name:'きず薬',price:40,tx:'1体の体力を回復'},herball:{name:'みんなの薬',price:140,tx:'みんなの体力を回復'},bell:{name:'めざめの鈴',price:160,tx:'たおれた子を起こす'},treat:{name:'ごちそう',price:90,tx:'スカウトの光がふえる'}};
export const fresh=()=>({v:1,at:0,id:null,cloudAt:0,start:null,party:[],box:{},n:1,gold:120,items:{herb:3,herball:0,bell:1,treat:2},seen:{},got:{},born:{},land:'jp',town:'jp',prog:{},crest:[],gods:[],cup:0,clear:0,ach:{},st:{bat:0,win:0,lose:0,sc:0,try:0,br:0,all:0,box:0,sec:0},shadow:{},read:{},told:{},set:{spd:1,bgm:.5,se:.8,turn:30,seat:0}});
export const fill=o=>{const f=fresh(),r={...f,...o};for(const k of['items','st','set','told','prog','shadow','ach','read'])r[k]={...f[k],...(o?.[k]||{})};return r};
export let S=fresh();let onSave=()=>{};
export const bind=f=>onSave=f;export const load=o=>{S=fill(o);setUid(S.n);return S};
export const save=()=>{S.n=Math.max(S.n,...Object.keys(S.box).map(k=>+k+1),1);S.at=Date.now();onSave(S)};
export const party=()=>S.party.map(u=>S.box[u]).filter(Boolean);
export const ranch=()=>Object.values(S.box).filter(m=>!S.party.includes(m.u));
export const prog=l=>S.prog[l]??={ar:1,lamp:[0,0,0],box:{},boss:0,sp:0,req:0,sea:0};
export const count=()=>Object.keys(S.got).length;
// 仲間にしたことがあるか: 0=ない 1=あるが今はいない 2=今もいる(手持ちとまきば)
export const own=id=>!S.got[id]?0:Object.values(S.box).some(m=>m.id===id)?2:1;
export const see=id=>{S.seen[id]=(S.seen[id]||0)+1};
export function begin(id){const m=make(id,5);S.start=id;S.box[m.u]=m;S.party=[m.u];S.got[id]=1;see(id);save();return m}
export const full=()=>Object.keys(S.box).length>=BOXMAX;
export function add(m){if(full())return false;S.box[m.u]=m;S.got[m.id]=(S.got[m.id]||0)+1;see(m.id);if(S.party.length<4)S.party.push(m.u);return true}
export function release(u){if(!S.box[u]||S.box[u].lock||Object.keys(S.box).length<=1)return false;if(S.party.length===1&&S.party[0]===u)return false;delete S.box[u];S.party=S.party.filter(k=>k!==u);save();return true}
// 手持ちとまきばの入れかえ(いつでも)。手持ちは1体より少なくならない
export function swap(slot,u){if(u&&!S.box[u])return false;const i=u?S.party.indexOf(u):-1;if(i>=0){if(slot>=S.party.length)return false;[S.party[i],S.party[slot]]=[S.party[slot],S.party[i]]}else if(u){if(slot<S.party.length)S.party[slot]=u;else S.party.push(u)}else{if(S.party.length<=1)return false;S.party.splice(slot,1)}save();return true}
export function equip(u,sk){const m=S.box[u];if(!m||!m.sk.includes(sk))return false;m.man=1;if(m.eq.includes(sk)){if(m.eq.length<=1)return false;m.eq=m.eq.filter(k=>k!==sk)}else{if(m.eq.length>=4)m.eq.shift();m.eq.push(sk)}save();return true}
// ---- 旅
export function open(id){const l=LAND[id];if(l.t==='post')return id==='aq'?!!S.clear:!!S.clear&&!!prog('aq').boss;if(l.t==='side')return!!S.prog[l.near]&&(LAND[l.near].t==='sea'?prog(l.near).boss:prog(l.near).ar>=2||prog(l.near).boss);const i=MAIN.indexOf(id);return i===0||!!prog(MAIN[i-1]).boss}
export const next=()=>MAIN.find(id=>id==='top'?!S.clear:!prog(id).boss)||null;
export const areaN=id=>AREAS[LAND[id].t]||1;
const lerp=(a,b,k)=>a+(b-a)*k;
export const lvAt=(id,ar,rnd=Math.random)=>{const l=LAND[id],n=areaN(id);return Math.max(2,Math.round(lerp(l.lv[0],l.lv[1],clamp((ar-1+rnd()*.8)/n,0,1))))};
export const wilds=(id,ar)=>MONS.filter(m=>m.hab===id&&!m.sp1&&(LAND[id].t==='sea'||m.ar===ar));
// 野生の1組。まだ仲間にしていない子ほど出やすい
export function wild(id,ar,rnd=Math.random){const L=wilds(id,ar),w=L.map(m=>S.got[m.id]?1:2.6),pick=()=>{let r=rnd()*w.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++)if((r-=w[i])<=0)return L[i];return L[0]};
 const lead=pick(),t=LAND[id].t,early=id==='jp',own=party().length,mx=early?(ar===1?1:ar===2?2:3):t==='post'?5:Math.min(5,own+1),mn=early?1:t==='post'?3:2,n=clamp(mn+Math.floor(rnd()*(mx-mn+1)),1,early?Math.min(mx,own+(ar>1?1:0)):5);
 return[lead,...Array(n-1).fill(0).map(()=>rnd()<.5?lead:pick())].map(m=>make(m.id,Math.max(2,lvAt(id,ar,rnd)-(early&&ar===1&&own<2?2:0)),{up:early&&own<3?-26:-16+Math.min(8,LAND[id].lv[0]/8)}))}
export const special=id=>MONS.find(m=>m.sp1&&m.hab===id);
export function team(T,lv){return T.team.map(q=>{const m=make(q.id,Math.min(99,lv+q.d),{up:T.up||0,boss:1});if(q.hpx)m.hpx=q.hpx;return m})}
// 同じ強い相手に何度も負けたら、少しずつ相手が弱まる(詰まりよけ)
const mercy=k=>Math.min(30,Math.max(0,(S.fail?.[k]||0)-2)*4);
export function foes(kind,id,ar,again=0){const q=foes0(kind,id,ar,again),z=again?0:mercy(kind+id+(kind==='cup'?ar:''));if(q.boss&&kind!=='shadow'&&z)for(const m of q.F)m.up=(m.up||0)-z;return q}
function foes0(kind,id,ar,again){const top=LAND[id]?.lv[1]||0;if(kind==='wild')return{F:wild(id,ar),scout:1};
 if(kind==='guard')return{F:team(GUARD[id],again?70:top),boss:1,who:GUARD[id].who};if(kind==='sea')return{F:team(SEABOSS[id],top),boss:1};if(kind==='god')return{F:team(GODF[id],top),boss:1,god:1};if(kind==='post')return{F:team(POSTB[id],top),boss:1};
 if(kind==='cup')return{F:team(CUP[ar],(again?74:57)+ar),boss:1,who:CUP[ar].who};if(kind==='sp'){const m=special(id),f=make(m.id,Math.min(99,top+2),{up:12,boss:1});f.hpx=1.7;return{F:[f],boss:1,scout:1}}
 if(kind==='shadow'){const s=S.shadow[id];return{F:s.team.map(m=>({...m,u:-1,lock:0})),boss:1,shadow:1}}}
// 戦いの前: どの子も元気な状態から
export function reward(f,kind,id,ar){const r={xp:[],gold:0,join:[]};S.st.bat++;for(const m of f.F)see(m.c.id);
 for(const m of f.gots||[]){const n=make(m.id,m.lv,{up:m.up>0?Math.min(12,m.up):0});if(add(n)){r.join.push(n);S.st.sc++}}
 const fk=kind+id+(kind==='cup'?ar:'');if(f.over!=='win'){if(f.over==='lose'){S.st.lose++;if(f.o.boss)(S.fail??={})[fk]=(S.fail[fk]||0)+1}save();return r}S.st.win++;if(S.fail)delete S.fail[fk];
 if(kind==='shadow'){save();return r}
 const base=f.F.filter(q=>q.hp<=0).map(q=>q.m0);for(const m of Object.values(S.box)){const inP=S.party.includes(m.u);if(r.join.includes(m))continue;const x=base.reduce((a,q)=>a+foeXp(q,m.lv),0)*(inP?1:1/3),lv0=m.lv,g=gain(m,x);if(inP)r.xp.push({u:m.u,x:Math.round(x),lv0,lv:m.lv,sk:g.sk})}
 r.gold=Math.round(base.reduce((a,m)=>a+4+m.lv*1.6,0)*(f.o.boss?3:1));S.gold+=r.gold;advance(kind,id,ar,r);save();return r}
// ---- 歩いたままの戦いとスカウト。計算も ごほうびも、いつものバトルと同じ物を おまかせで回す
const autoRun=(F,o={})=>{const f=new Fight(party(),F,{kind:'wild',scout:1,...o}),ev=[];while(!f.over&&f.turn<40)ev.push(...f.round());if(!f.over)f.over='lose';return{f,ev}};
export const fieldTry=F=>autoRun(F).f.over==='win';
export function fieldFight(F,id,ar){const q=autoRun(F);return{...q,r:reward(q.f,'wild',id,ar)}}
const f1=F=>new Fight(party(),F,{kind:'wild',scout:1});
export const fieldRate=(F,treat)=>{const f=f1(F);return scoutParts(f.P,f.F[0],{treat})};
// おおまかな成功しやすさ 0〜3(率は本当の判定と同じ計算)
export const fieldOdds=(F,treat)=>{const f=f1(F),r=scoutRate(f.P,f.F[0],{treat});return r<.2?0:r<.45?1:r<.7?2:3};
// 先頭の子に、1回だけ声をかける。失敗したら その子はおこる(いつものバトルを始めても、おこったまま)
export function fieldScout(F,id,ar,treat,rnd=Math.random){if(F[0].mad||full())return null;const f=f1(F),T=f.F[0],o={treat:treat&&S.items.treat>0?1:0};if(o.treat)S.items.treat--;const rate=scoutRate(f.P,T,o),parts=scoutParts(f.P,T,o),ok=rnd()<rate;let r=null;if(ok){T.gone=1;T.hp=0;f.got=T;f.gots=[T.m0];f.over='win';r=reward(f,'wild',id,ar)}else{F[0].mad=1;save()}return{ok,rate,parts,r}}
export function advance(kind,id,ar,r={}){const p=prog(id in LAND?id:'jp'),l=LAND[id];if(kind==='wild'&&l.t!=='sea')p.lamp[ar-1]=Math.min(LAMPS[l.t]||3,(p.lamp[ar-1]||0)+1);
 if(kind==='wild'&&l.t==='sea')p.sea=Math.min(SEALEN,p.sea+1);if(kind==='guard'&&!p.boss){if(!S.crest.includes(id))S.crest.push(id);if(!GODF[id])p.boss=1;else p.g1=1;r.crest=id}if(kind==='god'){if(!S.gods.includes(id))S.gods.push(id);p.boss=1;r.god=id}if(kind==='sea'||kind==='post'){r.first=!p.boss;p.boss=1}
 if(kind==='sp'&&S.got[special(id).id])p.sp=1;if(kind==='cup'){S.cup=Math.max(S.cup,ar+1);if(ar===4){if(!S.clear){S.clear=1;r.clear=1}prog('top').boss=1}}}
// 次の道への門が開くか
export const gate=(id,ar)=>prog(id).lamp[ar-1]>=(LAMPS[LAND[id].t]||3);
export function go(id,ar){S.land=id;const p=prog(id);if(ar)p.ar=Math.max(p.ar,ar);if(['main','side'].includes(LAND[id].t))S.town=id;save()}
// 寄り道・町のねがい: その土地の子を見せる
export const wish=id=>{const L=wilds(id,areaN(id)).filter(m=>!isNew(m));return L.sort((a,b)=>b.r-a.r||(a.id<b.id?-1:1))[Math.min(2,L.length-1)]?.id};
export function grant(id){const p=prog(id);if(p.req||!Object.values(S.box).some(m=>m.id===wish(id)))return null;if(GIFT[id]){if(full())return null;const m=make(GIFT[id],Math.max(5,LAND[id].lv[0]-4),{up:10,gen:1});m.cap=Math.min(99,m.lv+18);add(m);p.req=1;save();return{mon:m}}p.req=1;const g=60+LAND[id].lv[1]*12;S.gold+=g;S.items.treat+=2;save();return{gold:g}}
export function buy(k,n=1){const c=ITEMS[k].price*n;if(S.gold<c||(S.items[k]||0)+n>99)return false;S.gold-=c;S.items[k]=(S.items[k]||0)+n;save();return true}
export function chest(id,key){const p=prog(id);if(p.box[key])return null;p.box[key]=1;S.st.box++;const l=LAND[id].lv[1],k=['herb','treat','herball','bell'][(l+key.length*7+key.charCodeAt(key.length-1))%4];S.items[k]+=1;const g=30+l*5;S.gold+=g;save();return{item:k,gold:g}}
export function breed(ua,ub,id){const a=S.box[ua],b=S.box[ub];if(!canBreed(a,b)||!births(a,b,S).some(q=>q.id===id))return null;const c=child(a,b,id),inP=[ua,ub].map(u=>S.party.indexOf(u)).filter(i=>i>=0).sort((x,y)=>x-y);delete S.box[ua];delete S.box[ub];S.box[c.u]=c;S.got[id]=(S.got[id]||0)+1;see(id);S.born[id]??=[a.id,b.id];S.party=S.party.filter(u=>u!==ua&&u!==ub);if(inP.length||!S.party.length)S.party.splice(inP[0]??0,0,c.u);S.st.br++;S.st.gen=Math.max(S.st.gen||0,c.gen);save();return c}
export const power=m=>{const s=stats(m);return s.hp*.5+s.atk+s.def+s.tec+s.spd*.6};
// 記録の一部を、写し身として出す
export const snap=()=>party().map(({id,lv,up,gen,sk,eq,cap})=>({id,lv,up,gen,sk,eq,cap}));
// ---- じっせき
export const ACH=[['a1','はじめての仲間',()=>count()>=2],['a2','4体の手持ち',()=>S.party.length>=4],['b1','20しゅるい',()=>count()>=20],['b2','50しゅるい',()=>count()>=50],['b3','100しゅるい',()=>count()>=100],['b4','200しゅるい',()=>count()>=200],['b5','350しゅるい',()=>count()>=350],['b6',MONS.length+'しゅるい 全部',()=>count()>=MONS.length],['c1','はじめての配合',()=>S.st.br>=1],['c2','配合10回',()=>S.st.br>=10],['c3','配合50回',()=>S.st.br>=50],['c4','5代目の子',()=>(S.st.gen||0)>=5],['c5','10代目の子',()=>(S.st.gen||0)>=10],['c6','配合だけの子 30しゅるい',()=>MONS.filter(m=>!m.hab&&S.got[m.id]).length>=30],
 ['d1','紋章1こ',()=>S.crest.length>=1],['d5','紋章5こ',()=>S.crest.length>=5],['d10','紋章10こ',()=>S.crest.length>=10],['e1','紅蓮神をしずめた',()=>S.gods.includes('is')],['e2','冥毒神をしずめた',()=>S.gods.includes('br')],['e3','蒼海神をしずめた',()=>S.gods.includes('au')],['f1','頂の大祭 優勝',()=>!!S.clear],['f2','南極の主にかった',()=>!!S.prog.aq?.boss],['f3','深い海の主にかった',()=>!!S.prog.dp?.boss],
 ['q1','はじめて本を読んだ',()=>readN(S)>=1],['q2','10冊 読んだ',()=>readN(S)>=10],['q3','30冊 読んだ',()=>readN(S)>=30],['q4','全部の図書館',()=>allLibs(S)],['q5','全部の本を読んだ',()=>readN(S)>=books().length],['g1','寄り道を1つ',()=>LANDS.some(l=>l.t==='side'&&S.prog[l.id]?.req)],['g8','寄り道を全部',()=>LANDS.filter(l=>l.t==='side').every(l=>S.prog[l.id]?.req)],['h1','特別な子と出会った',()=>MONS.some(m=>m.sp1&&S.got[m.id])],['h25','特別な子 25しゅるい',()=>MONS.filter(m=>m.sp1).every(m=>S.got[m.id])],['i1','自分の神が生まれた',()=>['gurenshin','meidokushin','soukaishin'].some(k=>S.got[k])],['i3','3体の神',()=>['gurenshin','meidokushin','soukaishin'].every(k=>S.got[k])],['j1','レベル50',()=>Object.values(S.box).some(m=>m.lv>=50)],['j2','レベル99',()=>Object.values(S.box).some(m=>m.lv>=99)],['k1','スカウト50回',()=>S.st.sc>=50],['k2','100回かった',()=>S.st.win>=100],['l1','宝箱20こ',()=>S.st.box>=20],['m1','写し身にかった',()=>!!S.st.shadow],['n1','記録をまもる',()=>!!S.id],['o1','はじめの3体がそろった',()=>['kuma','dokuhebi','same'].every(k=>S.got[k])]];
export const checkAch=()=>{const n=[];for(const[k,t,f]of ACH)if(!S.ach[k]&&f()){S.ach[k]=1;n.push(t)}if(n.length)save();return n};
export{MON,make,stats,births,canBreed,BREEDLV,autoEq,GODF,GUARD,SEABOSS,CUP,GIFT};
