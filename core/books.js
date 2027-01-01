// 図書館の本。中身は、本当の配合の決まり(mons.js の rec)から自動でくばる。題名と一言だけ手で書く
// S.read = {本のid:1}(記録ごと)。本のid は 土地+番号
import{MONS}from'./mons.js';import{LANDS,LAND}from'./lands.js';import{MON,fits,isNew}from'./calc.js';
// [題名, 一言, いつ増えるか(''=はじめから crest=紋章のあと clear=優勝のあと)]
const T={
 jp:[['はじめての 配合','まずは、近くの道の子で ためしてみよう。'],['桜の道の 生き物','花びらの下には、小さな子がかくれている。'],['霧の島の ふしぎ','霧の朝は、いつもと ちがう子に会える。'],['雲の上から 見た島','旅を終えて もどると、知らない道が見えてくる。','clear']],
 cn:[['石の柱の 住人','柱のかげで、だれかが こちらを見ている。'],['雲の海の 手帳','雲が切れた時だけ、見えるものがある。'],['岩を動かす 本','動かないように見えて、岩も少しずつ変わる。'],['守り手の 書きのこし','紋章を持つ人だけに見せる、岩の家のひみつ。','crest']],
 kh:[['大木の 下で','木の根は、石より 気が長い。'],['森の音 聞きくらべ','夜の森は、昼よりも にぎやかだ。'],['石の都の 絵日記','だれもいない都に、足あとだけが ふえていく。'],['根っこの 地図','旅のあとに読むと、森の広さが よく分かる。','clear']],
 eg:[['砂の下の ものがたり','風がふくたび、砂の下から 何かが出てくる。'],['ひなたの 生き物','日かげを見つけるのが、上手な子たち。'],['川ぞいの 観察帳','水のそばには、みんなが集まる。'],['光の守り手の 本','光にかざすと、文字がうかぶ。','crest']],
 ro:[['霧の森の 夜話','ろうそくを1本 つけてから、読みなさい。'],['古い城の そうじ番','ほこりの中にも、だれかが住んでいる。'],['月夜の さんぽ道','月が明るい夜は、かげが2つになる。']],
 ru:[['氷の下の 光','こおった湖の下で、何かが光っている。'],['ふぶきの夜の 本','外に出られない日は、本を読むにかぎる。'],['冬毛の 図かん','寒い土地の子は、みんな ふかふかだ。'],['氷の都の かくし本','氷がとけると、読めなくなるという。','crest']],
 is:[['湯けむりの むこう','お湯のそばは、冬でも あたたかい。'],['火と氷の けんか','どちらも、相手がいないと 目立たない。'],['オーロラの 数え方','色が変わるたび、名前がふえていく。'],['火の山の 書','山がしずかな日に だけ、開いてよい。','clear']],
 us:[['赤い谷の しま模様','しまの1本が、とほうもなく長い時間。'],['雷雲を 追いかけて','光ってから音がするまで、数をかぞえよう。'],['荒野の 足あと帳','足あとを見れば、だれが急いでいたか分かる。'],['雷の守り手の メモ','字がらんぼうで、読むのに時間がかかる。','crest']],
 br:[['光るきのこの 夜','明かりを消すと、森が光りだす。'],['大密林の 上と下','高い枝の上にも、もう1つの森がある。'],['きれいな毒の 本','きれいな色は「さわるな」の合図かもしれない。']],
 au:[['サンゴの 町案内','サンゴのすき間は、小さな子の家。'],['青い海の 色えんぴつ','同じ青は、1つもない。'],['潮の 満ち引き','海は、1日のうちに 行ったり来たりする。'],['海の守り手の 日記','ぬれても やぶれない紙で できている。','crest']],
 in:[['香辛料の 市','くしゃみをする子は、近くに いるはずだ。'],['大きな川の 一日','朝と夕で、川の色がちがう。']],
 ke:[['草原の 大行進','雨のあとを追って、みんなが歩いていく。'],['一本の木の かげで','木のかげは、みんなの休けい所。']],
 it:[['石の闘技場の うら側','勝った子も負けた子も、うらでは友だち。'],['広場の 絵かき','石だたみに、だれかの絵が残っている。']],
 fr:[['ラベンダーの 丘','むらさき色の丘で、羽の音がする。'],['おもちゃ屋の 夜','店がしまると、たなの上が さわがしい。']],
 gb:[['時計塔の 音','かねの音を、いくつ数えられるかな。'],['霧の町の あるき方','角を曲がるたび、だれかとすれちがう。'],['まよなかの 13時','どの本にも のっていない子が、世界のどこかに いるという。','clear']],
 ca:[['もみじの 森','赤い葉の下は、小さな子の かくれ場所。'],['青い湖の ほとり','湖があんなに青いのは、細かい石のせい。']],
 pe:[['雲の山の 道','雲が、足の下を 流れていく。'],['空から見る 絵','地上では、大きすぎて 分からない。']],
 hw:[['火の山と 波','新しい島は、今も 海の底で育っている。'],['南の島の 夕焼け','日がしずむと、海の色が 火の色になる。'],['溶けた岩の 本','あつくて、長くは 持っていられない。','clear']],
 aq:[['白い大陸の 記録','見わたすかぎり、足あとは 自分のだけ。'],['氷の 奥の声','氷がきしむ音は、だれかの声に にている。'],['世界の はしの本','ここから先は、地図に のっていない。']],
 dp:[['光のとどかない 所','ここでは、光る子が 道しるべ。'],['海の底の 図かん','だれも見たことのない子ほど、もう近くにいる。'],['さいごの 本棚','本に ない子は、自分で 見つけるしかない。']]};
// あとの弾の本。[土地, 題名, 一言, いつ, のせる子]。前からある本の中身は変えない
const ADD=[['ca','神食みの森の 入口','森が大きくなる音を、聞いたことはあるかな。','',['hanazono','haetori','suishochu','momijii']],['br','神を食べた 大樹','根っこの先をたどると、むかしの神さまに会えるという。','clear',['omenmukade','bonsaizou','yamibane','kamihami']]];
const OLD=MONS.filter(m=>!isNew(m));
export const LIBS=Object.keys(T);
// 旅の順(寄り道は、開く土地のすぐあと)
const ORD=(()=>{const o=[];for(const l of LANDS.filter(l=>['main','sea'].includes(l.t))){o.push(l.id);for(const s of LANDS)if(s.t==='side'&&s.near===l.id)o.push(s.id)}return[...o,'top','aq','dp']})();
// その土地までの旅で 手に入る子。野生 → 配合で生まれる子 を、増えなくなるまで
const reach=()=>{const by={},all=new Set(),R=OLD.filter(m=>m.rec&&!m.god);for(const l of ORD){for(const m of OLD)if(m.hab===l)all.add(m.id);for(let n=1;n;){n=0;for(const m of R)if(!all.has(m.id)&&all.has(m.rec[0])&&[...all].some(i=>i!==m.rec[0]&&fits(m.rec[1],{id:i}))){all.add(m.id);n=1}}by[l]=new Set(all)}return by};
const HIDE=10;// どの本にも のせない配合の数(神のほかに)
let BK=null;
// 本の一覧 [{id,land,t,w,when,L:[{id,hint}]}]
export function books(){if(BK)return BK;const G=reach(),R=OLD.filter(m=>m.rec&&!m.god),B=[];for(const l of LIBS)T[l].forEach(([t,w,when=''],i)=>B.push({id:l+(i+1),land:l,t,w,when,L:[],n:0}));
 const ok=(m,b)=>{const g=G[b.when==='clear'?'top':b.land];return g.has(m.rec[0])&&[...g].some(i=>i!==m.rec[0]&&fits(m.rec[1],{id:i}))},idx=l=>ORD.indexOf(l),N=ORD.length,want=b=>b.when==='clear'?6.7:1.3+(idx(b.land)/N)*5.1+(b.when?.5:0);
 // 近いほどよい: 親がその土地の子 > ランクが旅の進みに合う
 const cost=(m,b)=>{const h=MON[m.rec[0]],w=OLD.some(q=>q.hab===b.land&&q.id!==h.id&&fits(m.rec[1],q));return Math.abs(m.r-want(b))*1.5-(h.hab===b.land?4:0)-(w?1.2:0)-(m.a===LAND[b.land].el?.4:0)};
 const put=(m,b)=>{b.L.push({id:m.id,hint:m.r>=7?1:0});done.add(m.id)},done=new Set();
 // 1. えらべる配合が少ない土地(旅のはじめ)から順に、1冊3つずつ。その土地の野生の子が親の物を先に
 const can=B.map(b=>({b,L:R.filter(m=>ok(m,b))}));can.sort((p,q)=>(p.b.when==='clear')-(q.b.when==='clear')||p.L.length-q.L.length||(p.b.id<q.b.id?-1:1));
 const keep=new Set(R.filter(m=>m.r>=6&&MON[m.rec[0]].r>=5&&!MON[m.rec[0]].hab).sort((p,q)=>q.r-p.r||(p.id<q.id?-1:1)).slice(0,16+HIDE).map(m=>m.id));
 for(let i=0;i<can.length;){const g=can.filter((q,j)=>j>=i&&q.b.land===can[i].b.land&&(q.b.when==='clear')===(can[i].b.when==='clear'));for(let k=0;k<3;k++)for(const{b,L}of g){const c=L.filter(m=>!done.has(m.id)&&(b.when==='clear'||!keep.has(m.id))&&(k||m.r<7||b.when==='clear')).sort((p,q)=>cost(p,b)-cost(q,b)||(p.id<q.id?-1:1))[0];if(c)put(c,b)}i+=g.length}
 // 2. のこりを、いちばん合う本へ。1冊4つまで。ランクの高い一部は、どの本にも のせない
 const P=[];for(const m of R)if(!done.has(m.id))for(const b of B)if(ok(m,b))P.push([cost(m,b)+(m.r>=6?50:0),m,b]);P.sort((p,q)=>p[0]-q[0]||(p[1].id+p[2].id<q[1].id+q[2].id?-1:1));
 let left=R.length-done.size-HIDE;for(const[,m,b]of P)if(left>0&&!done.has(m.id)&&b.L.length<4){put(m,b);left--}
 for(const b of B)b.L.sort((p,q)=>MON[p.id].r-MON[q.id].r||(p.id<q.id?-1:1));
 for(const[l,t,w,when,L]of ADD){const b={id:l+(B.filter(b=>b.land===l).length+1),land:l,t,w,when,set:22,L:L.map(id=>({id,hint:MON[id].r>=7?1:0}))};B.splice(B.findLastIndex(q=>q.land===l)+1,0,b)}return BK=B}
export const book=id=>books().find(b=>b.id===id);
export const shelfOf=l=>books().filter(b=>b.land===l);
// その記録で、もう棚にある本か
export const onShelf=(b,S)=>!b.when||(b.when==='clear'?!!S.clear:S.crest.includes(b.land));
export const readN=S=>books().filter(b=>S.read?.[b.id]).length;
// 読んだ配合 → {子のid:ヒントだけか}。記録と、読んだ数が変わった時だけ作りなおす
let KC=null,KS=null,KN=-1;export function known(S){const n=Object.keys(S.read||{}).length;if(KS===S&&KN===n)return KC;KS=S;KN=n;KC={};for(const b of books())if(S.read?.[b.id])for(const q of b.L)KC[q.id]=q.hint;return KC}
// 図鑑に、配合の決まりを見せてよいか 2=全部 1=ヒントだけ 0=まだ
export const recSeen=(id,S)=>S.got[id]?2:id in known(S)?(known(S)[id]?1:2):0;
// a と b が、本で読んだ配合(ヒントだけの物はのぞく)に当たるか
const RE=MONS.filter(m=>m.rec);
export const match=(a,b,S)=>{const k=known(S);return RE.some(m=>k[m.id]===0&&(a.id===m.rec[0]&&fits(m.rec[1],b)||b.id===m.rec[0]&&fits(m.rec[1],a)))};
// 手持ちとまきばの中で、読んだ配合の相手になる子(a をまだ選んでいない時は、組める親ぜんぶ)
export function marks(L,S,a){const k=known(S),o=new Set();for(const m of RE){if(k[m.id]!==0)continue;const[r0,r1]=m.rec;if(a){for(const b of L)if(b.u!==a.u&&(a.id===r0&&fits(r1,b)||b.id===r0&&fits(r1,a)))o.add(b.u)}else for(const x of L)if(x.id===r0)for(const y of L)if(y.u!==x.u&&fits(r1,y)){o.add(x.u);o.add(y.u)}}return o}
export const allLibs=S=>LIBS.every(l=>shelfOf(l).some(b=>S.read?.[b.id]));
