// 記録のまもり: この機械の中(1つ前の控えつき)と、IDのネット保存
// ネットの置き場は、モンスターレリックと同じ場所の中の「~ID」。カードゲームのIDとは、頭の ~ でまざらない
import*as G from'./core/game.js';
const KEY='monreri-save',PREV='monreri-prev',DKEY='monreri-dev',FB={key:'AIzaSyBtHJIu3qhfg0g7gfG64euPs97xSBmLAq8',db:'https://digimoncard-ia1c84-default-rtdb.firebaseio.com',box:'efudaSaves/~'};
const ok=o=>o&&typeof o==='object'&&o.box&&o.party&&o.prog;
const read=k=>{try{const o=JSON.parse(localStorage.getItem(k)||'null');return ok(o)?o:null}catch{return null}};
export const st={bad:0,net:'',fork:null,busy:false};// bad=この機械に書けない net=''/wait/ok/ng fork=ほかの機械の新しい記録
let subs=[];export const onState=f=>subs.push(f);const tell=()=>subs.forEach(f=>{try{f()}catch(e){console.warn(e)}});
let DEV;try{DEV=localStorage.getItem(DKEY);if(!DEV){DEV=Math.random().toString(36).slice(2,12);localStorage.setItem(DKEY,DEV)}}catch{DEV='x'+Math.random().toString(36).slice(2,12)}
let lastPrev=0;
// 書く前に、今ある正しい記録を控えにまわす(20秒に1回まで。続けて書いても控えが同じ物にならないように)
export function write(s=G.S,force){try{const cur=localStorage.getItem(KEY);if(cur&&(force||Date.now()-lastPrev>20000)&&read(KEY)){localStorage.setItem(PREV,cur);lastPrev=Date.now()}const t=JSON.stringify(s);localStorage.setItem(KEY,t);const good=localStorage.getItem(KEY)===t;if(st.bad!==+!good){st.bad=+!good;tell()}return good}catch(e){if(!st.bad){st.bad=1;tell()}return false}}
export function boot(){const a=read(KEY),b=a?null:read(PREV);G.load(a||b||undefined);G.bind(s=>{write(s);queue()});st.back=!a&&!!b;return!!(a||b)}
export const hasPrev=()=>read(PREV);
export const restorePrev=()=>{const p=read(PREV);if(!p)return false;const c=localStorage.getItem(KEY);G.load(p);localStorage.setItem(KEY,JSON.stringify(G.S));if(c)localStorage.setItem(PREV,c);return true};
// ---- ネット
export const normId=v=>String(v||'').normalize('NFKC').trim().toLowerCase(),idOk=id=>/^[a-z0-9ぁ-んァ-ヶー_-]{2,10}$/.test(id);
let tok=null,exp=0;const to=(p,ms=9000)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n(new Error('time')),ms))]);
async function auth(){if(tok&&Date.now()<exp)return tok;const j=await(await to(fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FB.key}`,{method:'POST',headers:{'Content-Type':'application/json'},body:'{"returnSecureToken":true}'}))).json();if(!j.idToken)throw new Error('auth');tok=j.idToken;exp=Date.now()+50*6e4;return tok}
const url=async(id,pre='')=>`${FB.db}/${FB.box}${pre}${encodeURIComponent(id)}.json?auth=${await auth()}`;
const get=async(id,pre)=>{const r=await to(fetch(await url(id,pre),{cache:'no-store'}));if(!r.ok)throw new Error('net '+r.status);const d=await r.json();if(!d?.data)return null;const o=JSON.parse(d.data);return ok(o)?{save:o,at:d.at,dev:o.dev||''}:null};
const putNet=async(id,o,at,pre)=>{const r=await to(fetch(await url(id,pre),{method:'PUT',body:JSON.stringify({data:JSON.stringify({...o,dev:DEV}),at})}));if(!r.ok)throw new Error('put '+r.status)};
export const find=id=>get(id);
let bakDone='',last=0,timer=null,sent=0;
// 送る。ほかの機械があとから進めていたら、上書きせずに止めて知らせる
export async function push(force){const S=G.S;if(!S.id||st.busy)return'no';if(st.fork&&!force)return'fork';st.busy=true;st.net='wait';tell();const at0=S.at;try{const h=await get(S.id);if(h&&!force&&h.dev!==DEV&&h.at!==(S.cloudAt||0)){st.fork=h;st.net='ng';return'fork'}
  if(h&&bakDone!==S.id){await putNet(S.id,h.save,h.at,'~').catch(()=>{});bakDone=S.id}
  const at=Date.now();await putNet(S.id,S,at);S.cloudAt=at;S.cloudOf=at0;last=at;sent=at0;st.fork=null;st.net='ok';write(S);return'ok'}catch(e){console.warn('保存(ネット)',e.message);st.net='ng';return'ng'}finally{st.busy=false;tell()}}
export const unsent=()=>!!G.S.id&&sent!==G.S.at;
function queue(){if(!G.S.id||timer||st.fork)return;timer=setTimeout(async()=>{timer=null;const r=await push();if(r==='ng')setTimeout(queue,30000);else if(unsent()&&r==='ok')queue()},Math.max(5000,25000-(Date.now()-last)))}
// 起動の時: ネットの方が新しければ、それを使う
export async function pull(){const S=G.S;if(!S.id)return'no';try{const h=await get(S.id);if(!h){return push(true)}if(h.at!==(S.cloudAt||0)&&h.dev!==DEV){if(S.at!==S.cloudOf){st.fork=h;st.net='ng';tell();return'fork'}adopt(h.save,S.id,h.at);return'got'}st.net='ok';if(S.at!==S.cloudOf)await push();tell();return'same'}catch{st.net='ng';tell();return'ng'}}
export function adopt(o,id,at){write(G.S,true);const keep=G.S.set;G.load(o);G.S.id=id;G.S.cloudAt=at;G.S.cloudOf=G.S.at;if(keep)G.S.set=G.S.set||keep;delete G.S.dev;st.fork=null;st.net='ok';sent=G.S.at;return write(G.S)}
export async function claim(id){const S=G.S,b=[S.id,S.cloudAt,S.cloudOf];if(await get(id))return'used';S.id=id;S.cloudAt=0;S.at=Date.now();const r=await push(true);if(r!=='ok'){[S.id,S.cloudAt,S.cloudOf]=b;write(S);return'ng'}return'ok'}
export const choose=async mine=>{const f=st.fork;if(!f)return;if(mine)return push(true);adopt(f.save,G.S.id,f.at);tell()};
// 写し身: ほかの人の手持ちだけをもらう
export async function shadow(id){const h=await get(id);if(!h)return null;const p=h.save.party.map(u=>h.save.box[u]).filter(m=>m&&G.MON[m.id]).map(({id,lv,up,gen,sk,eq,cap})=>({id,lv,up,gen,sk:sk||[],eq:eq||[],cap}));if(!p.length)return null;G.S.shadow[id]={team:p,name:id,at:Date.now()};G.save();return G.S.shadow[id]}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G.S.id&&unsent())push()});
