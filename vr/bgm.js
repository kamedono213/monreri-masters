// 音楽。場面ごとに曲をまぜ、1曲が終わったら同じ場面の次の曲へ。土地・町・図書館などは、戻ってきたら続きから
// 曲の表は 自作ゲーム/_BGM倉庫/割り当て_モンレリマスターズ/場面.json と同じ
export const SCENES={
 title:['peri_unknownworld','peri_overworld_orchestra'],
 land:['peri_overworld3','peri_overworld2','peri_overworld_folk','peri_prairie3','peri_breeze2','kevin_americana'],
 land_asia:['peri_michikusa3','kevin_shenyang'],land_desert:['peri_desert2','kevin_desert_city'],
 land_snow:['peri_snowy_day2','amacha_fjordnosundakaze'],land_jungle:['peri_lost_place6','kevin_digya'],
 sea:['amacha_arashinokoukai','kevin_captain_scurvy'],deepsea:['peri_wonder3','amacha_shinkaigyonoyuuei'],
 town:['peri_harvest_festival','peri_harvest3','peri_folk_dance','kevin_thatched_villagers'],
 night:['peri_night2','amacha_tsukiakarinoteien'],home:['kevin_farm','peri_laid_back2'],library:['peri_teatime','kevin_suonatore_di_liuto'],
 battle:['peri_fight3','peri_battlefield3','peri_battlefield4','peri_battlefield5','peri_raid_ethnic','peri_flap2','peri_blast2','kevin_impact_allegretto'],
 boss:['peri_raid3','peri_dramatic2'],god:['peri_dramatic5','peri_epicbattle2'],cup:['peri_strategy6','peri_strategy3'],
 win:['kevin_winner_winner','peri_positive_happy'],friend:['peri_gentle_theme','peri_music_box_gentle'],ending:['peri_unknownworld2'],
};
// 土地 → [場面, はじめの曲の番号]。同じ場面の土地どうしは、はじめの曲を変える
const AT={jp:['land_asia',0],cn:['land_asia',1],in:['land_desert',1],eg:['land_desert',0],kh:['land_jungle',0],br:['land_jungle',1],hw:['land_jungle',0],ru:['land_snow',0],is:['land_snow',1],aq:['land_snow',0],
 ro:['night',1],s2:['night',0],s1:['sea',1],s3:['sea',0],s4:['sea',1],au:['deepsea',0],dp:['deepsea',1],top:['cup',0],
 it:['land',0],ke:['land',1],pe:['land',2],gb:['land',3],ca:['land',4],us:['land',5],fr:['land',3]};
const TOWN=['jp','cn','kh','eg','ro','ru','is','us','br','au','in','ke','it','fr','gb','ca','pe','hw','aq','dp'];
// 1回ごとに曲が変わる場面(続きからにしない)
const FRESH=['battle','boss','god','win','friend','ending'];
export const landKey=id=>'land:'+id,townKey=id=>id==='top'?landKey(id):'town:'+id,libKey=id=>'lib:'+id;
const plan=k=>{const[a,id]=k.split(':'),i=Math.max(0,TOWN.indexOf(id));if(a==='land'&&id)return AT[id]||['land',0];if(a==='town'&&id)return['town',i%4];if(a==='lib')return['library',i%2];return[k,-1]};

const el=new Audio();el.preload='auto';let key='',cur='',f=1,tm=0,fails=0,hid=false,re=0,vol=()=>.46;const bag={},mem={},recent={};
const lv=()=>{el.volume=Math.max(0,Math.min(1,vol()*f))};
const fade=(to,ms,then)=>{clearInterval(tm);const a=f,t0=performance.now();tm=setInterval(()=>{const p=Math.min(1,(performance.now()-t0)/ms);f=a+(to-a)*p;lv();if(p>=1){clearInterval(tm);then?.()}},40)};
/* まぜた順に1つ出す。続けて同じ曲は出さない */
const mix=(s,not)=>{const b=bag[s]??=[];if(!b.length||b.length===1&&b[0]===not&&SCENES[s].length>1){b.length=0;b.push(...SCENES[s]);for(let i=b.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[b[i],b[j]]=[b[j],b[i]]}}if(b.length>1&&b[0]===not)b.push(b.shift());return b.shift()};
const run=()=>{if(key&&cur&&!hid)el.play().catch(()=>{})};
function put(n,t=0){cur=n;el.src='audio/bgm/'+n+'.mp3';if(t>0)el.currentTime=t;f=.05;lv();run();fade(1,700)}
function start(){const[s,i]=plan(key),m=mem[key];if(m){delete mem[key];return put(m.n,m.t)}const n=i>=0?SCENES[s][i]:mix(s,recent[s]);recent[s]=n;put(n)}
function step(){const[s]=plan(key),n=mix(s,cur);recent[s]=n;put(n)}
el.addEventListener('ended',()=>{if(key)step()});el.addEventListener('playing',()=>fails=0);
// 読めない時は、少し待って次の曲。3回だめなら、場面が変わるまで静かに
el.addEventListener('error',()=>{if(key&&cur&&++fails<3){clearTimeout(re);re=setTimeout(()=>{if(key&&el.error)step()},2500)}});
// 場面の名前を渡すと曲が変わる('' は止める、なしは音の大きさだけ合わせる)
let on='';// いま鳴っている曲の場面(消える途中で場面が変わっても、続きの場所をまちがえない)
export const music=k=>{if(k===undefined||k===key)return lv();const s=on&&plan(on)[0];if(on&&cur&&!FRESH.includes(s)&&!el.error&&!el.ended)mem[on]={n:cur,t:el.duration-el.currentTime<8?0:el.currentTime};
 const was=on;on='';key=k;fails=0;clearTimeout(re);const go=()=>{on=key;start()};if(!k)return fade(0,350,()=>el.pause());if(!was&&el.paused){clearInterval(tm);go()}else fade(0,Math.max(40,350*f),go)};
export const musicOn=()=>{hid=false;run()},musicOff=()=>{hid=true;el.pause()},setVol=v=>{vol=v;lv()},nowBgm=()=>({key,cur,on:!el.paused,t:el.currentTime,vol:el.volume,err:!!el.error,el});
