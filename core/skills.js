// スキルの表。el=属性('' は使う子の属性) k=しゅるい cost=気の数 pw=強さ w=見た目(fx) all=全体 stat=atk力/tec技
// k: hit=攻撃 heal=回復 rev=復活 buff=味方を強く debuff=相手を弱く guard=たて ki=気をわける cure=なおす
const S={},add=(id,name,yomi,o)=>{S[id]={id,name,yomi,cost:1,...o}};
export const EL=['火','水','地','風','光','闇'];
const E=(el,p,w,list)=>list.forEach(([name,yomi,x={}],i)=>{const base=[{cost:1,pw:1.25},{cost:2,pw:1.6},{cost:2,pw:.85,all:1},{cost:3,pw:2.25},{cost:4,pw:1.35,all:1},{cost:5,pw:3.1}][i];add(p+(i+1),name,yomi,{k:'hit',el,w,stat:'tec',tier:i+1,...base,...x})});
E('火','hi','fire',[['火走り','ひばしり'],['焔玉','ほむらだま',{fx:'atkdn'}],['火の粉雨','ひのこあめ'],['熱砕','ねっさい',{w:'lava'}],['炎の大海','ほのおのたいかい'],['紅蓮柱','ぐれんばしら',{w:'lava'}]]);
E('水','mi','bubble',[['水打ち','みずうち'],['泡しばり','あわしばり',{fx:'spddn'}],['横なぐり雨','よこなぐりあめ'],['滝落とし','たきおとし'],['高潮','たかしお'],['大海原','おおうなばら']]);
E('地','ti','rock',[['小石つぶて','こいしつぶて'],['土の牙','つちのきば',{fx:'defdn'}],['砂の大波','すなのおおなみ'],['大岩投げ','おおいわなげ'],['山くずし','やまくずし'],['千岩陣','せんがんじん']]);
E('風','ka','wind',[['風切り','かぜきり'],['つむじ巻き','つむじまき',{fx:'spddn'}],['木の葉嵐','このはあらし'],['雷落とし','らいおとし',{w:'zap',fx:'stun'}],['大嵐舞','だいらんぶ'],['天空裂','てんくうれつ',{w:'zap'}]]);
E('光','hk','light',[['光つぶ','ひかりつぶ'],['日輪','にちりん',{fx:'atkdn'}],['朝焼け','あさやけ'],['白光線','はっこうせん',{w:'beam'}],['星の大雨','ほしのおおあめ'],['暁の柱','あかつきのはしら',{w:'beam'}]]);
E('闇','ym','dark',[['影なで','かげなで'],['毒しずく','どくしずく',{w:'poison',fx:'psn'}],['夜の霧','よるのきり'],['闇穴','やみあな',{fx:'defdn'}],['黒い月','くろいつき'],['冥夜','めいや']]);
// 体を使う技(属性は、使う子の属性)
const B=(id,w,a,b)=>[a,b].forEach(([name,yomi,x={}],i)=>add(id+(i+1),name,yomi,{k:'hit',el:'',w,stat:'atk',tier:i?4:1,cost:i?3:1,pw:i?2.2:1.3,...x}));
B('claw','claw',['つめ払い','つめばらい'],['三連づめ','さんれんづめ']);
B('bite','bite',['牙立て','きばたて'],['かみくだき嵐','かみくだきあらし',{drain:.3}]);
B('tack','tackle',['ぶちかまし','ぶちかまし'],['大突進','だいとっしん',{fx:'stun'}]);
B('spik','spike',['針出し','はりだし',{fx:'psn',pw:1.05}],['針山','はりやま',{all:1,pw:1.1}]);
B('crus','rock',['岩こぶし','いわこぶし'],['地ひびき','じひびき',{all:1,pw:1.1}]);
// 助ける技
add('heal1','いやし水','いやしみず',{k:'heal',pw:1.5,cost:1,ally:1});
add('heal2','命の泉','いのちのいずみ',{k:'heal',pw:3.2,cost:3,ally:1,tier:4});
add('heala','光のしずく','ひかりのしずく',{k:'heal',pw:1.05,cost:3,ally:1,all:1,tier:3});
add('healx','春の息','はるのいき',{k:'heal',pw:2,cost:5,ally:1,all:1,tier:6});
add('rev','よびもどし','よびもどし',{k:'rev',pw:.5,cost:4,ally:1,tier:4});
add('atkup','ほえ声','ほえごえ',{k:'buff',st:'atk',cost:1,ally:1});
add('atkupa','いくさ太鼓','いくさだいこ',{k:'buff',st:'atk',cost:3,ally:1,all:1,tier:4});
add('defup','かたい殻','かたいから',{k:'buff',st:'def',cost:1,ally:1});
add('defupa','石の輪','いしのわ',{k:'buff',st:'def',cost:2,ally:1,all:1,tier:3});
add('spdupa','追い風の歌','おいかぜのうた',{k:'buff',st:'spd',cost:2,ally:1,all:1,tier:3});
add('atkdna','ふるえ声','ふるえごえ',{k:'debuff',st:'atk',cost:2,all:1,tier:3});
add('defdna','よろいはがし','よろいはがし',{k:'debuff',st:'def',cost:2,all:1,tier:3});
add('stun1','しびれ粉','しびれごな',{k:'debuff',st:'stun',cost:2,tier:3});
add('psna','毒の霧','どくのきり',{k:'debuff',st:'psn',cost:2,all:1,tier:3});
add('guard','光のたて','ひかりのたて',{k:'guard',cost:1,ally:1});
add('guarda','大きなたて','おおきなたて',{k:'guard',cost:3,ally:1,all:1,tier:4});
add('kigive','気合分け','きあいわけ',{k:'ki',cost:1,ally:1,n:2,tier:3});
add('drain','命すい','いのちすい',{k:'hit',el:'闇',w:'dark',stat:'tec',cost:2,pw:1.3,drain:.6,tier:3});
add('cure','清め水','きよめみず',{k:'cure',cost:1,ally:1,all:1});
// 神だけの技
add('godf','紅蓮の星落とし','ぐれんのほしおとし',{k:'hit',el:'火',w:'lava',stat:'tec',cost:6,pw:2.1,all:1,tier:6,god:1});
add('godm','冥毒の大口','めいどくのおおぐち',{k:'hit',el:'闇',w:'poison',stat:'tec',cost:6,pw:1.9,all:1,fx:'psn',tier:6,god:1});
add('gods','蒼海の大壁','そうかいのおおかべ',{k:'hit',el:'水',w:'bubble',stat:'tec',cost:6,pw:2.1,all:1,tier:6,god:1});
export const SKILL=S;
export const ATK={id:'atk',name:'こうげき',yomi:'こうげき',k:'hit',el:'',w:'',stat:'atk',cost:0,pw:1,tier:0};
export const skillOf=id=>id==='atk'?ATK:S[id];
