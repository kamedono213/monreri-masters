// 入口: VRのはじまりと終わり、毎コマのくり返し、場面のつながり
import{THREE,app,scene,cam,rig,hands,readHands,readHead,sticks,UI,HC,HF,headYaw,go,pointAll,goBack,panels,closePanel,se,music,musicOn,musicOff,CR,oops,put,moving,fadeTo}from'./base.js';
import*as G from'../core/game.js';import{LAND}from'../core/lands.js';import{MON}from'../core/calc.js';import{TALK,CUPT}from'../core/talk.js';import*as K from'../save.js';
import{battle}from'./battle.js';import{field,say,toast,hint}from'./field.js';import*as Sc from'./scenes.js';import{library}from'./library.js';import{shelf,forkAsk}from'./shelf.js';import{openMenu,closeMenu,menuOpen,menuTick,menuDbg,applySeat}from'./menu.js';
const $=q=>document.querySelector(q),Q=new URLSearchParams(location.search),R=app.R,S=()=>G.S;$('#xr').append(R.domElement);
// ======== 場面のつながり
const AQ=[];let aq=false;const ach=async()=>{AQ.push(...G.checkAch());if(aq)return;aq=true;try{while(AQ.length){await UI.wait(600);if(moving||app.stage?.name==='battle'||panels.some(p=>p.modal))continue;const n=AQ.splice(0,AQ.length>2?99:1);se('lv');toast('★ じっせき　'+(n.length>1?n.length+'こ たっせい！':n[0]),2000,'#7affd0');await UI.wait(1700)}}finally{aq=false}};
export const ev={ach,
 // 記録えらび。えらんだら、ネットの新しい記録を確かめてから始める。返事がおそい時は待たずに始め、おくれた返事は記録に書かない
 shelf(){AQ.length=0;K.play(false);return go(()=>shelf(ev))},
 async enter(k){if(k?!K.use(k):!K.blank())return'ng';applySeat();music();if(k&&S().id){const r=await Promise.race([K.pull(),new Promise(q=>setTimeout(()=>q('late'),6000))]);if(!app.ses)return'back';if(r==='fork'){const f=K.st.fork,i=f?await forkAsk(f):-1;if(i<0)return'back';const q=await K.choose(i===1);if(!app.ses)return'back';if(q!=='ok')return'net'}}if(K.curKey()!==k&&k)return'back';K.play(true);applySeat();music();await start();return'ok'},
 area(id,ar,o={}){const l=LAND[id];if(l.t==='sea')return ev.sea(id);const first=!S().prog[id];if(ar)G.go(id,ar);else{S().land=id;G.prog(id);if(['main','side'].includes(l.t))S().town=id;G.save()}return go(()=>field(id,ar,ev,{title:o.title||first||ar===0&&o.title,...o})).then(st=>{ach();return st})},
 sea:(id,o)=>go(()=>Sc.sea(id,ev,o)),globe:()=>go(()=>Sc.globe(ev)),ranch:()=>go(()=>Sc.ranch(ev)),altar:()=>go(()=>Sc.altar(ev)),library:at=>go(()=>library(ev,at)),
 async shop(){await Sc.shop();},menu:(p,a)=>openMenu(ev,p,a),mon:u=>openMenu(ev,'mon',{u}),got:(m,t)=>Sc.meet(m.id,t).then(ach),
 async mirror(){const id=await Sc.mirror();if(id)ev.battle({kind:'shadow',id,ar:1,...Sc.shadowFoes(id)},{x:HC.x,z:HC.z})},
 battle(q,at){const id=q.id,ar=q.ar,l=LAND[id]||LAND[S().land],back=at&&{...at,yaw:headYaw()},la=S().land,isTown=app.stage?.name==='town',p=G.prog(LAND[id]?id:la),lamp0=p.lamp[ar-1]||0,sea0=p.sea,cr0=S().crest.length;return go(()=>battle({...q,scene:q.kind==='shadow'?'altar':l.scene},(w,r)=>after(w,r).catch(oops)));
  async function after(w,r){
   if(q.kind==='shadow'){await ev.area(la,0,{at:back});return say('sage',[w==='win'?'みごと！ 写し身に勝ったな。本人にも教えてやるといい。':'強い写し身じゃったな。仲間を育てて、また いどもう。'])}
   if(q.kind==='cup'){if(w!=='win'){await ev.area('top',0);return say('sage',['おしかったのう。勝ちぬいた所から、また いどめるぞ。'])}if(r.clear)return go(()=>Sc.ending(ev)).then(ach);if(q.again&&ar<4)S().cupA=ar+1;if(ar===4)S().cupA=0;G.save();await ev.area('top',0);return say(q.who,[CUPT[ar][1]])}
   if(l.t==='sea'){if(w==='lose'){await ev.area(S().town,0);return say('sage',['波にのまれて、港までもどされたようじゃな。船の進みは そのままじゃ。'].concat(hint(S().town).slice(1)))}if(q.kind==='sea'&&w==='win'&&r.first){const n=G.next();await go(()=>Sc.sea(id,ev,{lit:1}));await say('captain',['やったな！ 海が しずかになった。','ほら、見えてきたぞ。次の陸だ！']);return ev.area(n,0,{title:1})}return ev.sea(id,{lit:p.sea>sea0}).then(ach)}
   if(w==='lose'){await ev.area(id,0);return say('sage',['みんな元気になったぞ。くやしい気持ちは、次の力になる。'].concat(hint(id).slice(1)))}
   if(w==='win'&&q.kind==='guard'){if(q.again){return ev.area(id,ar,{at:back})}const god=G.GODF[id];await go(()=>field(id,ar,ev,{at:back,quiet:1}));app.stage.setBusy(true);await Sc.medal(id);await say(q.who,[TALK[id].a]);if(god){app.stage.setBusy(false);toast('奥に、巨大な神があらわれた！',2400,'#ff9a8a');se('big');return ach()}return won(id)}
   if(w==='win'&&q.kind==='god'){await go(()=>field(id,ar,ev,{at:back,quiet:1}));app.stage.setBusy(true);await Sc.medal(id,1);return won(id)}
   if(w==='win'&&q.kind==='post'){await go(()=>field(id,ar,ev,{at:back}));if(r.first){await say('sage',[id==='aq'?'氷の大陸の主に勝つとは！ ……地球儀に、もう1つ光がともったぞ。海の、いちばん深い所じゃ。':'光のとどかない海の底まで、旅をしたんじゃな。もう、わしが教える事は なにもない。おまえが、世界一の旅人じゃ！'])}return ach()}
   await ev.area(id,ar,{at:back,lit:(p.lamp[ar-1]||0)>lamp0})}
  async function won(id){await ev.area(id,0);const n=G.next();if(n)await say('sage',n==='top'?['10この紋章が そろった！ ついに、頂の大祭じゃ。','地球儀で「頂の大祭」をえらびなさい。日本の、雲の上じゃ。']:hint(id))}}};
const start=()=>S().party.length?ev.area(['main','side','post','top'].includes(LAND[S().land]?.t)?S().land:S().town,0,{title:1}):go(()=>Sc.opening(ev));
// ======== 毎コマ
let lt=0,live=false;const tick=(t,f)=>{const now=t/1000,dt=Math.min(.05,Math.max(.001,now-lt));lt=now;if(!live)return;readHead();readHands(dt);UI.update(dt);const modal=panels.some(p=>p.modal);
 for(const h of hands){/* 左の中指をにぎって さそっている間、X は ごちそう */if(h.ad&&h.src?.handedness==='left'&&h.sq>.5&&!modal&&app.stage?.SK)continue;if(h.ad&&!moving&&(!modal||menuOpen())&&!app.stage?.busy?.()&&!['open','shelf'].includes(app.stage?.name)){h.ad=false;menuOpen()?closeMenu():openMenu(ev);se('tap')}if(h.back){h.back=false;goBack()}}
 sticks();const st=app.stage;if(st)try{st.update(dt,now)}catch(e){oops(e)}menuTick(now);pointAll(dt,now);
 const c=R.xr.isPresenting?R.xr.getCamera():cam;c.updateMatrixWorld();CR.ear?.(HC,HF);R.render(scene,cam);if(Q.has('iwer'))window.VI={calls:R.info.render.calls,tri:R.info.render.triangles,geo:R.info.memory.geometries,tex:R.info.memory.textures}};
R.setAnimationLoop(tick);
// ======== VRのはじまり
const say1=t=>$('#msg').innerHTML=furi(t),btn=$('#vr');
export async function begin(){if(app.ses)return;btn.disabled=true;CR.open();try{const q=navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});const s=await q;app.ses=s;await R.xr.setSession(s);document.body.classList.add('in-xr');say1('');applySeat();live=true;s.addEventListener('visibilitychange',()=>{s.visibilityState==='hidden'?musicOff():musicOn()});
  s.addEventListener('end',()=>{live=false;app.ses=null;closeMenu();music('');for(const p of[...panels])closePanel(p.p);document.body.classList.remove('in-xr');btn.disabled=false;const st=app.stage;app.stage=null;if(st){scene.remove(st.root);st.free?.()}K.play(false);if(st&&st.name!=='shelf'&&S().party.length){G.save();K.write(true);if(S().id)K.push()}K.settle();dispatchEvent(new Event('mm-end'));if(sessionStorage.getItem('mm_up')){sessionStorage.removeItem('mm_up');dispatchEvent(new Event('mm-renew'))}});
  await UI0(120);await ev.shelf()}catch(e){app.ses?.end?.().catch?.(()=>{});app.ses=null;live=false;btn.disabled=false;say1('はじめられませんでした。もう一度 おしてください');oops(e)}}
const UI0=ms=>new Promise(r=>setTimeout(r,ms));
if(Q.has('iwer'))window.VT={app,G,ev,go,Sc,field,hands,panels,HC,UI,openMenu,closeMenu,menuDbg,scene,rig,cam,put,K,THREE,get moving(){return moving}};
window.VREADY=true;
