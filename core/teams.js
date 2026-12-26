// 守り手・海の主・神・大祭の相手。[だれ, レベル差, 強さの上のせ%] hpx=体力の倍
const t=(l,o={})=>({team:l.split(' ').map(s=>{const[id,d='0',x]=s.split(':');return{id,d:+d,...(x?{hpx:+x}:{})}}),...o});
export const GUARD={
 jp:t('hinoko:-1 konohatengu:0 garasu:1:1.5',{who:'hayate',up:-14}),
 cn:t('ishimori:0 iwakajiri:0 numakoryu:0 tettsui:2:1.7',{who:'ganseki',up:-8}),
 kh:t('hasu:0 tokotake:0 kodama:0 yokuryu:2:1.7',{who:'hasu',up:-5}),
 eg:t('eihei:0 suisho:0 kinkatsukai:1 shishizo:2:1.7',{who:'teri',up:-2}),
 ro:t('hakushaku:0 majokko:0 yukishi:1 ma:2:1.7',{who:'kura',up:1}),
 ru:t('shimotsubasa:0 yukioni:0 uzuhebi18:1 hyosho:2:1.7',{who:'tsura',up:3}),
 is:t('taisho:0 honootokage:0 okuma:1 youryu:2:1.6',{who:'hiuchi',up:5}),
 us:t('raijuu:0 tetsuushi:0 arashi:1 ryu:2:1.6',{who:'hatata',up:7}),
 br:t('nushi:0 youka:0 shinryoku:1 hydra:2:1.6',{who:'doku',up:9}),
 au:t('sangogame:0 ningyohei:1 kirikani:1 arumi:2:1.6',{who:'sango',up:11}),
};
export const SEABOSS={s1:t('umihebi:0 kani:0 unagi:2:1.8',{up:-12}),s2:t('hoshiuo:0 kurage:0 amanogawa:2:1.9',{up:-6}),s3:t('honerei:0 borei:0 oodokuro20:2:2',{up:4}),s4:t('takinobori:0 same:0 kaiou:1 oouika:2:2',{up:10})};
export const GODF={is:t('gurenshin:3:2.6',{god:1,up:-4}),br:t('meidokushin:3:2.7',{god:1,up:0}),au:t('soukaishin:3:2.8',{god:1,up:3})};
export const CUP=[
 t('tomoshibi:0 konton:1 tatsumaki:1 kagekenshi:1:1.4',{who:'cup1',up:8}),
 t('kiriryu:0 amagake:1 yoaketenshi:1 jinrai:1:1.4',{who:'cup2',up:9}),
 t('kyohei:0 koutei:1 kyojin:1 suishokyojin:1:1.4',{who:'cup3',up:10}),
 t('kokuyoku:0 kyubi:1 senbonashi:1 kotsuryu:1:1.4',{who:'cup4',up:11}),
 t('seishin:1 monryu:1 yuusha:1 kinshi:1 iwao:2:1.4',{who:'cup5',up:12}),
];
// 寄り道のお礼に来てくれる子(配合でしか会えない子)
export const GIFT={in:'youryu',ke:'okami',it:'souken',fr:'tenrin',gb:'daishogun',ca:'shinra',pe:'hokushin',hw:'iwao'};
export const POSTB={aq:t('shirookami:0 yukijoou:1 kodaiou:1 manmosu:3:2',{up:20}),dp:t('chochin:0 shiorinryu:1 kuragehime:1 sangogame:1 monryu:3:2.1',{up:28})};
