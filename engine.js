// めざせ！常勝球団：計算部分（画面に依存しない）
'use strict';
const E=(()=>{
const TEAMS=[
 {id:'t',n:'阪神',f:'阪神タイガース',lg:0,c:'#f5c400',x:'#111'},{id:'g',n:'巨人',f:'読売ジャイアンツ',lg:0,c:'#f26a1b',x:'#111'},
 {id:'db',n:'DeNA',f:'横浜DeNAベイスターズ',lg:0,c:'#0a5fb4',x:'#fff'},{id:'c',n:'広島',f:'広島東洋カープ',lg:0,c:'#d3121d',x:'#fff'},
 {id:'s',n:'ヤクルト',f:'東京ヤクルトスワローズ',lg:0,c:'#12806a',x:'#fff'},{id:'d',n:'中日',f:'中日ドラゴンズ',lg:0,c:'#0b3d91',x:'#fff'},
 {id:'h',n:'ソフトバンク',f:'福岡ソフトバンクホークス',lg:1,c:'#f7d117',x:'#111'},{id:'l',n:'西武',f:'埼玉西武ライオンズ',lg:1,c:'#1f366a',x:'#fff'},
 {id:'f',n:'日本ハム',f:'北海道日本ハムファイターズ',lg:1,c:'#01609a',x:'#fff'},{id:'b',n:'オリックス',f:'オリックス・バファローズ',lg:1,c:'#8a7328',x:'#fff'},
 {id:'m',n:'ロッテ',f:'千葉ロッテマリーンズ',lg:1,c:'#30343b',x:'#fff'},{id:'e',n:'楽天',f:'東北楽天ゴールデンイーグルス',lg:1,c:'#870f25',x:'#fff'}];
// 2026年の順位の逆順（リーグ交互）。2巡目の指名順に使う
const REV26=[5,11,4,10,3,9,2,8,1,7,0,6];
const POS={P:'先発',Q:'救援',C:'捕手',1:'一塁',2:'二塁',3:'三塁',S:'遊撃',O:'外野',L:'レフト',M:'センター',R:'ライト',D:'DH'},isOF=q=>q==='L'||q==='M'||q==='R';
const PORD='PQC123SO';
const BAB=['ミート','長打','選球','走力','肩力','守備'],PAB=['球威','制球','重さ','変化','スタミナ'];
const TRB=['バランス','ミート型','長打型','選球型','走塁型','守備型'],TRP=['バランス','球速型','制球型','重い球型','変化球型','スタミナ型'];
const COACH=[['bat','打撃コーチ','打者の成長'],['pit','投手コーチ','投手の成長'],['def','守備走塁コーチ','守備・走塁の成長'],['farm','2軍監督','23歳以下の成長'],['care','トレーナー','ケガ予防と回復、衰えの抑制']];
const SLOT=70,REG=31,FRMAX=5,MINSAL=550;
let G=null,OV=null;
const isP=p=>p.pos==='P'||p.pos==='Q';
// 二刀流：本体は野手。投手としての能力は p.tw に持ち、投げる場面だけ投手に見える窓口を通す
const twO=new WeakMap();
const pitch=p=>{if(!p?.tw||isP(p))return p;let v=twO.get(p);if(!v)twO.set(p,v=new Proxy(p,{get:(t,k)=>k in t.tw?t.tw[k]:t[k],set:(t,k,x)=>{k in t.tw?t.tw[k]=x:t[k]=x;return true}}));return v};
const canP=p=>isP(p)||!!p.tw,two=p=>!!p.tw&&!isP(p);
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
// ---- 乱数 ----
function rnd(){let t=G.rs=(G.rs+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const ri=n=>Math.floor(rnd()*n);
const rn=()=>{let s=0;for(let i=0;i<6;i++)s+=rnd();return(s-3)*1.414};
const pick=a=>a[ri(a.length)];
const shuf=a=>{for(let i=a.length;i>1;){const j=ri(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const hash=(a,b)=>{let t=Math.imul(a+77,2654435761)^Math.imul(b+13,1597334677);t=Math.imul(t^t>>>15,2246822519);t^=t>>>13;return((t^t>>>16)>>>0)/4294967296};
// ---- 球速と変化球 ----
// 主な投手の最高球速と持ち球の目安。載っていない投手は成績から推定する
const KN={"マルティネス":"161PKS","オスナ":"160TSH2","スチュワート・ジュニア":"160CTPS","徐若熙":"158HSCT","有原航平":"155HFT2CS","則本昂大":"158FSHC","伊藤大海":"156SWTPCH","平良海馬":"160SPT2WCH","モイネロ":"158HCS","東克樹":"152HTSC2","加藤貴之":"148STCFH","ジャクソン":"157KHT2","西勇輝":"148SUHC","山﨑康晃":"1542PS","マチャド":"161PS","才木浩人":"157FSC","髙橋光成":"155FTSC","上沢直之":"153FSCT","山﨑福也":"150HCST","ヘルナンデス":"160PS","戸郷翔征":"154FSCT","村上頌樹":"150PTCHS","エスピノーザ":"156SCH2","宮城大弥":"153HCSF","髙橋宏斗":"158PTCS","柳裕也":"149TCHS","森下暢仁":"156TCHS","石井大智":"154NTC","岩崎優":"148SH","カスティーヨ":"160SF2","大瀬良大地":"154TSCF","床田寛樹":"152ST2C","栗林良吏":"156FTC","小笠原慎之介":"152CHS","岸孝之":"150CHST","山﨑伊織":"153SFTUC","大勢":"160FST","松本裕樹":"159FSTC","田口麗斗":"150SH2","大野雄大":"1512SFH","大関友久":"151HFSC","隅田知一郎":"150HFCTS","九里亜蓮":"149SHCTN2","石川柊太":"152KFST","前田健太":"150SHPCT","西野勇士":"150FSC","中川皓太":"151S2","高梨雄平":"144SUN","小島和哉":"149HSTC","伊藤将司":"148TH2CS","伊勢大夢":"155FS","種市篤暉":"155FSPT","大竹耕太郎":"146HSCT2","島内颯太郎":"157HST","松山晋也":"159FS","清水達也":"156FSC","藤井皓哉":"156FST","石山泰稚":"155SFC","益田直也":"153NS","藤嶋健人":"150PSC","東浜巨":"153NTCS","田嶋大樹":"153SCHF","森浦大輔":"150HS","田中将大":"156PSTC2","松葉貴大":"147TCHS2","田中正義":"157FS","森原康平":"154FST","岩貞祐太":"150SHF","及川雅貴":"153STC","宋家豪":"159SH","北山亘基":"157FCST","船迫大雅":"151SU2","大西広樹":"150SU","小川泰弘":"152FTCHS","鈴木翔天":"153FSH","河野竜生":"151STH","桐敷拓馬":"151SH2T","藤浪晋太郎":"162PTS","藤平尚真":"156FS","杉山一樹":"160FS","石田健大":"150SH","山岡泰輔":"153SCHT","酒居知史":"151FS","吉村貢司郎":"153FTCS","清水昇":"151FCS","古林睿煬":"157SCH","涌井秀章":"153SNCHT","大津亮介":"151HTCSF","甲斐野央":"160FST","宮西尚生":"148SN","岩嵜翔":"159FS","大貫晋一":"151PSTC","木澤尚文":"156UTS","早川隆久":"155HTSC","津森宥紀":"154SUH","杉浦稔大":"153FS","湯浅京己":"156FS","入江大生":"159FS","横山陸人":"156NSC","曽谷龍平":"153SFTC","平野佳寿":"156FS","齋藤友貴哉":"160SF","鈴木昭汰":"152SHT2","青柳晃洋":"149SNTH","西口直人":"155FST","赤星優志":"152STUCF","金村尚真":"151TSCFU","藤井聖":"150STHC","田中瑛斗":"152US","高橋奎二":"154HSC","山﨑颯一郎":"160FCS","福谷浩司":"153PTCS","唐川侑己":"148TCS","坂本裕哉":"149HTS","渡邉勇太朗":"154SCFT","高梨裕稔":"149FSC","達孝太":"155FSCT","荘司宏太":"151HS","荘司康誠":"156SPCT","與座海人":"141CNS","松本航":"155SCPTH","古謝樹":"152SPTH","武内夏暉":"1532HSC","井上温大":"151SFCT","森翔平":"150THCSF","佐藤隼輔":"155SH","塹江敦哉":"152S","奥川恭伸":"154SFC","髙橋遥人":"152T2SH","平良拳太郎":"149SNCT","山下舜平大":"161CFS","西舘勇陽":"156TCFS","金丸夢斗":"153HFSC","山野太一":"150STCH","田中晴也":"153SFC","竹田祐":"152FTSC","細野晴希":"158SPT2C","堀瑞輝":"150S","尾形崇斗":"159SFC","前田悠伍":"150HCS","工藤泰成":"159SF","浜地真澄":"152TFC"};
const BR={S:'スライダー',W:'スイーパー',C:'カーブ',K:'ナックルカーブ',F:'フォーク',P:'スプリット',H:'チェンジアップ',T:'カットボール',U:'シュート',N:'シンカー',2:'ツーシーム',V:'縦スライダー',R:'スラーブ',J:'スローカーブ',Z:'スクリュー'};
const spBase=p=>148.8+(p.r[0]-50)*.15+(p.pos==='Q'?1.6:0)-(p.th==='L'?1.4:0)-Math.max(0,p.age-34)*.4;
function mkPit(p,sd){if(p.br)return p;if(p.vb&&p.bv){p.vo=Math.round((+p.vb.slice(0,3)-spBase(p))*10)/10;p.br=p.vb.slice(3)||'S';p.b3=p.r[3]*.7+p.r[0]*.3;return p}const k=KN[p.n.replace(/[\s　]/g,'')],u=j=>hash(sd*13+j,771);if(k&&p.o!=null){p.vo=Math.round((+k.slice(0,3)-spBase(p))*10)/10;p.br=k.slice(3);return p}
 if(p.vb){p.vo=Math.round((+p.vb.slice(0,3)-spBase(p))*10)/10;p.br=p.vb.slice(3)||'S';return p}
 p.vo=Math.round((u(1)+u(2)+u(3)-1.5)*6*10)/10;const n=clamp(Math.round((p.pos==='P'?3.1:2)+(p.r[3]-45)/40+u(4)*1.6-.6),1,6);let q='',L=[['S',9],['F',6],['C',p.pos==='P'?5:2],['H',p.th==='L'?7:3],['T',5],['P',3],['2',p.fr?5:2],['U',2],['N',1.5],['W',p.fr?3:1],['K',1]];
 for(let j=0;j<n;j++){let x=u(9+j)*L.reduce((a,b)=>a+b[1],0),i=0;while((x-=L[i][1])>0&&i<L.length-1)i++;q+=L[i][0];const c=L[i][0];L.splice(i,1);if('FP'.includes(c))L=L.filter(a=>!'FP'.includes(a[0]))}p.br=q;return p}
const speed=p=>clamp(Math.round(spBase(p)+(p.vo||0)),125,170);
// [球種, 変化量1〜7]
function balls(p){if(p.bv){const g=(p.r[3]*.7+p.r[0]*.3-p.b3)/18;return[...p.br].map((c,k)=>[BR[c],clamp(Math.round((+p.bv[k]||1)+g*(k?.6:1)),1,7)]).sort((a,b)=>b[1]-a[1])}const n=p.br?.length||1,W=[1,.78,.6,.46,.36,.3,.26,.22].slice(0,n),t=W.reduce((a,b)=>a+b,0),T=1.2+p.r[3]*.088+p.r[0]*.035+n*.45;return[...(p.br||'S')].map((c,k)=>[BR[c],clamp(Math.round(T*W[k]/t),1,7)])}
const brk=p=>balls(p).reduce((a,b)=>a+b[1],0);
// ---- 見せる能力値：日本とメジャーを同じ物差しに乗せる（計算は元の値のまま。50が日本の1軍平均あたり）----
const SHB=[[53,.74],[53,.76],[53,.74],[53,.78],[53,.93],[53,.93]],SHP=[[59,.9],[59,.8],[59,.76],[59,.74],[55,.8]];
const soft=x=>x>88?88+(x-88)*.85:x,MXA=120;
const sh=(p,k)=>{const[c,g]=(isP(p)?SHP:SHB)[k];return clamp(Math.round(soft(c+(p.r[k]-50)*g)),1,MXA)};
const shD=v=>clamp(Math.round(soft(53+(v-50)*.93)),1,MXA);
// ---- 特殊能力 ----  2=◎ 1=○ 0=×（赤）
const AB={
 CH:['チャンス','得点圏にランナーがいると打力が{上がる|下がる}'],VL:['対左','左投手への打力が{上がる|下がる}'],AV:['アベレージヒッター','ヒットが出やすい'],PW:['パワーヒッター','ホームランが出やすい'],SE:['選球眼','四球を選びやすい'],NB:['粘り打ち','三振しにくい'],IH:['内野安打','足で稼ぐ安打が増える'],SB:['盗塁','{盗塁が増え、成功しやすい|盗塁を失敗しやすい}'],RU:['走塁','次の塁まで進みやすい'],BT:['バント','送りバントが決まりやすい'],PH:['代打','代打で出ると打力が上がる'],MS:['守備職人','チームの失点を減らす'],LB:['レーザービーム','外野からの送球で走者の進塁を防ぐ'],CT:['キャッチャー','先発マスクだと投手の力を引き出す'],KS:['三振','三振が多い'],GD:['併殺','併殺打が多い'],
 PI:['対ピンチ','得点圏にランナーを背負うと{力が増す|打たれやすい}'],PL:['対左打者','左打者に{強い|弱い}'],NO:['ノビ','直球で空振りを取りやすい'],KR:['キレ','変化球で打ち取りやすい'],KO:['奪三振','三振を取りやすい'],OM:['重い球','ホームランを打たれにくい'],HK:['低め','四球とホームランが減る'],ST:['尻上がり','先発で6回から調子が上がる'],UT:['打たれ強さ','3失点してからも{崩れにくい|崩れやすい}'],QK:['クイック','盗塁を{防ぎやすい|許しやすい}'],KT:['回復','疲れが早く抜ける'],SL:['スロースターター','初回に打たれやすい'],IP:['一発','ホームランを打たれやすい'],FB:['四球','四球を出しやすい'],
 KG:['ケガしにくさ','ケガを{しにくい|しやすい}']};
const PAB_='PI PL NO KR KO OM HK ST UT QK KT SL IP FB KG'.split(' '),NEGO='KS GD SL IP FB'.split(' '),PLAIN='AV PW MS LB SL IP FB KS GD'.split(' ');
const abO=new WeakMap(),NOAB={};
const aOf=p=>{if(!p.ab)return NOAB;let o=abO.get(p.ab);if(!o){o={};for(const c of p.ab)o[c.slice(0,2)]=+c[2];abO.set(p.ab,o)}return o};
const abN=c=>{const k=c.slice(0,2),l=+c[2];return AB[k][0]+(PLAIN.includes(k)?'':'×○◎'[l])};
const abT=c=>AB[c.slice(0,2)][1].replace(/\{(.*?)\|(.*?)\}/,(_,a,b)=>c[2]==='0'?b:a);
const abs_=p=>(p.ab||[]).slice().sort((a,b)=>b[2]-a[2]).map(c=>({c,n:abN(c),l:+c[2],t:abT(c)}));
const abSum=p=>(p.ab||[]).reduce((a,c)=>a+(+c[2]||-1),0);
// 能力値から当然つくもの。[コード, 値, ○の線, ◎の線]。マイナスは低いほど付く
function abRule(p){const r=p.r,o=[];if(isP(p)){const v=speed(p);o.push(['NO',v>=150?r[0]+(v-152)*1.2:0,70,86],['KR',r[3]+(balls(p)[0][1]>=5?4:0),72,90],['KO',r[0],74,99],['HK',r[1],74,92],['OM',r[2],72,99],['IP',-r[2],-27,0],['FB',-r[1],-26,0])}
 else o.push(['AV',r[0],75,999],['PW',r[1],77,999],['SE',r[2],80,96],['NB',-p.k,-13.5,-9],['KS',p.k,28.5,999],['RU',r[3],71,82],['IH',r[3]+(p.bt==='L'?4:-4),75,99],['MS',p.pos==='C'?0:r[5],68,999],['LB',p.pos==='O'?r[4]:0,63,999],['CT',p.pos==='C'?r[5]:0,61,71]);return o}
const setAb=(p,k,l)=>{p.ab=(p.ab||[]).filter(c=>c.slice(0,2)!==k);if(l!=null)p.ab.push(k+l)};
function mkAb(p,x,sd,real){if(p.ab)return p;p.ab=[];for(let i=0;i+2<(x||'').length;i+=3)p.ab.push(x.slice(i,i+3));
 for(const[k,v,a,b]of abRule(p))if(v>=a)setAb(p,k,NEGO.includes(k)?0:v>=b?2:1);
 if(real)return p; // 実在の選手は、成績や能力値に根拠があるものだけ。架空の選手には相性なども目安でつける
 const u=j=>hash(sd*17+j,907),z=(k,a,b,j)=>{if(aOf(p)[k]!=null)return;const t=u(j);t<a?setAb(p,k,1):t>1-b&&setAb(p,k,0)};
 if(isP(p)){z('PL',.12,.1,1);z('PI',.08,.08,5);z('QK',.14,.12,2);z('UT',.12,.1,3);if(p.pos==='P'&&u(4)<.08&&aOf(p).ST==null)setAb(p,'SL',0)}
 else{z('VL',.13,.1,1);z('CH',.09,.07,5);z('SB',p.r[3]>=62?.25:0,p.r[3]<50&&p.r[3]>35?.08:0,2);z('BT',p.r[1]<46?.14:.02,0,3)}
 if(aOf(p).KG==null&&u(9)<.07)setAb(p,'KG',0);return p}
// 毎月：能力に見合えば付き、衰えると消える
function abMonth(p){if(p.t<0)return;const me=p.t===G.me,say=(t,c)=>me&&news(`${p.n}${t}`,c);if(!p.ab)p.ab=[];const co=team(p.t).co,sk=(isP(p)?co.pit?.s:co.bat?.s)||2;
 for(const[k,v,a,b]of abRule(p)){const c=aOf(p)[k],neg=NEGO.includes(k),t=neg?0:v>=b?2:1;if(v>=a&&(c==null||c<t)){if(rnd()<(neg?.12:.3)){setAb(p,k,t);neg||say(`が特殊能力「${abN(k+t)}」を身につけた`,'up')}}else if(c!=null&&(v<a-(neg?2:5)||c===2&&v<b-4)&&rnd()<.3){const n=c===2&&v>=a-5?1:null;setAb(p,k,n);if(n==null)say(neg?`が「${abN(k+c)}」を克服`:`の特殊能力「${abN(k+c)}」が消えた`,neg?'up':'')}}
 if(rnd()<(p.lv===1?.006:.003)*(1+sk*.25)*(p.age<=30?1.3:.7)){const L=isP(p)?['PI','PL','UT','QK',p.pos==='P'?'ST':'KT']:['CH','VL','BT','PH',p.r[3]>55?'SB':'CH'],k=pick(L),c=aOf(p)[k];if(c!==2){const n=c==null?1:c+1;setAb(p,k,c===0?null:n);say(c===0?`が「${abN(k+0)}」を克服`:`が特殊能力「${abN(k+n)}」を身につけた`,'up')}}
 if(aOf(p).SL===0&&rnd()<.02){setAb(p,'SL');say('が「スロースターター」を克服','up')}}
// ---- 選手の価値 ----
const L={k:.216,bb:.093,hr:.0252,ba:.2835};
function bR(p,d=0){const r=p.r,avg=.244+(r[0]+d-50)/900,hr=.0215*Math.pow(2,(r[1]+d*.6-50)/30),bb=clamp(.082+(r[2]-50)/750,.018,.2),k=clamp(p.k/100-(d/900),.04,.45),ab=1-bb-.012;
 let ba=(avg*ab-hr)/Math.max(ab-k-hr,.3);return{k,bb,hr,ba:clamp(ba,.17,.45)}}
function pR(p,d=0){const r=p.r;return{k:clamp(.205+(r[0]+d-50)/320,.07,.42),bb:clamp(.0915-(r[1]+d-50)/700,.022,.2),hr:clamp(.0225-(r[2]+d-50)/2800,.006,.05),ba:clamp(.2855-(r[3]+d-50)/1500,.235,.35)}}
function offRuns(p){const b=bR(p),h=(1-b.bb-b.k-b.hr-.012)*b.ba,x=h*p.gp/100;return 600*((h-x)*.45+x*.77+b.hr*1.4+b.bb*.31-(1-h-b.hr-b.bb)*.255)+(p.r[3]-50)*.06}
const DW={C:.42,S:.42,2:.34,3:.26,O:.26,L:.2,M:.34,R:.24,1:.08,D:0},PV={C:13,S:9,2:5,3:3,O:1,L:1,M:1,R:1,1:-5,D:-8};
// センターは足、ライトは肩もものをいう
function defAt(p,pos){if(pos==='D')return 50;if(isP(p))return 1;if(isOF(pos))return Math.max(1,defAt(p,'O')+(pos==='M'?(p.r[3]-55)*.2-1:pos==='R'?(p.r[4]-55)*.16:1));let m=p.pos===pos?0:p.sec.includes(pos)?-6:null;if(m===null){const inf='123S';m=pos==='1'?-14:pos==='C'?-45:pos==='O'?(p.r[3]>50?-16:-24):inf.includes(p.pos)?(p.pos==='1'?-34:-15):-36}return Math.max(1,p.r[5]*.75+p.r[4]*.25+m)}
const defRuns=(p,pos)=>(defAt(p,pos)-52)*DW[pos]+(pos!=='D'&&aOf(p).MS?1.5:0);
const batScore=(p,pos)=>offRuns(p)+defRuns(p,pos);
function eraOf(p){const r=pR(p),bip=1-r.k-r.bb-r.hr,h=bip*r.ba;return Math.max(.8,(h*.5+r.hr*1.42+r.bb*.32-(1-h-r.bb-r.hr)*.105)*38.2*.92+1.02)}
const PW=(p,w)=>w>0?w*(p.pos==='P'?1.7:2.2):w;// 投手の価値を野手と同じ物差しにそろえる
function war(p){if(two(p)){const t=p.tw,a=war0(p),b=war(pitch(p));return Math.max(a,b)+.35*Math.max(0,Math.min(a,b))}return war0(p)}
function war0(p){if(isP(p)){const e=eraOf(p);return PW(p,p.pos==='P'?(4.6-e)*(95+p.r[4]*.8)/9/8.6:(4.15-e)*62*1.5/9/8.6)}
 return(offRuns(p)+defRuns(p,p.pos)+PV[p.pos]+17)/9.2}
const market=w=>Math.round((650+3400*Math.pow(Math.max(0,w),1.6))/10)*10;
function fut(p){const w=war(p),a=p.age;const up=a<=20?2.3:a<=22?1.8:a<=24?1.2:a<=26?.6:a<=29?.1:a<=31?-.4:a<=33?-.9:-1.6;return w+up+(p.pt||0)*.0}
const tradeV=p=>{const w=Math.max(0,war(p)),f=Math.max(0,fut(p)),s=w*.55+f*.6;const y=Math.max(1,p.yr);return Math.pow(s,1.45)*10-Math.max(0,p.sal-market(w))/1800*Math.min(y,3)};
const grade=v=>v>=90?'S':v>=80?'A':v>=70?'B':v>=60?'C':v>=50?'D':v>=40?'E':v>=20?'F':'G';
// 総合（1〜99）：WARを見やすい数値にする。日本のトップが80台前半、メジャーのトップが90台
const ovW=w=>{let x=47+w*6.4;return x>78?78+(x-78)*.72:x};
const ovr=p=>{if(two(p))return Math.min(MXA,Math.max(ovr({...p,tw:null}),ovr(pitch(p)))+4);const w=war(p);return clamp(Math.round(p.pos==='Q'?w>0?ovW(w*1.65):47+w*14:ovW(w)),1,MXA)};
// ---- 初期化 ----
const blankS=()=>({b:[0,0,0,0,0,0,0,0,0,0,0,0,0,0],p:[0,0,0,0,0,0,0,0,0,0,0,0,0]});
// b: G PA AB H 2B 3B HR R RBI BB SO SB CS SH / p: G GS W L SV HLD OUT H HR BB SO ER BF
function mkP(o){const p=Object.assign({i:G.nid++,n:'?',age:25,bt:'R',th:'R',pos:'O',sec:'',r:[],k:20,gp:23,sal:MINSAL,yr:1,fr:0,fa:0,sv:0,t:-1,lv:2,inj:0,ft:0,cd:0,tr:0,pt:0,ty:0,s:blankS(),f:blankS(),h:[],lg:[],rc:[],mv:[]},o);if(isP(p)&&p.r.length)mkPit(p,p.i);if(p.r.length)mkAb(p,p.xb,p.i);delete p.xb;delete p.vb;G.P[p.i]=p;return p}
function newGame(npb,opt){
 G={v:6,gv:1,rg:50,ro:50,mode:opt.mode||'both',wish:{pos:[],ids:[],keep:[]},rep:30,rs:(opt.seed||Date.now())|0,nid:1,y:2027,ph:'draft',day:0,me:opt.me,eq:opt.eq?1:0,P:{},T:[],ovT:{},news:[],hist:[],rec:{},cal:[-1.2,1.3],opt:{autoReg:0},fx:0};
 const ix=Object.fromEntries(TEAMS.map((t,i)=>[t.id,i])),pay=TEAMS.map(()=>0);
 for(const a of npb){const[t,n,no,age,bt,th,pos,sec,sal,fr,fa,r0,k,gp,s1,s2,ax,,vb,bv,,,cy]=a,r=r0.slice();pay[ix[t]]+=sal;
  const p=mkP({n:n.replace(' ','　'),age,bt,th,pos,sec,r,k,gp,sal,fr,fa});p.o=ix[t];if(isP(p)){delete p.br;if(bv){p.vb=vb;p.bv=bv}mkPit(p,p.i);delete p.vb}delete p.ab;mkAb(p,ax,p.i,1);setCb(p);p.l1=s1;p.l2=s2;
  p.sv=fa?8:Math.round(clamp(sal>3000?(age-23)*.85:sal>1200?(age-23)*.5:(age-25)*.2,0,7));
  p.yr=cy||1;p.pt=rn()*1.1;p.ty=rnd()<.2?-1:rnd()<.25?1:0;p.mv=[`2026年 ${TEAMS[ix[t]].n}`]}
 const avg=pay.reduce((a,b)=>a+b)/12;G.mx=opt.mx||DIFF[opt.diff??1].mx;
 G.T=TEAMS.map((t,i)=>{const b0=Math.round((opt.eq?avg:pay[i])*1.15/100)*100,base=Math.round(b0*G.mx/100)*100;return{i,b0,base,bud:base,spent:0,cash:0,w:0,l:0,d:0,rf:0,ra:0,hw:[0,0],iw:0,il:0,ord:[],rot:[],cl:0,su:[],ri:0,co:{},man:0,form:[],fans:50,f0:50,eco:clamp(rn()*.7,-1.5,1.5),spm:1}});
 for(const t of G.T)for(const c of COACH)t.co[c[0]]=mkCoach(c[0],2+ri(2));
 G.cands=mkCands();
 G.ph='draft';G.dr=null;initGM(opt.diff??1);initMg();stK='';for(const p of Object.values(G.P))popNP(p);if(G.mode==='gm')G.mg0=1;return G}
const SN='佐藤 鈴木 高橋 田中 伊藤 渡辺 山本 中村 小林 加藤 吉田 山田 佐々木 山口 松本 井上 木村 林 斎藤 清水 山崎 森 池田 橋本 阿部 石川 山下 中島 石井 小川 前田 岡田 長谷川 藤田 後藤 近藤 村上 遠藤 青木 坂本 斉藤 福田 太田 西村 藤井 金子 岡本 藤原 中野 三浦 原田 中川 松田 竹内 小野 田村 中山 和田 石田 森田 上田 原 内田 柴田 酒井 宮崎 横山 高木 安藤 宮本 大野 小島 谷口 今井 工藤 高田 増田 丸山 杉山 村田 大塚 新井 小山 平野 藤本 河野 上野 野口 武田 松井 千葉 岩崎 菅原 木下 久保 佐野 野村 松尾 市川 菊地 杉本 古川 大西 島田 水野 桜井 高野 渡部 吉川 山内 西田 飯田 菊池 西川 小松 北村 安田 五十嵐 川口 平田 関 中田 久保田 服部 東 岩田 土屋 川崎 福島 本田 辻 樋口 秋山 田口 永井 山中 中西 吉村 川上 大橋 石原 松岡 馬場 浜田 森本 星野 矢野 浅野 大久保 吉岡 荒木 熊谷 黒田 堀 尾崎 望月 永田 内藤 松村 西山 大谷 平井 大島 岩本 片山 本間 早川 横田 岡崎 荒井 大石 鎌田 成田 宮田 小田 石橋 篠原 須藤 河合 高山 栗原 伊東 三宅 松原 福井 奥村 白石'.split(' ');
const GN='大翔 蓮 颯太 悠斗 陽翔 健太 翔太 拓海 駿 大輝 海斗 陸 悠真 樹 蒼 湊 航 隼人 翼 和真 直樹 亮太 智也 雄大 一輝 優斗 涼 晴翔 拓真 大和 奏太 匠 光希 勇気 竜也 将吾 啓太 俊介 慎吾 雅人 圭佑 康平 裕也 恭平 諒 真也 龍之介 虎太郎 琉生 朝陽 一真 遼 凌 壮真 大地 健斗 怜央 泰雅 蒼空 泰成 祐希 恵太 宏太 弘樹 達也 元気 晃 仁 誠 剛 純平 太一 聖也 修斗 凱 開 快 廉 晴 暖 瑛太 岳 仁志'.split(' ');
const FNK='ミラー ジョンソン デービス ラミレス サントス レイエス カスティーヨ ブルックス ヒューズ フォスター メディーナ バルガス コールマン パーカー モラレス ロハス ベネット ペラルタ グスマン ヘイズ サンダース オルテガ ブライアント プライス メヒア ロサリオ カーター パウエル ヌニェス ウォルシュ フィゲロア ホランド ソーサ バーンズ フィールズ デュラン ハンター ロウ コルデロ ベルトラン'.split(' ');
const FN='Miller Johnson Davis Ramirez Santos Reyes Castillo Brooks Hughes Foster Medina Vargas Coleman Parker Morales Rojas Bennett Peralta Guzman Hayes Sanders Ortega Bryant Price Mejia Rosario Carter Powell Nunez Walsh Figueroa Holland Sosa Barnes Fields Duran Hunter Lowe Cordero Beltran'.split(' '),FF='Jake Carlos Luis Tyler Ryan Jose Kyle Miguel Josh Brandon Juan Matt Cody Rafael Zach Andres Trevor Hector Austin Edwin Chris Pedro Nick Angel Derek Omar Logan Victor'.split(' ');
const jname=()=>pick(SN)+'　'+pick(GN);
const CSAL=[0,800,1500,3000,6000,11000],mkCoach=(k,s,a=clamp(Math.round(s*.4+1.8+rn()*1.5),1,5))=>({k,n:jname(),s,a,sal:Math.round((CSAL[s]*.72+CSAL[a]*.28)/100)*100+ri(5)*100,yr:1+ri(2)});
function mkCands(){const o={};for(const c of COACH){o[c[0]]=[5,4,4,3,3,2].map(s=>mkCoach(c[0],s,1+ri(5)));}return o}
// ---- ドリームドラフト ----
const team=i=>G.T[i];
const roster=i=>Object.values(G.P).filter(p=>p.t===i);
const coachPay=t=>Object.values(t.co).reduce((a,c)=>a+(c?c.sal:0),0);
const payroll=i=>roster(i).reduce((a,p)=>a+p.sal,0);
const room=i=>G.T[i].bud-payroll(i)-coachPay(G.T[i])-G.T[i].spent;
const NEED={P:18,Q:18,C:6,1:4,2:5,3:5,S:5,O:12};
function drStart(){for(const p of Object.values(G.P)){p.t=-1}
 G.dr={rd:1,st:'bid',bids:[],need:TEAMS.map((_,i)=>i),order:REV26.slice(),k:0,log:[],done:[],lose:0}}
const drPool=()=>Object.values(G.P).filter(p=>p.t<0);
// 自分の球団は、オフの間だけ70人を超えて獲得できる（開幕までに70人へ減らす）
const lim=i=>hu(i)&&G.ph!=='season'?100:SLOT;
function drCan(i,p){const n=roster(i).length,left=Math.max(0,60-n-1);return n<lim(i)&&p.sal<=room(i)-left*900}
function drScore(i,p,ros,rm,n){// CPUの評価：価値・若さ・守備位置の不足・年俸のわりの良さ
 const cnt=ros[p.pos]||0,nd=NEED[p.pos],w=war(p)*.62+fut(p)*.5;let s=Math.max(w,-.6+w*.4);
 const starter={P:7,Q:8,C:2,1:2,2:2,3:2,S:2,O:5}[p.pos];
 s*=cnt<starter?1.1:cnt<nd?.86:.45;s+=(nd-cnt)/nd*(n>30?1.3:.5);if(p.fr&&ros.fr>=8)s-=2;
 const per=rm/Math.max(1,68-n);s-=Math.max(0,p.sal-per*3.2)/14000+p.sal/60000;return s}
function drBest(i,noise=.25){const R=roster(i),c={fr:0};for(const p of R){c[p.pos]=(c[p.pos]||0)+1;c.fr+=p.fr}const rm=room(i),n=R.length,left=Math.max(0,60-n-1);let b=null,bs=-1e9;
 if(n>=SLOT)return null;for(const p of Object.values(G.P)){if(p.t>=0||p.sal>rm-left*900)continue;const s=drScore(i,p,c,rm,n)+rn()*noise;if(s>bs){bs=s;b=p}}return b}
function drTake(i,p,how){p.t=i;p.lv=2;G.dr.log.push([G.dr.rd,i,p.i,how||'']);p.mv.push(`2026年オフ ドリームドラフト${G.dr.rd}巡目 ${TEAMS[i].n}`)}
// 1巡目：全球団同時入札→重複は抽選→外れた球団だけ再入札
function drBid(pid){const d=G.dr,b={};for(const i of d.need){const p=i===G.me?G.P[pid]:drBid1(i);(b[p.i]??=[]).push(i)}
 const res=[];const nx=[];for(const[k,ts]of Object.entries(b)){const w=pick(ts);res.push({p:+k,ts,w});drTake(w,G.P[k],ts.length>1?'抽選':'単独');for(const t of ts)if(t!==w)nx.push(t)}
 d.need=nx.sort((a,b)=>a-b);d.lose++;d.res=res;if(!nx.length){d.rd=2;d.st='pick';d.k=0}return res}
function drBid1(i){const c=drPool().filter(p=>drCan(i,p)).map(p=>[p,war(p)*.7+fut(p)*.5-p.sal/45000]).sort((a,b)=>b[1]-a[1]).slice(0,9);let x=0;const w=c.map(([p,s],j)=>x+=Math.pow(.74,j));const r=rnd()*x;return c[w.findIndex(v=>v>=r)][0]}
const drOrder=()=>G.dr.rd%2?G.dr.order.slice().reverse():G.dr.order;
function drNext(){const d=G.dr;d.k++;if(d.k>=12){d.k=0;d.rd++}if(d.done.length>=12||d.rd>100||!drPool().length){d.st='end'}}
const drTurn=()=>G.dr.st==='pick'?drOrder()[G.dr.k]:-1;
function drCpu(){// 自分の番か終了まで進める
 const d=G.dr,o=[];while(d.st==='pick'){const i=drTurn();if(d.done.includes(i)){drNext();continue}if(i===G.me)break;o.push(drAuto(i));drNext()}return o.filter(Boolean)}
function drAuto(i){const p=drBest(i);if(!p){G.dr.done.push(i);return null}drTake(i,p);return[G.dr.rd,i,p.i]}
function drMe(pid){const p=G.P[pid];if(!p||p.t>=0||!drCan(G.me,p))return false;drTake(G.me,p);drNext();return true}
function drPass(){if(!G.dr.done.includes(G.me))G.dr.done.push(G.me);drNext()}
function drFinish(){for(const p of drPool()){p.yr=0;p.mv.push('2026年オフ ドラフト指名なし→自由契約');p.sal=Math.min(p.sal,Math.max(600,market(war(p))))}
 for(const t of G.T)autoDepth(t.i,true);
 delete G.dr;for(const p of Object.values(G.P)){delete p.nego;if(p.t>=0&&p.o!=null&&p.t!==p.o){p.jt=p.t;p.jy=G.y;p.mvn=0;p.ji=1}}G.ph='camp';G.stage='policy';mgSkip()}
// 監督モードは、経営方針を球団が決める
const mgSkip=()=>{if(G.mode==='mgr'){spAuto();G.stage='camp'}};
// ドリームドラフトをしない：全員が元の球団のまま始める
function drSkip(){for(const p of Object.values(G.P))p.t=p.o;for(const t of G.T){if(!hu(t.i))cpuFill(t.i);autoDepth(t.i,true)}stK='';for(const t of G.T)t.s0=starD(t.i);delete G.dr;G.ph='camp';G.stage='policy';mgSkip()}
// ---- 監督 ----
// 実在の監督の成績と傾向は、NPB公式の2014〜2026年のチーム成績から（犠打、盗塁、完投、打席の集中度を、リーグ平均を1として出したもの）。若手の起用度はゲーム上の目安
// 名前,2027年の年齢,いまの球団,監督歴,勝,敗,年数,犠打,盗塁,先発の長さ,スタメン固定,若手0〜4
const MGR=[['松井秀喜',52,'g','',0,0,0,1,1,1,1,2],['藤川球児',46,'t','阪神 2025年〜',164,116,2,1.3,1.22,1.59,1.14,1],['相川亮二',50,'db','DeNA 2026年〜',71,69,1,.83,.67,.77,.98,2],['新井貴浩',49,'c','広島 2023年〜',262,292,4,.99,1.09,1.32,1.01,2],['池山隆寛',61,'s','ヤクルト 2026年〜',61,80,1,.59,1.32,.77,.95,3],['工藤公康',63,'d','ソフトバンク 2015〜21年',558,378,7,1.09,1.08,.84,1.02,2],['小久保裕紀',55,'h','ソフトバンク 2024年〜',269,150,3,1.11,1.18,.66,1.04,1],['新庄剛志',54,'f','日本ハム 2022年〜',355,342,5,.94,1.07,1.9,.96,4],['岸田護',45,'b','オリックス 2025年〜',139,142,2,.93,.69,.6,1.06,2],['西口文也',54,'l','西武 2025年〜',142,137,2,1.22,1,1.42,.99,3],['サブロー',50,'m','ロッテ 2026年〜',63,77,1,.62,.74,.33,1.01,3],['吉井理人',61,'e','ロッテ 2023〜25年、楽天 2026年〜',197,218,3,1.02,.86,.65,.98,2],
['原辰徳',68,'','巨人 2002〜03年、06〜15年、19〜23年',501,441,7,.83,1.13,.93,.99,1],['高橋由伸',51,'','巨人 2016〜18年',210,208,3,1.01,.84,1.85,1,2],['阿部慎之助',47,'','巨人 2024〜26年',147,128,2,.95,.9,.81,.95,2],['矢野燿大',58,'','阪神 2019〜22年',274,248,4,1.13,1.53,1.49,1.05,3],['岡田彰布',69,'','阪神 2004〜08年、23〜24年、オリックス 10〜12年',159,116,2,1.02,1.07,1.4,1.11,1],['ラミレス',52,'','DeNA 2016〜20年',336,337,5,.8,.71,.84,1.01,2],['三浦大輔',53,'','DeNA 2021〜25年',343,342,5,.91,.79,.96,.98,2],['緒方孝市',58,'','広島 2015〜19年',398,303,5,1.09,1.35,1.02,1.03,2],['真中満',56,'','ヤクルト 2015〜17年',185,239,3,.93,.98,.77,1,2],['高津臣吾',58,'','ヤクルト 2020〜25年',370,419,6,1.04,1.08,.46,.99,2],['与田剛',61,'','中日 2019〜21年',183,199,3,1.14,.77,1.13,1,2],['立浪和義',57,'','中日 2022〜24年',182,232,3,1.03,.79,.67,.95,3],['井上一樹',55,'','中日 2025〜26年',123,159,2,1.13,.92,.99,1,2],['栗山英樹',65,'','日本ハム 2012〜21年',546,535,8,1.02,1.1,1.01,1,3],['伊東勤',64,'','西武 2004〜07年、ロッテ 13〜17年',265,300,4,.87,.82,1.07,.9,2],['井口資仁',52,'','ロッテ 2018〜22年',324,338,5,1.09,1.2,1.08,1.02,3],['辻発彦',68,'','西武 2017〜22年',432,372,6,.77,1.22,.77,1.08,1],['中嶋聡',57,'','オリックス 2021〜24年',295,250,4,.93,.7,1.19,1,3],['石井一久',53,'','楽天 2021〜23年',205,204,3,1.11,1.01,.65,1.05,1],['平石洋介',46,'','楽天 2019年',71,68,1,1.07,.53,.95,1.04,2],['三木肇',49,'','楽天 2020年、25〜26年',122,131,2,1.02,1.05,.65,1.01,3]];
// 実在の監督の打順のクセ。2014〜2026年の、その監督の年の全試合のスタメン（打順別の先発数、左右別の先発数）と打撃成績から、リーグ平均との差を出したもの。年数が少ない人ほど0に寄せてある（10で標準偏差1つ分）
// [2番の打力, 1番の足, 1番の長打, 4番の固定, 打順の固定, 左右の使い分け, 捕手の固定]
const MGH={'藤川球児':[-12,8,-5,10,22,-6,1],'相川亮二':[11,-1,2,-2,-3,1,-2],'新井貴浩':[0,-5,1,-7,-4,10,3],'池山隆寛':[6,0,-2,-7,-6,2,0],'工藤公康':[-1,1,2,0,-3,5,0],
'小久保裕紀':[0,6,5,8,7,0,3],'新庄剛志':[2,-3,6,-4,-8,-2,-9],'岸田護':[0,-5,-1,2,1,-1,-4],'西口文也':[-7,2,0,2,1,-1,6],'サブロー':[5,0,-2,-5,1,2,0],
'吉井理人':[5,-7,-2,0,0,11,3],'原辰徳':[9,0,9,0,-6,0,3],'高橋由伸':[1,-6,1,-1,-2,-7,10],'阿部慎之助':[4,-3,6,0,-1,-6,-6],'矢野燿大':[-6,16,-6,-4,0,-4,8],
'岡田彰布':[-6,8,-7,6,14,-1,0],'ラミレス':[6,0,5,5,-3,1,0],'三浦大輔':[3,-3,3,-2,0,-1,-5],'緒方孝市':[-1,5,5,0,8,7,-1],'真中満':[4,-1,-1,-4,-1,-2,2],
'高津臣吾':[0,0,-3,8,1,2,-2],'与田剛':[-8,-6,-9,2,2,-3,0],'立浪和義':[0,-2,-5,-5,-8,-4,-4],'井上一樹':[-4,-1,-1,-3,-4,0,1],'栗山英樹':[-2,5,-3,8,1,0,-8],
'伊東勤':[3,3,-4,-9,-9,7,4],'井口資仁':[3,7,-5,-2,5,-1,-1],'辻発彦':[-4,-2,15,5,8,-8,7],'中嶋聡':[0,-6,1,-3,-5,1,-8],'石井一久':[-2,3,0,9,6,-1,0],
'平石洋介':[-1,-10,-1,4,1,-2,-11],'三木肇':[-5,-2,-1,-2,0,0,-1]};
// 監督経験のない人と架空の人は目安
const HK=['o2','s1','p1','t4','con','plt','cat'],H0=Object.fromEntries(HK.map(k=>[k,0])),hbT={},mgHb=m=>{if(!m)return H0;const a=!m.fk&&MGH[m.n],k=m.id+m.n;return hbT[k]??=Object.fromEntries(HK.map((x,j)=>[x,a?a[j]/10:Math.round(clamp((hash(m.id*31+m.n.charCodeAt(0),j+41)+hash(m.id*31+m.n.charCodeAt(0),j+67)-1)*1.5,-1,1)*10)/10]))},mgHr=m=>!m.fk&&!!MGH[m.n];
const mgHab=m=>{const h=mgHb(m),o=[],a=(v,t)=>o.push([Math.abs(v),t]);if(h.o2>=.45)a(h.o2+.5,'2番に強打者');if(h.o2<=-.55)a(h.o2-.3,'2番はつなぎ役');if(h.s1>=.55)a(h.s1,'1番は俊足');if(h.p1>=.7)a(h.p1,'1番にも長打力');if(h.t4>=.6)a(h.t4,'4番を固定');if(h.t4<=-.5)a(h.t4,'4番を固定しない');if(h.con>=.6&&h.plt<.6)a(h.con,'打順を固定');if(h.con<=-.5)a(h.con,'打順をよく変える');if(h.plt>=.6)a(h.plt,'左右で組み替える');if(h.cat>=.65)a(h.cat,'捕手を固定');if(h.cat<=-.5)a(h.cat,'捕手を併用');return o.sort((x,y)=>y[0]-x[0]).map(x=>x[1])};
const mgSal=m=>Math.round((4000+Math.pow(m.s,2)*900+Math.min(6000,m.w*12))/500)*500;
function initMg(){const dy=G.y-2027;G.mg=MGR.map((a,i)=>{const n=a[6],k=x=>Math.round((1+(x-1)*n/(n+1))*100)/100,pc=a[4]+a[5]?a[4]/(a[4]+a[5]):.5,m={id:i+1,n:a[0],age:a[1]+dy,bio:a[3],w:a[4],l:a[5],s:clamp(Math.round((3+(pc-.5)*n/(n+1)*22)*10)/10,1.8,5),bt:k(a[7]),sb:k(a[8]),pc:k(a[9]),fx:k(a[10]),yg:a[11],yr:2+hash(i,5)*2|0,rel:55};if(!n)m.un=1;m.sal=mgSal(m);return m});
 for(const t of G.T){const k=MGR.findIndex(a=>a[2]===TEAMS[t.i].id);t.mgr=t.i===G.me&&G.mode!=='gm'?0:k+1;t.rq=[]}}
const mgOf=i=>{const k=G.T[i].mgr;return k&&G.mg?G.mg.find(m=>m.id===k)||null:null};
// 自分が編成をする球団か。監督モードでは球団（コンピューター）が編成する
const hu=i=>i===G.me&&G.mode!=='mgr';
// 1軍、スタメン、投手の役割を監督が組む球団か
const au=i=>i!==G.me||G.mode==='gm';
const mgPay=t=>t.i===G.me&&G.mode==='gm'?mgOf(t.i)?.sal||0:0,stf=t=>coachPay(t)+mgPay(t);
const mgFree=()=>{const u=new Set(G.T.map(t=>t.mgr));return G.mg.filter(m=>!u.has(m.id)&&(m.av||0)<=G.y&&m.age<=72).sort((a,b)=>b.s-a.s)};
// 采配の特徴（画面に出す言葉）
const mgStyle=m=>{if(m.un)return['NPBの監督は未経験'];const o=[];if(m.yg>=3)o.push('若手をよく使う');if(m.yg<=1)o.push('実績を重視');if(m.fx>=1.035)o.push('スタメンを固定');if(m.fx<=.975)o.push('スタメンをよく入れ替える');if(m.pc>=1.15)o.push('先発を長く投げさせる');if(m.pc<=.85)o.push('継投が早い');if(m.bt>=1.07)o.push('バントが多い');if(m.bt<=.88)o.push('バントが少ない');if(m.sb>=1.12)o.push('盗塁が多い');if(m.sb<=.85)o.push('盗塁が少ない');return o.length?o:['偏りのない采配']};
const rqN=(k)=>(team(G.me).rq||[]).filter(r=>r.k===k).reduce((a,r)=>a+r.v,0);
// 試合での特徴。自分で采配する球団は、どれも平均（1）
const NST={bt:1,sb:1,pc:1,q:0},TCL=[.35,1,1.8],mgSt=i=>{const m=mgOf(i),g=i===G.me;if(!m){const u=g&&team(i).use;return u?{...NST,bt:TCL[u.bt??1],sb:TCL[u.sb??1]}:NST}return{bt:clamp(m.bt*(g?1+rqN('bt')*.5:1),.3,2.2),sb:clamp(m.sb*(g?1+rqN('sb')*.5:1),.4,2),pc:clamp(1+(m.pc-1)*.13+(g?rqN('pc')*.07:0),.86,1.14),q:(m.s-3)*.3}};
function setMg(i,id,say=1){const t=team(i),m=G.mg.find(m=>m.id===id);t.mgr=id;t.rq=[];if(!m)return;delete m.lk;delete m.wi;delete m.vw;delete m.qz;m.yr=2+ri(2);m.tn=0;m.rel=55;delete m.ex;if(say)news(`${TEAMS[i].n}の新監督に${m.n}が就任`,'big')}
const mgNew=(o={})=>{const m=Object.assign({id:Math.max(0,...G.mg.map(m=>m.id))+1,n:jname(),age:44+ri(14),bio:'',w:0,l:0,s:Math.round((2+rnd()*1.8)*10)/10,bt:1+rn()*.16,sb:1+rn()*.2,pc:1+rn()*.25,fx:1+rn()*.045,yg:ri(5),yr:2,rel:55,fk:1},o);for(const k of['bt','sb','pc','fx'])m[k]=Math.round(clamp(m[k],.4,1.7)*100)/100;m.sal=mgSal(m);G.mg.push(m);return m};
// 空いている球団に新しい監督を決める
function fillMg(ex=-1){for(const t of G.T){if(t.mgr||t.i===ex||t.i===G.me&&G.mode!=='gm')continue;const L=mgFree().filter(m=>m.lt!==t.i),x=L.map(m=>m.s*m.s+(m.ob===t.i?8:0));let r=rnd()*(x.reduce((a,b)=>a+b,0)+4),m=null;for(let k=0;k<L.length;k++)if((r-=x[k])<0){m=L[k];break}setMg(t.i,(m||mgNew({bio:'2軍監督から昇格',age:45+ri(10)})).id)}}
// GM：監督の交代。残りの契約の年俸を払う
const mgOut=()=>{const m=mgOf(G.me);return m&&!m.ex&&G.ph!=='over'&&!G.mg0?m.sal*(Math.max(1,m.yr)-(G.ph==='season'?G.day/(G.last+1):G.ph==='post'?1:0)):0};
function hireMg(id){const t=team(G.me),m=mgFree().find(m=>m.id===id)||G.mg0&&G.mg.find(m=>m.id===id);if(!m)return false;if(G.mg0){const o=G.T.find(x=>x.mgr===id),me=t.mgr;if(o&&o.i!==G.me)o.mgr=me;setMg(G.me,id,0);delete G.mg0;return true}
 const v=Math.round(mgOut()),old=mgOf(G.me);if(v&&v>t.fund)return false;if(v)money('coach',-v);if(old){old.av=G.y+1;old.lt=G.me;news(`${TEAMS[G.me].n}は${old.n}監督を解任`,'big')}setMg(G.me,id);autoDepth(G.me);return true}
const keepMg=()=>{const m=mgOf(G.me);if(m){m.yr=2;delete m.ex;m.sal=mgSal(m);m.rel=Math.min(100,m.rel+8)}};
// GMから監督への要望。k: yg若手 sw入れ替え pc先発の長さ up使ってほしい dn下げてほしい
const rqKey=()=>G.y*12+(G.ph==='season'?dateOf().getMonth():G.ph==='post'?10:0),rqLeft=()=>{const m=mgOf(G.me);return!m?0:Math.max(0,2-(m.rk===rqKey()?m.rn:0))};
function rqOdds(k,v){const m=mgOf(G.me);if(!m)return 0;const st=(hash(m.id,77)-.5)*.26;let o=.55+(m.rel-50)/110-st+(m.sc===rqKey()?.14:0);if(k==='yg')o+=v>0?(m.yg-2)*.13:(2-m.yg)*.13;else if(k==='sw')o+=(m.fx>1.02?-.2:m.fx<.985?.2:0)*v;else if(k==='pc')o+=clamp((m.pc-1)*.6,-.25,.25)*v;else if(k==='bt'||k==='sb')o+=clamp((m[k]-1)*.5,-.25,.25)*v;else{const p=G.P[v];if(!p)return 0;const u=war(p);if(k!=='dn')o+=clamp((p.pp-45)*.004,-.08,.18)-(k==='mo'?.08:0);if(k==='up'||k==='mo'){const T=roster(G.me).filter(x=>x.pos===p.pos&&x.i!==p.i&&healthy(x)).map(war).sort((a,b)=>b-a)[{P:5,Q:7,O:2}[p.pos]||0]||0;o+=clamp((u-T)*.22,-.7,.35)+(isNew(p)||p.age<=24?(m.yg-2)*.09:0);if(!healthy(p))o=0}else o+=clamp((1.5-u)*.2,-.6,.3)}return clamp(o,.02,.96)}
function reqMg(k,v){const m=mgOf(G.me),t=team(G.me);if(!m||!rqLeft())return null;const key=rqKey();if(m.rk!==key){m.rk=key;m.rn=0}m.rn++;const o=rqOdds(k,v),ok=rnd()<o,vw=m.vw===G.y;if(vw){delete m.vw;m.rel=Math.max(0,m.rel-10)}delete G.rqr;if(ok){rqPut(k,v);m.rel=Math.max(0,m.rel-(o<.5?3:1));autoDepth(G.me)}else{m.rel=Math.max(0,m.rel-4);G.rqr={k,v,y:rqKey()}}return{ok,o,vw}}
const unReq=j=>{team(G.me).rq.splice(j,1);autoDepth(G.me)};
// 年度末：監督の成績と契約、退任
const LGR=i=>G.rank[TEAMS[i].lg].indexOf(i);
function mgYear(){for(const m of G.mg)m.age++;for(const t of G.T){const m=mgOf(t.i),k=LGR(t.i),f=G.fin[t.i];t.rq=[];if(!m)continue;m.w+=f.w;m.l+=f.l;m.tn=(m.tn||0)+1;m.yr--;delete m.un;const ch=G.champ===t.i;m.s=Math.round(clamp(m.s+[.2,.1,.05,0,-.1,-.2][k]+(ch?.15:0),1,5)*10)/10;const my=`${TEAMS[t.i].n} ${G.y-1}年`;m.gm=(m.gm||[]).concat([[G.y-1,t.i,k+1,f.w,f.l,ch?1:0]]).slice(-12);
  if(t.i===G.me){m.rel=clamp(m.rel+[14,9,6,2,-2,-6][k]+(ch?10:0),0,100);delete m.wi;if(m.age>72||m.rel<22||m.qz||m.yr<=0&&m.rel<35){delete m.qz;t.mgr=0;m.av=G.y+1;m.lt=t.i;news(`${m.n}監督が${m.age>72?'勇退':'辞任'}しました`,'big')}else if(m.yr<=0)m.ex=1;continue}
  const p=ch?0:(m.age>=71?.6:0)+([.02,.03,.06,.1,.24,.46][k]+(m.yr<=0?.14:0))*(m.tn<2?.35:1);if(rnd()<p){t.mgr=0;m.av=G.y+1+ri(2);m.lt=t.i;news(`${TEAMS[t.i].n}の${m.n}監督が退任`,'')}else if(m.yr<=0)m.yr=1+ri(3)}
 G.mg=G.mg.filter(m=>G.T.some(t=>t.mgr===m.id)||m.age<=72);const F=G.mg.filter(m=>m.fk||m.pl).filter(m=>!G.T.some(t=>t.mgr===m.id));while(F.length>18){const x=F.sort((a,b)=>a.s-b.s).shift();G.mg=G.mg.filter(m=>m!==x)}if(G.mode!=='mgr')fillMg(G.me)}
// 引退した選手を、数年後に監督候補にする
function mgRet(L){for(const[p,c]of L.filter(([p])=>!p.fr&&p.age>=33&&(p.h.length>=6||proY(p)>=12)).sort((a,b)=>b[0].sal-a[0].sal).slice(0,3)){const pit=isP(p),sp=pit?50:p.r[3],ob=p.t>=0?p.t:p.ex;mgNew({n:p.n.replace('　',''),age:p.age,bio:`元${ob!=null&&ob>=0?TEAMS[ob].n:'プロ野球'}・${POS[p.pos]}（${G.y}年引退）`,rec:c,ob,av:G.y+2+ri(4),fk:p.fk?1:0,pl:1,s:Math.round((2.1+rnd()*1.7)*10)/10,sb:1+(sp-50)*.008+rn()*.12,pc:1+(pit?.12:0)+rn()*.22})}}
// ---- 監督モード：評価、オファー、球団への要望 ----
const wished=p=>G.mode==='mgr'&&!!G.wish&&(G.wish.ids.includes(p.i)||G.wish.pos.includes(p.pos)&&war(p)>.8),kept=p=>G.mode==='mgr'&&p.t===G.me&&!!G.wish?.keep.includes(p.i);
function jobEval(){const i=G.me,k=LGR(i),f=G.fin[i],fired=G.trust<20,r=G.rep??30;(G.car??=[]).push({y:G.y-1,t:i,r:k+1,w:f.w,l:f.l,d:f.d,c:G.champ===i?1:0});const V=G.T.filter(t=>!t.mgr&&t.i!==i).map(t=>t.i),of=[];for(const v of shuf(V))if(rnd()<clamp((r-22)/85,0,.75))of.push(v);if(r>=62&&rnd()<(r-50)/120){const L=G.T.filter(t=>t.i!==i&&t.mgr&&LGR(t.i)<=3).map(t=>t.i);if(L.length)of.unshift(pick(L))}
 if(fired&&!of.length)of.push(V.length?V.sort((a,b)=>LGR(b)-LGR(a))[0]:pick([0,1].map(l=>G.rank[l][5]).filter(t=>t!==i)));G.job={fired:fired?1:0,of:[...new Set(of)].slice(0,3),tr:Math.round(G.trust)};if(fired)news(`${TEAMS[i].n}の監督を解任されました`,'big');G.stage='job'}
// 球団を移るか残るかを決めて、オフの編成を球団に進めてもらう
function jobGo(i){const o=G.me;if(i==null&&G.job.fired)return false;if(i!=null&&i!==o){const m=mgOf(i);if(m){m.av=G.y+1;m.lt=i}const t=team(o);for(const k of['use','lk','fund','fund0','loan0','fin','att'])delete t[k];t.mgr=0;G.me=i;team(i).mgr=0;team(i).rq=[];for(const p of roster(o))delete p.us;G.wish={pos:[],ids:[],keep:[]};const mf=G.fs;G.rg=G.ro=50;delete G.gvw;initGM(G.diff);G.fs=mf;G.mf=null;news(`${TEAMS[i].n}の監督に就任しました`,'big')}
 delete G.job;fillMg();runOff();return true}
function runOff(){stCut();stRenew();stFa({},0);faDone();gdStart(gdPick(G.me).map(p=>p.i));stGd(0);stMarketEnd();spAuto();autoDepth(G.me);for(const p of roster(G.me))if(!p.tr)autoTrain(p);G.stage='moves'}
// 要望した選手や守備位置のトレードを、球団が探す
function wishTrade(){const W=G.wish;if(rnd()>.45+(G.rg??50)*.008+(G.gtk?.3:0))return;delete G.gtk;if(!W||!(W.pos.length+W.ids.length)||!canTrade())return;const me=G.me,A=roster(me).filter(p=>!p.rk&&!kept(p)&&!newT(p)&&p.inj<30),B=Object.values(G.P).filter(p=>p.t>=0&&p.t!==me&&!p.rk&&p.inj<30&&wished(p)&&war(p)>.8);if(!A.length||!B.length)return;const st=stance(me),w=W.ids.length?B.filter(p=>W.ids.includes(p.i)):[];for(let k=0;k<60;k++){const y=w.length&&k%15<10?pick(w):pick(B),X=[pick(A)];if(k>=30){const z=pick(A);if(z===X[0])continue;X.push(z)}const g=X.map(p=>p.i);if(X.some(x=>x.pos===y.pos&&war(x)>war(y))||X.reduce((s,x)=>s+Math.max(0,tv(me,x,st,[])),0)>tv(me,y,st,g)*1.5)continue;const e=tradeEval(y.t,g,[y.i]);if(!e.block.length&&e.q>=1){W.ids=W.ids.filter(i=>i!==y.i);mvTrade(me,y.t,g,[y.i],'監督の要望');return}}}
// 監督モードの決算。お金は球団が管理するので、順位だけで評価する
function settleM(){const t=team(G.me),r=LGR(G.me)+1,ok=r<=G.goal;G.trust=clamp(G.trust+((G.rg??50)+(G.ro??50)-100)*.07+(ok?12+(G.goal-r)*3:-7*(r-G.goal))+(G.champ===G.me?12:0)+(r===1?4:0),0,100);G.rep=clamp((G.rep??30)+[13,7,3,-1,-4,-7][r-1]+(G.champ===G.me?12:0)+(ok?3:0),0,100);G.fs.push({y:G.y,rank:r,goal:G.goal,ok,trust:Math.round(G.trust),t:G.me,m:1});if(G.fs.length>40)G.fs.shift();const z=pol();z.loan=0;z.em=0;t.fund=Math.round(b0(t)*diff().fund/100)*100;t.fund0=t.fund;t.fin=newFin();delete t.att;G.mf=null;return true}
// ---- 編成 ----
const healthy=p=>p.inj<=0;
// 監督が見る調子と今季の成績（1年600打席の得点の物差し）。pf は実力との差で、打席が少ないうちは小さい
const pf=p=>{const b=p.s?.b;if(!b||b[0]<30)return 0;const s1=b[2]-b[3]-b[4]-b[5],v=(s1*.45+b[3]*.77+b[4]*1.05+b[5]*1.4+b[8]*.31-(b[1]-b[2])*.255)/b[0]*600+(p.r[3]-50)*.06;return clamp((v-offRuns(p))*b[0]/(b[0]+300),-10,10)},fm=p=>clamp(p.cd*2+pf(p)*.6,-9,9),kd=p=>p.cd+pf(p)/5;
function bestNine(list,i=-1){const au1=i>=0&&au(i),was=new Set(au1?team(i).ord.map(x=>x[0]):[]),sk=au1?clamp(1.5+mgHb(mgOf(i)).con*1.5,0,4):0,pl=au1&&mgHb(mgOf(i)).plt>=.35?3:0,ub=p=>ub0(p)+(au1?fm(p)+(was.has(p.i)?sk:0)+(p.bt==='L'?pl:p.bt==='R'?-pl:0):0);// 難しい守備位置から順に、交換で改善
 const slots=['C','S','2','3','M','R','L','1','D'],use=[],used=new Set(),nat=(p,s)=>!au1||s==='D'||s==='1'||p.pos===s||p.sec?.includes(s)||isOF(s)&&(p.pos==='O'||p.sec?.includes('O'))?0:s==='S'||s==='2'?p.pos==='2'||p.pos==='S'?4:24:10,sc=(p,s)=>batScore(p,s)+ub(p)-nat(p,s)-(s==='C'&&p.pos!=='C'&&!p.sec?.includes('C')?60:0);
 for(const s of slots){let b=null,bs=-1e9;for(const p of list){if(used.has(p.i))continue;const v=batScore(p,s)+ub(p)-nat(p,s)+(p.pos===s||p.pos==='O'&&isOF(s)?3:0)+(s==='C'?(defAt(p,'C')>20?20:-60):0)-(PV[p.pos]>PV[s]?(PV[p.pos]-PV[s])*.35:0);if(v>bs){bs=v;b=p}}if(b){used.add(b.i);use.push([b,s])}}
 for(let k=0;k<3;k++){for(let a=0;a<use.length;a++){for(let b=a+1;b<use.length;b++){const[A,B]=[use[a],use[b]];if(sc(A[0],B[1])+sc(B[0],A[1])>sc(...A)+sc(...B)+1)[A[0],B[0]]=[B[0],A[0]]}
   for(const p of list){if(!used.has(p.i)&&sc(p,use[a][1])>sc(...use[a])+1){used.delete(use[a][0].i);used.add(p.i);use[a][0]=p}}}}
 return use}
// 監督が組む打順。調子と成績を見て、いまの打順（t.ord）をどのくらい守るか、2番や1番に誰を置くかは監督しだい
function orderMg(use,i,day=-1){const h=mgHb(mgOf(i)),fw=clamp(1.5-h.con*.5,1,2),jw=day<0?0:clamp(1.5-h.con*9,0,11),j4=day<0?0:clamp(8-h.t4*34,0,32),jt=(p,k)=>hash(p.i*13+(k===3?7:1),(G.y%50)*400+day),prev=new Map(team(i).ord.map((x,k)=>[x[0],k])),L=use.map(([p,q])=>{const b=bR(p),o=offRuns(p)+fm(p)*fw+jt(p,0)*jw;return{p,q,o,pw:p.r[1],sp:p.r[3],k:b.k,ob:(b.bb*1.2+(1-b.k)*b.ba*.75)*100+p.r[3]*.06+fm(p)*.3}}),r=[],st=clamp(2.5+h.con*3.5,0,9);
 const top=new Set(L.slice().sort((a,b)=>b.o-a.o).slice(0,5)),put=(k,f,t)=>{let b=null,bs=-1e9;for(const x of L){if(r.includes(x)||t&&!top.has(x))continue;const v=f(x)+(k===3?jt(x.p,3)*j4:0)+(prev.get(x.p.i)===k?st+(k===3?clamp(h.t4*6,-2,9):0):0);if(v>bs){bs=v;b=x}}if(b)r[k]=b};
 const w=clamp(h.o2,0,1),z=clamp(-h.o2,0,1),f4=x=>x.o*.55+x.pw*.45,f3=x=>x.o,f5=x=>x.o*.6+x.pw*.4,f2=x=>x.ob*(1-w*.8)+x.o*.9*w+z*((1-x.k)*18+x.sp*.08-x.pw*.14),f1=x=>x.ob+h.s1*x.sp*.11+h.p1*x.pw*.09;
 put(3,f4,1);if(h.o2>=.4){put(1,f2,1);put(2,f3,1);put(0,f1);put(4,f5)}else{put(2,f3,1);put(4,f5,1);put(0,f1);put(1,f2)}for(const k of[5,6,7,8])put(k,f3);
 return r.filter(Boolean).map(x=>[x.p.i,x.q])}
function orderNine(use){// 打順：出塁→1,2番、総合→3,4番
 const s=use.map(([p,q])=>{const b=bR(p);return{p,q,o:offRuns(p),ob:(b.bb*1.2+(1-b.k)*b.ba*.75)*100+p.r[3]*.12,pw:p.r[1]}});s.sort((a,b)=>b.o-a.o);const top=s.slice(0,5),r=[];
 top.sort((a,b)=>b.pw-a.pw);r[3]=top.shift();r[2]=top.sort((a,b)=>b.o-a.o).shift();r[4]=top.sort((a,b)=>b.pw-a.pw).shift();const rest=top.concat(s.slice(5)).sort((a,b)=>b.ob-a.ob);r[0]=rest.shift();r[1]=rest.shift();rest.sort((a,b)=>b.o-a.o);r[5]=rest[0];r[6]=rest[1];r[7]=rest[2];r[8]=rest[3];
 return r.filter(Boolean).map(x=>[x.p.i,x.q])}
function autoReg(i){const R=roster(i),ok=R.filter(healthy);R.forEach(p=>p.lv=2);
 const pit=ok.filter(isP),bat=ok.filter(p=>!isP(p));let fr=0;const add=p=>{if(!p||p.lv===1)return false;if(p.fr){if(fr>=FRMAX)return false;fr++}p.lv=1;return true};
 const uw=p=>war(p)+ub(p)/9.2,ue=p=>eraOf(p)-ub(p)*.05;const sp=pit.filter(p=>p.pos==='P').sort((a,b)=>uw(b)-uw(a)),rp=pit.filter(p=>p.pos==='Q').sort((a,b)=>ue(a)-ue(b));
 // 外国人枠は価値の高い順に使う
 const fw=ok.filter(p=>p.fr).sort((a,b)=>war(b)-war(a)).slice(0,FRMAX);const can=p=>!p.fr||fw.includes(p);
 let n=0;for(const p of sp)if(n<6&&can(p)&&add(p))n++;for(const p of pit.filter(p=>p.lv!==1).sort((a,b)=>b.r[4]-a.r[4]))if(n<6&&can(p)&&add(p))n++;
 let m=0;for(const p of rp)if(m<8&&can(p)&&add(p))m++;for(const p of sp)if(m<8&&can(p)&&add(p))m++;
 const B=bat.filter(can),nine=bestNine(B,i);nine.forEach(([p])=>add(p));
 B.filter(p=>p.lv!==1&&(p.pos==='C'||p.sec.includes('C'))).sort((a,b)=>batScore(b,'C')-batScore(a,'C')).slice(0,1).forEach(add);
 for(const q of['S','2','3','O','O','1']){const c=B.filter(p=>p.lv!==1&&defAt(p,q)>30).sort((a,b)=>batScore(b,q)-batScore(a,q))[0];add(c)}
 for(const p of bat.filter(p=>p.lv!==1&&can(p)).sort((a,b)=>uw(b)-uw(a))){if(cnt1(i)>=REG)break;add(p)}}
const reg1=i=>roster(i).filter(p=>p.lv===1),reg1P=i=>reg1(i).filter(canP).map(pitch),cnt1=i=>reg1(i).length;
function autoOrder(i){const t=team(i),L=reg1(i).filter(p=>healthy(p)&&!isP(p));if(!au(i)){t.ord=orderNine(bestNine(L));return}const a=t.ord[3]?.[0];t.ord=orderMg(bestNine(L,i),i);const b=t.ord[3]?.[0];if(i===G.me&&G.ph==='season'&&G.day>10&&a&&b&&a!==b&&G.P[a])news(`${mgOf(i)?.n||''}監督が4番を${G.P[a].n}から${G.P[b].n}に変更`)}
function autoPit(i){const t=team(i),R=reg1P(i).filter(healthy);const s=R.slice().sort((a,b)=>(b.pos==='P')*5+war(b)+ub(b)/9.2+b.r[4]*.03-(a.pos==='P')*5-war(a)-ub(a)/9.2-a.r[4]*.03);
 t.rot=s.slice(0,6).map(p=>p.i);const q=R.filter(p=>!t.rot.includes(p.i)).sort((a,b)=>eraOf(a)-eraOf(b));t.cl=q[0]?.i||0;t.su=q.slice(1,3).map(p=>p.i)}
function autoDepth(i){autoReg(i);autoOrder(i);autoPit(i)}
// 登録・枠の確認（自分の球団用）
function regIssues(i){const R=reg1(i),o=[];if(R.length>REG)o.push(`1軍登録が${R.length}人です（上限${REG}人）`);const f=R.filter(p=>p.fr).length;if(f>FRMAX)o.push(`1軍の外国人が${f}人です（上限${FRMAX}人）`);if(R.filter(p=>canP(p)&&healthy(p)).length<9)o.push('1軍で投げられる投手が9人未満です');if(R.filter(p=>!isP(p)&&healthy(p)).length<10)o.push('1軍で出られる野手が10人未満です');if(!R.some(p=>healthy(p)&&(p.pos==='C'||p.sec.includes('C'))))o.push('1軍に出られる捕手がいません');if(roster(i).length>SLOT&&G.ph!=='post')o.push(`支配下が${roster(i).length}人です（上限${SLOT}人）`);if(G.mode==='gm'&&i===G.me&&o.some(x=>!x.startsWith('支配下'))){if(!G.cs||G.ph!=='post')autoDepth(i);return o.filter(x=>x.startsWith('支配下'))}return o}
// 試合用の先発9人：設定どおり。出られない人だけ控えと交代
// 自分の球団の方針：nw＝新戦力を使う度合い0〜4、sw＝入れ替え0固定/1ときどき/2こまめ、pr＝守備位置ごとの優先順
const useP=()=>{if(G.mode==='gm'){const m=mgOf(G.me);return{nw:clamp((m?.yg??2)+rqN('yg'),0,4),sw:clamp((m?m.fx>=1.035?0:m.fx<=.975?2:1:1)+rqN('sw'),0,2),pr:{}}}return useP0()},useP0=()=>team(G.me).use??={nw:2,sw:1,pr:{}},NWB=[-12,-6,0,8,17];
const isNew=p=>p.nwy===G.y||proY(p)<=1+(G.ph==='season'||G.ph==='post'?0:-1)||!p.fr&&p.age<=25&&rkOK(p);
const ub=p=>ub0(p),ub0=p=>{if(p.t!==G.me)return 0;let v=isNew(p)?NWB[useP().nw]:0;if(G.mode==='gm'){const m=mgOf(G.me);if(m)v+=affV(m,p.i)*5}if(G.mode==='gm')for(const r of team(G.me).rq||[])if(r.v===p.i){if(r.k==='up')v+=20;else if(r.k==='mo')v+=34;else if(r.k==='dn')v-=45}return v};
const canQ=(p,q)=>q==='D'||p.pos===q||p.sec?.includes(q)||isOF(q)&&(p.pos==='O'||p.sec?.includes('O'))||q!=='C'&&defAt(p,q)>=35;
// 確定したスタメンは、次の試合ではそのまま使う
const lkK=d=>G.ph==='season'?G.y+'|'+d:G.y+G.stage+(psMine()?.g.length??'');
const lockOrd=()=>{const t=team(G.me),n=G.ph==='season'?nextGame()?.d:0;t.lk=n==null?'':lkK(n)};
const useA=i=>{if(i===G.me)return useP();const c=mgHb(mgOf(i)).con,f=mgOf(i)?.fx||1;return{nw:2,sw:f>=1.035||c>=1.2?0:f<=.975||c<=-.5?2:1,pr:{}}};
function swapNine(i,o,R,used,day,hand){const t=team(i),U=useA(i),out=[],A=au(i),h=A?mgHb(mgOf(i)):H0;if(!A&&(!U.sw&&U.nw<3||t.lk===lkK(day)))return out;
 const kd=p=>A?p.cd+pf(p)/5:p.cd,sd=p=>!A||!hand||p.bt==='S'?0:p.bt===hand?-3:3;
 const val=(p,q)=>batScore(p,q)+p.cd*5+ub(p)+(A?pf(p)*.5:0),put=(s,c,why)=>{out.push([s.p.i,c.i,s.q,why]);used.delete(s.p.i);used.add(c.i);s.p=c;s.nw=1};const free=()=>R.filter(p=>!used.has(p.i)&&!out.some(x=>x[0]===p.i));
 const cp=(s,c)=>s.q!=='C'||free().filter(p=>p!==c&&canQ(p,'C')).length||canQ(s.p,'C');
 if(A){// 捕手の併用と、相手先発の左右での組み替え
  const C=o.find(s=>s.q==='C'&&!s.sb),c=C&&hash(i*37+5,(G.y%50)*400+day)<clamp(.2-h.cat*.24,.03,.5)&&free().filter(p=>p.pos==='C').sort((a,b)=>val(b,'C')-val(a,'C'))[0];if(c&&val(c,'C')>val(C.p,'C')-(h.cat<=-.5?26:18))put(C,c,h.cat<=-.5?'捕手の併用':'捕手の休養');
  if(hand&&h.plt>=.35){let n=0;for(const s of o.filter(s=>!s.nw&&s.q!=='C'&&sd(s.p)<0).sort((a,b)=>val(a.p,a.q)-val(b.p,b.q))){if(n>=(h.plt>=.6?2:1))break;const c=free().filter(c=>sd(c)>0&&canQ(c,s.q)).sort((a,b)=>val(b,s.q)-val(a,s.q))[0];if(c&&val(c,s.q)+6>val(s.p,s.q)-h.plt*6){put(s,c,hand==='L'?'相手が左投手':'相手が右投手');n++}}}}
 if(U.sw){let n=0;for(const s of o.filter(s=>!s.nw).sort((a,b)=>kd(a.p)-kd(b.p))){if(n>=(U.sw>1?2:1)+(s.p.cd<=-2?1:0)||kd(s.p)>(U.sw>1?-1:-2))break;const F=free().filter(c=>canQ(c,s.q)&&kd(c)>kd(s.p)&&cp(s,c)),pr=(U.pr[s.q]||[]).map(i=>F.find(c=>c.i===i&&c.cd>=-1)).find(Boolean),c=pr||F.map(c=>[c,val(c,s.q)]).sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>val(s.p,s.q)-(U.sw>1?8:5))[0]?.[0];if(c){put(s,c,'不調');n++}}
  if(U.sw>1&&n<3){const c=free().filter(c=>c.cd>=1).flatMap(c=>o.filter(s=>!s.nw&&s.q!=='C'&&canQ(c,s.q)).map(s=>[s,c,val(c,s.q)-val(s.p,s.q)])).sort((a,b)=>b[2]-a[2])[0];if(c&&c[2]>2)put(c[0],c[1],'好調')}}
 if(U.nw>=3){let n=Math.max(0,out.length-(U.nw>3?1:2));for(const c of free().filter(isNew).sort((a,b)=>war(b)-war(a))){if(n>=U.nw-2||hash(c.i,(G.y%50)*400+day)>(U.nw>3?.55:.28))continue;const s=o.filter(s=>!s.nw&&!isNew(s.p)&&canQ(c,s.q)&&cp(s,c)).map(s=>[s,val(c,s.q)+8-val(s.p,s.q)]).sort((a,b)=>b[1]-a[1])[0];if(s&&s[1]>0){put(s[0],c,'新戦力');n++}}}
 return out}
// 次の試合で変わるスタメン
function dayChg(){const d=G.ph==='season'?nextGame()?.d:0;if(d==null)return[];const g=gameNine(G.me,d);return g.chg}
// 次の試合に監督が出すスタメン [選手, 守備, 代わりに出る理由, いつもの打順との差]
function dayNine(){const d=G.ph==='season'?nextGame()?.d:0,t=team(G.me);if(d==null)return t.ord.map(x=>[x[0],x[1],'',0]);const g=gameNine(G.me,d),k0=new Map(t.ord.map((x,k)=>[x[0],k]));return g.o.map((s,k)=>[s.p.i,s.q,g.chg.find(x=>x[1]===s.p.i)?.[3]??'',k0.has(s.p.i)?k0.get(s.p.i)-k:0])}
// 相手の先発が投げる腕
const vsH=(i,day)=>{let j=null,post=0;if(G.ph==='season'){const g=(G.sch?.[day]||[]).find(g=>g[0]===i||g[1]===i);if(g)j=g[0]===i?g[1]:g[0]}else if(G.ph==='post'&&G.cs){const x=G.cs.s.find(x=>x.k===G.stage&&!x.win&&x.win!==0&&(x.a===i||x.b===i));if(x){j=x.a===i?x.b:x.a;post=1}}return j==null||j<0?'':nextSP(j,post)?.th||''};
function gameNine(i,day=G.day,hand){const t=team(i),R=reg1(i).filter(p=>healthy(p)&&!isP(p)),ok=new Set(R.map(p=>p.i)),used=new Set(),sub=[];const o=t.ord.map(([id,q])=>{if(ok.has(id)&&!used.has(id)){used.add(id);return{p:G.P[id],q}}return{p:null,q,x:id}});
 while(o.length<9){const h=o.map(x=>x.q),f=['C','S','2','3','M','R','L','1','D'].find(q=>!h.includes(q));o.push({p:null,q:f||'D'})}
 const PR=i===G.me?useP().pr:{},chg=[];for(const s of o)if(!s.p){const fr=R.filter(p=>!used.has(p.i)),c=(PR[s.q]||[]).map(k=>fr.find(p=>p.i===k)).find(Boolean)||fr.sort((a,b)=>batScore(b,s.q)+ub(b)-batScore(a,s.q)-ub(a))[0]||roster(i).filter(p=>!isP(p)&&healthy(p)&&!used.has(p.i))[0]||roster(i).filter(p=>!used.has(p.i)&&!isP(p))[0];if(c){used.add(c.i);s.p=c;if(s.x&&G.P[s.x]){sub.push([s.x,c.i]);chg.push([s.x,c.i,s.q,healthy(G.P[s.x])?'':'ケガ'])}}}
 for(const s of o)if(s.x)s.sb=1;if((i===G.me||au(i))&&o.every(s=>s.p))for(const x of swapNine(i,o,R,used,day,au(i)?hand??vsH(i,day):'')){sub.push([x[0],x[1]]);chg.push(x)}
 if(au(i)&&o.length===9&&o.every(s=>s.p)){const q=orderMg(o.map(s=>[s.p,s.q]),i,day);if(q.length===9)o.sort((a,b)=>q.findIndex(x=>x[0]===a.p.i)-q.findIndex(x=>x[0]===b.p.i))}
 return{o:o.filter(s=>s.p),bench:R.filter(p=>!used.has(p.i)),sub,chg}}
// 1軍の人数が足りないときの緊急入れ替え。自分の球団では、足りない分だけ動かす
function ensure(i){const R=roster(i);const act=()=>R.filter(p=>p.lv===1&&healthy(p));const fix=(f,n)=>{let g=0;while(act().filter(f).length<n&&g++<12){const u=R.filter(p=>p.lv===2&&healthy(p)&&f(p)&&(!p.fr||R.filter(q=>q.lv===1&&q.fr).length<FRMAX)).sort((a,b)=>war(b)+ub(b)/9.2-war(a)-ub(a)/9.2)[0];if(!u)return;const hurt=R.filter(p=>p.lv===1&&!healthy(p)).sort((a,b)=>b.inj-a.inj)[0];if(cnt1(i)>=REG){if(!hurt)return;hurt.lv=2}u.lv=1;if(i===G.me)news(`ケガ人の穴を埋めるため、${u.n}を1軍に上げました`,'inj')}};
 fix(isP,10);fix(p=>!isP(p),11);fix(p=>p.pos==='C'||p.sec.includes('C'),1)}
// ニュース：[年, 日, 見出し, 種類, 大事さ, 分類, 詳しい中身, 選手の番号, 段階の番号, 同じ話の印, シーズン中か]
// o = {s:大事さ(0〜100), t:分類, d:{t:説明文, r:[[名前, 値, 選手の番号], …]}, i:[選手の番号], u:同じ印の古い話を消す}。省くと見出しから決める
const NWC=[[/日本一|リーグ優勝|歴代最高|破産/,95,'優勝と記録'],[/レギュラーシーズン終了|日本シリーズへ/,85,'優勝と記録'],[/通算/,75,'記録'],[/監督/,60,'監督'],[/離脱/,38,'ケガ'],[/復帰しました|1軍に上げ/,34,'ケガ'],[/打診/,34,'移籍'],[/トレード：|合意|新外国人|人的補償|メジャー|日本球界/,45,'移籍'],[/スポンサー|収入|融資|親会社|分割|上乗せ|業績/,36,'経営'],[/成長|習得|特殊能力/,42,'育成']];
function nwN(){const k=G.ph==='season'?'s':G.ph+(G.stage||'');if(G.nst!==k){G.nst=k;G.nc=(G.nc||0)+1}return G.nc}
const nwS=x=>x[4]??(x[3]==='big'?60:30),nwAge=x=>x[10]?G.day-x[1]:nwN()-x[8];
// 残す長さ：シーズン中は大事さで3〜14日、オフは次の開幕まで
function nwLive(x){const s=nwS(x),T=s>=80?14:s>=60?9:s>=44?7:s>=36?4:2,sea=G.ph==='season';nwN();if(x[8]==null)return sea&&x[0]===G.y&&G.day-x[1]<T&&G.day>=x[1];if(x[10])return sea?x[0]===G.y&&G.day-x[1]<T:x[0]===G.y&&s>=70&&nwN()-x[8]<=2;return sea?G.day<5&&nwN()-x[8]<=3:x[0]===G.y&&(G.ph!=='off'||s>=40)}
function news(s,k='',o={}){if(G.mode==='mgr'&&!o.f&&/収入|融資|スポンサー|親会社|分割払い/.test(s))return;const c=NWC.find(x=>x[0].test(s)),b=c?c[1]:30;const q=o.s??(c&&(c[2]==='経営'||b===34)?b:k==='big'?Math.max(b,60):k&&c?b+6:b);if(o.u)G.news=G.news.filter(x=>x[9]!==o.u);G.news.unshift([G.y,G.day,s,k,q,o.t||c?.[2]||'球界',o.d||0,o.i||0,nwN(),o.u||0,G.ph==='season'?1:0]);if(G.news.length>30)G.news=G.news.filter(nwLive).slice(0,70)}
// 見出しを選ぶ：大事さと新しさの順、同じ分類は2つまで
function newsTop(n=5){const L=G.news.filter(nwLive),me=TEAMS[G.me].n,v=x=>nwS(x)-nwAge(x)*(nwS(x)>=80?3:5)+(x[2].includes(me)||(x[7]||[]).some(i=>G.P[i]?.t===G.me)?10:0);const S=L.map((x,k)=>[x,v(x),k]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]),top=[],rest=[],ct={};for(const[x]of S){const t=x[5]||'';if(top.length<n&&(ct[t]||0)<2&&nwS(x)>=38&&t!=='経営'){ct[t]=(ct[t]||0)+1;top.push(x)}else rest.push(x)}for(const[x]of S)if(top.length<Math.min(n,4)&&!top.includes(x)){top.push(x);rest.splice(rest.indexOf(x),1)}return{top,rest}}
// 見出しに出ている選手と球団
function newsWho(x){const a=new Set((x[7]||[]).filter(i=>G.P[i])),sk=new Set((x[6]?.r||[]).map(r=>r[2]));if(!x[7])for(const p of Object.values(G.P))if(p.n.length>2&&x[2].includes(p.n))a.add(p.i);const t=TEAMS.map((t,i)=>i).filter(i=>x[2].includes(TEAMS[i].n));return{p:[...a].filter(i=>!sk.has(i)).slice(0,6),t:x[10]&&G.ph==='season'&&!a.size&&!x[6]?.r?t.slice(0,2):[]}}
// 1日の試合から話題を拾う
const NWM=[...[['h',1000,'安打'],['h',1500,'安打'],['hr',100,'本塁打'],['hr',200,'本塁打'],['so',1000,'奪三振'],['so',1500,'奪三振'],['sv',100,'セーブ'],['sv',200,'セーブ'],['sb',200,'盗塁'],['w',150,'勝']].map(x=>[...x,54])];
const nwI=()=>G.nw??={ld:[null,null],mj:[null,null],cl:[null,null],ml:[],one:{},m:null,cs:0};
function dayNews(gl){const N=nwI(),d=G.day,T=i=>TEAMS[i].n,mine=i=>i===G.me,nm=p=>`${T(p.t)}の${p.n}`;
 for(const g of gl)for(const k of[0,1]){const s=g.box[k],o=g.box[1-k],i=s.i,my=mine(i),sc=`${T(i)} ${s.r}-${o.r} ${T(o.i)}`,win=s.r>o.r;
  for(const c of s.P){const p=G.P[c[0]];if(!p)continue;const ln={t:`${sc}。${ipN(c[1])}回 被安打${c[2]} 奪三振${c[5]} 四球${c[4]} 自責${c[6]}`};if(s.P.length===1&&c[1]>=27&&!o.r){if(!c[2])news(`${nm(p)}が${!c[4]&&!o.e&&c[8]===27?'完全試合':'ノーヒットノーラン'}を達成！`,'big',{s:98,t:'記録',i:[p.i],d:ln});else if(my||c[2]<=2||c[5]>=12)news(`${nm(p)}が${c[2]<=2?`${c[2]}安打`:''}完封${c[5]>=10?`、${c[5]}奪三振`:''}`,'',{s:my?60:50,t:'試合',i:[p.i],d:ln})}else if(c[5]>=(my?12:14))news(`${nm(p)}が${c[5]}奪三振の快投`,'',{s:my?56:50,t:'試合',i:[p.i],d:ln})}
  for(const[id,,z]of s.L){const p=G.P[id];if(!p)continue;const ln={t:`${sc}。${z[1]}打数${z[2]}安打 ${z[5]}本塁打 ${z[7]}打点`},one=z[2]-z[3]-z[4]-z[5];if(z[5]>=3)news(`${nm(p)}が1試合${z[5]}本塁打！`,'big',{s:z[5]>3?92:76,t:'試合',i:[id],d:ln});else if(one>0&&z[3]&&z[4]&&z[5])news(`${nm(p)}がサイクル安打を達成！`,'big',{s:86,t:'記録',i:[id],d:ln});else if(z[7]>=(my?5:7))news(`${nm(p)}が${z[7]}打点の大暴れ`,'',{s:my?56:48,t:'試合',i:[id],d:ln});else if(z[2]>=5)news(`${nm(p)}が1試合${z[2]}安打`,'',{s:my?56:46,t:'試合',i:[id],d:ln})}
  // 連勝と連敗（引き分けでは途切れない）
  const t=team(i),b=t.sk||0;t.sk=win?Math.max(b,0)+1:s.r<o.r?Math.min(b,0)-1:b;const n=Math.abs(t.sk);if(t.sk!==b){if(n>=(my?4:6)&&(n%2===0||n>=9))news(`${T(i)}が${n}${win?'連勝':'連敗'}`,n>=8?'big':'',{s:Math.min(84,(my?50:38)+n*2.6),t:'順位争い',u:'sk'+i,d:{t:`${sc}。ここまで${t.w}勝${t.l}敗${t.d}分。`}});else if(Math.abs(b)>=(my?5:7)){G.news=G.news.filter(x=>x[9]!=='sk'+i);news(`${T(i)}の${b>0?`連勝が${b}で`:`連敗が${-b}で`}ストップ`,'',{s:my?52:42,t:'順位争い',u:'sk'+i,d:{t:`${sc}。ここまで${t.w}勝${t.l}敗${t.d}分。`}})}}
  if(my){const H=s.L.map(x=>[x[0],x[2][2]+x[2][5]*3+x[2][7]*1.5]).sort((a,b)=>b[1]-a[1])[0],P=s.P[0];N.g=[d,s.r,o.r,o.i,H?.[0]||0,H?.[1]||0,P?.[0]||0,P?.[1]||0,P?.[6]||0,s.P.slice(1).reduce((a,c)=>a+c[6],0),s.h];const hb=g.box[1],ab=g.box[0],li=hb.inn.length-1;if(hb.r>ab.r&&li>=8&&hb.inn[li]>0&&hb.r-hb.inn[li]<=ab.r)news(`${T(i)}が${T(o.i)}に${win?'サヨナラ勝ち！':'サヨナラ負け'}`,'',{s:54,t:'試合',u:'so',i:H&&win?[H[0]]:[],d:{t:`${sc}。${li+1}回に決着した。`}});else if(Math.abs(s.r-o.r)>=9)news(`${T(i)}が${T(o.i)}に${Math.abs(s.r-o.r)}点差で${win?'大勝':'大敗'}`,'',{s:50,t:'試合',u:'so',i:H&&win?[H[0]]:[],d:{t:`${sc}。チーム${s.h}安打。`}})}
  // 通算記録と、シーズンの一番乗り
  const ev={};for(const[id,,z,sb]of s.L)ev[id]={h:z[2],hr:z[5],sb:sb||0};for(const c of s.P)Object.assign(ev[c[0]]??={},{so:c[5],w:c[7]==='勝'?1:0,sv:c[7]==='S'?1:0});
  for(const id in ev){const p=G.P[id],v=ev[id];if(!p)continue;const now={h:p.s.b[3],hr:p.s.b[6],sb:p.s.b[11],w:p.s.p[2],so:p.s.p[10],sv:p.s.p[4]};let ca=null;for(const[k,m,n,q]of[...MILE,...NWM]){if(!v[k])continue;ca??=career(p);const a=(ca[k]||0)+now[k],lf=m-a,near={h:5,so:10}[k]||1;if(a>=m&&a-v[k]<m){if(!q)N.ml.push(p.i+k+m);news(`${nm(p)}が通算${m}${n}を達成`,q?'':'big',{s:q||84,t:'記録',u:'ml'+p.i+k,i:[p.i],d:{t:`${d_(d)}の${T(o.i)}戦で到達した。今季は${now[k]}${n}。`}})}else if(lf>0&&lf<=near&&a-v[k]<m-near)news(`${nm(p)}、通算${m}${n}まであと${lf}`,'',{s:q?44:58,t:'記録',u:'ml'+p.i+k,i:[p.i],d:{t:`現在 通算${a}${n}、今季${now[k]}${n}。`}})}
   for(const[k,S,n]of[['hr',[10,20,30,40,50],'号'],['w',[10,15,20],'勝'],['sv',[20,30,40],'セーブ'],['sb',[20,40],'盗塁'],['h',[100,150,200],'安打'],['so',[100,200],'奪三振']]){if(!v[k])continue;for(const m of S)if(now[k]>=m&&now[k]-v[k]<m){const key=TEAMS[i].lg+k+m,f=!N.one[key];N.one[key]=1;const r=S.indexOf(m)/Math.max(1,S.length-1);if(f||my&&r>=.4)news(`${nm(p)}が${f?`${LN[TEAMS[i].lg]}一番乗りの`:'今季'}${m}${n}`,'',{s:Math.round(40+r*34+(my?4:0)),t:'記録',u:'on'+p.i+k,i:[p.i],d:{t:`${sc}。`}})}}}}
 if(!gl.length)return;
 const rem=G.T.map(()=>0),hh={};for(let q=d+1;q<=G.last;q++)for(const[a,b]of G.sch[q]||[]){rem[a]++;rem[b]++;const k=Math.min(a,b)+'-'+Math.max(a,b);hh[k]=(hh[k]||0)+1}
 const pv=(w,l)=>w+l?w/(w+l):0;
 for(const l of[0,1]){const L=table(l),A=L[0],row=L.map((t,k)=>[T(t.i),`${t.w}勝${t.l}敗${t.d}分`,0]);
  // 首位の交代
  if(d>=25&&pct(A)>pct(L[1])){if(N.ld[l]!=null&&N.ld[l]!==A.i)news(`${T(A.i)}が${LN[l]}・リーグの首位に浮上`,mine(A.i)?'big':'',{s:mine(A.i)?78:d>90?64:54,t:'順位争い',u:'ld'+l,d:{t:`${T(N.ld[l])}に代わって首位に立った。`,r:row}});N.ld[l]=A.i}
  // 優勝マジック（ほかの球団が全部勝っても届かない勝ち数）
  const R=L.slice(1).map(t=>({t,b:pv(t.w+rem[t.i],t.l)})),hb=t=>hh[Math.min(A.i,t.i)+'-'+Math.max(A.i,t.i)]||0;if(d>=80&&N.cl[l]==null){const lit=R.every(({t,b})=>pv(A.w+rem[A.i]-hb(t),A.l+hb(t))>=b),mx=Math.max(...R.map(x=>x.b));let m=0;while(m<=rem[A.i]&&pv(A.w+m,A.l+rem[A.i]-m)<=mx)m++;
   if(m===0){N.cl[l]=A.i;news(`${T(A.i)}がリーグ優勝を決めた！`,'big',{s:mine(A.i)?99:93,t:'優勝と記録',u:'mj'+l,d:{t:`残り${rem[A.i]}試合で決めた。`,r:row}})}
   else if(lit&&m<=rem[A.i]){const o=N.mj[l],nw=!o||o[0]!==A.i;if(nw||[10,5,3,2,1].some(x=>o[1]>x&&m<=x))news(`${T(A.i)}に優勝マジック${m}${nw?'が点灯':''}`,nw?'big':'',{s:nw?83:76,t:'順位争い',u:'mj'+l,d:{t:`残り${rem[A.i]}試合。あと${m}勝すれば、ほかの結果に関係なく優勝が決まる。`,r:row}});N.mj[l]=[A.i,m]}
   else if(!lit&&N.mj[l]){news(`${T(N.mj[l][0])}の優勝マジックが消滅`,'',{s:64,t:'順位争い',u:'mj'+l,d:{t:'2位以下の球団に自力優勝の可能性が戻った。',r:row}});N.mj[l]=null}}
  // 自分の球団のCS争い
  if(l===TEAMS[G.me].lg&&d>=100&&!N.cs){const t=team(G.me),O=L.filter(x=>x!==t),lo=pv(t.w,t.l+rem[t.i]),hi=pv(t.w+rem[t.i],t.l);if(O.filter(x=>pv(x.w+rem[x.i],x.l)>=lo).length<=2){N.cs=1;if(N.cl[l]!==G.me)news(`${T(G.me)}がCS進出を決めた！`,'big',{s:88,t:'順位争い',d:{t:'3位以内が確定した。',r:row}})}else if(O.filter(x=>pv(x.w,x.l+rem[x.i])>hi).length>=3){N.cs=2;news(`${T(G.me)}のCS進出が消滅`,'big',{s:74,t:'順位争い',d:{t:'4位以下が確定した。',r:row}})}}}
 // 毎日：いちばん活躍した選手（大きな見出しになった選手は除く）
 {let b=null,bv=7;for(const g of gl)for(const k of[0,1]){const s=g.box[k],o=g.box[1-k];if(s.r<=o.r)continue;const sc=`${T(s.i)} ${s.r}-${o.r} ${T(o.i)}`;for(const[id,,z]of s.L){const v=z[2]+z[5]*3+z[7]*1.3+(mine(s.i)?2:0);if(v>bv)bv=v,b=[id,`${z[5]?`${z[5]}本塁打`:`${z[2]}安打`}${z[7]?`${z[7]}打点`:''}`,`${sc}。${z[1]}打数${z[2]}安打 ${z[5]}本塁打 ${z[7]}打点。`]}for(const c of s.P){const v=c[1]>=21&&c[6]<=1?c[1]*.3+c[5]*.5-c[6]*2+(mine(s.i)?2:0):0;if(v>bv)bv=v,b=[c[0],`${ipN(c[1])}回${c[6]?`自責点${c[6]}`:'無失点'}`,`${sc}。${ipN(c[1])}回 被安打${c[2]} 奪三振${c[5]} 自責${c[6]}。`]}}const p=b&&G.P[b[0]];if(p&&!G.news.some(x=>x[1]===d&&x[0]===G.y&&x[7]&&x[7].includes?.(p.i)))news(`${nm(p)}が活躍、${b[1]}`,'',{s:mine(p.t)?46:42,t:'試合',u:'day',i:[p.i],d:{t:b[2]}})}
 // 毎週：タイトル争い
 if(d>=28&&d%7===0){const w=d/7|0,l=w%2,K=[['本塁打','本塁打王',v=>v+'本'],['打率','首位打者',v=>v.toFixed(3).replace(/^0/,'')],['勝利','最多勝',v=>v+'勝'],['打点','打点王',v=>v+'点'],['防御率','最優秀防御率',v=>v.toFixed(2)],['セーブ','最多セーブ',v=>v+'セーブ'],['盗塁','盗塁王',v=>v+'個'],['奪三振','最多奪三振',v=>v+'個']],[k,n,f]=K[(w>>1)%K.length],L=leaders(l)[k]||[];if(L.length>2){const[a,b]=L,p=G.P[a[0]],q=G.P[b[0]],tie=f(a[1])===f(b[1]);news(tie?`${LN[l]}の${n}争い、${p.n}と${q.n}が${f(a[1])}で並ぶ`:`${LN[l]}の${n}争い、${p.n}が${f(a[1])}でトップ`,'',{s:d>110?58:48,t:'タイトル争い',u:'tt',i:[],d:{t:tie?'':`2位は${q.n}の${f(b[1])}。`,r:L.map(([i,v])=>[`${G.P[i].n}（${T(G.P[i].t)}）`,f(v),i])}})}}
 // 毎週：自分の球団で当たっている選手
 if(d>=24&&d%7===3){const B=roster(G.me).filter(p=>!isP(p)&&p.lv===1&&p.lg?.length>=8).map(p=>{const s=p.lg.reduce((a,x)=>x.map((v,k)=>v+(a[k]||0)),[]);return[p,s]}).filter(x=>x[1][0]>=25).sort((a,b)=>b[1][1]/b[1][0]-a[1][1]/a[1][0]),x=B[0];if(x&&x[1][1]/x[1][0]>=.36)news(`${x[0].n}が絶好調、最近${x[0].lg.length}試合で打率${(x[1][1]/x[1][0]).toFixed(3).replace(/^0/,'')}`,'up',{s:50,t:'選手',u:'hot',i:[x[0].i],d:{t:`${x[1][0]}打数${x[1][1]}安打 ${x[1][2]}本塁打 ${x[1][3]}打点。`}})}
 // 毎月：月間の成績、2軍の注目、新人王争い、最下位の球団
 const D=dateOf(d),dd=D.getDate();
 if(dd===1||!N.m){const mo=D.getMonth();if(N.m&&dd===1&&mo>3){const a=G.T.map((t,i)=>[i,t.w-N.m[i][0],t.l-N.m[i][1]]).filter(x=>x[1]+x[2]>5).sort((x,y)=>pv(y[1],y[2])-pv(x[1],x[2])),b=a[0];if(b)news(`${mo}月の勝率1位は${T(b[0])}、${b[1]}勝${b[2]}敗`,'',{s:50,t:'順位争い',u:'mo',d:{t:`${T(G.me)}は${a.find(x=>mine(x[0]))?.slice(1).join('勝')??''}敗だった。`,r:a.slice(0,12).map(x=>[T(x[0]),`${x[1]}勝${x[2]}敗`,0])}})}N.m=G.T.map(t=>[t.w,t.l])}
 if(dd===15&&d>40){const F=roster(G.me).filter(p=>p.lv===2&&healthy(p)&&(isP(p)?p.f.p[6]>=45&&ps(p.f.p).era<=2.6:p.f.b[1]>=70&&bs(p.f.b).ops>=.8)).map(p=>[p,isP(p)?(3.4-ps(p.f.p).era)*.12:bs(p.f.b).ops-.72]).sort((a,b)=>b[1]-a[1]);if(F.length){const p=F[0][0],ln=p=>isP(p)?`防御率${ps(p.f.p).era.toFixed(2)}`:`打率${bs(p.f.b).avg.toFixed(3).replace(/^0/,'')} ${p.f.b[6]}本`;news(`2軍で${p.n}が好調、${ln(p)}`,'up',{s:50,t:'2軍',u:'fm',i:[],d:{t:'2軍で結果を出している選手。',r:F.slice(0,4).map(([p])=>[p.n,ln(p),p.i])}})}}
 if(dd===22&&d>60){const l=D.getMonth()%2,F=Object.values(G.P).filter(p=>p.t>=0&&TEAMS[p.t].lg===l&&(isP(p)?p.s.p[6]>=90:p.s.b[1]>=100)&&rkOK(p)).sort((a,b)=>seasonWar(b)-seasonWar(a)).slice(0,4),ln=p=>isP(p)?`${p.s.p[2]}勝 防御率${ps(p.s.p).era.toFixed(2)}`:`打率${bs(p.s.b).avg.toFixed(3).replace(/^0/,'')} ${p.s.b[6]}本`;if(F.length)news(`${LN[l]}の新人王争い、${nm(F[0])}が一歩リード`,'',{s:50,t:'タイトル争い',u:'rk',i:[],d:{t:'新人王の資格がある選手の成績。',r:F.map(p=>[`${p.n}（${T(p.t)}）`,ln(p),p.i])}})}
 if(dd===10&&d>95)for(const l of[0,1]){const L=table(l),t=L[5],m=mgOf(t.i),g=gb(L[0],t);if(m&&g>=12&&!(mine(t.i)&&G.mode==='mgr'))news(`最下位の${T(t.i)}、${m.n}監督の去就に注目`,'',{s:mine(t.i)?58:42,t:'監督',u:'mg'+l,d:{t:`首位と${g.toFixed(1)}ゲーム差。`}})}
 // 本拠地の観客
 const at=team(G.me).att,av=at?.[0]||0;for(const m of[1e6,2e6,3e6])if(av>=m&&(N.at||0)<m){N.at=m;news(`${T(G.me)}の観客動員が${m/1e4}万人を突破`,'',{s:56,t:'球団',d:{t:`本拠地${at[1]}試合で、1試合平均${Math.round(av/at[1]).toLocaleString()}人。`}})}
}
const LN=['セ','パ'],ipN=o=>`${o/3|0}${o%3?`と${o%3}/3`:''}`,d_=d=>{const x=dateOf(d);return`${x.getMonth()+1}月${x.getDate()}日`};
// ---- ファンの声 ---- 架空の投稿。いまの状況から作り、保存はしない。選手への声はプレーと起用の話だけ
const VW=['外野席の常連','仕事帰りの観戦組','2軍も見る人','家族で応援','親子2代のファン','遠征組','スコアをつける人','ラジオで応援','今年からのファン','30年来のファン'];
function voices(n=5){const me=G.me,t=team(me),N=G.nw||{},C=[],sd=G.y*400+(G.ph==='season'?G.day:300+nwN()),h=k=>hash(sd,k),pk=(a,k)=>a[Math.floor(h(k)*a.length)],sea=G.ph==='season',gms=t.w+t.l+t.d;const add=(w,m,a,i)=>C.push({w,m,t:pk(a,C.length+11),i});
 const R=roster(me),g=sea&&N.g&&G.day-N.g[0]<=3?N.g:null;
 if(g){const[,a,b,o,hi,hv,pi,po,pe,re]=g,op=TEAMS[o].n,H=G.P[hi],Pp=G.P[pi];
  if(a>b){if(H&&hv>=5&&H.t===me)add(9,1,[`${op}戦は${H.n}の日だった。打席に立つだけで期待する`,`${H.n}、よく打ってくれた！`,`今日の${H.n}は頼もしかった`],hi);if(Pp&&Pp.t===me&&po>=18&&pe<=1)add(8,1,[`${Pp.n}の投球、ずっと見ていられる`,`${Pp.n}が先発の日は安心する`],pi);if(a-b===1)add(7,1,['1点差を守りきった。心臓に悪いけど最高','接戦を取れるのは強い証拠']);else add(6,1,[`${op}に${a}対${b}。気持ちよく眠れる`,'こういう勝ち方をもっと見たい'])}
  else if(a<b){if(re>=3&&a+re>=b-1)add(9,-1,['リリーフの使い方を考え直してほしい','終盤に逆転されるのがつらい。継投をなんとかして']);else if(Pp&&Pp.t===me&&po<12&&pe>=4)add(8,-1,[`${Pp.n}は少し間隔を空けてあげてもいいのでは`,`先発が早く降りると苦しい。${Pp.n}の次の登板に期待`],pi);if(a<=1)add(8,-1,['打線がつながらない。打順を変えてみては？',`${a}点では勝てない。打つ方の補強がほしい`]);else add(5,-1,[`${op}に${a}対${b}。明日は切り替えてほしい`,'負けた日はスコアを見返す。次こそ'])}
  else add(5,0,['引き分け。負けなかったと思うことにする','引き分けか。あと1本がほしかった'])}
 if(sea){const s=t.sk||0;if(s>=4)add(10,1,[`${s}連勝！このまま突っ走ってほしい`,`${s}連勝中は同じ服で応援してる`]);if(s<=-4)add(10,-1,[`${-s}連敗…。スタメンを思い切って変えてほしい`,`${-s}連敗でも球場には行く。だから勝って`]);
  if(gms>=25){const L=table(TEAMS[me].lg),r=L.indexOf(t)+1,df=gb(L[0],t);if(r===1)add(7,1,['首位の景色はいい。優勝が見たい','今年は本物だと思う']);else if(r<=3&&df<=5)add(6,1,[`首位まで${df.toFixed(1)}差。まだまだいける`,'優勝争いをしているだけで毎日楽しい']);else if(r>=5)add(7,-1,[`${r}位か…。来年につながる起用を見せてほしい`,'若手をもっと使ってほしい。いまのままでは寂しい'])}
  // 起用：当たっているのに2軍、不振でも出続けている
  if(G.day>35){const F=R.filter(p=>p.lv===2&&healthy(p)&&!isP(p)&&p.f.b[1]>=70&&bs(p.f.b).ops>=.84).sort((a,b)=>bs(b.f.b).ops-bs(a.f.b).ops)[0];if(F)C.push({w:8,m:-1,t:pk([`${F.n}を1軍で見たい。2軍であれだけ打ってるのに`,`そろそろ${F.n}の出番では？`],31),i:F.i,by:2});
   const ids=new Set(t.ord.map(x=>x[0])),S=R.filter(p=>ids.has(p.i)&&!isP(p)&&p.s.b[1]>=120&&bs(p.s.b).ops<.58).sort((a,b)=>bs(a.s.b).ops-bs(b.s.b).ops)[0];if(S)add(7,-1,[`${S.n}は一度休ませて、調子を戻してほしい`,`${S.n}の打順を下げて楽に打たせてあげては`],S.i);
   const B=R.filter(p=>!isP(p)&&p.s.b[1]>=120&&bs(p.s.b).ops>=.85).sort((a,b)=>bs(b.s.b).ops-bs(a.s.b).ops),x=B[Math.floor(h(5)*Math.min(3,B.length))];if(x)add(6,1,[`${x.n}のおかげで毎試合見るのが楽しみ`,`${x.n}の打席はスマホを置いて見る`],x.i);
   const Y=R.find(p=>p.lv===1&&p.age<=23&&(isP(p)?p.s.p[6]>=60:p.s.b[1]>=80));if(Y)add(5,1,[`若い${Y.n}が1軍で頑張っているのがうれしい`,`${Y.n}を使い続けてくれてありがとう`],Y.i)}
  const J=R.filter(p=>p.inj>10&&war(p)>2).sort((a,b)=>war(b)-war(a))[0];if(J)add(6,0,[`${J.n}、しっかり治して戻ってきて`,`${J.n}の復帰を待ってる`],J.i)}
 // 補強と放出
 for(const x of G.news.filter(x=>nwLive(x)&&/トレード：|合意|メジャーに挑戦|人的補償/.test(x[2])).slice(0,12)){const ps=(x[7]||[]).map(i=>G.P[i]).filter(Boolean),I=ps.filter(p=>p.t===me).sort((a,b)=>war(b)-war(a))[0],O=/トレード：/.test(x[2])&&x[2].includes(TEAMS[me].n)?ps.filter(p=>p.t>=0&&p.t!==me).sort((a,b)=>war(b)-war(a))[0]:null;if(I)add(9,1,[`${I.n}が来てくれた！${G.ph==='season'?'すぐ見に行く':'開幕が待ち遠しい'}`,`${I.n}の加入は大きい。フロントよくやった`],I.i);if(O&&war(O)>(I?war(I):0))add(10,-1,[`${O.n}を出してしまうのか…。寂しい`,`${O.n}の放出は納得できない。理由を知りたい`],O.i);if(C.length>12)break}
 // チケット
 const m=pol().tkm||1;if(m>=1.15)add(m>=1.3?10:6,-1,['チケットが高くて、行く回数を減らした','家族4人だとチケット代がきつい']);else if(m<=.9)add(6,1,['このチケットの値段なら何度でも行ける','安いから友達も誘いやすい']);
 if(t.fans>=70)add(4,1,['球場がいつも満員でうれしい','街でユニフォームを見かけることが増えた']);else if(t.fans<=30)add(5,-1,['空席が目立つのは寂しい','もっと話題になる補強がほしい']);
 if(!sea){const r=(G.rank?.[TEAMS[me].lg]||[]).indexOf(me)+1;if(G.champ===me&&G.stage!=='cs1'&&G.stage!=='cs2')add(10,1,['日本一！一生忘れない','日本一の瞬間、泣いてしまった']);else if(r===1)add(8,1,['リーグ優勝ありがとう。最高の1年だった','優勝した年のことは何年たっても話せる']);else if(r&&r<=3)add(6,1,[`${r}位で終えた。次は優勝が見たい`,'CSまで連れて行ってくれてありがとう']);else if(r)add(7,-1,[`${r}位は悔しい。補強に本気を見せてほしい`,'来年は秋まで楽しませてほしい']);
  const a=(G.aw||[]).flatMap(w=>w?.nine||[]).map(i=>G.P[i]).find(p=>p?.t===me);if(a)add(6,1,[`${a.n}のベストナイン、文句なし`,`${a.n}は今年の顔だった`],a.i);const q=R.filter(p=>p.age<=23&&p.t===me).sort((a,b)=>(b.pt||0)-(a.pt||0))[0];if(q)add(5,1,[`来年は${q.n}が出てくると思う`,`${q.n}の成長が楽しみ`],q.i);if(G.ph==='off'||G.ph==='camp')add(3,0,['早く野球が始まらないかな','今年の新戦力が楽しみ'])}else if(gms<5)add(6,1,['今年も始まった。1年よろしく','今年こそ優勝！']);
 // 人気の選手（人気の値があれば使う）
 if(typeof fameOf==='function'){const S=R.filter(healthy).map(p=>[p,fameOf(p)]).sort((a,b)=>b[1]-a[1]),q=S[0];if(q&&sea&&q[1]>=60&&q[0].lv===2)add(10,-1,[`${q[0].n}を見に行っているのに、1軍にいない`,`${q[0].n}を1軍で見せてほしい`],q[0].i);else if(q)add(4,1,[`${q[0].n}のタオルを買った`,`${q[0].n}が出るだけで球場が沸く`],q[0].i)}
 const us=new Set(),out=[];C.forEach((x,k)=>x.v=x.w+h(k+50)*4);for(const x of C.sort((a,b)=>b.v-a.v)){if(out.length>=n)break;if(x.i&&us.has(x.i))continue;if(x.i)us.add(x.i);out.push(x)}
 const o0=Math.floor(h(90)*VW.length);out.forEach((x,k)=>{x.by=x.by?VW[2]:VW.filter((_,i)=>i!==2)[(o0+k*2)%9];x.g=Math.round((20+(t.fans||50)*6)*(.3+x.w/10)*(.5+h(k+70)))});return{L:out,up:C.filter(x=>x.m>0).reduce((a,x)=>a+x.w,0),dn:C.filter(x=>x.m<0).reduce((a,x)=>a+x.w,0)}}
// ---- 日程（本物と同じ：3月最終金曜開幕、6月に交流戦18試合、計143試合）----
function openDate(y){const d=new Date(y,2,31);while(d.getDay()!==5)d.setDate(d.getDate()-1);return d}
const dateOf=(day=G.day,y=G.y)=>{const d=openDate(y);d.setDate(d.getDate()+day);return d};
const ds=d=>`${d.getMonth()+1}/${d.getDate()}`;
function mkSched(){const S={},put=(day,h,a)=>(S[day]??=[]).push([h,a]);const rr=[];const n=[0,1,2,3,4,5];for(let r=0;r<5;r++){const a=[n[0],...n.slice(1).map((_,k)=>n[1+(k+r)%5])];rr.push([[a[0],a[5]],[a[1],a[4]],[a[2],a[3]]])}
 const D=[];for(let w=0;w<10;w++){D.push(w*7);if(w<9)D.push(w*7+4)}const inter=[67,70,74,77,81,84].map((d,k)=>67+[0,3,7,10,14,17][k]);
 let c=[];for(let w=13;w<24;w++){c.push(w*7);c.push(w*7+4)}c=c.filter(d=>d!==116);D.push(...c.slice(0,21));
 const hc=Array(12).fill(0),pc={};const hv=(A,B)=>{const k=A<B?A+'-'+B:B+'-'+A,s=A<B?1:-1;const z=(hc[A]-hc[B])*1+(pc[k]||0)*s*2.5;const o=z>0||(z===0&&rnd()<.5)?[B,A]:[A,B];return o};const cm=(h,a,n)=>{const k=h<a?h+'-'+a:a+'-'+h;hc[h]+=n;pc[k]=(pc[k]||0)+(h<a?n:-n)/3};
 const perm=[shuf([0,1,2,3,4,5]),shuf([6,7,8,9,10,11])];const seq=[];for(let k=0;k<8;k++)seq.push(...shuf([0,1,2,3,4]).map(r=>[r,k]));
 seq.forEach(([r,k],ix)=>{for(const g of[0,1])for(const[a,b]of rr[r]){const A=perm[g][a],B=perm[g][b],h=hv(A,B);cm(...h,3);for(let d=0;d<3;d++)put(D[ix]+d,...h)}});
 inter.forEach((day,k)=>{for(let j=0;j<6;j++){const A=perm[0][j],B=perm[1][(j+k)%6];const h=hv(A,B);cm(...h,3);for(let d=0;d<3;d++)put(day+d,...h)}});
 const last=D[39]+3;[2,6,9,13,17].forEach((o,r)=>{for(const g of[0,1])for(const[a,b]of rr[r]){const h=hv(perm[g][a],perm[g][b]);cm(...h,1);put(last+o,...h)}});
 G.sch=S;G.last=last+17;G.ms={inter:67,interEnd:87,star:117,dead:dayOf(7,31),sep:dayOf(9,1)}}
const dayOf=(m,d,y=G.y)=>Math.round((new Date(y,m-1,d)-openDate(y))/864e5);
// ---- 試合 ----
const cdF=p=>p.cd*2.2,CHV=[-9,8,13],KGF=p=>{const k=aOf(p).KG;return k==null?1:k?.6:1.6};
const game=(h,a,o)=>{const g=gameG(h,a,o);let r=g.next();while(!r.done)r=g.next();return r.value};
// 投手の起用（自分の球団だけ）：先発 K完投 Lスタミナ限界 W勝ち投手の権利 Pピンチ 5=5回、救援 F勝ち C接戦 B負け G長い回 O1人だけ
const useOf=(s,p)=>s.i===G.me?G.P[p.i]?.us||'':'';
const DRN={L:'レフト',M:'センター',R:'ライト',S:'ショート',2:'セカンド',3:'サード',1:'ファースト',P:'ピッチャー',C:'キャッチャー'},rnd2=Math.random,cos=a=>a[Math.random()*a.length|0];
function* gameG(h,a,o={}){const J=o.live||null,ev=J?(t,k)=>J.ev.push([t,k]):()=>{},mine=s=>s.i===G.me,auto=s=>!(J&&J.man&&mine(s));let outs=0,base=[null,null,null],half=0;const post=!!o.post,T=[a,h],S=T.map((i,k)=>{ensure(i);const g=gameNine(i,G.day,(o.sp?.[T[1-k]]||nextSP(T[1-k],post))?.th);return{i,L:g.o.map(s=>({p:s.p,q:s.q})),bench:g.bench,sub:g.sub,ix:0,r:0,h:0,e:0,inn:[],P:[],bx:new Map(),notes:[],y:mgSt(i)}});
 const nB=()=>[0,0,0,0,0,0,0,0,0,0];// PA AB H 2B 3B HR R RBI BB SO (+SB)
 if(!post)for(const s of S)if(s.i===h)for(const p of rtToday(h)){if(isP(p)){s.rp1=p;continue}if(s.L.some(x=>x.p.i===p.i))continue;const x=s.L.find(x=>!x.p.rt&&(x.q===p.pos||p.pos==='O'&&isOF(x.q)))||s.L.find(x=>x.q==='D'&&!x.p.rt);if(x){s.bench=s.bench.filter(b=>b.i!==p.i);s.bench.push(x.p);x.p=p}}
 for(const s of S){let sp=o.sp?.[s.i]||nextSP(s.i,post);if(s.rp1&&s.rp1.i!==sp.i){s.rsp=sp;sp=s.rp1}s.cur={p:sp,bf:0,o:0,h:0,hr:0,bb:0,so:0,r:0,er:0,st:1,ent:0,lead:0};s.P.push(s.cur);s.used=new Set([sp.i]);s.pen=reg1P(s.i).filter(p=>healthy(p)&&p.i!==sp.i&&!team(s.i).rot.slice(0,6).includes(p.i));if(s.pen.length<4)s.pen=reg1P(s.i).filter(p=>healthy(p)&&p.i!==sp.i);
  s.def=()=>{let d=0;for(const x of s.L)d+=defRuns(x.p,x.q);return d};s.dv=s.def();s.lim=clamp(15.5+sp.r[4]*.145+rn()*1.8,14,33)*(post?.95:1)*s.y.pc-(sp.ft>20?3:0);if(s.rsp){s.lim=1;s.pen=s.pen.filter(p=>p.i!==s.rsp.i)}for(const x of s.L)s.bx.set(x.p.i,{q:x.q,s:nB(),sb:0,cs:0,sh:0})}
 for(const s of S)s.bm=s.L.reduce((a,x)=>a+offRuns(x.p),0)/9;const cal=G.cal;let wp=null,lp=null;
 const bs=(s,p,q)=>{let b=s.bx.get(p.i);if(!b)s.bx.set(p.i,b={q:q||'控',s:nB(),sb:0,cs:0,sh:0});return b};
 function relieve(s,op,inn){if(s.rsp){const q=s.rsp;delete s.rsp;enter(s,op,q,inn);s.cur.st=1;s.lim=clamp(15.5+q.r[4]*.145+rn()*1.8,14,33)*s.y.pc;return true}const d=s.r-op.r,t=team(s.i);const av=s.pen.filter(p=>!s.used.has(p.i)&&p.ft<(post?75:52));if(!av.length){const any=s.pen.filter(p=>!s.used.has(p.i)).sort((a,b)=>a.ft-b.ft);if(!any.length)return false;enter(s,op,any[0],inn);return true}
  const cl=av.find(p=>p.i===t.cl),su=av.filter(p=>t.su.includes(p.i));let p;
  if(inn>=9&&((d>0&&d<=3)||(d===0&&inn>=9))&&cl)p=cl;else if((inn===8||inn===7)&&d>=0&&d<=3&&su.length)p=su.sort((a,b)=>a.ft-b.ft)[0];
  if(!p){const m=av.filter(p=>p.i!==t.cl&&(!t.su.includes(p.i)||d>=0&&d<=3));const c=m.length?m:av;// 疲れと能力の両方で選び、負担を散らす
   p=c.sort((x,y)=>{const f=z=>eraOf(z)*(d>=-2&&d<=4?1:-.15)+z.ft*.045+z.s.p[0]*.012-(moP(z)?1.4:0)+({F:d>0?-.5:4,C:Math.abs(d)<=2?-.5:4,B:d<0?-2:5}[useOf(s,z)]||0);return f(x)-f(y)})[0]}
  enter(s,op,p,inn);return true}
 function enter(s,op,p,inn){s.used.add(p.i);const lead=s.r-op.r;s.cur={p,bf:0,o:0,h:0,hr:0,bb:0,so:0,r:0,er:0,st:0,ent:inn,lead};s.P.push(s.cur);s.lim=clamp(3.2+p.r[4]*.12+rn()*.6,4,p.r[4]>45?14:8)+(useOf(s,p)==='G'?5:0);ev(`投手交代 ${p.n}`,'chg')}
 // 作戦（見ている試合で、自分の球団だけ）。何度も続けると相手に読まれる
 const buP=(s,b)=>(aOf(b).BT?.84+aOf(b).BT*.05:.77)-(offRuns(b)>s.bm+8?.12:0),sqP=s=>clamp(buP(s,s.L[s.ix%s.L.length].p)-.1-(s.nq||0)*.1+(base[2].p.r[3]-50)*.002,.15,.9);
 const slP=(s,op)=>{const t=base[1]&&!base[2],q=base[t?1:0].p,a=aOf(q),z=aOf(op.cur.p),cat=op.L.find(z=>z.q==='C')?.p;return clamp(.72+(q.r[3]-75)*.004-Math.max(0,60-q.r[3])*.01-((cat?cat.r[4]:50)-58)*.006+(a.SB!=null?[-.1,.05,.09][a.SB]:0)-(z.QK!=null?[-.06,.05,.09][z.QK]:0)-(t?.06:0)-(s.ns||0)*.05,.08,.93)};
 const tacs=()=>{const s=S[half],op=S[1-half],[a,b,c]=base,o=[];if(outs>=3)return o;if(mine(s)){if(!(a||b||c))return o;if(outs<2&&c)o.push(['sq',sqP(s)]);if(outs<2&&(a||b)&&(!c||a&&!b))o.push(['bu',buP(s,s.L[s.ix%s.L.length].p)]);if(b&&!c||a&&!b)o.push([b&&!c&&a?'ds':'st',slP(s,op)]);if(outs<2&&a&&!b)o.push(['er',null]);o.push(['hi',null])}else{if(outs<2&&c)o.push(['in',null]);o.push(['bb',null])}return o};
 let inn=1,over=false;const maxI=post?15:12;
 if(J)live();
 while(!over){for(half=0;half<2;half++){const s=S[half],op=S[1-half];if(half===1&&inn>=9&&s.r>op.r){over=true;break}
   outs=0;base=[null,null,null];const run0=s.r;
   // 投手交代（回の頭）
   if(!auto(op)){}else if(op.cur.st){const c=op.cur,d=op.r-s.r,u=useOf(op,c.p),nm=c.bf>=op.lim-3||(inn>=9&&d>0&&d<=3&&c.r>0&&op.lim-c.bf<6);if(inn>1&&(u==='K'?c.bf>=op.lim*1.3:u==='L'?c.bf>=op.lim:nm||u==='5'&&inn>=6||u==='W'&&c.o>=15&&d>0))relieve(op,s,inn)}else if(op.cur.o>=(useOf(op,op.cur.p)==='G'?9:3)||(inn>=9&&op.r-s.r>0&&op.r-s.r<=3&&op.cur.p.i!==team(op.i).cl))relieve(op,s,inn);
   if(J)yield'half';
   // 守備固め
   if(auto(op)&&inn>=8&&op.r-s.r>0&&op.r-s.r<=4&&op.bench.length>2&&!op.dfx){let w=null,wv=5;for(const x of op.L){if(x.q==='D')continue;for(const b of op.bench){const g=(defAt(b,x.q)-defAt(x.p,x.q))*DW[x.q]*.35-(offRuns(x.p)-offRuns(b))*.02;if(g>wv){wv=g;w=[x,b]}}}if(w){op.notes.push(`守備固め ${w[0].p.n}→${w[1].n}`);ev(`守備固め ${w[1].n}`,'chg');op.bench.splice(op.bench.indexOf(w[1]),1);w[0].p=w[1];bs(op,w[1],w[0].q);op.dv=op.def()}op.dfx=1}
   const score=(r,by)=>{s.r++;bs(s,r.p).s[6]++;if(by)by.s[7]++;r.c.r++;if(r.er)r.c.er++;const d=s.r-op.r;if(d===1){wp=[half,s.cur];lp=[1-half,r.c]}else if(d===0){wp=lp=null}};
   while(outs<3&&!(half&&inn>=9&&s.r>op.r)){if(J&&J.ev.length)yield'ev';let c=op.cur;const u_=useOf(op,c.p),out=c.st&&u_==='K'?c.bf>=op.lim*1.3||c.r>=9:c.st&&u_==='L'?c.bf>=op.lim||c.r>=9:(c.bf>=op.lim||(c.st&&c.r>=5&&inn>=3&&c.bf>16)||(c.st&&c.r>=7)||(!c.st&&c.r>=3&&c.bf>5))||c.st&&u_==='P'&&inn>=5&&(base[1]||base[2])&&op.r-s.r<=3||!c.st&&u_==='O'&&c.bf>=1;if(out&&(auto(op)||op.rsp)&&relieve(op,s,inn))c=op.cur;
    const x=s.L[s.ix%s.L.length];let b=x.p;
    // 代打
    if(auto(s)&&inn>=7&&s.r<=op.r+0&&s.bench.length>1&&(base.some(Boolean)||inn>=9||outs<2)){const need=x.q==='C'?s.bench.filter(p=>p.pos==='C'||p.sec.includes('C')).length:1;const ph=s.bench.filter(p=>x.q!=='C'||need>0).sort((p,q)=>offRuns(q)-offRuns(p))[0];if(ph&&offRuns(ph)-offRuns(b)>13){s.bench.splice(s.bench.indexOf(ph),1);s.notes.push(`${inn}回 代打 ${b.n}→${ph.n}`);x.p=b=ph;x.ph=1;bs(s,ph,x.q);ev(`代打 ${ph.n}`,'chg');
      if(x.q!=='D'&&defAt(ph,x.q)<28){const df=s.bench.filter(p=>defAt(p,x.q)>32).sort((p,q)=>batScore(q,x.q)-batScore(p,x.q))[0];if(df)x.nx=df}}}
    let od=null;if(J){yield'pa';c=op.cur;b=x.p;od=J.ord&&tacs().some(t=>t[0]===J.ord)?J.ord:null;J.ord=null}const om=od&&mine(s);
    const A=aOf(b),Z=aOf(c.p),sc=base[1]||base[2],ctA=aOf(op.L.find(z=>z.q==='C')?.p||{});let db=1.2+s.y.q,dp=op.y.q;
    if(sc){if(A.CH!=null)db+=CHV[A.CH];if(Z.PI!=null)dp+=CHV[Z.PI]}if(c.p.th==='L'&&A.VL!=null)db+=CHV[A.VL];if(Z.PL!=null&&(b.bt==='L'||b.bt==='S'&&c.p.th==='R'))dp+=CHV[Z.PL];if(x.ph&&A.PH)db+=5+A.PH*5;
    if(c.st){if(Z.ST&&inn>=6)dp+=4+Z.ST*4;if(Z.SL===0&&inn===1)dp-=9}if(Z.UT!=null&&c.r>=3)dp+=CHV[Z.UT];if(ctA.CT)dp+=.5+ctA.CT*1.5;
    const R=bs(s,b),st=R.s,pb=bR(b,cdF(b)+cal[0]+db),fat=c.st?Math.max(0,c.bf/op.lim-.72)*26:Math.max(0,c.p.ft-25)*.12,pp=pR(c.p,cdF(c.p)*.8+cal[1]-fat+dp);
    const mH=(A.PW?1.04:1)*(Z.OM?.95:1)*(Z.IP===0?1.06:1)*(Z.HK?.98:1),mB=(A.SE?1.02+A.SE*.02:1)*(Z.HK?.97:1)*(Z.FB===0?1.06:1),mK=(A.NB?.96:1)*(A.KS===0?1.04:1)*(Z.NO?1.01+Z.NO*.015:1)*(Z.KO?1.03:1),mA=(A.AV?1.012:1)*(A.IH?1.012:1)*(Z.KR?1-Z.KR*.012:1);
    const lf=b.bt==='S'?1.02:b.bt===c.p.th?.965:1.03;
    if(od==='st'||od==='ds'){const ok=rnd()<slP(s,op),k=base[1]&&!base[2]?1:0,r=base[k],z=bs(s,r.p),n=od==='ds'?'ダブルスチール':k?'三盗':'盗塁';s.ns=(s.ns||0)+1;s.notes.push(`${inn}回 ${n}${ok?'成功':'失敗'} ${r.p.n}`);if(ok){z.sb++;if(od==='ds'){bs(s,base[0].p).sb++;base=[null,base[0],r]}else{base[k+1]=r;base[k]=null}ev(`${r.p.n} ${n}成功`,'sb')}else{z.cs++;outs++;c.o++;if(od==='ds')base=[null,base[0],null];else base[k]=null;ev(`${r.p.n} ${n}失敗`,'out')}continue}
    if(od==='bb'){c.bf++;st[0]++;s.ix++;st[8]++;c.bb++;op.notes.push(`${inn}回 申告敬遠 ${b.n}`);ev('申告敬遠','bb');if(base[0]){if(base[1]){if(base[2])score(base[2],R);base[2]=base[1]}base[1]=base[0]}base[0]={p:b,c,er:1};continue}
    const hnr=od==='er',inf=od==='in';
    // 盗塁
    if(!om&&base[0]&&!base[1]&&outs<2&&Math.abs(s.r-op.r)<5){const q=base[0].p,QA=aOf(q),cat=op.L.find(z=>z.q==='C')?.p,try_=(.035+Math.max(0,(q.r[3]-42)/57)**1.35*.36)*(outs===1?1.1:1)*(QA.SB!=null?[.8,1.25,1.5][QA.SB]:1)*s.y.sb*(Z.QK!=null?[1.2,.85,.75][Z.QK]:1);if(rnd()<try_){const ok=.72+(q.r[3]-75)*.004-((cat?cat.r[4]:50)-58)*.006+(QA.SB!=null?[-.1,.05,.09][QA.SB]:0)-(Z.QK!=null?[-.06,.05,.09][Z.QK]:0);const z=bs(s,q);if(rnd()<ok){z.sb++;base[1]=base[0];base[0]=null;ev(`${q.n} 盗塁成功`,'sb')}else{z.cs++;base[0]=null;outs++;c.o++;ev(`${q.n} 盗塁失敗`,'out');if(outs>=3)break}}}
    c.bf++;st[0]++;s.ix++;
    if(od==='bu'||od==='sq'){const q=od==='sq',ok=rnd()<(q?sqP({...s,ix:s.ix-1}):buP(s,b)),n=q?'スクイズ':'送りバント';outs++;c.o++;if(q)s.nq=(s.nq||0)+1;s.notes.push(`${inn}回 ${n}${ok?'成功':'失敗'} ${b.n}`);const[r0,r1,r2]=base,nb={p:b,c,er:1};
     if(ok){R.sh++;ev(q?'スクイズ成功！':'送りバント成功','sac');if(q){base=[null,r0,r1];score(r2,R)}else base=[null,r0,r1||r2]}else{st[1]++;ev(q?'スクイズ失敗　本塁でアウト':'送りバント失敗','out');base=q?[nb,r0||r1,r0?r1:null]:r0?[nb,r1,r2]:[nb,null,r2]}continue}
    // 送りバント
    if(!om&&(outs===0&&base[0]&&!base[2]&&inn>=(s.r===op.r?5:7)&&Math.abs(s.r-op.r)<=1&&offRuns(b)<s.bm&&rnd()<.55*s.y.bt||outs===0&&base[0]&&!base[1]&&!base[2]&&s.r-op.r<=2&&s.r>=op.r-2&&offRuns(b)<s.bm-3&&rnd()<.5*s.y.bt)){R.sh++;if(rnd()<(A.BT?.84+A.BT*.05:.77)){outs++;c.o++;base=[null,base[0],base[1]];ev('送りバント成功','sac')}else{outs++;c.o++;base[0]={p:b,c,er:1};ev('送りバント失敗','out')}continue}
    let u=rnd();const bb=pb.bb*pp.bb/L.bb*mB;let k=pb.k*pp.k/L.k/ (lf>1?1.01:.99)*mK,hr=pb.hr*pp.hr/L.hr*lf*mH;
    if(u<bb){st[8]++;c.bb++;ev('四球','bb');const n={p:b,c,er:1};if(base[0]){if(base[1]){if(base[2])score(base[2],R);base[2]=base[1]}base[1]=base[0]}base[0]=n;continue}
    u-=bb;st[1]++;
    if(u<(hnr?k*=.85:k)){st[9]++;c.so++;c.o++;outs++;ev('三振','k');if(hnr&&outs<3){const r=base[0],z=bs(s,r.p);if(rnd()<slP(s,op)-.05){z.sb++;base[1]=r;ev(`${r.p.n} 盗塁成功`,'sb')}else{z.cs++;outs++;c.o++;ev(`${r.p.n} 盗塁失敗`,'out')}base[0]=null}continue}u-=k;if(hnr)hr*=.55;
    if(u<hr){st[2]++;st[5]++;s.h++;c.h++;c.hr++;const ro=base.filter(Boolean).length;ev(ro===3?'満塁ホームラン！':ro?`${ro+1}ランホームラン！`:'ソロホームラン！','hr');for(const r of[2,1,0])if(base[r])score(base[r],R);score({p:b,c,er:1},R);base=[null,null,null];if(half&&inn>=9&&s.r>op.r)break;continue}
    const ba=clamp(pb.ba*pp.ba/L.ba*lf*mA*(1-op.dv*.0011)*(inf?1.2:1),.12,.5);
    if(rnd()<ba){st[2]++;s.h++;c.h++;const n={p:b,c,er:1};const e=rnd(),tp=.006+Math.max(0,b.r[3]-45)*.0006;
     if(e<tp){st[4]++;ev('三塁打！','hit');for(const r of[2,1,0])if(base[r])score(base[r],R);base=[null,null,n]}
     else if(e<tp+b.gp/100){st[3]++;ev('二塁打！','hit');if(base[2])score(base[2],R);if(base[1])score(base[1],R);let t3=null;if(base[0]){if(rnd()<.36+base[0].p.r[3]*.003+outs*.08+(hnr?.4:0))score(base[0],R);else t3=base[0]}base=[null,n,t3]}
     else{ev(J?cos(['レフト','センター','ライト'])+'前ヒット':'','hit');let t2=null,t3=null;const lb=op.L.some(z=>isOF(z.q)&&aOf(z.p).LB)?-.05:.01,rz=y=>aOf(y.p).RU?.03+aOf(y.p).RU*.04:-.01;if(base[2])score(base[2],R);if(base[1]){if(rnd()<lb+rz(base[1])+.30+base[1].p.r[3]*.003+outs*.1)score(base[1],R);else t3=base[1]}if(base[0]){if(!t3&&rnd()<lb+rz(base[0])+.12+base[0].p.r[3]*.003+(hnr?.35:0))t3=base[0];else t2=base[0]}base=[n,t2,t3]}
     if(half&&inn>=9&&s.r>op.r)break;continue}
    if(rnd()<.017-op.dv*.00012){op.e++;ev(J?cos(['ショート','セカンド','サード','ファースト'])+'のエラー':'','err');const n={p:b,c,er:0};if(base[2]){score({...base[2],er:0},null);base[2]=null}if(base[1]){base[2]={...base[1],er:0};base[1]=null}if(base[0]){base[1]=base[0]}base[0]=n;if(half&&inn>=9&&s.r>op.r)break;continue}
    outs++;c.o++;const fx=J?J.ev.push([rnd2()<.55?cos(['ショート','セカンド','サード','ファースト','ピッチャー'])+'ゴロ':cos(['レフト','センター','ライト','セカンド','キャッチャー'])+'フライ','out'])-1:-1,re=t=>{if(J)J.ev[fx][0]=t};
    if(outs<3){if(base[0]&&rnd()<(.2-b.r[3]*.0009)*(A.GD===0?1.3:.97)*(hnr?.6:1)){outs++;c.o++;re('ダブルプレー');if(outs<3&&base[2]){score(base[2],null);base[2]=null}base[0]=null;if(base[1]&&!base[2]){base[2]=base[1];base[1]=null}}
     else if(base[2]&&rnd()<(inf?.26:.42)){re(J?cos(['レフト','センター','ライト'])+'への犠牲フライ':'');score(base[2],R);st[1]--;base[2]=null;if(half&&inn>=9&&s.r>op.r)break}else if(base[1]&&!base[2]&&rnd()<.3){base[2]=base[1];base[1]=null}else if(hnr&&base[0]&&!base[1]&&rnd()<.45){re(J.ev[fx][0]+'　走者は進塁');base[1]=base[0];base[0]=null}}
   }
   if(J&&J.ev.length)yield'ev';
   s.inn.push(s.r-run0);for(const x of s.L)if(x.nx){s.notes.push(`守備 ${x.p.n}→${x.nx.n}`);ev(`守備 ${x.nx.n}`,'chg');s.bench.splice(s.bench.indexOf(x.nx),1);x.p=x.nx;delete x.nx;bs(s,x.p,x.q)}s.dv=s.def();
   if(half&&inn>=9&&s.r>op.r)over=true}
  if(!over&&inn>=9&&S[0].r!==S[1].r)over=true;if(!over&&inn>=maxI&&!(post&&o.nodraw))over=true;if(inn>=25)over=true;inn++}
 // 見ている画面に渡す情報と、選手交代の操作
 function live(){const me=S.findIndex(mine),M=S[me],out=(p,n)=>{const k=M.bench.findIndex(b=>b.i===n);return k<0?null:M.bench.splice(k,1)[0]};
  J.me=me;J.view=()=>{const s=S[half],op=S[1-half];return{inn,half,outs,base:base.map(r=>r&&r.p),S,bat:s.L[s.ix%s.L.length],no:s.ix%s.L.length,pit:op.cur,bs:s.bx,sta:Math.max(0,1-op.cur.bf/op.lim),field:half!==me}};
  J.tacs=tacs;J.tac=k=>{if(!tacs().some(t=>t[0]===k))return false;J.ord=k;return true};
  // 勝負どころ：終盤の接戦で、作戦が使える場面
  J.key=()=>{const s=S[half],d=Math.abs(s.r-S[1-half].r);return inn>=7&&outs<2&&(half===me?d<=2&&base.some(Boolean):d<=1&&!!base[2])};
  J.pens=()=>M.pen.filter(p=>!M.used.has(p.i));J.bench=()=>M.bench.slice();
  J.pitch=id=>{const p=J.pens().find(p=>p.i===id);if(!p)return false;enter(M,S[1-me],p,inn);return true};
  J.hit=id=>{if(half!==me||outs>=3)return false;const x=M.L[M.ix%M.L.length],o=x.p,p=out(o,id);if(!p)return false;M.notes.push(`${inn}回 代打 ${o.n}→${p.n}`);x.p=p;x.ph=1;bs(M,p,x.q);ev(`代打 ${p.n}`,'chg');if(x.q!=='D'&&defAt(p,x.q)<28){const d=M.bench.filter(b=>defAt(b,x.q)>32).sort((a,b)=>batScore(b,x.q)-batScore(a,x.q))[0];if(d)x.nx=d}return true};
  J.run=(b,id)=>{const r=base[b];if(half!==me||!r)return false;const x=M.L.find(z=>z.p.i===r.p.i),p=x&&out(r.p,id);if(!p)return false;M.notes.push(`${inn}回 代走 ${r.p.n}→${p.n}`);x.p=p;delete x.nx;base[b]={...r,p};bs(M,p,x.q);ev(`代走 ${p.n}`,'chg');if(x.q!=='D'&&defAt(p,x.q)<28){const d=M.bench.filter(b=>defAt(b,x.q)>32).sort((a,b)=>batScore(b,x.q)-batScore(a,x.q))[0];if(d)x.nx=d}return true};
  J.sub=(k,id)=>{if(half===me)return false;const x=M.L[k],o=x.p,p=out(o,id);if(!p)return false;M.notes.push(`${inn}回 守備 ${o.n}→${p.n}`);x.p=p;delete x.nx;bs(M,p,x.q);ev(`守備 ${p.n}`,'chg');M.dv=M.def();return true};
  J.swap=(a,b)=>{const x=M.L[a],y=M.L[b];[x.q,y.q]=[y.q,x.q];delete x.nx;delete y.nx;M.dv=M.def();return true}}
 // 勝敗・セーブ・ホールド
 const w=S[0].r>S[1].r?0:S[1].r>S[0].r?1:-1;const dec={};
 if(w>=0){let wc=wp?wp[1]:S[w].P[0];if(wc.st&&wc.o<15)wc=S[w].P.slice(1).sort((a,b)=>(b.o-b.er*2)-(a.o-a.er*2))[0]||wc;dec[wc.p.i]='勝';const lc=lp?lp[1]:S[1-w].P[0];dec[lc.p.i]='敗';
  const f=S[w].cur;if(f!==wc&&!f.st&&((f.lead>0&&f.lead<=3&&f.o>=3)||f.o>=9))dec[f.p.i]='S';for(const c of S[w].P)if(!c.st&&c!==f&&c!==wc&&c.lead>=0&&c.lead<=3&&c.o>=2&&c.er<=Math.max(0,c.lead))dec[c.p.i]??='H'}
 const inj=[];
 for(const s of S){const t=team(s.i),win=w<0?0:S[w]===s?1:-1,care=(t.co.care?.s||1)+facL(t,'med');
  for(const[id,b]of s.bx){const p=G.P[id],z=b.s;if(!post){const q=p.s.b;q[0]++;for(let k=0;k<10;k++)q[k+1]+=z[k];q[11]+=b.sb;q[12]+=b.cs;q[13]+=b.sh;p.lg.push([z[1],z[2],z[5],z[7]]);if(p.lg.length>10)p.lg.shift()}
   if(rnd()<.00155*(1.35-care*.12)*(p.age>33?1.35:1)*KGF(p)){p.inj=injLen();inj.push([p.i,p.inj]);}}
  for(const c of s.P){const p=c.p;if(!post){const q=p.s.p;q[0]++;q[1]+=c.st;q[2]+=dec[p.i]==='勝'?1:0;q[3]+=dec[p.i]==='敗'?1:0;q[4]+=dec[p.i]==='S'?1:0;q[5]+=dec[p.i]==='H'?1:0;[c.o,c.h,c.hr,c.bb,c.so,c.er,c.bf].forEach((v,k)=>q[6+k]+=v);p.lg.push([c.o,c.er,c.so]);if(p.lg.length>5)p.lg.shift()}
   p.ft=Math.min(100,p.ft+(c.st?100:16+c.bf*3.2));if(rnd()<(c.st?.0065:.0022)*(1.35-care*.12)*(p.age>33?1.3:1)*KGF(p)){p.inj=injLen()*1.3|0;inj.push([p.i,p.inj])}}
  if(!post){t.hr=(t.hr||0)+[...s.bx.values()].reduce((a,b)=>a+b.s[5],0);t.er??=[0,0];for(const c of s.P){t.er[0]+=c.er;t.er[1]+=c.o}win>0?t.w++:win<0?t.l++:t.d++;t.rf+=s.r;t.ra+=S[1-S.indexOf(s)].r;t.form.push(win);if(t.form.length>10)t.form.shift();const op=S[1-S.indexOf(s)].i;if(TEAMS[op].lg!==TEAMS[s.i].lg){win>0?t.iw++:win<0?t.il++:0}else{const v=(t.vs??={});(v[op]??=[0,0,0])[win>0?0:win<0?1:2]++}}}
 for(const[id,d]of inj){const p=G.P[id];p.lastInj=d;if(p.t===G.me)news(`${p.n}がケガで離脱（約${d>=14?Math.round(d/7)+'週間':d+'日'}）`,'inj',{s:war(p)>3?66:p.lv===1?46:32,i:[p.i]});else if(war(p)>4)news(`${TEAMS[p.t].n}の${p.n}がケガで離脱（約${Math.max(1,Math.round(d/7))}週間）`,'',{s:war(p)>6?52:40,i:[p.i]})}
 return{h,a,r:[S[0].r,S[1].r],w,inj,post,box:S.map(s=>({i:s.i,inn:s.inn,r:s.r,h:s.h,e:s.e,sub:s.sub,notes:s.notes,L:[...s.bx].map(([id,b])=>[id,b.q,b.s,b.sb]),P:s.P.map(c=>[c.p.i,c.o,c.h,c.hr,c.bb,c.so,c.er,dec[c.p.i]||'',c.bf])}))}}
const injLen=()=>{const u=rnd();return u<.5?7+ri(12):u<.85?20+ri(40):60+ri(110)};
function nextSP(i,post){const t=team(i),ok=id=>{const p=G.P[id];return p&&p.t===i&&p.lv===1&&healthy(p)};const R=t.rot.filter(ok);
 const c=R.map(id=>pitch(G.P[id])).filter(p=>p.ft<=(post?32:24));
 if(c.length){// 順番どおり。直近に投げた人は飛ばす
  for(let k=0;k<6;k++){const id=t.rot[(t.ri+k)%Math.max(1,t.rot.length)],p=pitch(G.P[id]);if(p&&c.includes(p))return p}}
 const pl=reg1P(i).filter(p=>healthy(p)&&p.i!==t.cl).sort((a,b)=>(b.r[4]*.6-b.ft*1.2-eraOf(b)*6)-(a.r[4]*.6-a.ft*1.2-eraOf(a)*6));return pl[0]||roster(i).filter(isP).sort((a,b)=>a.ft-b.ft)[0]}
function advRot(i,sp){const t=team(i),k=t.rot.indexOf(sp.i);if(k>=0)t.ri=(k+1)%t.rot.length}
function dayRest(){const ra=clamp(gA(pol()),-4,1);for(const p of Object.values(G.P)){if(p.ft>0)p.ft=Math.max(0,p.ft-(p.ft>60||p.lsp?13:15)-(aOf(p).KT?3:0)-(p.t===G.me?ra:0));if(p.inj>0&&--p.inj===0&&p.t===G.me){news(`${p.n}がケガから復帰しました`,'heal')}}}
// ---- 2軍（成績だけ）----
function farmDay(){for(const p of Object.values(G.P)){if(p.t<0||p.lv!==2||p.inj>0)continue;if(isP(p)){const sp=p.pos==='P';if(rnd()<(sp?.13:.27)){const n=sp?21:5,r=pR(p,6),q=p.f.p;let o=0,h=0,hr=0,bb=0,so=0;for(let k=0;k<n;k++){const u=rnd();if(u<r.bb*.85)bb++;else if(u<r.bb*.85+r.k*1.05){so++;o++}else if(u<r.bb*.85+r.k*1.05+r.hr*.65)hr++,h++;else if(rnd()<r.ba*1.02)h++;else o++}
    const er=Math.max(0,Math.round((h-hr)*.3+hr*1.4+bb*.25-.3+rn()*.7));q[0]++;q[1]+=sp?1:0;[o,h,hr,bb,so,er,n].forEach((v,k)=>q[6+k]+=v);const e=er/Math.max(1,o)*27;if(sp){if(o>=12){const w=rnd();if(w<clamp(.62-e*.06,.1,.6))q[2]++;else if(w>.72-e*.02)q[3]++}}else if(er===0&&p.r[0]+p.r[1]>105&&rnd()<.3)q[rnd()<.5?4:5]++}}
   else if(rnd()<.62){const b=bR(p,12),q=p.f.b;q[0]++;for(let k=0;k<3+ri(2);k++){q[1]++;const u=rnd();if(u<b.bb*1.2){q[9]++;continue}q[2]++;if(u<b.bb*1.2+b.k*.8){q[10]++;continue}if(u<b.bb*1.2+b.k*.8+b.hr*1.05){q[3]++;q[6]++;q[8]+=1+ri(3);continue}if(rnd()<b.ba){q[3]++;if(rnd()<p.gp/100)q[4]++;if(rnd()<.2)q[8]++;if(p.r[3]>52&&rnd()<(p.r[3]-45)*.005)q[11]++}if(rnd()<.13)q[7]++}}}}
// 将来性を見抜く力（1〜5）。担当コーチと2軍監督の「分析」、データ分析室で決まる
function sight(p){const c=team(G.me).co,a=k=>c[k]?.a||2,m=(a('def')+a('care'))/2,y=(p.age??25)<=23;const v=a(isP(p)?'pit':'bat')*(y?.45:.65)+a('farm')*(y?.4:.15)+m*(y?.15:.2);return clamp(v+(pol().fac?.data||0)*.6,1,5)}
const blur=p=>(hash([...String(p.n)].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7),31)-.5)*(5.4-sight(p))*1.15;
const facL=(t,k)=>t.i===G.me?pol().fac?.[k]||0:0;
// ---- 成長（毎月。1年で6回）----
function ageCurve(p){const a=p.age-(p.ty||0)*1.6;const pit=isP(p);return a<=19?3.8:a<=21?3.2:a<=23?2.4:a<=25?1.9:a<=27?1.8:a<=29?1.3:a<=31?.4:a<=33?-1:a<=35?-2.6:a<=37?-4.2:-6.2}
const SLOW=[.5,.36];const GB=[-1.9,-2.5],WV=[2.2,1.9];// 打者と投手の伸びの差をならす定数と、年ごとの波の大きさ
// その年にどれだけ伸びるかの運。前の年に大きく動いた人は、次の年に少し戻る
const wv1=(p,y)=>{const h=k=>hash(p.i*13+k,y*31+7);return(h(1)+h(2)+h(3)-1.5)*2};const wave=p=>wv1(p,G.y)-.5*wv1(p,G.y-1);
// 上位300人の平均の総合を、開幕の年の水準（LV0）に保つための加減
const LV0=63.2,lvNow=()=>{const o=Object.values(G.P).filter(p=>p.t>=0).map(p=>ovr(p)).sort((a,b)=>b-a).slice(0,300);return o.reduce((a,b)=>a+b,0)/Math.max(1,o.length)};const setGl=()=>{G.gl=clamp((LV0+.3-lvNow())*.7,-2,.7)};
// 球団ごとの育成力。予算の少ない球団ほど選手を育てるのがうまく、ほかの球団には年ごとの当たり外れもある。同じ球団ばかり優勝しないようにする
const devT=t=>{const A=G.T.reduce((a,x)=>a+b0(x),0)/12,v=clamp((A-b0(t))/A*3.5,-1.8,1.4);return hu(t.i)?Math.max(0,v):v+(hash(t.i*17+3,G.y*23+1)-.5)*2};
function grow(p,m=1/6){if(two(p))grow(pitch(p),m);const t=p.t>=0?team(p.t):null,co=t?t.co:{},pit=isP(p);const sk=pit?co.pit?.s||1:co.bat?.s||1,df=co.def?.s||1,fm=co.farm?.s||1,cr=(co.care?.s||1)+(t?facL(t,'med'):0);
 let g=ageCurve(p)+(p.pt||0)*(p.age<=27?1.5:.6)+(pit?GB[1]:GB[0])+(G.gl||0)*(p.age<=24?.5:1);if(p.age<=23)g+=(fm-2.5)*.55+(t?facL(t,'farm')*.35:0);if(t)g+=facL(t,'gym')*.13+devT(t);const use=p.lv===1?.35:p.age<=23?.25:-.1;g+=use;if(g<0)g*=1.18-cr*.07;
 const dn=SLOW[+pit]*(p.age>=32&&hash(p.i,G.y*7+3)<.09?2.3:1);// 衰えはゆるやかに。ときどき急に落ちる年がある
 const wv=wave(p)*WV[+pit];const n=p.r.length,d=[];for(let k=0;k<n;k++){let x=g;if(pit)x+=(sk-2.5)*.45;else if(k<3)x+=(sk-2.5)*.45;else x+=(df-2.5)*.5;
  if(!pit&&k===3)x=x*.6-Math.max(0,p.age-26)*.32;if(!pit&&k===4)x=x*.45-Math.max(0,p.age-31)*.2;if(pit&&k===4)x=x*.5;
  if(p.tr){const hit=(pit?p.tr-1===k:[0,1,2,3,5][p.tr-1]===k||(p.tr===5&&k===4));x+=hit?3:-.55}
  if(x>0)x*=clamp((87-p.r[k])/36,0,1.1);else x*=dn;if(p.r[k]>78)x-=Math.min(3.5,(p.r[k]-78)*.13);const v=(x+wv*(!pit&&(k===3||k===4)?.45:1)*(wv>0?clamp((118-p.r[k])/50,0,1):1))*m+rn()*(.8)*Math.sqrt(m);p.r[k]=clamp(Math.round((p.r[k]+v)*10)/10,1,130);d.push(v)}
 if(!pit)p.k=clamp(Math.round((p.k-(g>0?g*.12:g*.06)*m)*10)/10,5,42);return d}
// 将来性（星1〜5）：いまの力と年齢から、ふつうに育った場合の全盛期を見積もる。素質は少しぼかして見せる
function peak(p){const pit=isP(p),q={...p,r:p.r.slice()},pt=(p.pt||0)+blur(p);let b=ovr(p);
 for(let a=p.age;a<30;a++){q.age=a;let g=ageCurve(q)+pt*(a<=27?1.5:.6)+(pit?GB[1]:GB[0])+.3;for(let k=0;k<q.r.length;k++){let x=g;if(!pit&&k===3)x=x*.6-Math.max(0,a-26)*.32;if(!pit&&k===4)x*=.45;if(pit&&k===4)x*=.5;if(x>0)x*=clamp((87-q.r[k])/36,0,1.1);else x*=SLOW[+pit];q.r[k]=clamp(q.r[k]+x,1,130)}b=Math.max(b,ovr(q))}return b}
// 年齢ごとの総合の見込み（いまの年齢から）
function future(p,n=9){const pit=isP(p),q={pos:p.pos,sec:p.sec,k:p.k,gp:p.gp,ab:p.ab,ty:p.ty,age:p.age,r:p.r.slice()},pt=(p.pt||0)+blur(p),tw=two(p)?ovr(p)-ovr(q):0,o=[[p.age,ovr(q)+tw]];
 for(let a=p.age;o.length<n&&a<42;a++){q.age=a;let g=ageCurve(q)+pt*(a<=27?1.5:.6)+(pit?GB[1]:GB[0])+.3;if(g<0)g*=1.05;for(let k=0;k<q.r.length;k++){let x=g;if(!pit&&k===3)x=x*.6-Math.max(0,a-26)*.32;if(!pit&&k===4)x*=.45;if(pit&&k===4)x*=.5;if(x>0)x*=clamp((87-q.r[k])/36,0,1.1);else x*=SLOW[+pit]*(a>=32?1.1:1);if(q.r[k]>74)x-=Math.min(3.5,(q.r[k]-74)*.17);q.r[k]=clamp(q.r[k]+x,1,130)}o.push([a+1,ovr(q)+tw])}return o}
const potS=p=>{const o=ovr(p),b=peak(p);return(b-o)*1.5+Math.max(0,b-38)*.62-Math.max(0,p.age-22)*3};
const pot=p=>{const s=potS(p);return s>=37?5:s>=26?4:s>=13?3:s>=0?2:1};
// ---- 初年度からの伸び ----
// p.r1=[年, 能力…]：ゲームに入って最初の開幕（途中加入なら最初の月）の能力。p.ol=その年から1年ごとの開幕時の総合（0は記録なし）。t.fy=2027年からの開幕時の人気
const Y0=2027,ovY=(p,o)=>{const k=G.y-p.r1[0];while(p.ol.length<k)p.ol.push(0);if(k>=0&&!p.ol[k])p.ol[k]=o};
function markG(p){if(!p.r1){p.r1=[G.y,...p.r];p.ol=[];if(p.tw)p.tw.r1=[G.y,...p.tw.r]}ovY(p,ovr(p))}
const markF=t=>{const L=t.fy??=[],k=G.y-Y0;while(L.length<k)L.push(null);L[k]??=Math.round(t.fans*10)/10};
function grI(p){if(!p?.r1||!p.ol?.[0])return null;const[y,...r]=p.r1,n=ovr(p),H=p.ol.map((o,k)=>[y+k,o]).filter(x=>x[1]),B=r.length===p.r.length?p.r.map((_,k)=>sh(p,k)-sh({pos:p.pos,r},k)):null;return{y,o:p.ol[0],n,d:n-p.ol[0],H,B}}
// 前の版のセーブ：2027年からいる日本の選手は最初の名簿、ほかは残っている中でいちばん古い開幕時の能力を出発点にする
function upG(){const M={};for(const a of NP||[])M[nk(a[1])+a[3]]=a;const dy=G.y-Y0,ry=G.ph==='season'||G.ph==='post'?G.y:G.y-1;
 const old=(p,r,tr)=>ovr({...p,r,tw:p.tw?{...p.tw,r:tr||p.tw.r}:undefined});
 for(const p of[...Object.values(G.P),...(G.abroad||[]).map(a=>a.p)]){if(p.r1)continue;const in0=G.P[p.i]===p&&p.r0?.length===p.r.length&&ry>=Y0&&(ry===G.y?p.t>=0:(G.snap?.[p.i]?.[0]??-1)>=0),a=p.o!=null&&!p.fk?M[nk(p.hn||p.n)+(p.age-dy)]||M[nk(p.n)+(p.age-dy)]:null;
  const r=ry===Y0&&in0?null:a&&ry>=Y0&&a[11].length===p.r.length?a[11]:null;
  if(r){p.r1=[Y0,...r];p.ol=[old(p,r)]}else if(in0){p.r1=[ry,...p.r0];p.ol=[];if(p.tw?.r0)p.tw.r1=[ry,...p.tw.r0]}else continue;
  if(in0){const k=ry-p.r1[0];while(p.ol.length<k)p.ol.push(0);if(!p.ol[k])p.ol[k]=old(p,p.r0,p.tw?.r0)}}
 if(ry>=Y0)for(const t of G.T){t.fy=[t.f0??50];for(let y=Y0+1;y<=ry;y++)t.fy.push((t.fh||[]).find(x=>x[0]>=y*12&&x[0]<=y*12+3)?.[1]??null)}
 G.gv=1}
function monthly(){for(const p of Object.values(G.P))if(!p.r1)markG(p);popMon();wiChk(1);const before={};for(const p of Object.values(G.P))if(p.t===G.me)before[p.i]=ovr(p);const up=[];for(const p of Object.values(G.P)){grow(p);abMonth(p);p.cd=clamp(Math.round(p.cd*.4+rn()*1.1),-2,2);if(p.br&&p.br.length<7&&p.t>=0&&rnd()<(p.tr===4?.035:.004)){const c=pick(Object.keys(BR).filter(x=>!p.br.includes(x)&&!('FP'.includes(x)&&/[FP]/.test(p.br))));p.br+=c;if(p.bv)p.bv+='1';p.r[3]=clamp(p.r[3]+1.5,1,130);if(p.t===G.me)news(`${p.n}が新しい変化球「${BR[c]}」を習得`,'up')}}
 for(const p of roster(G.me)){const d=ovr(p)-before[p.i];if(d>=2)up.push([p,d])}up.sort((a,b)=>b[1]-a[1]);if(up.length)news('成長：'+up.slice(0,5).map(([p,d])=>`${p.n}（総合+${d}）`).join('、'),'up')}
// ---- 1日進める ----
// ---- 戦力くらべ ---- 打線、先発、救援、守備を1軍の顔ぶれで比べる。lv=12球団の中での位置（5が最上位）
function power(){const X=G.T.map(t=>{const R=roster(t.i).filter(p=>p.inj<60),P=(q,n,k=1)=>{const a=R.filter(p=>p.pos===q).map(p=>Math.max(-1,war(p))).sort((x,y)=>y-x).slice(0,n);return a.reduce((x,y)=>x+y,0)*k},H=R.filter(p=>!isP(p)||two(p)).sort((a,b)=>war(b)-war(a)),us=new Set();let bat=0,df=0,w=0;for(const q of'CS23O1OO'){const p=H.filter(p=>!us.has(p.i)&&p.pos===q)[0]||H.find(p=>!us.has(p.i));if(!p)continue;us.add(p.i);bat+=offRuns(p);df+=defRuns(p,q==='O'&&p.pos==='O'?'O':q);w+=war(p)}const d=H.filter(p=>!us.has(p.i)).sort((a,b)=>offRuns(b)-offRuns(a))[0];if(d){bat+=offRuns(d);w+=offRuns(d)/9.2+1}return{i:t.i,v:[bat,P('P',6),P('Q',6),df],w:w+P('P',6)*.62+P('Q',6)*.5}});
 for(let k=0;k<4;k++){const a=X.map(x=>x.v[k]),m=a.reduce((x,y)=>x+y,0)/12,s=Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/12)||1;X.forEach(x=>{const z=(x.v[k]-m)/s;(x.lv??=[])[k]=z>1?5:z>.35?4:z>-.35?3:z>-1?2:1})}return X.sort((a,b)=>b.w-a.w)}
const preR=i=>G.pre?.y===G.y||G.pre&&G.ph==='off'&&G.pre.y===G.y-1?G.pre.r.filter(x=>TEAMS[x].lg===TEAMS[i].lg).indexOf(i)+1:0;
// ---- 実績 ---- 年度の終わりに調べる。[番号, 名前, 条件, 監督モードにも出すか]
const ACHV=[['a1','Aクラス入り','3位以内で終える',1],['w1','初優勝','リーグ優勝',1],['j1','初の日本一','日本一',1],['w2','連覇','2年続けてリーグ優勝',1],['w3','常勝球団','3年続けてリーグ優勝',1],['w5','優勝5回','リーグ優勝を通算5回',1],['w10','優勝10回','リーグ優勝を通算10回',1],['j2','2年連続日本一','2年続けて日本一',1],['j5','日本一5回','日本一を通算5回',1],['lo','下剋上','2位か3位から日本一',1],['up','どん底からの優勝','5位か6位の翌年に優勝',1],['pr','予想をくつがえす','開幕前の予想より3つ以上、上の順位',1],['g90','90勝','1シーズンで90勝',1],['g100','100勝','1シーズンで100勝',1],['mvp','MVPを輩出','自分の球団からMVP',1],['rk','新人王を輩出','自分の球団から新人王',1],['n5','ベストナイン5人','同じ年に5人が受賞',1],['tc','三冠王','首位打者、本塁打王、打点王を1人で',1],['ts','トリプルスリー','打率3割、30本塁打、30盗塁',1],['h40','40本塁打','1シーズンで40本塁打の選手',1],['h50','50本塁打','1シーズンで50本塁打の選手',1],['a35','打率.350','規定打席で打率.350以上の選手',1],['v15','15勝投手','1シーズンで15勝の投手',1],['v20','20勝投手','1シーズンで20勝の投手',1],['e1','防御率1点台','規定投球回で防御率1点台の投手',1],['s40','40セーブ','1シーズンで40セーブの投手',1],['dr','掘り出し物','ドラフト4位以下の選手が個人タイトル',1],['gr','大きく育てた','総合が25以上伸びて75以上になった選手',1],['ml','大記録','在籍中に2000安打か200勝か400本塁打',1],['f3','ファン300万人','ファンの人数が300万人',1],['sb','広告枠が満杯','広告枠5つを全部うめる',0],['y10','10年目','10シーズンを終える',1],['y20','20年目','20シーズンを終える',1]];
const achL=()=>ACHV.filter(a=>G.mode!=='mgr'||a[3]);
// 通算の数。途中経過の表示にも使う
function achN(){const H=(G.hist||[]).filter(h=>h.rank).map(h=>({r:h.rank[TEAMS[h.me].lg].indexOf(h.me)+1,c:h.champ===h.me,w:h.fin?.[h.me]?.w||0,y:h.y,me:h.me}));if(G.ph==='post'&&G.rank)H.push({r:LGR(G.me)+1,c:G.champ===G.me,w:team(G.me).w,y:G.y,me:G.me});return{H,w:H.filter(h=>h.r===1).length,j:H.filter(h=>h.c).length,y:H.length}}
function achChk(){const A=G.ach??={},nw=[],t=team(G.me),{H,w,j,y}=achN(),yes=(k,y)=>{if(A[k]==null&&achL().some(a=>a[0]===k)){A[k]=y;nw.push(k)}};
 let st=0,js=0,cw=0,cj=0;H.forEach((h,k)=>{const q=H[k-1];if(h.r<=3)yes('a1',h.y);if(h.r===1){yes('w1',h.y);st++;cw++}else st=0;if(h.c){yes('j1',h.y);js++;cj++}else js=0;if(st>=2)yes('w2',h.y);if(st>=3)yes('w3',h.y);if(cw>=5)yes('w5',h.y);if(cw>=10)yes('w10',h.y);if(js>=2)yes('j2',h.y);if(cj>=5)yes('j5',h.y);if(h.c&&h.r>1)yes('lo',h.y);if(h.r===1&&q?.r>=5&&q.me===h.me)yes('up',h.y);if(h.w>=90)yes('g90',h.y);if(h.w>=100)yes('g100',h.y);if(k>=9)yes('y10',h.y);if(k>=19)yes('y20',h.y)});
 if(G.ph==='post'){const pr=preR(G.me),r=LGR(G.me)+1,g=Math.max(1,t.w+t.l+t.d),mine=i=>i&&G.P[i]?.t===G.me,T_=['打率','本塁打','打点','盗塁','安打','出塁率','防御率','勝利','奪三振','セーブ','ホールド'];if(pr&&pr-r>=3)yes('pr',G.y);for(const a of G.aw||[]){if(mine(a.MVP))yes('mvp',G.y);if(mine(a.新人王))yes('rk',G.y);if((a.nine||[]).filter(mine).length>=5)yes('n5',G.y);if(mine(a.打率)&&a.打率===a.本塁打&&a.打率===a.打点)yes('tc',G.y);for(const k of T_)if(mine(a[k])&&+(/ドラフト(\d+)位/.exec(G.P[a[k]].mv?.[0]||'')?.[1]||0)>=4)yes('dr',G.y)}
  for(const p of roster(G.me)){const b=p.s.b,q=p.s.p,v=bs(b).avg;if(b[1]>=g*3.1){if(v>=.35)yes('a35',G.y);if(v>=.3&&b[6]>=30&&b[11]>=30)yes('ts',G.y)}if(b[6]>=40)yes('h40',G.y);if(b[6]>=50)yes('h50',G.y);if(q[2]>=15)yes('v15',G.y);if(q[2]>=20)yes('v20',G.y);if(q[6]>=g*3&&ps(q).era<2)yes('e1',G.y);if(q[4]>=40)yes('s40',G.y);const gr=grI(p);if(gr&&gr.d>=25&&gr.n>=75)yes('gr',G.y);const c=career(p),has=p.h.some(h=>h[0]===G.y),L=p.h.filter(h=>h[0]===G.y)[0],df=(k,x)=>c[k]-(has&&L?L[x+2]||0:0);if(has&&(!isP(p)?c.h>=2000&&df('h',3)<2000||c.hr>=400&&df('hr',6)<400:c.w>=200&&df('w',2)<200))yes('ml',G.y)}
  if(fanC(t)>=300)yes('f3',G.y);if(G.mode!=='mgr'&&sbN()>=5&&sbUse()>=5)yes('sb',G.y)}
 return nw}
function startSeason(){dpClub();dpMove(.9,.6);delete G.nw;spAuto();offQ(3);delete G.snap;setGl();for(const t of G.T){t.hr=0;t.er=[0,0]}G.ph='season';G.day=0;delete G.stage;G.pre={y:G.y,r:power().map(x=>x.i)};for(const p of Object.values(G.P))trackP(p);wiChk();delete G.rtq;delete G.rtd;G.dem=G.demr=null;for(const p of Object.values(G.P)){if(p.t<0)continue;p.r0=p.r.slice();if(p.tw)p.tw.r0=p.tw.r.slice()}for(const t of G.T){t.w=t.l=t.d=t.rf=t.ra=t.iw=t.il=0;t.form=[];t.sk=0;t.vs={};t.ri=0;if(au(t.i))autoDepth(t.i);else if(!t.ord.length||regIssues(t.i).length)autoDepth(t.i)}
 for(const p of Object.values(G.P)){p.s=blankS();p.f=blankS();p.lg=[];p.ft=0;p.d1=0;p.cd=clamp(Math.round(rn()),-2,2)}mkSched();for(const p of Object.values(G.P))markG(p);for(const t of G.T){fanLog(t);markF(t)}G.cs=null;G.aw=null;news(`${G.y}年シーズンが開幕！`,'big');if(G.mf?.length)G.mf[0].fans=team(G.me).f0??50;sb().R=[];sbOpen()}
// 自分の球団の次の試合を、見ながら進める準備
function liveNew(){let h,a,o={};if(G.ph==='season'){const g=(G.sch[G.day]||[]).find(g=>g[0]===G.me||g[1]===G.me);if(!g)return null;[h,a]=g;o.sp={[h]:nextSP(h),[a]:nextSP(a)}}else{const x=psMine();if(!x)return null;[h,a]=psHome(x);o={post:1,nodraw:x.k==='js',sp:{[h]:nextSP(h,1),[a]:nextSP(a,1)}}}o.live={ev:[],man:0};return{h,a,sp:o.sp,J:o.live,gen:gameG(h,a,o),g:null}}
const psMine=()=>G.ph==='post'&&G.cs?.s.find(x=>x.k===G.stage&&!x.win&&x.win!==0&&(x.a===G.me||x.b===G.me))||null;
const psHome=x=>{const h=x.k==='js'?([0,1,5,6].includes(x.g.length)?x.a:x.b):x.a;return[h,h===x.a?x.b:x.a]};
function stepDay(pre){const gs=G.sch[G.day]||[],out=[],gl=[];let mine=null;
 for(const[h,a]of gs){const my=pre&&pre.h===h&&pre.a===a,sp=my?pre.sp:{[h]:nextSP(h),[a]:nextSP(a)};const g=my?pre.g:game(h,a,{sp});advRot(h,sp[h]);advRot(a,sp[a]);if(h===G.me||a===G.me)mine=g;out.push([h,a,g.r[1],g.r[0]]);gl.push(g)}
 if(gs.length){farmDay();for(const p of Object.values(G.P))if(p.t>=0&&p.lv===1)p.d1++}dayRest();
 if(G.day%7===3)for(const p of Object.values(G.P))if(rnd()<.45)p.cd=clamp(p.cd+(rnd()<.5-p.cd*.13?1:-1),-2,2);
 if(G.day%7===0)for(const t of G.T)if(au(t.i)||G.opt.autoReg)autoDepth(t.i);
 const d=dateOf();if(d.getDate()===1&&d.getMonth()>3&&d.getMonth()<10){monthly();if(G.mode==='gm'){const m=mgOf(G.me);if(m&&m.rel<60)m.rel++}}
 if(G.day<G.ms.dead&&G.day>20&&G.day%14===5)cpuMid();
 dayMoney(gs,mine);if(G.day%7===2&&G.day>14&&G.day<=G.ms.dead)cpuTrades(G.day>G.ms.dead-35?2:1,rnd()<.45?1:0);ofrSweep();dayNews(gl);G.ld=out;G.lastDay=G.day;finBase();G.day++;const sbo=sbTick();let rep=0;{const m=dateOf(G.day-1).getMonth()+1;if(m>3&&dateOf(G.day).getMonth()+1!==m){G.mf.push(finSnap(m));rep=m;if(G.day<=G.last){demEnd();G.dem=demNew()}}}
 let rt=0;if(G.day===G.last-27)rt=rtRoll();if(G.day>G.last&&G.dem)demEnd();const dem=rep&&(G.dem&&!G.dem.st||G.demr)?1:0,rtd=G.rtd?.y===G.y&&G.rtd.d===G.day-1?1:0;
 if(G.day===G.ms.dead-6)news('トレードと新外国人獲得の期限（7/31）が近づいています','big');
 if(G.day>G.last){endRegular();if(G.mf.at(-1).m<9){G.mf.push(finSnap(9,.95));rep=9}}const spA=G.spA;delete G.spA;return{mine,out,rep,spA,dem,rt,rtd,sb:sbo}}
const nextGame=()=>{if(G.ph!=='season')return null;for(let d=G.day;d<=G.last;d++){const g=(G.sch[d]||[]).find(g=>g[0]===G.me||g[1]===G.me);if(g)return{d,h:g[0],a:g[1],op:g[0]===G.me?g[1]:g[0]}}return null};
function table(lg){return G.T.filter(t=>TEAMS[t.i].lg===lg).sort((a,b)=>pct(b)-pct(a)||b.w-a.w||(b.rf-b.ra)-(a.rf-a.ra))}
const pct=t=>t.w+t.l?t.w/(t.w+t.l):0;
const gb=(a,b)=>((a.w-b.w)+(b.l-a.l))/2;
// ---- 成績 ----
const bs=q=>{const s=q,tb=s[3]+s[4]+2*s[5]+3*s[6];const avg=s[2]?s[3]/s[2]:0,obp=(s[2]+s[9])?(s[3]+s[9])/(s[2]+s[9]):0,slg=s[2]?tb/s[2]:0;return{avg,obp,slg,ops:obp+slg}};
const ps=s=>({era:s[6]?s[11]*27/s[6]:0,ip:s[6]/3,whip:s[6]?(s[7]+s[9])*3/s[6]:0});
function seasonWar(p){return two(p)?seasonWar0(p)+seasonWar0(pitch(p)):seasonWar0(p)}
function seasonWar0(p){const g=isP(p);if(g){const s=p.s.p;if(!s[6])return 0;const e=ps(s).era;const lev=p.pos==='Q'?1.45:1;return PW(p,((p.pos==='Q'?4.05:4.5)-(e*.6+eraOf(p)*.4))*s[6]/3/9/8.6*lev)}
 const s=p.s.b;if(!s[1])return 0;const r=s[3]-s[4]-s[5]-s[6],o=r*.45+s[4]*.77+s[5]*1.05+s[6]*1.4+s[9]*.31-(s[2]-s[3])*.255+s[11]*.18-s[12]*.4;return(o+(defRuns(p,p.pos)+PV[p.pos]+17)*s[1]/600)/9.2}
function leaders(lg){const A=Object.values(G.P).filter(p=>p.t>=0&&TEAMS[p.t].lg===lg);const g=Math.max(1,...G.T.map(t=>t.w+t.l+t.d));const B=A.filter(p=>p.s.b[1]>=g*3.1),Pt=A.filter(p=>p.s.p[6]>=g*3);const top=(a,f,asc)=>a.slice().sort((x,y)=>asc?f(x)-f(y):f(y)-f(x)).slice(0,5).map(p=>[p.i,f(p)]);
 return{打率:top(B,p=>bs(p.s.b).avg),本塁打:top(A,p=>p.s.b[6]),打点:top(A,p=>p.s.b[8]),盗塁:top(A,p=>p.s.b[11]),安打:top(A,p=>p.s.b[3]),防御率:top(Pt,p=>ps(p.s.p).era,1),勝利:top(A,p=>p.s.p[2]),奪三振:top(A,p=>p.s.p[10]),セーブ:top(A,p=>p.s.p[4]),ホールド:top(A,p=>p.s.p[5]),出塁率:top(B,p=>bs(p.s.b).obp)}}
const AWN={MVP:'MVP',新人王:'新人王',打率:'首位打者',本塁打:'本塁打王',打点:'打点王',盗塁:'盗塁王',安打:'最多安打',出塁率:'最高出塁率',防御率:'最優秀防御率',勝利:'最多勝',奪三振:'最多奪三振',セーブ:'最多セーブ',ホールド:'最優秀中継ぎ'};
const sumL=p=>{const b=p.s.b,q=p.s.p,B=`${avg3(bs(b).avg)} ${b[6]}本 ${b[8]}打点`,Q=q[0]?`${q[2]}勝${q[3]}敗${q[4]?` ${q[4]}S`:''}${q[5]>=10?` ${q[5]}H`:''} 防御率${ps(q).era.toFixed(2)}`:'';return two(p)?B+'・'+Q:isP(p)?Q:B};
const mvN=p=>{if(isP(p)){const s=p.s.p;return p.pos==='P'?clamp((s[2]-s[3])*.13,-1.5,1.3)+(s[2]>=12?.5:s[2]>=10?.1:-1.4):clamp((s[4]-28)*.07,-2,.9)-(s[4]<20?1:0)}const s=p.s.b,b=bs(s);return clamp((s[6]-18)*.045,-.5,1.1)+clamp((s[8]-70)*.015,-.4,.6)+clamp((b.avg-.275)*16,-.7,.8)};
function awards(){const o=[];for(const lg of[0,1]){const l=leaders(lg),A=Object.values(G.P).filter(p=>p.t>=0&&TEAMS[p.t].lg===lg);const rk={};table(lg).forEach((t,k)=>rk[t.i]=k);const mvp=A.map(p=>[p,seasonWar(p)*(isP(p)?.58:1)+mvN(p)+(rk[p.t]===0?1.5:rk[p.t]<3?.4:0)]).sort((a,b)=>b[1]-a[1])[0][0];const rv=p=>seasonWar(p)*(isP(p)?.8:1)+(isP(p)?p.s.p[2]*.12+(p.s.p[4]+p.s.p[5])*.05:p.s.b[6]*.05),rk_=A.filter(p=>rkOK(p)&&(isP(p)?p.s.p[6]>=180||p.s.p[0]>=35:p.s.b[1]>=230)&&seasonWar(p)>=1).sort((a,b)=>rv(b)-rv(a))[0];
  const w={MVP:mvp.i,新人王:rk_?rk_.i:0,v:{}};w.v.MVP=sumL(mvp);if(rk_)w.v.新人王=sumL(rk_);for(const k in AWN)if(l[k]){w[k]=l[k][0]?.[0]||0;const v=l[k][0]?.[1];if(v!=null)w.v[k]=k==='打率'||k==='出塁率'?avg3(v):k==='防御率'?v.toFixed(2):v+({本塁打:'本',打点:'打点',盗塁:'盗塁',安打:'安打',勝利:'勝',奪三振:'個',セーブ:'セーブ',ホールド:'ホールド'}[k]||'')}
  const nine=[],S=A.slice().sort((a,b)=>seasonWar(b)-seasonWar(a));for(const q of['P','C','1','2','3','S','O','O','O','D']){const p=q==='D'?S.find(p=>!isP(p)&&!nine.includes(p.i)):S.find(p=>p.pos===q&&!nine.includes(p.i));if(p)nine.push(p.i)}w.nine=nine;w.nv=nine.map((i,k)=>['PC123SOOOD'[k],sumL(G.P[i])]);
  const gg=[],D=A.filter(p=>p.s.b[1]>=300).sort((a,b)=>defRuns(b,b.pos)-defRuns(a,a.pos));for(const q of'C123SOOO'){const p=D.find(p=>p.pos===q&&!gg.includes(p.i));if(p)gg.push(p.i)}w.gg=gg;o.push(w);
  for(const k in AWN)if(w[k])(G.P[w[k]].aw??=[]).push(`${G.y} ${AWN[k]}${w.v[k]&&l[k]?`（${w.v[k]}）`:''}`);nine.forEach(i=>(G.P[i].aw??=[]).push(`${G.y} ベストナイン`));gg.forEach(i=>(G.P[i].aw??=[]).push(`${G.y} ゴールデングラブ`))}return o}
// ---- 歴代記録 ---- 実際の記録（NPB公式、2026年まで）に、このゲームの記録を足す
let HI=null;const RK=['hr','avg','h','rbi','sb','w','era','so','sv','hld'],CBK=['ab','h','hr','rbi','sb','w','so','sv','hld','ip','er'];
function setCb(p){if(p.o!=null&&!p.cb&&HI){const n=nk(p.n),c=HI.a[n]||HI.a[n+'@'+TEAMS[p.o]?.id];if(c){p.cb=c.slice();p.hn=n}}}
function career(p){const c=(p.cb||Array(11).fill(0)).slice(),B=h=>[2,3,6,8,11].forEach((x,k)=>c[k]+=h[x+2]||0),Q=h=>[[5,2],[6,10],[7,4],[8,5],[9,6],[10,11]].forEach(([k,x])=>c[k]+=h[x+2]||0);p.h.forEach(isP(p)?Q:B);if(p.tw&&!isP(p))p.tw.h.forEach(Q);const o={};CBK.forEach((k,i)=>o[k]=c[i]);o.avg=o.ab?o.h/o.ab:0;o.era=o.ip?o.er*27/o.ip:99;return o}
const cOK=(k,c)=>k==='avg'?c.ab>=4000:k==='era'?c.ip>=6000:c[k]>0;
function keepC(p){if(!p.h.length&&!p.cb)return;const c=career(p);if(c.hr>=150||c.h>=1200||c.rbi>=600||c.sb>=150||c.w>=80||c.so>=1000||c.sv>=100||c.hld>=100)(G.rkc??={})[p.i]=[p.n,c,G.y,p.fk?1:0]}
const MILE=[['h',2000,'安打'],['hr',300,'本塁打'],['hr',400,'本塁打'],['hr',500,'本塁打'],['w',100,'勝'],['w',200,'勝'],['so',2000,'奪三振'],['sv',250,'セーブ'],['sb',300,'盗塁']];
// プロに入った年（dy＝ドラフトの年。翌年が1年目）、入る前の打席か投球回、出身地（hm＝都道府県）
const PREF='北海道 青森 岩手 宮城 秋田 山形 福島 茨城 栃木 群馬 埼玉 千葉 東京 神奈川 新潟 富山 石川 福井 山梨 長野 岐阜 静岡 愛知 三重 滋賀 京都 大阪 兵庫 奈良 和歌山 鳥取 島根 岡山 広島 山口 徳島 香川 愛媛 高知 福岡 佐賀 長崎 熊本 大分 宮崎 鹿児島 沖縄'.split(' ');
const REGN=k=>k<1?0:k<7?1:k<15?2:k<24?3:k<30?4:k<39?5:6,TRG={f:0,e:1,g:2,s:2,db:2,l:2,m:2,d:3,t:4,b:4,c:5,h:6},TPF={f:0,e:3,g:12,s:12,db:13,l:10,m:11,d:22,t:27,b:26,c:33,h:39};
function setDy(p){if(p.dy==null){const q=p.hn||nk(p.n),d=p.o!=null&&HI?.d?(HI.d[q]||HI.d[q+'@'+TEAMS[p.o]?.id]):null;if(d){p.dy=d[0]||2026-clamp(p.age-22,1,15);p.pa0=d[1];if(d[2]>=0&&!p.fr)p.hm=d[2]}else{const m=(p.mv||[]).map(s=>/^(\d{4})年(ドラフト\d| 新加入)/.exec(s)).find(Boolean);p.dy=m?(/ドラフト/.test(m[2])?+m[1]:+m[1]-1):(p.o!=null?2026:G.y-1)-clamp(p.age-(p.fr?30:22),0,18)}}if(p.hm==null&&p.fk&&!p.fr)p.hm=Math.floor(Math.pow(hash(p.i,77),.9)*47)%47}
const proY=p=>{if(p.dy==null)setDy(p);return Math.max(0,G.y-p.dy-(G.ph==='season'||G.ph==='post'?0:1))};
// 地元：同じ都道府県なら2、同じ地方なら1
const homeL=(p,i)=>{if(p.dy==null||p.hm==null)setDy(p);if(p.hm==null||p.fr)return 0;const t=TEAMS[i].id;return p.hm===TPF[t]||t==='t'&&p.hm===26||t==='b'&&p.hm===27?2:REGN(p.hm)===TRG[t]?1:0};
// 新人王の資格：初めての支配下登録から5年以内、前年までに投手30回以内か打者60打席以内、海外のプロの経験なし
const rkOK=p=>{if(p.fr||p.ix!=null||p.dy===undefined&&(setDy(p),0))return false;if(G.y-p.dy>5||p.mv?.some(s=>/メジャー|MLB|3A/.test(s)))return false;const pit=isP(p),k=pit?8:3;let n=p.pa0||0;for(const h of p.h)if(h[0]<G.y)n+=h[k]||0;return n<=(pit?90:60)};
function yearRec(){const g=143,R=G.rks??={},P=Object.values(G.P).filter(p=>p.t>=0);const V={hr:p=>p.s.b[6],h:p=>p.s.b[3],rbi:p=>p.s.b[8],sb:p=>p.s.b[11],avg:p=>p.s.b[1]>=g*3.1?bs(p.s.b).avg:0,w:p=>p.s.p[2],so:p=>p.s.p[10],sv:p=>p.s.p[4],hld:p=>p.s.p[5],era:p=>p.s.p[6]>=g*3?ps(p.s.p).era:0};
 for(const k in V){const a=P.map(p=>[p.n,V[k](p),G.y,p.t,p.fk?1:0]).filter(x=>x[1]>0);R[k]=[...(R[k]||[]),...a].sort((x,y)=>k==='era'?x[1]-y[1]:y[1]-x[1]).slice(0,10);const b=HI?.s[k]?.[0],n=R[k][0];if(b&&n&&n[2]===G.y&&(k==='era'?n[1]<b[2]:n[1]>b[2]))news(`${n[0]}がシーズン${{hr:'本塁打',h:'安打',rbi:'打点',sb:'盗塁',avg:'打率',w:'勝利',so:'奪三振',sv:'セーブ',hld:'ホールド',era:'防御率'}[k]}の歴代最高記録を更新！`,'big')}
 for(const p of P){const c=career(p),y=p.h.filter(h=>h[0]===G.y).length||p.tw?.h.some(h=>h[0]===G.y);if(!y)continue;const q={...p,h:p.h.filter(h=>h[0]!==G.y),tw:p.tw?{...p.tw,h:p.tw.h.filter(h=>h[0]!==G.y)}:undefined},b=career(q);for(const[k,m,n]of MILE)if(b[k]<m&&c[k]>=m&&!G.nw?.ml?.includes(p.i+k+m))news(`${p.n}（${TEAMS[p.t].n}）が通算${m}${n}を達成`,'big')}}
function records(k){const asc=k==='era',srt=(a,b)=>asc?a.v-b.v:b.v-a.v;const S=[...(HI?.s[k]||[]).map(([n,t,v,y])=>({n,t,v,y})),...(G.rks?.[k]||[]).map(([n,v,y,t,fk])=>({n,t:TEAMS[t].n,v,y,g:1,fk}))].sort(srt).slice(0,10);
 const act={},A=Object.values(G.P).map(p=>{const c=career(p);if(p.cb)act[p.hn||nk(p.n)]=1;return cOK(k,c)?{n:p.n,v:c[k],y:'現役',i:p.i,g:1,fk:p.fk}:null}).filter(Boolean);for(const i in G.rkc||{})if(!G.P[i]){const[n,c,y,fk]=G.rkc[i];act[nk(n)]=1;if(cOK(k,c))A.push({n,v:c[k],y:`〜${y}`,g:1,fk})}
 const C=[...(HI?.c[k]||[]).filter(x=>!act[nk(x[0])]).map(([n,v,y])=>({n,v,y})),...A].sort(srt).slice(0,10);return{S,C}}
// ---- オフの動き ---- オフに入った時と比べて、球団ごとの出入りをまとめる
function moves(){const o=TEAMS.map(()=>({in:[],out:[]})),S=G.snap||{},ab=new Set((G.abroad||[]).map(a=>a.p.i));for(const p of Object.values(G.P)){const s=S[p.i],f=s?s[0]:null;if(p.rk&&!s&&p.t>=0){o[p.t].in.push([p.i,p.n,p.pos,'新人']);continue}if(f===p.t)continue;const h=p.mv.at(-1)||'',w=/メジャーから/.test(h)?'メジャーから復帰':/トレード/.test(h)?'トレード':/現役ドラフト/.test(h)?'現役ドラフト':/人的補償/.test(h)?'人的補償':/新加入/.test(h)?'新外国人':/FA/.test(h)?'FA':'';if(p.t>=0)o[p.t].in.push([p.i,p.n,p.pos,f>=0&&f!=null?`${TEAMS[f].n}から${w}`:w||'無所属から']);if(f>=0&&f!=null)o[f].out.push([p.i,p.n,p.pos,p.t>=0?`${TEAMS[p.t].n}へ${w}`:'自由契約'])}
 for(const i in S)if(!G.P[i]&&S[i][0]>=0)o[S[i][0]].out.push([0,S[i][1],S[i][2],ab.has(+i)?'メジャーへ':(G.ret||[]).some(r=>r[1]===S[i][1])?'引退':'退団']);return o}
// ---- シーズン終了〜ポストシーズン ----
function endRegular(){monthly();G.aw=awards();popYear();G.rank=[0,1].map(l=>table(l).map(t=>t.i));
 // 年度別成績として残す
 for(const p of Object.values(G.P)){p.wr=Math.round(seasonWar(p)*10)/10;if(p.t<0)continue;const u=isP(p)?p.s.p:p.s.b;if(u[0])p.h.push([G.y,p.t,...u]);if(two(p)&&p.s.p[0])p.tw.h.push([G.y,p.t,...p.s.p]);const fu=isP(p)?p.f.p:p.f.b;if(fu[0]){(p.fh??=[]).push([G.y,p.t,...fu]);if(p.fh.length>5)p.fh.shift()}if(p.d1>=100)p.sv++;delete p.rk}
 yearRec();G.fin=G.T.map(t=>({w:t.w,l:t.l,d:t.d,rf:t.rf,ra:t.ra}));G.ph='post';G.stage='cs1';const r=G.rank;
 G.cs={s:[0,1].flatMap(l=>[{k:'cs1',lg:l,a:r[l][1],b:r[l][2],w:[0,0],n:2,g:[]}]).concat([0,1].map(l=>({k:'cs2',lg:l,a:r[l][0],b:-1,w:[1,0],n:4,g:[]})),[{k:'js',a:-1,b:-1,w:[0,0],n:4,g:[]}])};
 for(const p of Object.values(G.P))p.ft=0;for(const t of G.T)if(au(t.i))autoDepth(t.i);
 const me=[...r[0],...r[1]].indexOf(G.me)%6;news(`${G.y}年 レギュラーシーズン終了。${TEAMS[G.me].n}は${me+1}位`,'big');for(const l of[0,1])if(!(G.nw?.cl?.[l]===r[l][0]&&G.news.some(x=>x[9]==='mj'+l&&nwLive(x))))news(`${TEAMS[r[l][0]].n}がリーグ優勝！`,'big');if(me===0)cupMoney(.06,'優勝')}
function psStep(pre){// 1試合ずつ。引き分けは上位有利
 const c=G.cs.s.filter(x=>x.k===G.stage&&!x.win&&x.win!==0),out=[];for(const x of c){const[home,vis]=psHome(x),my=pre&&pre.h===home&&pre.a===vis;const sp=my?pre.sp:{[home]:nextSP(home,1),[vis]:nextSP(vis,1)};const g=my?pre.g:game(home,vis,{post:1,sp,nodraw:x.k==='js'});advRot(home,sp[home]);advRot(vis,sp[vis]);
  const wn=g.w<0?-1:g.w===1?home:vis;if(wn===x.a)x.w[0]++;else if(wn===x.b)x.w[1]++;x.g.push([home,vis,g.r[1],g.r[0]]);if(home===G.me){g.inc=Math.round(psMoney(home));g.att=Math.round(capOf(team(home))*.99)}out.push(g);
  const mx={cs1:3,cs2:6,js:9}[x.k];if(x.w[0]>=x.n)x.win=x.a;else if(x.w[1]>=x.n)x.win=x.b;else if(x.g.length>=mx)x.win=x.w[0]>=x.w[1]?x.a:x.b}
 dayRest();if(G.cs.s.filter(x=>x.k===G.stage).every(x=>x.win>=0)){for(const p of Object.values(G.P))p.ft=Math.max(0,p.ft-60);
  if(G.stage==='cs1'){for(const l of[0,1])G.cs.s.find(x=>x.k==='cs2'&&x.lg===l).b=G.cs.s.find(x=>x.k==='cs1'&&x.lg===l).win;G.stage='cs2'}
  else if(G.stage==='cs2'){const j=G.cs.s.find(x=>x.k==='js');const w=[0,1].map(l=>G.cs.s.find(x=>x.k==='cs2'&&x.lg===l).win);[j.a,j.b]=G.y%2?w:[w[1],w[0]];w.forEach(i=>news(`${TEAMS[i].n}がCSを制して日本シリーズへ`,'big'));G.stage='draft0'}
  else if(G.stage==='js'){const j=G.cs.s.find(x=>x.k==='js');G.champ=j.win;news(`${TEAMS[j.win].n}が日本一！（${Math.max(...j.w)}勝${Math.min(...j.w)}敗）`,'big');if(j.win===G.me)cupMoney(.06,'日本一');G.stage='js_end'}}return out}
// ---- 実在選手の息子（すべて架空の人物） ----
// 父親は npb.json と overseas.json の選手。生年と息子の年齢の差が24〜38歳（外国人は22〜38歳）になる年にだけ出る。1人の父親から出るのは1人まで
// p.dad={n:父の名前,b:生まれた年,o:元の球団,f:知名度0〜1,e:海外の選手の英語名}、G.dd=もう息子が出た父親
const KTK=/^[ァ-ヶーＡ-Ｚ．]+$/;let dadL=null;
function dads(w){if(!dadL){const J=[],F=[],c=v=>Math.round(clamp(v,.1,1)*100)/100;
  for(const a of NP||[]){const jp=!a[9]&&/[ 　]/.test(a[1]),f=!a[9]&&!jp&&!KTK.test(a[1]);if(f||a[9]&&!KTK.test(a[1]))continue;const n=a[1].replace(' ','　'),k=KOS[nk(n)];(jp?J:F).push({n,b:2027-a[3],o:TEAMS.find(t=>t.id===a[0]).n,f:c(Math.sqrt(a[8]/40000)+(k?k[1]*.008:0)),pos:a[6],bt:a[4],th:a[5],r:a[11]})}
  for(const a of OV||[]){const jp=a[1]&&/[一-龠]/.test(a[1]),n=a[1]||a[20],pit=a[5]==='P'||a[5]==='Q',r=a.slice(9,pit?14:15);if(!n||!jp&&!KTK.test(n.replace(/^[A-Z]\./,'')))continue;(jp?J:F).push({n:n.replace(' ','　'),e:a[0].trim(),b:2027-a[4],o:a[2]==='MEX'?'メキシカンリーグ':a[2],lg:a[2],f:c(a[21]?1:(a[2]==='MLB'?(LVA(pit,r)-45)/38:.1)+(jp?.5:0)),pos:a[5],bt:a[6],th:a[7],r})}dadL=[J,F]}return dadL[w]}
const dadK=d=>(d.e||d.n)+d.b;
// 今のゲームの中で、父親がどうしているか。[今の選手, 引退の記録]
function dadNow(d){const P=Object.values(G.P).concat((G.abroad||[]).map(a=>a.p)).find(p=>!p.dad&&(d.e&&p.en?p.en===d.e:p.n===d.n)&&Math.abs(G.y-p.age-d.b)<=1&&(p.o!=null||p.en));return[P,P?null:(G.hof||[]).find(h=>h[1]===d.n&&(h[4]==null||Math.abs(h[4]-d.b)<=1))]}
// age歳の息子がいてもおかしくない父親を1人選ぶ。知名度が高いほど選ばれやすい
function dadPick(w,age){const U=new Set(G.dd||[]),hf=new Map((G.hof||[]).map(h=>[h[1],h[3]||40])),C=[];let W=0;for(const d of dads(w)){const g=G.y-age-d.b;if(g<(w?22:24)||g>38||U.has(dadK(d)))continue;const f=Math.max(d.f,(hf.get(d.n)||0)/100),q=f*Math.exp(-(((g-(w?28:30))/4.2)**2)/2);W+=q;C.push([d,q,f])}
 if(!C.length||rnd()>Math.min(w?.25:.2,W*(w?.05:.12)))return null;let x=rnd()*W;const c=C.find(c=>(x-=c[1])<0)||C.at(-1),[p,h]=dadNow(c[0]);(G.dd??=[]).push(dadK(c[0]));return{...c[0],f:Math.round(Math.max(c[2],(p?.pp||0)/100)*100)/100}}
const dadO=d=>({n:d.n,b:d.b,o:d.o,f:d.f,...(d.e?{e:d.e}:{})});
// 能力は、父親の得意と不得意に少し寄せるだけ。全体の高さは変えない
function dadR(r,d,pit){if(pit!==(d.pos==='P'||d.pos==='Q'))return r;const n=pit?4:6,av=a=>a.slice(0,n).reduce((x,y)=>x+y,0)/n,m=av(r),q=av(d.r);return r.map((v,k)=>k<n?clamp(Math.round(v*.72+m*.28+(d.r[k]-q)*.25),2,97):v)}
const dadQ=(d,Q)=>{const pit=d.pos==='P'||d.pos==='Q',x=rnd();if(x<(pit?.55:.35))return d.pos;const L=Q.filter(q=>(q==='P'||q==='Q')===(x<(pit?.7:.85)?pit:!pit));return pick(L)};
const jrN=n=>/(Jr\.?|II|ジュニア)$/.test(n);
function jname2(d){const[s,g]=d.n.split('　'),T=new Set([...(NP||[]).map(a=>nk(a[1])),...(OV||[]).map(a=>nk(a[1]||'')),...Object.values(G.P).map(p=>nk(p.n))]);let n,k=0;do n=pick(GN);while((n===g||T.has(s+n))&&k++<60);return s+'　'+n}
// 架空の海外の選手に、実在の選手の息子をときどき混ぜる
function genJr(){for(let k=0;k<3;k++){const age=21+ri(7),d=dadPick(1,age);if(!d)continue;const pos=dadQ(d,['P','Q','1','3','O','O','2','C','S']),pit=pos==='P'||pos==='Q',lg=pick(['3A','3A','3A','MLB','MLB',d.lg||'3A']),b=({'3A':47,MEX:41,KBO:49,MLB:54}[lg]||47)+rn()*6,e=d.e||d.n,III=/ III$/.test(e),J=jrN(e),gn=III?[' IV',' 4世']:J?[' III',' 3世']:[' Jr.',' Jr.'];
  const r=(pit?[b+4,b-2,b,b,pos==='P'?80:22]:[b-4,b+4,b-1,pos==='1'?28:45,54,pos==='1'?40:48]).map(v=>Math.round(clamp(v+rn()*9,1,97)));
  const p={n:d.n+gn[1],en:e.replace(/ (Jr\.?|II|III)$/,'')+gn[0],lg,tm:pick(lgT(lg))||'',y:G.y,age,pos,bt:rnd()<.5?d.bt:rnd()<.35?'L':'R',th:rnd()<.5?d.th:'R',sec:'',r:dadR(r,d,pit),k:22,gp:23,dad:dadO(d)};
  if(p.th==='L'&&'C23S'.includes(p.pos))p.th='R';G.ovx.push(p);news(`${d.n}の息子、${p.n}（${age}歳、架空の選手）が${lg==='MEX'?'メキシカンリーグ':lg}に登場`,'',{s:56,t:'海外',u:'dad'+dadK(d)})}}
// 画面に出す父親の説明。[名前, 今どうしているか]
function dadT(p){const d=p.dad;if(!d)return null;const[q,h]=dadNow(d);return[d.n,q?q.t>=0?`${TEAMS[q.t].n}で現役（${q.age}歳）`:`現役（${q.age}歳）`:h?`${h[0]}年に引退　${h[2]}`:d.e?`2026年は${d.o}でプレー`:`元${d.o}`]}
// ---- 新人ドラフト ----
function mkRookies(){const o=[];const add=(q,cat,tier,dd)=>{const age=cat==='高校'?18:cat==='大学'?22:cat==='社会人'?21+ri(5):20+ri(4),d=dd&&dadPick(0,age);if(dd&&!d)return;if(d)q=dadQ(d,Q);const pit=q==='P'||q==='Q';const base=[43,35,27,19][tier]+(cat==='高校'?-9:cat==='社会人'?2:0)-(cat==='独立'?3:0);const r0=pit?[0,0,0,0].map((_,k)=>clamp(Math.round(base+[4,2,8,2][k]+rn()*8),3,85)):[0,0,0,0,0,0].map((_,k)=>clamp(Math.round(base+[-4,-4,6,12,14,10][k]+rn()*(k===1?15:9)+({C:[-3,-3,0,-14,6,4],1:[2,12,3,-14,-8,-6],2:[2,-12,0,8,-2,4],3:[0,4,0,-4,6,2],S:[-2,-12,-2,10,8,8],O:[2,2,0,10,3,2]}[q]||[])[k]),2,88)),r=d?dadR(r0,d,pit):r0;
   if(pit)r.push(clamp(Math.round((q==='P'?62:24)+rn()*7),14,88));
   const p={n:jname(),age,bt:rnd()<.42?'L':rnd()<.04?'S':'R',th:pit?(rnd()<.3?'L':'R'):(q==='1'||q==='O')&&rnd()<.25?'L':'R',pos:q,sec:!pit&&rnd()<.35?({C:'1',1:'O',2:'S',3:'1',S:'2',O:'1'}[q]):'',r,k:clamp(Math.round(22-(r[0]||40)*.05+rn()*3),9,34),gp:22+ri(5),cat,pt:[1.2,.6,.1,-.2][tier]+rn()*1.25+(cat==='高校'?.75:0),ty:cat==='高校'?(rnd()<.25?1:0):rnd()<.25?-1:0};
   if(d){p.dad=dadO(d);p.n=jname2(d);if(rnd()<.5){p.bt=d.bt;if(d.th==='R'||!'C23S'.includes(q))p.th=d.th}}
   p.id=o.length;if(pit)mkPit(p,ri(1e6));mkAb(p,'',ri(1e6));mkAm(p,tier);if(d){p.pp=p.pp0=Math.round(Math.min(97,p.pp+4+d.f*20));if(p.am.at(-3)===3&&p.pp>=16)p.am[p.am.length-3]=0;news(`${d.n}の息子、${p.n}（${cat}、架空の選手）が今年のドラフト候補に`,'',{s:62,t:'ドラフト',u:'dad'+dadK(d)})}o.push(p)};const Q=['P','P','P','P','Q','Q','C','1','2','3','S','S','O','O','O'];
 for(let k=0;k<118;k++){const tier=k<9?0:k<30?1:k<68?2:3;add(pick(Q),pick(['高校','高校','大学','大学','大学','社会人','社会人','独立']),tier)}
 for(let k=0;k<3;k++)add('P',pick(['高校','高校','高校','大学','大学','社会人']),pick([0,1,1,2,2,2,3,3]),1);
 // 評価：スカウトの見立て（将来性は少しぼかす）
 for(const p of o){p.sc=clamp(Math.round(ovr0(p)+(p.age<=19?13:p.age<=22?7:3)+(p.pt+rn()*.7)*5),5,95);p.up=p.pt+rn()*.8>1.3?'◎':p.pt+rn()*.8>.4?'○':'△'}return o.sort((a,b)=>b.sc-a.sc).map((p,k)=>(p.id=k,p))}
const ovr0=p=>ovr({...p});
function rdStart(){const r=G.rank,ord=[];for(let k=5;k>=0;k--){const l=G.y%2;ord.push(r[l][k],r[1-l][k])}G.rd={c:mkRookies(),rd:1,st:'bid',need:TEAMS.map((_,i)=>i),order:ord,k:0,log:[],done:[],t:{}}}
function rdScore(i,p){const c=roster(i).filter(x=>x.pos===p.pos&&x.age<=27).length;return p.sc+rn()*4+(i===G.me&&G.mode==='mgr'&&G.wish?.pos.includes(p.pos)?7:0)+(NEED[p.pos]*.5-c)*1.1}
const rdBest=i=>G.rd.c.filter(p=>p.tk==null).map(p=>[p,rdScore(i,p)]).sort((a,b)=>b[1]-a[1])[0]?.[0];
const BON=[[16000,1600],[8000,1200],[6000,1000],[5000,800],[4000,700],[3000,650],[2500,600],[2000,600],[1500,600],[1500,600]];
function rdTake(i,p){p.tk=i;p.rdn=G.rd.rd;G.rd.log.push([G.rd.rd,i,p.id])}
function rdBid(id){const d=G.rd,b={};for(const i of d.need){const p=i===G.me?d.c[id]:pick(d.c.filter(p=>p.tk==null).map(p=>[p,rdScore(i,p)]).sort((a,b)=>b[1]-a[1]).slice(0,4).flatMap(([p],k)=>Array([5,3,2,1][k]).fill(p)));(b[p.id]??=[]).push(i)}
 const res=[],nx=[];for(const[k,ts]of Object.entries(b)){const w=pick(ts);res.push({p:+k,ts,w});rdTake(w,d.c[k]);nx.push(...ts.filter(t=>t!==w))}d.need=nx;d.res=res;if(!nx.length){d.rd=2;d.st='pick';d.k=0}return res}
const rdOrd=()=>G.rd.rd%2?G.rd.order.slice().reverse():G.rd.order;
function rdNext(){const d=G.rd;d.k++;if(d.k>=12){d.k=0;d.rd++}if(d.done.length>=12||d.rd>10||d.c.every(p=>p.tk!=null))d.st='end'}
function rdCpu(all){const d=G.rd,o=[];while(d.st==='pick'){const i=rdOrd()[d.k];if(d.done.includes(i)){rdNext();continue}if(i===G.me&&!all)break;const n=d.log.filter(x=>x[1]===i).length;if(n>=(i===G.me?6:5+hash(i,G.y)*3|0)){d.done.push(i);rdNext();continue}const p=rdBest(i);if(!p){d.st='end';break}rdTake(i,p);o.push(d.log.at(-1));rdNext()}return o}
function rdMe(id){const p=G.rd.c[id];if(p.tk!=null)return false;rdTake(G.me,p);rdNext();return true}
const rdPass=()=>{G.rd.done.push(G.me);rdNext()};
function rdFinish(){for(const c of G.rd.c)if(c.tk!=null){const[b,s]=BON[Math.min(9,c.rdn-1)];const{id,sc,up,tk,rdn,cat,...o}=c;const p=mkP({...o,t:c.tk,sal:s,yr:1,rk:1,nw:1,fk:1});p.mv=[`${G.y}年ドラフト${rdn}位（${cat}） ${TEAMS[tk].n}`];p.bon=b;if(p.dad)news(`${p.dad.n}の息子、${p.n}が${p.dad.o===TEAMS[tk].n?'父と同じ':''}${TEAMS[tk].n}に${rdn}位で入団へ`,'',{s:tk===G.me?70:58,t:'ドラフト',i:[p.i],u:'dad'+(p.dad.e||p.dad.n)+p.dad.b})}
 G.rdl=G.rd.log.map(([r,i,id])=>[r,i,G.rd.c[id].n,G.rd.c[id].pos]);delete G.rd;G.stage='js';for(const t of G.T)if(au(t.i))autoDepth(t.i)}
// ---- オフ：引退・戦力外 ----
const lowLim=s=>s>10000?.6:.75;
function yearEnd(){// 年度替わり：引退者を決め、翌年の予算を出す
 G.ret=[];const RT=[];for(const p of Object.values(G.P)){p.nw?delete p.nw:p.age++;p.yr=Math.max(0,p.yr-1);const w=Math.max(war(p),p.wr||0);let q=p.t>=0&&p.yr>0?0:p.rt!=null?p.rt:retQ(p,p.age,w);delete p.rt;delete p.rm;if(p.t<0)q+=p.age>=30?.5:p.age>=26?.3:.12;if(rnd()<q){keepC(p);if(p.t>=0)G.ret.push([p.t,p.n,p.age,p.h.length,isP(p),careerLine(p)]);if(w>5||p.h.length>=6)(G.hof??=[]).push([G.y,p.n,careerLine(p),Math.round(p.pp||0),G.y-p.age]);RT.push([p,careerLine(p)]);if(p.t>=0)cleanOrd(p.t,p.i);delete G.P[p.i]}}
 G.T.forEach(t=>{const l=TEAMS[t.i].lg,k=G.rank[l].indexOf(t.i),f=(hu(t.i)?[1.07,1.04,1.02,.99,.97,.95]:[1.02,1.01,1,1,1,1])[k]*(G.champ===t.i?hu(t.i)?1.05:1.02:1)*(newEco(t,k),1+.025*t.eco*ecoW(t));const left=Math.max(0,room(t.i)),b0=t.bud-(t.carry||0);t.pb=t.bud;t.bud=Math.round((t.base+(b0-t.base)*.6)*f/100)*100;t.carry=Math.round(Math.min(left*.4,t.base*.1)/100)*100;t.bud+=t.carry;t.spent=0;if(t.i===G.me){t.added=0;t.bud=Math.round(t.bud*(1+(G.mode==='mgr'?((G.ro??50)-50)/500:(G.trust-50)/600))/100)*100;G.rg=50+((G.rg??50)-50)*.8;G.ro=50+((G.ro??50)-50)*.8}t.fans=clamp(t.fans+[6,3,1,-1,-3,-5][k]+(G.champ===t.i?5:0),5,99)});
 for(const p of Object.values(G.P))if(p.bon){team(p.t).spent+=p.bon;if(p.t===G.me)money('bon',-p.bon);delete p.bon}
 G.hist.push({y:G.y,rank:G.rank,fin:G.fin,champ:G.champ,aw:G.aw.map(a=>Object.fromEntries(Object.entries(a).filter(([k])=>!['nine','nv','gg','v'].includes(k)).map(([k,v])=>[k,G.P[v]?[G.P[v].n,G.P[v].t]:null]))),me:G.me});
 for(const t of G.T)for(const k in t.co)if(t.co[k]&&--t.co[k].yr<0)t.co[k]=hu(t.i)?{...t.co[k],yr:0,ex:1}:mkCoach(k,clamp(Math.round(t.co[k].s+rn()*.8),1,5));
 G.cands=mkCands();G.stage='cut';G.y0=G.y;G.y++;ownYear();{const p=pol();p.spOf=null;p.tr={f:clamp(1+rn()*.045,.9,1.1),g:clamp(1+rn()*.07,.85,1.18)}}G.goal=mkGoal();mgRet(RT);mgYear();comeBack()}
function careerLine(p){if(!p.h.length)return'';const n=p.h[0].length-2,s=Array(n).fill(0);for(const h of p.h)for(let k=0;k<n;k++)s[k]+=h[k+2];return isP(p)?`${s[0]}登板 ${s[2]}勝${s[3]}敗${s[4]}S 防${ps(s).era.toFixed(2)}`:`${s[0]}試合 打率${avg3(bs(s).avg)} ${s[6]}本 ${s[8]}打点`}
const avg3=x=>x.toFixed(3).replace(/^0/,'');
const cutScore=p=>Math.max(war(p),fut(p)*.9)+(p.age<=22?1:0)-Math.max(0,p.sal-market(war(p)))/9000;
function release(p,why){const i=p.t;p.t=-1;p.lv=2;p.yr=0;p.ex=i;p.mv.push(`${G.y0||G.y}年オフ ${why||'戦力外'}`);cleanOrd(i,p.i)}
const cleanOrd=(i,id)=>{const t=team(i);t.ord=t.ord.filter(x=>x[0]!==id);t.rot=t.rot.filter(x=>x!==id);t.su=t.su.filter(x=>x!==id);if(t.cl===id)t.cl=0};
function cpuCut(i,to=64){const R=roster(i).filter(p=>!kept(p)&&!(p.age<=21&&p.h.length<2)&&!p.rk).sort((a,b)=>cutScore(a)-cutScore(b));let n=roster(i).length,o=[];for(const p of R){const over=n>to,bad=cutScore(p)<-.9&&n>58,exp=p.sal>market(war(p))*2.2&&p.yr<=0&&p.sal>6000&&war(p)<.8;if((over||bad||exp)&&n>56&&(p.yr<=0||p.sal<3000)){release(p);n--;o.push(p.i)}}return o}
// ---- 契約 ----
function ask(p){const w=Math.max(0,(p.wr??war(p))*.6+war(p)*.4),m=market(w),lo=lowLim(p.sal);let a=p.sal+(m-p.sal)*(m>p.sal?.42:p.age>=33?.4:.28);if(p.fr&&m>p.sal)a=p.sal+(m-p.sal)*.75;a=clamp(a,p.sal*lo,Math.max(p.sal*2.6,2400));return Math.max(MINSAL,Math.round(a/(a>=10000?500:a>=2000?100:10))*(a>=10000?500:a>=2000?100:10))}
const faOK=p=>!p.fr&&(p.fa||p.sv>=8);
const prefY=p=>p.age>=33?1:p.age>=30?3:p.age<=25?1:2;
// 満足度（1で合意）。理由も返すので、なぜ断られたかが分かる
function mood(p,sal,yr,by,A){const why=[];let q=sal/A;const f=prefY(p);if(yr!==f){if(p.age>=29&&yr>f){q+=.03*Math.min(3,yr-f);why.push('長い契約を喜んでいる')}else if(p.age>=29&&yr<f){q-=.05*(f-yr);why.push(`${f}年契約を希望`)}else if(yr>f){q-=.035*(yr-f);why.push('複数年なら年俸の上乗せを希望')}}
 const t=team(by);const k=G.rank?G.rank[TEAMS[by].lg].indexOf(by):3;if(p.fdec&&!p.fr){const h=homeL(p,by);if(h){q+=(h>1?.06:.035)+(p.fw==='home'?.07:0);why.push(h>1?`地元（${PREF[p.hm]}）の球団`:'地元に近い球団')}if(p.fw==='win'&&k<=2&&by!==p.ex){q+=.06;why.push('優勝を争える球団')}if(p.ex===by)q+=.07;else if(!h&&sal<p.sal*1.08&&p.fw!=='win'&&p.fw!=='play'){q-=.12;why.push('年俸が上がらないなら残りたい')}}if(p.t<0||p.fdec){q+=(2.5-k)*.012;why.push(k<=2?'上位の球団なので前向き':'下位の球団なので慎重')}
 if(p.o===by||p.ex===by||p.t===by){q+=.03;why.push('在籍した球団に愛着')}if(sal<A)why.unshift(`希望は年${yen(A)}`);return{q,why}}
const yen=v=>{v=Math.round(v);const o=Math.floor(v/10000),m=v%10000;return(o?o+'億':'')+(m||!o?m.toLocaleString()+'万':'')+'円'};
function sign(p,sal,yr,by,how){const was=p.t;p.t=by;p.sal=sal;p.yr=yr;p.fdec=0;if(was!==by){p.lv=2;p.mv.push(`${G.y}年 ${how||'契約'} ${TEAMS[by].n}`)}delete p.ak;delete p.nego;delete p.ex;delete p.cz}
const need2=i=>roster(i).filter(p=>p.yr<=0);
function faDeclare(p){p.fdec=1;p.ex=p.t;const i=p.t;p.t=-1;cleanOrd(i,p.i);p.mv.push(`${G.y0}年オフ FA宣言`)}
// FA宣言をしたい理由。なければ残留
function faWhy(p){const t=p.t,w=war(p),m=market(w),r=G.rank?G.rank[TEAMS[t].lg].indexOf(t):2,o=[];if(m>p.sal*1.35&&m-p.sal>2500)o.push(['sal',.27]);if(!homeL(p,t)&&G.T.some(x=>x.i!==t&&homeL(p,x.i)))o.push(['home',.13]);if(r>=4&&w>2)o.push(['win',.1]);if(w>.8&&roster(t).filter(x=>x.pos===p.pos&&war(x)>w).length>=(p.pos==='O'?3:'PQ'.includes(p.pos)?8:1))o.push(['play',.16]);return o}
const FWN={sal:'年俸の上積み',home:'地元の近く',win:'優勝を争える球団',play:'出場機会'};
function cpuRenew(i){const NS=new Set(need2(i));for(const p of need2(i).sort((a,b)=>war(b)-war(a))){const A=ask(p);if(p.fr&&!kept(p)&&(war(p)<1||A>market(war(p))*1.8)){release(p,'契約満了');continue}if(faOK(p)&&war(p)>1){const Y=faWhy(p),x=rnd();let s=.02,y=Y[0]?.[0];for(const[k,v]of Y){s+=v;if(x<s){y=k;break}}if(x<Math.min(.4,s)*(kept(p)?.4:1)){p.fw=y||'sal';faDeclare(p);continue}}if(!faOK(p)&&!p.fr&&A>market(Math.max(war(p),0))*3&&A>8000&&room(i)<0){release(p);continue}sign(p,A,p.fr?1:war(p)>4&&p.age>=27?1+ri(4):1,i)}
 // 予算を超えたら、割高な選手から放出
 let g=0;while(room(i)<0&&roster(i).length>54&&g++<14){const x=roster(i).filter(p=>p.sal>1200&&NS.has(p)&&!p.rk&&(p.fr||war(p)<1)).sort((a,b)=>(b.sal-market(war(b)))-(a.sal-market(war(a))))[0];if(!x)break;release(x,'自由契約')}if(room(i)<0)team(i).bud+=Math.ceil(-room(i))}
// FA市場：希望額と競合を見せ、一度の提示で決める
const faPool=()=>Object.values(G.P).filter(p=>p.t<0).sort((a,b)=>war(b)-war(a));
const faRank=p=>p.fdec?(p.sal>=12000?'A':p.sal>=5000?'B':'C'):'';
const faComp=(p,sal,by=G.me)=>({A:.8,B:.6}[faRank(p)]||0)*p.sal*(p.ex===by?0:1);
function faRivals(p){return G.T.filter(t=>!hu(t.i)&&!(p.cz&&(t.i===p.ex||t.cr))&&(t.i===G.me&&wished(p)||hash(p.i,t.i*31+G.y)<clamp(.06+war(p)*.075,.02,.5))&&room(t.i)>ask(p)*1.05&&roster(t.i).length<SLOT-1).map(t=>t.i)}
// ---- 現役ドラフト ----
const gdElig=i=>roster(i).filter(p=>!p.fr&&p.sal<5000&&!p.fdec&&!faOK(p)&&!p.rk&&p.age>=21&&p.yr<=1);
const gdPick=i=>gdElig(i).sort((a,b)=>{const c=p=>Math.max(war(p),0)+fut(p)*.5-Math.max(0,p.age-23)*.12;return c(a)-c(b)}).filter((p,k,a)=>k>=a.length*.35).slice(0,2);
function gdStart(mine){const L={};for(const t of G.T){const a=t.i===G.me?mine.map(i=>G.P[i]):gdPick(t.i);L[t.i]=a.map(p=>p.i)}G.gd={L,out:[]}}
function gdRun(want){// 人気の高い球団から指名。必ず1人ずつ出入りする
 const g=G.gd,val=(i,p)=>fut(p)*1+(NEED[p.pos]-roster(i).filter(x=>x.pos===p.pos).length)*.12+hash(p.i,i)*.7;const pop={};for(const t of G.T)pop[t.i]=0;for(const t of G.T){const b=Object.entries(g.L).filter(([k])=>+k!==t.i).flatMap(([k,a])=>a.map(id=>[+k,G.P[id]])).sort((a,b)=>val(t.i,b[1])-val(t.i,a[1]))[0];if(b)pop[b[0]]++}
 if(want)pop[G.P[want].t]+=0;const ord=G.T.map(t=>t.i).filter(i=>g.L[i].length).sort((a,b)=>pop[b]-pop[a]||rnd()-.5),gave=new Set(),got=new Set();let cur=ord[0];const src=Object.fromEntries(Object.entries(g.L).flatMap(([k,a])=>a.map(id=>[id,+k])));
 while(cur!=null){const rest=ord.filter(i=>!got.has(i)&&i!==cur);const av=Object.entries(g.L).flatMap(([k,a])=>gave.has(+k)||+k===cur?[]:a);// 最後の1球団が自分の選手しか残らないのを防ぐ
  let c=av.filter(id=>{const o=src[id];const r2=rest;if(r2.length===1&&!gave.has(r2[0])&&o!==r2[0])return false;return true});if(!c.length)c=av;if(!c.length)break;const p=cur===G.me&&want&&c.includes(want)?want:c.sort((a,b)=>val(cur,G.P[b])-val(cur,G.P[a]))[0];const o=src[p];gave.add(o);got.add(cur);g.out.push([p,o,cur]);const nx=!got.has(o)?o:ord.find(i=>!got.has(i));cur=nx}
 for(const[p,o,n]of g.out){const q=G.P[p];cleanOrd(o,p);q.t=n;q.lv=2;q.mv.push(`${G.y0}年オフ 現役ドラフト ${TEAMS[o].n}→${TEAMS[n].n}`)}return g.out}
// ---- トレード ----
const canTrade=()=>G.ph==='off'||(G.ph==='camp')||(G.ph==='season'&&G.day<=G.ms.dead);
// ---- 新外国人 ----
// OV行: 名前,日本語名,リーグ,球団,年齢,守備,打,投,副,能力…,三振,成績,長打割合
// 海外の球団の間の移籍。保存はせず、番号と年から毎回同じ結果を出す
const LGT={};const lgT=l=>LGT[l]??=[...new Set((OV||[]).filter(o=>o[2]===l&&o[3]&&!/→/.test(o[3])).map(o=>o[3]))];
function mvLg(id,c,lv,age,y){const h=k=>hash(id*5+k,y*19+11),x=h(1),u=h(2),go=c.lg==='MLB'?(lv<49?(x<.38?(u<.6?'3A':u<.88?'KBO':'MEX'):''):x<.12?'MLB':''):c.lg==='3A'?(lv>=53?(x<.45?'MLB':''):age>=30&&x<.24?(u<.45?'KBO':u<.9?'MEX':'3A'):x<.1?'3A':''):c.lg==='KBO'?(lv>=56?(x<.14?'MLB':''):lv<44&&x<.18?(u<.5?'MEX':'3A'):x<.07?'KBO':''):(lv>=48?(x<.3?(u<.55?'3A':'KBO'):''):x<.1?'MEX':'');if(!go)return;const L=lgT(go).filter(t=>t!==c.tm);if(!L.length)return;c.fr=[y,c.lg,c.tm];c.lg=go;c.tm=L[Math.floor(h(3)*L.length)%L.length]}
const mvSt=(c,y0)=>c.fr?`<br>${y0+c.fr[0]}年 ${c.fr[1]==='MEX'?'メキシカンリーグ':c.fr[1]} ${c.fr[2]}から移籍`:'';
const LVA=(pit,r)=>pit?(r[0]+r[1]+r[2]+r[3])/4:(r[0]+r[1]+r[2]+r[5])/4;
function ovP(ix,dy=G.y-2027){const o=OV[ix],age=o[4]+dy;const pit=o[5]==='P'||o[5]==='Q';let r=(pit?o.slice(9,14):o.slice(9,15)).slice();const ml={lg:o[2],tm:o[3]};for(let y=1;y<=dy;y++){const a=o[4]+y,g=a<=25?2:a<=28?.9:a<=31?-.2:a<=34?-1.4:-2.8;r=r.map((v,k)=>clamp(v+g+(hash(ix*7+k,y)-.5)*6,1,130));mvLg(ix,ml,LVA(pit,r),a,y)}
 const T=o[21],tr=T&&T[0].map((v,k)=>clamp(Math.round(v-(dy>0?1.5*dy+dy*dy*.4:0)+(hash(ix*7+k,dy+90)-.5)*4*Math.min(1,dy)),1,130));return mkOP({ix,tws:T&&{r:tr,vb:T[1],xb:T[2]},vb:o[18]||'',xb:o[19]||'',n:o[1]||o[20]||o[0],en:o[0],lg:ml.lg,tm:ml.tm,age,pos:o[5],bt:o[6],th:o[7],sec:o[8],r:r.map(Math.round),k:pit?20:o[15],gp:pit?23:o[17],st:(dy?'2026年 ':'')+o[16]+(T?'<br>'+T[3]:'')+mvSt(ml,2027),jp:!!(o[1]&&/[一-龠]/.test(o[1]))})}
const knF=en=>{const a=en.split(' '),k=FN.indexOf(a.at(-1));return k<0?en:(a.length>1?a[0][0]+'.':'')+FNK[k]};
const mkTw=(p,z,sd)=>{p.tw={pos:'P',r:z.r,ab:z.ab||null,br:z.br||'',vo:z.vo||0,lg:z.lg||[],h:z.h||[],tr:0};const v=pitch(p);if(!p.tw.br){v.vb=z.vb;mkPit(v,sd);delete p.vb}mkAb(v,z.xb,sd,1);return p};
const mkOP=p=>{const sd=+String(p.ix).replace('x','9');if(p.tws){mkTw(p,p.tws,sd);delete p.tws}if(isP(p))p=mkPit({fr:1,...p},sd);mkAb(p,p.xb,sd,p.st!=='架空の選手');p.pp=popOV(p);return p};
const ovGone=ix=>String(ix)[0]==='m'?!(G.abroad||[]).some(a=>'m'+a.p.i===ix):G.ovT[ix]!=null;
let ovC=null,ovK='';
function ovList(){const k=G.y+'|'+Object.keys(G.ovT).length+'|'+(G.ovx||[]).length+'|'+(G.abroad||[]).length;if(ovK===k)return ovC;ovK=k;const a=[];for(let i=0;i<OV.length;i++){if(ovGone(i))continue;const p=ovP(i);if(p.age>40||(p.age>36&&hash(i,G.y)<.4))continue;p.v=ovr(p);const d=ovDeal(p);p.ask=d.ask;p.int=d.int;a.push(p)}
 (G.ovx||[]).forEach((p,j)=>{if(!p||ovGone('x'+j))return;const age=p.age+G.y-p.y;if(age>36)return;const ml={lg:p.lg,tm:p.tm||''},pit=p.pos==='P'||p.pos==='Q';let r=p.r;for(let y=1;y<=G.y-p.y;y++){const a=p.age+y,g=a<=25?2:a<=28?.9:a<=31?-.2:a<=34?-1.4:-2.8;r=r.map((v,k)=>clamp(v+g+(hash(j*7+k+90001,y)-.5)*6,1,130));mvLg(j+90001,ml,LVA(pit,r),a,y)}const q=mkOP({...p,r:r.map(Math.round),lg:ml.lg,tm:ml.tm,n:p.dad?p.n:knF(p.en||p.n),ix:'x'+j,age,st:'架空の選手'+mvSt(ml,p.y)});q.v=ovr(q);const d=ovDeal(q);q.ask=d.ask;q.int=d.int;a.push(q)});abFix();for(const x of G.abroad||[])a.push(abP(x));return ovC=a}
// 関心度：メジャーの主力は、よほどの大金でないと来ない。実績のわりに出番の少ない選手ほど前向き
function ovDeal(p){const w=war(p),m=market(Math.max(w,0));const fl={MLB:12000,'3A':6500,KBO:8000,MEX:2600}[p.lg]||6000;let int=p.lg==='MLB'?(w>3.2?0:w>1.8?1:2):p.lg==='3A'?(p.age<=24&&w>1.5?1:3):3;if(p.jp)int=w>5?0:p.age>=34?2:1;const mult=[3,2.2,1.35,1][int]*(p.lg==='MLB'?1.35:1);return{int,ask:Math.round(Math.max(fl,m*.85+fl*.45)*mult/500)*500}}
const INT=['大金なら考える','条件しだい','前向き','とても前向き'];
const ovClosed=p=>{const n=G.neg?.['o'+p.ix];return!!(n&&n.y===G.y&&n.end)};
function ovSign(p,sal,yr,by){if(p.ml)return abSign(p,sal,yr,by);// 日本野球への適応で、見込みから上下する
 const ad=rn()*5-1.5;const q=mkP({n:p.n,en:p.en,age:p.age,bt:p.bt,th:p.th,pos:p.pos,sec:p.sec||'',r:p.r.map((v,k)=>clamp(Math.round(v+ad+rn()*3),1,130)),k:p.k,gp:p.gp,br:p.br,vo:p.vo,ab:(p.ab||[]).slice(),sal,yr,fr:p.jp?0:1,sv:p.jp?9:0,t:by,pt:0,pp:p.pp,pp0:p.pp,...(p.dad?{dad:p.dad}:{}),...(String(p.ix)[0]==='x'?{fk:1}:{}),...(p.tw?{tw:{...p.tw,r:p.tw.r.map(v=>clamp(Math.round(v+ad+rn()*3),1,130)),ab:p.tw.ab.slice(),lg:[],h:[]}}:{})});q.mv=[`${p.lg==='MEX'?'メキシカンリーグ':p.lg} ${p.tm||''}`.trim(),`${G.y}年 新加入 ${TEAMS[by].n}`];G.ovT[p.ix]=1;if(by===G.me)news(`${p.jp?'':'新外国人の'}${p.n}と合意（${yen(sal)}×${yr}年）`,'big');return q}
function cpuForeign(i,max=6){let n=roster(i).filter(p=>p.fr).length,k=0;const xr=Math.max(1,team(i).base/b0(team(i))),xi=xr>=1.9&&rnd()<.15?0:xr>=1.25?1:2,L=ovList().filter(p=>p.int>=xi&&!p.jp&&!p.nwm&&p.v>=48);while(n<max&&k++<5&&roster(i).length<SLOT-1){const rm=room(i)-Math.max(0,60-roster(i).length)*700;const c=L.filter(p=>!ovGone(p.ix)&&p.ask<=rm*.8&&p.ask<=35000*xr**2.5).map(p=>[p,p.v-p.ask/3300/xr**1.6+rnd()*7-(roster(i).filter(x=>x.pos===p.pos&&x.fr).length)*4+(i===G.me&&G.mode==='mgr'&&G.wish?.pos.includes(p.pos)?10:0)]).sort((a,b)=>b[1]-a[1])[0];if(!c)break;ovSign(c[0],c[0].ask,rnd()<.2?2:1,i);n++}}
function cpuFill(i){const F=faPool().filter(p=>p.age<=35);while(roster(i).length<60){const c=roster(i).reduce((m,p)=>(m[p.pos]=(m[p.pos]||0)+1,m),{});let q=F.filter(p=>p.t<0&&p.sal*lowLim(p.sal)<=room(i)).sort((a,b)=>(fut(b)+(NEED[b.pos]-(c[b.pos]||0))*.3)-(fut(a)+(NEED[a.pos]-(c[a.pos]||0))*.3))[0];if(!q){const u=[...PORD].sort((a,b)=>(c[a]||0)/NEED[a]-(c[b]||0)/NEED[b])[0];q=mkFill(u)}sign(q,Math.max(MINSAL,Math.min(ask(q),market(Math.max(0,war(q))))),1,i,'入団')}}
function mkFill(u){const pit=u==='P'||u==='Q';const r=(pit?[34,30,38,34,u==='P'?58:22]:[22,20,35,45,50,46]).map(v=>Math.round(clamp(v+rn()*6,3,90)));const p=mkP({n:jname(),age:20+ri(5),pos:u,r,k:24,pt:rn(),bt:rnd()<.4?'L':'R'});p.mv=[`${G.y}年 育成選手から支配下へ`];return p}
function cpuMid(){for(const t of G.T){if(hu(t.i))continue;if(rnd()<.09&&roster(t.i).filter(p=>p.fr&&p.inj<20).length<5){const b=new Set(roster(t.i).map(p=>p.i));cpuForeign(t.i,6);for(const p of roster(t.i))if(!b.has(p.i)&&!(t.i===G.me&&G.news.some(x=>x[2].includes(p.n))))news(`${TEAMS[t.i].n}が新外国人の${p.n}を獲得`,'',{s:t.i===G.me?70:50,t:'移籍',i:[p.i]})}}}
// ---- 親会社と、球団の予算の土台 ----
// t.b0=もとの規模（経営の費用、借金の上限、資金の目安はこれで決まる）、t.base=選手に使える額の土台。差は親会社が出す
// G.mx=12球団の使えるお金の倍率（始める時と設定で選ぶ）。難易度のほかの効き目には関係しない
// t.own={k,inc:ふえた額,y:決まった年,end:支援が終わる年}、t.oi=乗り換えでふえた額の合計、t.oy=前に話が動いた年、G.owf=いま来ている話
const MXL=[[1,'現実に近い'],[1.5,'多め'],[2,'とても多い']],b0=t=>t.b0??t.base;
const OWT=[{k:'trade',n:'総合商社',m:1,w:0,d:'業績の波がなく、毎年の額が安定します'},
 {k:'it',n:'大手IT企業',m:1.35,g:1,d:'額は大きいですが、毎年の目標が1つ上がります'},
 {k:'fund',n:'投資ファンド',m:1.65,yr:5,d:'額は最高ですが、5年で手を引き、ふえた分はなくなります'},
 {k:'local',n:'地元企業の連合',m:.72,fn:.35,d:'額は控えめですが、ファンがふえやすくなります'},
 {k:'ent',n:'エンタメ企業',m:1.15,w:2.2,d:'業績の波が大きく、好調な年ほどお金がふえます'},
 {k:'land',n:'不動産グループ',m:.88,cut:.8,d:'球場や設備の工事費が、いつも2割引になります'},
 {k:'food',n:'食品グループ',m:.85,pre:.15,d:'球団の資金に、まとまった一時金が入ります'}];
const ownT=t=>OWT.find(o=>o.k===t.own?.k),ecoW=t=>ownT(t)?.w??1;
// 親会社の支援：乗り換えでふえた分の25%は決まって入り、残りは年俸がもとの規模を超えた分だけ出る
function supY(t){const x=Math.max(0,t.base-b0(t));if(!x)return 0;const a=Math.min(x,(t.oi||0)*.25);return a+clamp(payroll(t.i)+stf(t)-b0(t),0,x-a)}
function ownQ(t){const H=G.hist.slice(-3),l=TEAMS[t.i].lg,r=H.length?H.reduce((a,h)=>a+h.rank[l].indexOf(t.i)+1,0)/H.length:3.5,ch=H.filter(h=>h.champ===t.i).length;return clamp(1+(3.5-r)*.13+(t.fans-50)*.004+ch*.08+(t.i===G.me?(G.trust-50)*.002:0),.55,1.6)}
const ownV=(t,o,q=ownQ(t))=>{const av=G.T.reduce((a,x)=>a+b0(x),0)/12,mx=G.mx||1;return Math.round((b0(t)+av)*.14*o.m*q*clamp((1700000*mx-t.base)/(1100000*mx),.1,1)/1000)*1000};
function ownSet(t,o,v){t.base+=v;t.bud+=v;t.oi=(t.oi||0)+v;t.own={k:o.k,inc:v,y:G.y,...(o.yr?{end:G.y+o.yr}:{})};t.oy=G.y;t.eco=clamp(.4+rn()*.4,0,1.5);const my=t.i===G.me;news(`${TEAMS[t.i].n}の親会社が${o.n}に変わりました`,'big',{s:my?90:72,t:'球団',f:1,d:{t:my?'選手に使えるお金がふえた。':'来季から補強に使えるお金がふえる。'}});
 if(my){if(G.mode==='mgr')G.ro=50;else if(o.pre)money('par',Math.round(b0(t)*o.pre/100)*100);G.trust=Math.round((G.trust+50)/2);G.goal=mkGoal()}}
// 年度替わり：期限の来た支援を終え、数年に1回、乗り換えの話が来る
function ownYear(){delete G.owf;crPick();for(const t of G.T){const my=t.i===G.me;if(t.rb&&!hu(t.i))rbUp(t);if(t.cr)continue;t.oy??=my?2027:2026-ri(6);let end=0;if(t.own?.end<=G.y){const v=t.own.inc;t.base-=v;t.bud=Math.max(t.bud-v,Math.round(t.base*.8));t.oi-=v;end=1;t.own=null;news(`投資ファンドが${TEAMS[t.i].n}から手を引きました`,'big',{s:my?88:60,t:'球団',f:1,d:{t:'ふえていた分の支援が終わった。'}})}
 const n=G.y-t.oy;if(!my){if(t.base<1200000*(G.mx||1)&&(end||n>=5&&rnd()<.04)){const o=pick(OWT.filter(o=>!o.yr&&o.k!==t.own?.k));ownSet(t,o,ownV(t,o))}continue}
 if(!(end||n>=5||n>=3&&rnd()<.35+(n-3)*.25+(ownQ(t)-1)*.3))continue;const q=ownQ(t),L=shuf(OWT.filter(o=>o.k!==t.own?.k&&!(end&&o.yr))).slice(0,q>1.15||end?3:2);
 if(G.mode==='mgr')ownSet(t,L[0],ownV(t,L[0],q));else{G.owf=L.map(o=>({k:o.k,v:Math.round(ownV(t,o,q)*(1+rn()*.06)/1000)*1000})).sort((a,b)=>b.v-a.v);t.oy=G.y-2}}}
function ownAns(k){const f=G.owf?.find(x=>x.k===k),t=team(G.me);if(!G.owf)return false;if(f)ownSet(t,OWT.find(o=>o.k===k),f.v);delete G.owf;return true}
// ---- 破産からの再建と、ほかの球団の経営難 ----
// t.rb={cut:へった額,left:まだ戻っていない額}。自分の球団は黒字の決算ごと、ほかの球団は毎年、4分の1ずつ t.base に戻る
// t.cr={y,cut,L:放出する選手}：ほかの球団の経営難。オフの最初に起き、補強が終わると新しい親会社の下で再出発する。G.cry=最後に起きた年、t.crl=その球団で起きた年
const rbUp=t=>{const g=Math.min(t.rb.left,Math.ceil(t.rb.cut/400)*100);t.base+=g;t.rb.left-=g;const l=t.rb.left;if(l<=0)delete t.rb;return[g,l]};
const newOwn=(t,k)=>{t.own={k,inc:0,y:G.y};t.oi=0;t.oy=G.y;t.eco=.3};
// 再建が終わるまで、親会社が毎年足してくれる運営のお金（自分の球団だけ）
const rbY=t=>t.rb&&hu(t.i)?b0(t)*.1:0;
// 救済に名乗り出た会社。v=選手に使える額の土台、f=再出発の資金
function rescOf(){if(!G.over)return[];const t=team(G.me),b=b0(t),B=t.own?.end?t.base-t.own.inc:t.base;return G.over.of??=shuf(OWT.filter(o=>!o.yr&&o.k!==t.own?.k)).slice(0,3).map(o=>({k:o.k,v:Math.round(Math.max(Math.min(B,b*.7),B*(1-clamp(.36-.1*o.m+rn()*.015,.2,.32)))/1000)*1000,f:Math.round(b*(.06+diff().fund*.4+(o.pre||0))/1000)*1000})).sort((a,b)=>b.v-a.v)}
function resc(k){const f=rescOf().find(x=>x.k===k);if(!f)return false;const t=team(G.me),z=pol(),x=G.fs.at(-1),o=OWT.find(o=>o.k===k),B=t.own?.end?t.base-t.own.inc:t.base;
 x.res={k,loan:Math.round(z.loan),fund:f.f,b:B,v:f.v};z.loan=0;z.em=0;t.fund=f.f;t.fund0=f.f;t.loan0=0;t.base=f.v;t.bud=f.v;t.carry=0;{const c=B-f.v+(t.rb?.left||0);t.rb={cut:c,left:c}}if(t.rb.left<=0)delete t.rb;newOwn(t,k);t.fans=Math.max(t.fans-5,40);G.trust=40;t.fin=newFin();G.mf=null;finBase();G.q9={a:G.mf[0],fin:{}};delete G.over;G.ph='off';
 news(`${TEAMS[G.me].n}は${o.n}に救済され、再建が始まりました`,'big',{s:92,t:'球団',f:1});yearEnd();const bn=-(t.fin.bon||0);if(bn>0)money('par',bn);t.bud=Math.max(t.bud,Math.round((t.spent+payroll(G.me)*.78+coachPay(t))/100)*100);G.goal=Math.min(4,G.goal+1);offNews();genOv();return true}
const crOn=(i,p)=>!!G.T[i].cr?.L.includes(p.i)&&p.t===i,crT=()=>G.T.filter(t=>t.cr&&!hu(t.i));
// 成績と人気が長く低迷した球団で、たまに起きる
function crPick(){if(G.hist.length<3||G.cry!=null&&G.y-G.cry<4)return;const H=G.hist.slice(-4),C=[];for(const t of G.T){if(t.i===G.me||t.rb||t.own?.y>G.y-4||t.crl!=null&&G.y-t.crl<9)continue;const l=TEAMS[t.i].lg,r=H.reduce((a,h)=>a+h.rank[l].indexOf(t.i)+1,0)/H.length,q=(r-3.8)*.13+(44-t.fans)*.004;if(r>=4&&q>0)C.push([t,q])}
 C.sort((a,b)=>b[1]-a[1]);for(const[t,q]of C.slice(0,3))if(rnd()<Math.min(.3,q)){crGo(t);break}}
function crGo(t){const i=t.i,nb=Math.round(Math.max(Math.min(t.base,b0(t)*.6),t.base*.75)/100)*100,cut=t.base-nb;t.base=nb;t.bud=Math.min(t.bud,nb);t.carry=0;G.cry=t.crl=G.y;let pay=payroll(i);const L=[];for(const p of roster(i).filter(p=>!p.rk&&p.sal>=5000&&war(p)>1).sort((a,b)=>b.sal-a.sal)){if(L.length>=5||L.length>=3&&pay<=t.bud*.85)break;L.push(p);pay-=p.sal}t.cr={y:G.y,cut,L:L.map(p=>p.i)};
 news(`${TEAMS[i].n}が経営難に。年俸の高い主力を放出へ`,'big',{s:88,t:'球団',i:L.map(p=>p.i),d:{t:`成績と人気の低迷で、親会社が支えきれなくなった。${L.length?L.map(p=>p.n).join('、')+'が放出の候補。':''}`}})}
// 放出する選手の半分ほどは、若手と交換でほかの球団へ
function crSell(){for(const t of crT())for(const id of t.cr.L){const p=G.P[id];if(!p||p.t!==t.i||rnd()<.45)continue;let b=null,bv=.5;for(const u of G.T){if(hu(u.i)||u.i===t.i||u.cr||room(u.i)<p.sal*1.05)continue;const s=stance(u.i),v=tv(u.i,p,s,[]);for(const y of roster(u.i)){if(y.rk||y.fr||y.age>25||y.sal>4000||kept(y))continue;const f=fut(y);if(f>bv&&v>=tv(u.i,y,s,[])*1.25){bv=f;b=[u.i,y.i]}}}if(b)mvTrade(t.i,b[0],[id],[b[1]],'経営難のため')}}
// 残った選手はFA市場へ
function crOut(){for(const t of crT()){const L=t.cr.L.map(i=>G.P[i]).filter(p=>p&&p.t===t.i);for(const p of L){release(p,'経営難で自由契約');p.cz=1}if(L.length)news(`経営難の${TEAMS[t.i].n}が${L.map(p=>p.n).join('、')}を自由契約に`,'',{s:76,t:'移籍',i:L.map(p=>p.i)})}}
// 行き先が決まらなければ、安い年俸で元の球団に戻る
function crBack(){for(const t of G.T)for(const id of t.cr?.L||[]){const p=G.P[id];if(!p||!p.cz)continue;if(p.t<0&&roster(t.i).length<SLOT){const s=Math.max(MINSAL,Math.round(Math.min(p.ak||ask(p),p.sal)*.8/10)*10);if(s>room(t.i))t.bud+=Math.ceil(s-room(t.i));sign(p,s,1,t.i,'再契約')}delete p.cz}}
function crNew(){for(const t of G.T)if(t.cr){const o=pick(OWT.filter(o=>!o.yr&&o.k!==t.own?.k));newOwn(t,o.k);t.rb={cut:t.cr.cut,left:t.cr.cut};if(t.rb.cut<=0)delete t.rb;t.fans=clamp(t.fans+5,5,99);delete t.cr;news(`${TEAMS[t.i].n}を${o.n}が買い取り、再出発`,'big',{s:82,t:'球団',f:1,d:{t:'選手に使えるお金をへらして立て直す。'}})}}
// 使えるお金の倍率を、途中で変える
function setMx(x){const o=G.mx||1;if(x===o||!MXL.some(m=>m[0]===x))return false;for(const t of G.T){const v=Math.round(b0(t)*(x-o)/100)*100;t.base+=v;t.bud=Math.max(Math.round(t.base*.6),t.bud+v)}G.mx=x;return true}
// ---- 広告枠のスポンサー ---- 開幕と7月1日（第1四半期の決算の後）に商談が来る。ほかの月の初めは、枠が空いていれば1社だけ来る。枠は人気でふえる
// pol().sb={L:契約中, O:申し込み, R:終わった契約の結果, till:申し込みの期限, go:営業を使った, y0:この年は基本の広告料をへらさない, ev:監督モードの催し}
// 契約 {k,n,v:月額,y,e:終わる年と日,ln:期間,sz:使う枠,b:[条件,目標,額,説明],s:始めた時の数字,fn,pre}
const SBT=[{k:'build',n:'建設会社',v:1,ln:1},{k:'ice',n:'アイスのメーカー',v:1.02,ln:0},{k:'sec',n:'警備会社',v:.9,ln:2},{k:'rail',n:'鉄道会社',v:.84,ln:1,b:['att',.4]},{k:'eng',n:'栄養ドリンクの会社',v:.8,ln:0,b:['win',.55]},{k:'burg',n:'ハンバーガーチェーン',v:.8,ln:0,b:['hr',.55]},{k:'med',n:'製薬会社',v:.82,ln:1,b:['era',.45]},{k:'wat',n:'時計メーカー',v:.72,ln:1,b:['rk',.7]},{k:'toy',n:'おもちゃメーカー',v:.8,ln:1,fn:.2},{k:'trip',n:'旅行会社',v:.66,ln:1,pre:.36},{k:'elec',n:'大手家電メーカー',v:2.3,ln:1,sz:2},{k:'disc',n:'激安量販店',v:1.3,ln:0,fn:-.3}];
const SBG={v:['elec','disc','build','ice'],b:['rail','eng','burg','med','wat'],s:['sec','toy','trip']},SBM=5,sbTh=t=>{const o=clamp((fanC(t,50)-185)/20,-4,12);return[-99,44,54,62,72].map(x=>x-o)};
const sb=()=>pol().sb??={L:[],O:[],R:[],y0:0},sbN=(f,t=team(G.me))=>sbTh(t).filter(x=>(f??t.fans)>=x).length,sbTo=()=>{const t=team(G.me),x=sbTh(t).find(x=>x>t.fans);return x==null?0:Math.ceil(x)},sbUse=()=>sb().L.reduce((a,c)=>a+c.sz,0),sbFree=()=>Math.max(0,sbN()-sbUse());
const sbSn=t=>clubOf(t)[6]*1e4*(t.spm||1)*(1+.05*(t.eco||0)),sbM=()=>G.last/30.4,sbU=()=>{const t=team(G.me);return sbSn(t)*.05/sbM()*(1+SPK*gE(pol()))*clamp(1+(t.fans-50)/110,.6,1.5)};
// 始めの人気で埋まる枠の分だけ、基本の広告料からへらす（ふつうに契約すれば前と同じ、人気が上がった分は上乗せ）
const sbCut=t=>['season','post'].includes(G.ph)&&G.y>(sb().y0||0)?sbSn(t)*.05*sbN(50,t)*.85:0;
const sbWin=()=>[0,dayOf(7,1)],sbNext=()=>sbWin().find(d=>d>G.day)??G.last+1,sbEnd=o=>o.ln===0?sbNext():G.last+1,sbMo=o=>(sbEnd(o)-G.day)/30.4;
const sbSt=()=>{const t=team(G.me);return{y:G.y,d:G.day,w:t.w,l:t.l,hr:t.hr||0,er:(t.er||[0,0]).slice(),att:(t.att||[0,0]).slice()}};
function sbMk(k){const s=SBT.find(x=>x.k===k),t=team(G.me),u=sbU()*(1+rn()*.08),v=Math.max(10,Math.round(u*s.v/10)*10),o={k,n:s.n,v,ln:s.ln,sz:s.sz||1,fn:s.fn||0,pre:s.pre?Math.round(u*s.pre*sbMo(s)/50)*50:0,q:rnd()*.2-.1,up:0};
 if(s.b){const c=s.b[0],g=t.w+t.l+t.d,x=Math.round(u*s.b[1]*sbMo(s)/50)*50,gs=Math.max(1,(sbEnd(s)-G.day)/(G.last+1)*143);let n=0,d='';if(c==='att'){const a=t.att?.[1]?t.att[0]/t.att[1]:crowd(t);n=clamp(Math.round(a/capOf(t)*100)+1,50,96);d=`平均の入場率${n}%以上`}if(c==='win')d='期間中に勝ち越し';if(c==='hr'){n=Math.max(5,Math.round((g>15?t.hr/g*.5+.42:.85)*gs*1.03));d=`期間中に本塁打${n}本`}if(c==='era'){n=Math.round(clamp(g>15&&t.er?.[1]?t.er[0]*27/t.er[1]*.5+1.65:3.3,2.6,3.9)*10)/10;d=`期間中の防御率${n.toFixed(1)}0以下`}if(c==='rk'){n=3;d='シーズン終了時に3位以内'}o.b=[c,n,x,d]}return o}
function sbOpen(){const s=sb();s.O=[];s.go=0;s.nw=1;s.till=Math.min(G.day+30,G.last);const P=shuf(SBT.filter(x=>!s.L.some(c=>c.k===x.k)).map(x=>x.k)),n=clamp(sbFree()+1+(rnd()<.5?1:0),2,5);s.O=P.slice(0,n).map(sbMk).sort((a,b)=>b.v-a.v);if(G.mode==='mgr'){sbAuto();return s.ev?1:0}return 1}
// 商談の間だけ、前からの契約を1か月分の違約金でやめて、枠を空けられる
const sbCut1=c=>Math.round(c.v/10)*10,sbOld=c=>c.s.d<G.day||c.s.y<G.y;
function sbDrop(k){const s=sb(),c=s.L.find(c=>c.k===k);if(!c||!sbCan()||!sbOld(c))return false;s.L=s.L.filter(x=>x!==c);money('spon',-sbCut1(c));news(`${c.n}との契約を終えました（違約金${yen(sbCut1(c))}）`);return true}
function sbOne(){const s=sb(),d=dateOf();if(d.getDate()!==1||G.day<20||G.day>G.last-20||s.O.length||!sbFree())return 0;const k=shuf(SBT.filter(x=>!s.L.some(c=>c.k===x.k)&&(x.sz||1)<=sbFree()).map(x=>x.k))[0];if(!k)return 0;s.R=[];s.nw=1;s.go=1;s.till=Math.min(G.day+29,G.last);s.O=[sbMk(k)];if(G.mode==='mgr'){sbAuto();return s.ev?1:0}return 1}
const sbO=k=>sb().O.find(o=>o.k===k),sbCan=()=>G.ph==='season'&&G.mode!=='mgr'&&G.day<=(sb().till??-1)&&(sb().O.length>0||!sb().go);
function sbSign(k){const s=sb(),o=sbO(k);if(!o||G.ph!=='season'||sbFree()<o.sz)return false;const{q,up,...c}=o;s.O=s.O.filter(x=>x!==o);s.L.push({...c,y:G.y+(o.ln===2?1:0),e:o.ln===0?sbNext():999,s:sbSt()});if(o.pre)money('spon',o.pre);news(`${o.n}と広告の契約を結びました（月${yen(o.v)}）`);return true}
// 上乗せの交渉：断られると、その会社との話は終わる
const sbOdds=o=>{const t=team(G.me),w=t.w+t.l>=15?pct(t)-.5:0;return Math.round(clamp(.64+.06*dpE(pol())+o.q+(t.fans-50)/130+w*.8-o.up*.24,.08,.92)*20)/20};
function sbAsk(k){const s=sb(),o=sbO(k);if(!o||o.up>2)return null;const ok=rnd()<sbOdds(o);if(ok){o.up++;o.v=Math.round(o.v*1.18/10)*10;if(o.b)o.b[2]=Math.round(o.b[2]*1.18/50)*50;if(o.pre)o.pre=Math.round(o.pre*1.18/50)*50}else s.O=s.O.filter(x=>x!==o);return{ok,n:o.n,v:o.v}}
// 営業：ねらいを決めて、1回の商談で1度だけ新しい会社を探す
function sbGo(w){const s=sb();if(s.go||!SBG[w]||!sbCan())return null;s.go=1;const P=shuf(SBG[w].filter(k=>![...s.L,...s.O].some(c=>c.k===k)&&(k!=='elec'||sbFree()>1))).slice(0,2).map(sbMk);s.O.push(...P);return P.map(o=>o.n)}
const sbVal=o=>(o.v*sbMo(o)+(o.pre||0)+(o.b?o.b[2]*.45:0)+(o.fn||0)*sbU()*4)/sbMo(o)/o.sz;
function sbAuto(){const s=sb();let n=0;for(;;){const o=s.O.filter(o=>o.sz<=sbFree()).sort((a,b)=>sbVal(b)-sbVal(a))[0];if(!o)break;sbSign(o.k);n++}if(G.mode==='mgr'){s.O=[];if(n&&G.day>0){const P=roster(G.me).filter(p=>p.lv===1&&healthy(p)).sort((a,b)=>b.pp-a.pp).slice(0,3);if(P.length)s.ev={n:s.L.at(-1).n,ids:P.map(p=>p.i)}}}return n}
// いまの進み具合 [文, 届いているか]
function sbP(c){const t=team(G.me),s=c.s,[k,n]=c.b||[];if(!k||!s)return null;if(k==='win'){const w=t.w-s.w,l=t.l-s.l;return[`${w}勝${l}敗`,w>l]}if(k==='hr'){const h=(t.hr||0)-s.hr;return[`${h}本`,h>=n]}if(k==='era'){const e=t.er[0]-s.er[0],o=t.er[1]-s.er[1],r=o>0?e*27/o:0;return[o>0?`防御率${r.toFixed(2)}`:'まだ記録なし',o>0&&r<=n]}if(k==='att'){const a=t.att||[0,0],g=a[1]-s.att[1],r=g>0?(a[0]-s.att[0])/g/capOf(t)*100:0;return[g>0?`入場率${Math.round(r)}%`:'まだ記録なし',Math.round(r)>=n]}const r=table(TEAMS[G.me].lg).indexOf(t)+1;return[`${r}位`,r<=n]}
// 1日ごと：終わった契約の上乗せを払い、商談の日なら申し込みを集める
function sbTick(){const s=sb(),E_=s.L.filter(c=>G.y>c.y||G.y===c.y&&G.day>=Math.min(c.e,G.last+1)),w=G.day>0&&sbWin().includes(G.day);if(w||E_.length)s.R=[];for(const c of E_){const p=sbP(c);if(p?.[1]){money('spon',c.b[2]);news(`${c.n}から「${c.b[3]}」の上乗せ ${yen(c.b[2])}`,'big')}s.R.push({n:c.n,d:c.b?.[3]||'',v:p?.[1]?c.b[2]:0})}s.L=s.L.filter(c=>!E_.includes(c));if(s.O.length&&G.day>s.till)s.O=[];return w?sbOpen():sbOne()}
const sbDay=()=>{for(const c of sb().L)money('spon',c.v/30.4)},sbLeft=()=>G.ph!=='season'?0:sb().L.reduce((a,c)=>a+c.v/30.4*Math.max(0,(c.y>G.y?G.last+1:Math.min(c.e,G.last+1))-G.day),0);
// 監督モード：新しいスポンサーの催しに出す選手を決める
function sbEv(id){const e=sb().ev;if(!e)return null;delete sb().ev;const p=G.P[id];if(!p){rgA('own',-3);return{v:-3}}p.pp=Math.min(99,p.pp+3);p.cd=clamp(p.cd-1,-2,2);rgA('own',4);return{v:4,p:p.i}}
// ---- 難易度と球団の資金（GMとしての経営） ----
const DIFF=[{n:'やさしい',mx:1.5,fund:.6,inc:1.03,rounds:6,prem:.5,tq:.95,d:'収入が多く、交渉相手もねばり強く付き合ってくれます'},{n:'ふつう',mx:1,fund:.35,inc:.975,rounds:5,prem:1,tq:1,d:'下位が続くと資金が苦しくなります'},{n:'むずかしい',mx:1,fund:.18,inc:.945,rounds:4,prem:1.4,tq:1.07,d:'最初の資金が少なく、選手の要求もきびしくなります'}];
const diff=()=>DIFF[G.diff??1];
const OPS=.57;
const newFin=()=>({sal:0,adm:0,gate:0,food:0,goods:0,tv:0,spon:0,par:0,ps:0,pay:0,coach:0,staff:0,stad:0,trip:0,farm:0,cogs:0,ad:0,inv:0,ops:0,bon:0,trin:0,trout:0,up:0,fac:0,mort:0,int:0,rep:0,bor:0});
// 球団ごとの規模：収容人数、2026年の1試合平均観客数（NPB公式）、以下は推計で 1人あたりの切符代・飲食・グッズ（円）、放映権・広告・球場費（億円）
const CLUB={t:[42600,41644,3700,1100,1500,32,45,24],g:[43500,39762,4300,700,1400,38,60,30],db:[34046,32383,4000,1500,1500,15,50,22],c:[31000,26899,3000,1100,1800,12,30,10],s:[30969,27993,3700,500,1200,16,35,14],d:[36400,35687,3100,700,1100,15,32,18],h:[40142,39047,4200,1700,1600,18,90,45],l:[31552,25604,3200,1100,1100,12,38,16],f:[35000,31128,3800,1700,1300,14,55,30],b:[36220,29539,3300,1000,1200,11,38,20],m:[30118,26283,3500,1100,1200,10,36,9],e:[30508,23857,3400,1300,1100,10,40,12]};
// GMが決める経営方針。costは1年の費用（球団規模に対する割合）、crは客足、fnは1か月の人気の動き
const POL={ad:[{n:'控えめ',cost:.01,cr:-.012,fn:-.5},{n:'ふつう',cost:.03,cr:0,fn:0},{n:'多め',cost:.06,cr:.012,fn:.5},{n:'大々的',cost:.11,cr:.02,fn:.85}],
 fd:[{n:'安さ重視',m:.85,c:.58,cr:.014,fn:.15,d:'売上は減りますが、観客と人気が少し増えます'},{n:'標準',m:1,c:.55,cr:0,fn:0,d:'標準の品ぞろえと値段です'},{n:'名物グルメ',m:1.22,c:.59,cr:-.006,fn:.05,d:'値段は高めで、1人あたりの売上が増えます'}],
 gd:[{n:'定番だけ',m:.86,c:.48,sw:.5,d:'売上は控えめですが、成績が悪くても落ちにくいです'},{n:'標準',m:1,c:.55,sw:1,d:'勝敗や人気に合わせて売上が動きます'},{n:'新商品を多く',m:1.22,c:.61,sw:1.8,d:'勝てば大きく売れ、負けると売れ残ります'}],
 fac:{farm:{n:'2軍施設',d:'23歳以下が伸びやすくなります'},gym:{n:'トレーニング設備',d:'全員が少し伸びやすくなります'},med:{n:'医療とリハビリ',d:'ケガが減り、衰えもゆるやかになります'},data:{n:'データ分析室',d:'将来性をより正確に見抜けます'}},
 up:{food:{n:'飲食エリアの改装',d:'1人あたりの飲食の売上が15%増えます'},shop:{n:'グッズショップの改装',d:'1人あたりのグッズの売上が12%増えます'}}};
const OWN=new Set(['t','db','h','l','f','b']),clubOf=t=>CLUB[TEAMS[t.i].id];
const newPol=()=>({sal:2,adm:2,sx:0,jx:0,ad:1,tkm:1,fd:1,gd:1,sp:null,spOf:null,up:{},fac:{},seat:0,loan:0,em:0,own:OWN.has(TEAMS[G.me].id)?1:0,tr:{f:1,g:1}});
const pol=()=>{const p=G.pol??=newPol();if(p.tkm==null){const o=p;G.pol={...newPol(),ad:o.ad??1,up:o.up?.seat?{...o.up,seat:0}:o.up||{},seat:o.up?.seat?2000:0,tkm:[.9,1,1.12,1.25][o.tk]??1};return G.pol}return p};
const myPol=t=>t.i===G.me?pol():null,capOf=t=>clubOf(t)[0]+(myPol(t)?.seat||0),tkY=(m=pol().tkm)=>Math.round(CLUB[TEAMS[G.me].id][2]*m/50)*50;
const tkCr=m=>m<1?(1-m)*.9:-(m-1)*.5-(m-1)**2*.6,tkFn=m=>m<1?(1-m)*5:-(m-1)*1.5-(m-1)**2*5.5;
const offT=()=>!['season','post','draft','over'].includes(G.ph),spMain=()=>CLUB[TEAMS[G.me].id][6]*3000,spOn=()=>{const s=pol().sp;return s&&s.y>=G.y?s:null},canSp=()=>offT()&&!spOn()||G.ph==='season'&&!!spOn()?.stop,canTk=()=>G.ph!=='season'||pol().tky!==G.y;
// スポンサー：業種ごとに特徴がちがう。人気があるほど申し込みが増える。b=[条件,基準,上乗せ,説明]
const SPT=[{k:'bank',n:'地元の銀行',yr:3,v:.96,d:'3年間、金額が変わりません'},{k:'food',n:'食品メーカー',yr:1,v:.9,fn:.3,d:'共同イベントで人気が上がりやすくなります'},{k:'sport',n:'スポーツ用品メーカー',yr:2,v:.84,b:[['win',0,.6,'リーグ優勝'],['champ',0,.3,'日本一']],d:'優勝すると大きな上乗せがあります'},{k:'shop',n:'ネット通販',yr:1,v:.72,b:[['a',0,.32,'Aクラス'],['win',0,.4,'リーグ優勝']],d:'基本額は低めで、成績しだいで増えます'},{k:'tel',n:'携帯電話会社',yr:2,v:.95,b:[['att',.88,.2,'平均の入場率88%以上']],d:'客が入る球団ほど得をします'},{k:'drink',n:'飲料メーカー',yr:1,v:.86,b:[['hr',125,.32,'チーム本塁打125本以上']],d:'ホームランの多い球団に向いています'},{k:'ins',n:'保険会社',yr:1,v:.88,b:[['era',3.1,.32,'チーム防御率3.10以下']],d:'守りの強い球団に向いています'},{k:'car',n:'自動車会社',yr:3,v:1.06,last:1,d:'金額は高めですが、最下位になると契約が打ち切られます'},{k:'game',n:'ゲーム会社',yr:1,v:1.24,fn:-.35,d:'金額は高いですが、広告が目立って人気が少し下がります'},{k:'air',n:'航空会社',yr:2,v:.82,pre:.34,d:'契約した時に一時金が入ります'},{k:'home',n:'不動産会社',yr:3,v:.9,cut:.8,d:'契約中は、球場や設備の工事費が2割引になります'},{k:'it',n:'新興のIT企業',yr:1,v:1.42,risk:.22,d:'金額は最高クラスですが、シーズン途中で支払いが止まるおそれがあります'}];
function mkSpOf(){const t=team(G.me),b=spMain()*(.45+.55*(t.spm||1))*(1+.05*(t.eco||0))*(1+(t.fans-50)/220)*(1+SPK*gE(pol())),n=clamp(Math.round(4+.5*dpE(pol())+(t.fans-50)/16+(rnd()-.5)*1.4),3,6),L=SPT.slice(),o=[];while(o.length<n){const s=L.splice(ri(L.length),1)[0],m=1+rn()*.09,v=x=>Math.round(b*x*m/100)*100;o.push({k:s.k,n:s.n,yr:s.yr,v:v(s.v),d:s.d,b:(s.b||[]).map(([c,g,x,d])=>[c,g,v(x),d]),fn:s.fn||0,pre:s.pre?v(s.pre):0,last:s.last||0,cut:s.cut||0,risk:s.risk||0})}return o.sort((a,b)=>b.v-a.v)}
const spOff=()=>{const p=pol();if(G.ph==='season'&&p.spy!==G.y){p.spy=G.y;p.spOf=mkSpOf().filter(o=>!o.risk&&o.k!==p.sp?.k).slice(0,4).map(o=>({...o,v:Math.round(o.v*.92/100)*100}))}return p.spOf??=mkSpOf()};
// 今年のスポンサー料：受け取った額と、これから入る額
const spGot=()=>{const s=spOn();if(!s)return null;const D=G.last+1,f=G.ph==='season'?G.day/D:G.ph==='post'?1:0;const got=s.ry===G.y?s.rc:s.stop?s.v*.45:s.v*f;return{n:s.n,got:Math.round(got),left:s.stop?0:Math.round(s.v*(1-f)),stop:s.stop?1:0,old:s.old||null}};
function setSp(k){if(!canSp())return false;const p=pol(),o=spOff()[+k];if(!o)return false;{const od=spGot(),in_=G.ph==='season'&&p.sp?.stop;p.sp={...o,y:G.y+o.yr-1};if(in_){p.sp.ry=G.y;p.sp.rc=0;p.sp.old=[od.n,od.got]}}if(o.pre)money('spon',o.pre);news(`メインスポンサーが${o.n}に決まりました（年${yen(o.v)}、${o.yr}年）`);return true}
const spAuto=()=>{if(canSp()){const L=spOff();let j=0;L.forEach((o,i)=>{const q=x=>(x.yr>1?0:1)+(x.risk||x.fn<0?0:1);if(q(o)>q(L[j]))j=i});setSp(j)}};
let sp0B=0;// 変え始める前の状態を控え、タブごとに、動いたお金もいっしょに戻す
const PTF={in:['ad','tkm','fd','gd','tky'],sp:['sp'],st:['seat','own','mort','up'],fa:['fac'],lo:['loan'],ks:['sal','adm']},puK=()=>G.ph==='season'?`s${G.y}|${G.day}`:G.ph==='post'?`p${G.y}${G.stage}${(G.cs?.s||[]).reduce((s,x)=>s+x.g.length,0)}`:'o'+G.y;
function trk(tab,fn){const t=team(G.me),K=puK();if(G.pu?.k!==K)G.pu={k:K,p:JSON.stringify(pol()),d:{},bv:{}};bookV();const a={...t.fin},b0=pol().bv,r=fn(),D=G.pu.d[tab]??={};for(const k in t.fin){const v=t.fin[k]-(a[k]||0);if(v)D[k]=(D[k]||0)+v}G.pu.bv[tab]=(G.pu.bv[tab]||0)+pol().bv-b0;return r}
function puChg(tab){if(G.pu?.k!==puK())return false;const o=JSON.parse(G.pu.p),p=pol();return PTF[tab].some(f=>JSON.stringify(o[f]??null)!==JSON.stringify(f==='sp'&&p.sp&&o.sp?{...p.sp,ry:o.sp.ry,rc:o.sp.rc}:p[f]??null))}
const puAmt=tab=>-Object.values(G.pu?.d[tab]||{}).reduce((a,v)=>a+v,0);
// 戻せない時は理由を返す
function puErr(tab){if(!puChg(tab))return'変えた所がありません';const t=team(G.me);if(t.fund+puAmt(tab)<0)return tab==='lo'?'借りたお金をもう使っています。先にほかのタブを戻してください':'資金が足りず、戻せません';const o=JSON.parse(G.pu.p);if(tab==='sp'&&(pol().sp?.cut||1)<1&&(puChg('st')||puChg('fa')))return'工事費の割引を使っています。先に球場と設備を戻してください';return''}
function puBack(tab){if(puErr(tab))return false;const t=team(G.me),p=pol(),o=JSON.parse(G.pu.p),D=G.pu.d[tab]||{};for(const k in D){t.fin[k]=(t.fin[k]||0)-D[k];t.fund-=D[k]}for(const f of PTF[tab])if(o[f]===undefined)delete p[f];else p[f]=o[f];if(p.bv!=null)p.bv-=G.pu.bv[tab]||0;delete G.pu.d[tab];delete G.pu.bv[tab];return true}
function spBonus(){sp0B=0;const s=spOn();if(!s||!s.b?.length)return;const t=team(G.me),r=G.rank[TEAMS[G.me].lg].indexOf(G.me)+1;const R=Object.values(G.P).filter(p=>p.t===G.me);const hr=t.hr||0,era=t.er?t.er[0]*27/Math.max(1,t.er[1]):9,att=t.att?.[1]?t.att[0]/t.att[1]/capOf(t):0;for(const[c,g,v,d]of s.b)if(c==='win'?r===1:c==='champ'?G.champ===G.me:c==='a'?r<=3:c==='att'?att>=g:c==='hr'?hr>=g:era<=g){money('spon',v);sp0B+=v;news(`${s.n}から「${d}」の上乗せ ${yen(v)}`,'big')}}
function setPol(k,v){const p=pol();if(k==='tkm'){v=clamp(Math.round(v*100)/100,.6,2);if(v===p.tkm)return true;if(!canTk())return false;if(G.ph==='season')p.tky=G.y}p[k]=v;return true}
const wkC=()=>(spOn()?.cut||1)*(ownT(team(G.me))?.cut||1),r1=v=>Math.max(100,Math.round(v/1000)*1000);
const upCost=k=>{const[cap,a0,tk,fd,gd]=CLUB[TEAMS[G.me].id];return r1((k==='food'?71*a0*fd*.15*.45*3.5:71*a0*gd*.12*.45*3.5)/1e4*wkC())};
const facMax=3,facC=k=>r1((b0(team(G.me))*.6+120000)*[.07,.11,.16][pol().fac[k]||0]*wkC()),facUp=()=>Object.values(pol().fac).reduce((a,b)=>a+b,0)*(b0(team(G.me))*.6+120000)*.008;
const pay1=(c,what)=>{const t=team(G.me);if(!offT()||t.fund<c)return false;bookV();pol().bv+=c;money('inv',-c);news(`${what}（${yen(c)}）`,'big');return true};
function doUp(k){const p=pol();if(p.up[k]||!pay1(upCost(k),`${POL.up[k].n}が終わりました`))return false;p.up[k]=G.y;return true}
function doFac(k){const p=pol(),l=p.fac[k]||0;if(l>=facMax||!pay1(facC(k),`${POL.fac[k].n}をレベル${l+1}にしました`))return false;p.fac[k]=l+1;return true}
const seatC=d=>r1(Math.abs(d)*(d>0?50:8)*wkC()),seatOK=d=>{const s=pol().seat+d;return s>=-8000&&s<=10000&&s+CLUB[TEAMS[G.me].id][0]>=18000};
function doSeat(d){if(!seatOK(d)||!pay1(seatC(d),`球場の座席を${Math.abs(d).toLocaleString()}席${d>0?'増やしました':'減らしました'}`))return false;pol().seat+=d;return true}
// 球場の購入：頭金2割、残りは15年の分割払い。使用料がなくなり、維持費だけになる
const stadBuy=()=>{const s=CLUB[TEAMS[G.me].id][7]*4500,price=s*8,bal=price*.8;return{price,down:price*.2,pay:Math.round(bal*.0778),save:s}};
function doBuy(){const p=pol(),b=stadBuy();if(p.own||!pay1(b.down,'球場を購入しました。頭金'))return false;p.own=2;p.mort={pay:b.pay,n:15};p.bv+=Math.round(b.pay*annu(15));return true}
// 借金：信頼が高いほど多く借りられる。金利は借りている割合で上がる
const loanMax=()=>Math.round(b0(team(G.me))*(.3+G.trust/200)*(team(G.me).rb?.6:1)*[1.2,1,.8][G.diff??1]/1000)*1000,LRX=.095,mkR=y=>{const h=k=>hash(k*13+5,G.me*7+3);return(h(y)*.6+h(y-1)*.4-.5)*.034},loanRate=(l=pol().loan,y=G.y)=>clamp(Math.round((.022+.05*Math.min(1.5,l/Math.max(1,loanMax()))+mkR(y)+(50-G.trust)*.00012+(pol().em?.01:0))*1000)/1000,.01,LRX);
function borrow(v){const p=pol();if(v<=0||p.loan+v>loanMax()||G.ph==='over')return false;p.loan+=v;money('bor',v);return true}
function repay(v){const p=pol(),t=team(G.me);v=Math.min(v,p.loan);if(v<=0||t.fund<v)return false;p.loan-=v;money('rep',-v);return true}
const COGS=.55,ecoN=e=>e>=1.2?'絶好調':e>=.4?'好調':e>-.4?'ふつう':e>-1.2?'不調':'深刻な不振';
// ---- 営業部と事務部 ---- pol().sal、adm=経費の段階（0〜3、2がふつう）、sx、jx=いまの力（段階−2に向けてゆっくり動く）
// 減らすと費用はその日からへり、力は1〜2か月かけて落ちる。戻す時は倍以上かかる。弱い方が強い方の足を引っぱる
const DPL=[{n:'大幅に減',m:.6},{n:'減らす',m:.8},{n:'ふつう',m:1},{n:'増やす',m:1.2}];
const dpC=(k,t)=>k==='sal'?40000+clubOf(t)[6]*1600:50000+b0(t)*.06,dpG=x=>x<0?x*(.6-.4*x):x;
const dpE=z=>{const s=z?.sx||0,a=z?.jx||0;return s-.35*Math.max(0,s-a)},dpA=z=>{const s=z?.sx||0,a=z?.jx||0;return a-.35*Math.max(0,a-s)},gE=z=>dpG(dpE(z)),gA=z=>dpG(dpA(z));
const dpFn=z=>.1*gE(z)+.14*gA(z);
function dpMove(dn,up){const z=pol();for(const[k,x]of[['sal','sx'],['adm','jx']]){const g=(z[k]??2)-2,v=z[x]||0;z[x]=Math.abs(g-v)<.02?g:v+(g-v)*(g<v?dn:up)}}
function setDp(k,v){const z=pol();if(!DPL[v]||!['sal','adm'].includes(k))return false;z[k]=v;return true}
// その経費を続けて、力が落ち着いた時の1年の損得と人気
function dpEst(o={}){const p=pol(),b={...p};Object.assign(p,o);p.sx=p.sal-2;p.jx=p.adm-2;const t=team(G.me),e=est(),F=yearFix(t),sn=sbSn(t),S=spOn(),g=gE(p),r={n:e.n,fn:dpFn(p),e:dpE(p),a:dpA(p),y:e.y+F.sal+F.adm+F.trip+F.farm+F.spon+(S?S.v:sn*.3)*SPK*g+sbUse()*sn*.05*SPK*g};Object.assign(p,b);return r}
const SPK=.05;
// 監督モード：経費は球団が親会社の業績で決める。監督は年に1度、裏方（事務）を増やすよう頼める
function dpClub(){if(G.mode!=='mgr')return;const z=pol(),e=team(G.me).eco||0,v=e>=1?3:e<=-1.2?0:e<=-.5?1:2,o=z.adm;z.sal=z.adm=v;if(v<2&&v<=o)news(`球団が裏方の人手を${v?'減らしました':'大幅に減らしました'}。選手の疲れが抜けにくくなります`,'big',{f:1});else if(v!==o)news(v>2?'球団が裏方の人手を増やしました。選手の疲れが抜けやすくなります':'球団が裏方の人手をふつうに戻しました','up',{f:1})}
const dpOdd=()=>clamp(.1+(G.ro??50)*.008+(team(G.me).eco||0)*.1,.05,.9),dpCan=()=>G.mode==='mgr'&&G.ph==='season'&&pol().adm<3&&pol().aky!==G.y;
function dpAsk(){if(!dpCan())return null;const z=pol(),ok=rnd()<dpOdd();z.aky=G.y;rgA('own',ok?-2:-4);if(ok)z.adm++;return ok}
// 人手が足りない時の困りごと（月に1度まで）
function dpBad(){const z=pol(),t=team(G.me),e=dpE(z),a=dpA(z);if(G.mode==='mgr'){if(a<-.9&&rnd()<-a*.14){for(const p of roster(G.me))if(p.lv===1)p.ft=(p.ft||0)+12;news('裏方の人手不足で遠征の宿の手配が遅れ、選手に疲れが残りました','big',{f:1})}return}const y=v=>Math.max(100,Math.round(b0(t)*v/100)*100);
 if(a<-.9&&rnd()<-a*.14){const k=ri(3),c=y([.004,.006,.003][k]);money('adm',-c);if(k===2){for(const p of roster(G.me))if(p.lv===1)p.ft=(p.ft||0)+12}else t.fans=clamp(t.fans-1,5,99);news(`事務の人手不足で${['チケットの二重販売が起き、払い戻しに','グッズの発注を間違え、処分に','遠征の宿の手配が遅れ、選手に疲れが残りました。手配のやり直しに'][k]}${yen(c)}かかりました`,'big')}
 else if(e<-.9&&rnd()<-e*.14){const c=sb().L.filter(c=>!c.dp);if(c.length){const x=pick(c);x.dp=1;x.v=Math.round(x.v*.8/10)*10;news(`営業の人手不足で対応が遅れ、${x.n}の広告料が月${yen(x.v)}に下がりました`,'big')}}}
// 1年の固定の収入と支出（万円）。球団の規模に見合う決算になるよう、宣伝・事務などの費用で釣り合わせる
function yearFix(t){const[cap,a0,tk,fd,gd,tv,sp,st]=CLUB[TEAMS[t.i].id],b=b0(t),f=t.f0??t.fans,o=.01*f,e=t.eco||0,inc=diff().inc,H=71*a0/1e4;
 const old=b*.57+30000+b*.62*(.75+.5*o)+b*.3*(.4+1.2*o),staff=140000+b*.12,trip=90000,farm=70000+b*.06;
 const ops=H*(tk+(fd+gd)*(1-COGS))+(tv+sp-st)*1e4-staff-trip-farm-(old*inc-b*OPS);
 const z=myPol(t),sn=sp*1e4*(t.spm||1)*(1+.05*e),S=z&&spOn(),sf=z?(z.own===2?.55:1)*(1+.5*(z.seat||0)/cap):1;
 const o_={tv:tv*1e4,spon:z?sn*.7*(1+.025*gE(z))-sbCut(t)+(S?(S.stop?0:S.v):sn*.24):sn,ad:-b*POL.ad[z?z.ad:1].cost,par:b*.07*e*ecoW(t)+supY(t)+rbY(t),staff:-staff,stad:-st*1e4*sf,trip:-trip*(1-.02*gA(z)),farm:-farm*(1-.02*gA(z)),sal:-dpC('sal',t)*DPL[z?.sal??2].m,adm:-dpC('adm',t)*DPL[z?.adm??2].m,ops:b*.03-ops+dpC('sal',t)+dpC('adm',t)};if(z){const f=facUp();if(f)o_.fac=-f;if(z.mort)o_.mort=-z.mort.pay;if(z.loan)o_.int=-z.loan*loanRate()}return o_}
// 主催試合の観客数。勝率、人気、曜日、相手、終盤の順位争いで動く
function crowd(t,o={}){const[c0,a0]=CLUB[TEAMS[t.i].id],cap=capOf(t),r=a0/c0,z=myPol(t),w=t.w+t.l>=10?pct(t):.5;let x=r+(w-.5)*.55+(t.fans-(t.f0??t.fans))*.0035+(o.ns?0:stE(t));
 if(o.d!=null){const wd=dateOf(o.d).getDay();x+=(1-r)*(wd===0||wd===6?.5:wd===5?.15:-.35)+(o.op<2?.03:0)+rn()*.025;if(o.d>G.last-40){const T=table(TEAMS[t.i].lg),k=T.indexOf(t),g3=gb(T[2],t),g1=gb(T[0],t);x+=g1<=3?.05:Math.abs(g3)<=4&&k<5?.03:g3>12?-.05:0}}
 if(z)x=(x*(z.seat>0&&r>.9?1+(r-.9)*1.1:1)*(1+tkCr(z.tkm)*(1.5-t.fans/100))+POL.ad[z.ad].cr*(1+.2*gE(z)*Math.sign(POL.ad[z.ad].cr))+POL.fd[z.fd].cr+.004*gE(z))*c0/cap;
 return Math.round(cap*(x>.94?.94+.055*(1-Math.exp(-(x-.94)/.055)):Math.max(.25,x)))}
// 1人あたりの売上（円）。グッズは勝率、人気、看板選手、その年の流行で動く
function perHead(t){let[,,tk,fd,gd]=clubOf(t);const z=myPol(t);let hot=1+(t.fans-(t.f0??t.fans))*.006,cf=COGS,cg=COGS;if(z){const g=POL.gd[z.gd],f=POL.fd[z.fd],w=t.w+t.l>=15?pct(t)-.5:0,s=1+clamp(stD(t)*1.6,-1.5,4);hot=Math.max(.6,1+((t.fans-(t.f0??50))*.006+w*.9+(s-1)*.018+(z.tr.g-1))*g.sw);tk*=z.tkm;fd*=f.m*z.tr.f*(z.up.food?1.15:1);gd*=g.m*(z.up.shop?1.12:1)*(1+.01*gE(z));cf=f.c;cg=g.c/Math.min(1.15,Math.max(.85,hot))**.5;cf*=1-.006*gA(z);cg*=1-.006*gA(z)}return{tk,fd,gd:gd*hot,cf,cg}}
function gateIn(t,n,k=1){const h=perHead(t);return{gate:n*h.tk*k/1e4,food:n*h.fd/1e4,goods:n*h.gd/1e4,cogs:-n*(h.fd*h.cf+h.gd*h.cg)/1e4}}
// この方針なら1試合と1年でどうなるか
function est(o={}){const p=pol(),b={...p};Object.assign(p,o);const t=team(G.me),n=crowd(t),I=gateIn(t,n),d=I.gate+I.food+I.goods+I.cogs,F=yearFix(t),h=perHead(t);Object.assign(p,b);return{n,d,y:d*71+F.ad,h}}
function money(k,v){const t=team(G.me);if(!t.fin)return;t.fin[k]=(t.fin[k]||0)+v;t.fund+=v}
function initGM(d=1){G.pol=newPol();G.diff=d;const t=team(G.me);t.fund=Math.round(b0(t)*diff().fund/100)*100;t.fund0=t.fund;t.fin=newFin();delete t.att;G.trust=50;G.goal=G.hist?.length?mkGoal():3;G.fs??=[];G.ofr=[];G.neg={};G.abroad??=[]}
function mkGoal(){const r=G.rank?G.rank[TEAMS[G.me].lg].indexOf(G.me)+1:4,g=r<=1?1:r<=3?2:r===4?3:4;return Math.max(1,g-(ownT(team(G.me))?.g||0))}
const goalN=g=>({1:'リーグ優勝',2:'2位以内',3:'Aクラス（3位以内）',4:'4位以内'})[g];
// 1日分の出入り。固定の収支は日割り、切符や売店は主催試合の観客数しだい
function dayMoney(gs,mine){const t=team(G.me),D=G.last+1;money('pay',-payroll(G.me)/D);money('coach',-stf(t)/D);const F=yearFix(t);for(const k in F)money(k,F[k]/D);dpMove(1/40,1/90);if(G.day%30===14)dpBad();sbDay();{const s=spOn();if(s&&!s.stop){if(s.ry!==G.y){s.rc=s.v*G.day/D;s.ry=G.y;delete s.old}s.rc+=s.v/D}}
 const g=gs.find(g=>g[0]===G.me);if(g){const n=rtDay(g,crowd(t,{d:G.day,op:g[1]}),mine),I=gateIn(t,n);for(const k in I)money(k,I[k]);(t.att??=[0,0]);t.att[0]+=n;t.att[1]++;if(mine){mine.att=n;mine.inc=Math.round(I.gate+I.food+I.goods)}}
 if(G.day===Math.floor(G.last*.45)){const s=spOn();if(s?.risk&&!s.stop&&rnd()<s.risk){if(s.ry!==G.y){s.ry=G.y;s.rc=s.v*G.day/(G.last+1)}s.stop=1;G.spA=1;news(`${s.n}の経営が悪化し、スポンサー料の支払いが止まりました`,'big')}}
 if(G.day===Math.floor(G.last*.55)){const a=ecoN(t.eco||0);t.eco=clamp((t.eco||0)+rn()*.5,-2,2);const c=ecoN(t.eco);if(a!==c)news(`親会社の業績見通しが「${a}」から「${c}」に変わりました`,'big')}
 if(G.day%30===29&&t.w+t.l>=20)t.fans=clamp(t.fans+fanMv(),5,99)}
// ポストシーズンの主催試合
function psMoney(home){if(home!==G.me)return 0;const t=team(G.me),n=Math.round(capOf(t)*.99),I=gateIn(t,n,1.3),v=(I.gate+I.food+I.goods+I.cogs)*(G.stage==='js'?.7:1);money('ps',v);return v}
// 優勝、日本一のセールと記念グッズ
const cupMoney=(k,why)=>{const t=team(G.me),v=Math.round(b0(t)*k);money('goods',v);news(`${why}セールと記念グッズで${yen(v)}の収入がありました`,'big')};
// 年が替わるとき：親会社の業績と、順位に応じた広告料
function newEco(t,k){t.eco=clamp((t.eco||0)*.5+rn()*.75,-2,2);t.spm=clamp((t.spm||1)*.5+.5*[1.16,1.08,1.03,.97,.93,.88][k],.85,1.2)}
// このまま進んだときの決算見込み
function forecast(){const t=team(G.me);if(G.ph!=='season')return t.fund;const L=(G.last+1-G.day)/(G.last+1);let h=0;for(let d=G.day;d<=G.last;d++)if((G.sch[d]||[]).some(g=>g[0]===G.me))h++;
 const F=yearFix(t),I=gateIn(t,crowd(t));let v=-payroll(G.me)-stf(t);for(const k in F)v+=F[k];let u=0;for(const k in I)u+=I[k];const q=t.fund+L*v+h*u+sbLeft()-Math.ceil(pol().loan*.1);return q-toPar(q)}
// 決算で資金に余裕があるとき、親会社へ納める額
const toPar=v=>{const t=team(G.me);return Math.round(Math.max(0,v-pol().loan-b0(t)*.45)*.75/100)*100};
// 1年の収入と支出の見込み（これまでの実績＋残りの見込み）
function plan(){const t=team(G.me),x={...t.fin},se=G.ph==='season',L=se?(G.last+1-G.day)/(G.last+1):G.ph==='post'?0:1;let h=71;if(se){h=0;for(let d=G.day;d<=G.last;d++)if((G.sch[d]||[]).some(g=>g[0]===G.me))h++}else if(!L)h=0;const ad=(k,v)=>x[k]=(x[k]||0)+v;ad('pay',-payroll(G.me)*L);ad('coach',-stf(t)*L);const F=yearFix(t),I=gateIn(t,crowd(t));for(const k in F)ad(k,F[k]*L);ad('spon',sbLeft());for(const k in I)ad(k,I[k]*h);const ln=pol().loan;if(ln&&(L||G.ph==='post'))ad('rep',-Math.ceil(ln*.1));const sm=Object.values(x).reduce((a,b)=>a+b,0);ad('up',-toPar(t.fund0+sm));return{fin:x,net:Object.values(x).reduce((a,b)=>a+b,0)}}
const facY=()=>(b0(team(G.me))*.6+120000)*.008,seatY=d=>{const t=team(G.me),z=pol();return clubOf(t)[7]*1e4*(z.own===2?.55:1)*.5*d/clubOf(t)[0]};
// 月ごとの記録。fa=球場と設備の帳簿の価値（毎年8%ずつへる）、ml=球場の分割払いの残り
const yrF=()=>G.ph==='season'?G.day/(G.last+1):G.ph==='post'?1:0,DEP=.08,annu=n=>n<=0?0:(1-1.02**-n)/.02;
const bookV=()=>{const z=pol();if(z.bv==null){const b=b0(team(G.me))*.6+120000;let v=0;for(const k in z.fac)for(let l=0;l<z.fac[k];l++)v+=b*[.07,.11,.16][l];for(const k in z.up)if(z.up[k])v+=upCost(k);if(z.seat>0)v+=z.seat*50;v*=.85;if(z.own===2)v+=stadBuy().price*(z.mort?.n??5)/15;z.bv=Math.round(v)}return z.bv};
const finSnap=(m,f=yrF())=>{const t=team(G.me),z=pol(),M=z.mort;return{m,y:G.y,fin:{...t.fin},fund:Math.round(t.fund),loan:Math.round(z.loan),fa:Math.round(bookV()*(1-DEP*f)),ml:M?Math.round(M.pay*(annu(M.n)*(1-f)+annu(M.n-1)*f)):0,w:t.w,l:t.l,d:t.d,att:(t.att||[0,0]).slice(),fans:t.fans}};
const finBase=()=>{if(!G.mf?.length){const t=team(G.me),z=pol();G.mf=[{...finSnap(0,0),fin:{},fund:Math.round(t.fund0??t.fund),loan:Math.round(t.loan0??0),w:0,l:0,d:0,att:[0,0],fans:t.f0??50}]}return G.mf};
// 2つの時点の間の損益と、後の時点の資産と負債
function finRep(a,b){const d=k=>(b.fin[k]||0)-(a.fin[k]||0),sm=K=>K.reduce((s,k)=>s+d(k),0),par=d('par'),inv=-d('inv');
 const inc=sm(['gate','food','goods','tv','spon','ps','trin'])+Math.max(0,par),pay=-sm(['pay','coach']),run=-sm(['staff','trip','farm','sal','adm','ops','cogs','ad','bon','trout'])+Math.max(0,-par);
 const na=x=>x.fund+x.fa-x.loan-x.ml,up=-d('up'),net=na(b)-na(a)+up,int=-d('int'),col=inc-pay-run-int-net;
 const it={};for(const k of['gate','food','goods','tv','spon','ps','trin','par','pay','coach','staff','trip','farm','sal','adm','ops','cogs','ad','bon','trout','stad','fac','int'])if(d(k))it[k]=Math.round(d(k));it.dep=Math.round(-(col+d('stad')+d('fac')));
 return{it,inc:{gate:d('gate'),shop:d('food')+d('goods'),ad:d('tv')+d('spon'),etc:d('ps')+d('trin')+Math.max(0,par)},si:inc,pay,run,col,int,net,up,inv,bs:{cash:b.fund,fa:b.fa,loan:b.loan,ml:b.ml,na:na(b)},w:b.w-a.w,l:b.l-a.l,d:b.d-a.d,att:b.att[1]>a.att[1]?Math.round((b.att[0]-a.att[0])/(b.att[1]-a.att[1])):0,fans:b.fans,df:b.fans-a.fans}}
// オフの四半期。10〜12月は現役ドラフトの後、1〜3月は開幕の時に締める。G.q9=9月末の数字と、その年の収支の合計。できた収支は G.mf に rp つきで入れる
function offQ(m){if(G.mode==='mgr'||!G.mf?.length)return 0;const t=team(G.me),b={...finSnap(m,0),w:0,l:0,d:0,att:[0,0]},q=G.q9;let a=null,c=b;if(m===12){delete G.q9;if(!q)return 0;a=q.a;const f={...q.fin};for(const k in t.fin)f[k]=(f[k]||0)+t.fin[k];c={...b,fin:f}}else{a=G.mf.at(-1);if(a.m!==12)return 0}b.rp=finRep({...a,w:0,l:0,d:0,att:[0,0]},c);G.mf.push(b);return m}
// 決算。資金がマイナスなら破産
const mkRp=(x,sp0)=>{const e=finSnap(12,0);e.att=x.att?[x.att,1]:[0,0];e.fin.up=x.fin.up||0;x.rp=finRep({...G.mf[0],att:[0,0]},e);if(sp0)sp0.got+=Math.round(sp0B);x.rp.sp=sp0};
const repayY=v=>{const p=pol();v=Math.min(v,p.loan);p.loan-=v;money('rep',-v)};
function settle(){const sp0=spGot();finBase();bookV();const t=team(G.me),r=G.rank[TEAMS[G.me].lg].indexOf(G.me)+1;spBonus();const z=pol();if(z.loan)repayY(Math.ceil(z.loan*.1));z.bv=Math.round(z.bv*(1-DEP));if(z.mort&&--z.mort.n<=0){delete z.mort;news('球場の分割払いが終わりました','big')}if(spOn()?.last&&G.rank[TEAMS[G.me].lg].indexOf(G.me)===5){news(`最下位のため、${z.sp.n}との契約が打ち切られました`,'big');z.sp.y=G.y}
 if(t.fund<0&&z.em<2&&z.loan-t.fund<=loanMax()*1.25){const v=Math.ceil(-t.fund/1000)*1000;z.loan+=v;z.em++;money('bor',v);G.trust=Math.max(0,G.trust-8);z.emy=G.y;news(`資金が足りず、銀行から${yen(v)}の緊急融資を受けました`,'big')}else if(t.fund>=0)z.em=0;
 const ok=r<=G.goal,plus=t.fund-pol().loan>=t.fund0-(t.loan0||0);G.trust=clamp(G.trust+(ok?12:-6*(r-G.goal))+(plus?4:-4)+(G.champ===G.me?10:0),0,100);
 const x={y:G.y,rank:r,goal:G.goal,ok,fund0:Math.round(t.fund0),fund:Math.round(t.fund),fin:Object.fromEntries(Object.entries(t.fin).map(([k,v])=>[k,Math.round(v)])),trust:Math.round(G.trust),att:t.att?.[1]?Math.round(t.att[0]/t.att[1]):0,eco:t.eco||0,loan:pol().loan,em:pol().emy===G.y?1:0};delete t.att;G.fs.push(x);if(G.fs.length>40)G.fs.shift();
 if(t.fund<0){mkRp(x,sp0);G.over={y:G.y,fund:Math.round(t.fund)};G.ph='over';rescOf();news(`${TEAMS[G.me].f}は資金が尽きて破産しました`,'big');return false}
 t.fund=x.fund;const ex=Math.round(Math.max(0,x.fund-pol().loan-b0(t)*.45)*.75/100)*100;if(ex){t.fund-=ex;x.fin.up=-ex;x.fund=t.fund}t.fund0=t.fund;t.loan0=pol().loan;mkRp(x,sp0);if(t.rb&&Object.entries(x.fin).reduce((a,[k,v])=>a+(['bor','rep','up','inv'].includes(k)?0:v),0)>0){x.rb=rbUp(t);if(x.rb[1]<=0){G.trust=clamp(G.trust+8,0,100);x.trust=Math.round(G.trust);news(`${TEAMS[G.me].n}の再建が完了。選手に使えるお金が元に戻りました`,'big',{s:86,t:'球団',f:1})}}G.q9={a:G.mf.at(-1),fin:{...x.fin}};t.fin=newFin();G.mf=null;finBase();return true}
// 資金を今季の選手予算へ回す。オーナーの信頼が低いと多くは出ない
// 使える額の追加。h=資金の半分、cap=今年の枠（信頼で変わる）、ad=今年ふやした額、left=枠の残り、up=信頼10でふえる枠、m=あとふやせる額
const addInfo=()=>{const t=team(G.me),F=v=>Math.max(0,Math.floor(v/1000)*1000),c=b0(t)*(.05+G.trust/500),ad=t.added||0,h=F(t.fund*.5),left=F(c-ad);return{h,cap:F(c),ad,left,up:b0(t)*.02,m:Math.min(h,left)}},addMax=()=>addInfo().m;
function addBud(v){const t=team(G.me);if(v>addMax()||v<=0)return false;t.bud+=v;t.added=(t.added||0)+v;return true}
// ---- 契約交渉（何度もやり取りする） ----
// top=最初の要求、low=本音の下限（画面には出さない）、cur=いまの要求、left=残り回数
const rnd10=v=>{const s=v>=10000?500:v>=2000?100:10;return Math.round(v/s)*s};
function nego(p,kind){G.neg??={};const k=kind==='o'?'o'+p.ix:p.i;let n=G.neg[k];if(n&&n.y===G.y&&n.kind===kind)return n;const u=hash((+p.i||hash(String(p.ix).length*31+(parseInt(String(p.ix).replace(/\D/,''))||0),7)*1e6|0),G.y*3),pr=diff().prem;let low,top;
 if(kind==='o'){low=p.ask*(.86+u*.12);top=p.ask*(1+.06*pr*u)}else{low=ask(p);const big=clamp((low-2500)/20000,0,1);top=low*(1+(.04+.16*u)*pr*big+(p.t<0?.03*big:0));low*=1-.04*big*(1-u)}
 low=Math.max(MINSAL,rnd10(low));top=Math.max(low,rnd10(top));return G.neg[k]={y:G.y,kind,low,cur:top,top,left:diff().rounds-(u<.2?1:0),log:[],u}}
// 提示の手応え。本音は見えないので、少しだけずれて見える
function feel(p,kind,sal,yr){const n=nego(p,kind),m=kind==='o'?ovMood(p,sal,yr,n.low):mood(p,sal,yr,G.me,n.low);return{q:m.q+(n.u-.5)*.05,why:m.why.filter(x=>!x.startsWith('希望は年'))}}
function ovMood(p,sal,yr,A){let q=sal/A;const why=[INT[p.int]];if(yr>=2){q+=p.age>=30?.06:.02;why.push('複数年契約を歓迎')}if(yr>=3)q+=.03;return{q,why}}
function talk(p,kind,sal,yr){const n=nego(p,kind);if(n.end)return{ok:0,end:1,msg:'今回の交渉は終わっています'};if(p.nwm)return{ok:0,hold:1,msg:'移籍したばかりで、交渉は来年のオフからです'};
 if(kind==='o'){if(roster(G.me).length>=lim(G.me))return{ok:0,hold:1,msg:'支配下が70人いっぱいです'};if(sal>room(G.me))return{ok:0,hold:1,msg:'選手に使える額を超えています'}}
 if(kind==='f'){if(roster(G.me).length>=lim(G.me))return{ok:0,hold:1,msg:'支配下が70人いっぱいです'};if(sal>room(G.me))return{ok:0,hold:1,msg:'選手に使える額を超えています'}}
 const cutNG=kind==='r'&&!p.fr&&sal<p.sal*lowLim(p.sal)&&sal<n.cur;
 const m=kind==='o'?ovMood(p,sal,yr,n.low):mood(p,sal,yr,G.me,n.low);n.left--;let msg,ok=0;
 if(!cutNG&&(sal>=n.cur&&m.q>=.93||m.q>=.985||(n.left<=0&&m.q>=.955)))ok=1;
 if(ok)msg=sal>=n.cur?'「ありがとうございます。お世話になります」':n.left<=0?'「…分かりました。この条件でお受けします」':'「納得のいく条件です。サインします」';
 else if(cutNG)msg=`「減額制限（${p.sal>10000?40:25}%）を超える提示は受けられません」`;
 else{const g=1-m.q;if(g>.3){n.left--;msg='「評価していただけていないようですね」（印象を悪くしました）'}else{const d=(n.cur-n.low)*(g<.08?.55:g<.16?.35:.15);n.cur=Math.max(n.low,rnd10(n.cur-d));msg=g<.05?`「あと少しです。${yen(n.cur)}ならどうでしょう」`:g<.14?`「${yen(n.cur)}まで歩み寄れます」`:`「その額では難しいです。希望は${yen(n.cur)}です」`}
  const y=kind==='o'?0:prefY(p);if(y&&yr<y&&p.age>=29)msg+=`「できれば${y}年契約を」`}
 n.log.push([sal,yr,msg,ok]);if(ok)n.end=1;else if(n.left<=0){n.end=1;n.fail=1}return{ok,end:n.end,fail:n.fail,msg,why:m.why}}
// 決裂：自由契約になり、実力のある選手はメジャーへ、ほかの選手は他球団との交渉へ
// ---- メジャー挑戦（ポスティングと海外FA） ----
// 譲渡金：契約総額の2,500万ドルまで20%、5,000万ドルまで17.5%、その上は15%。25歳未満かプロ6年未満はマイナー契約で、契約金の25%
// p.mlq=このオフの希望（post/fa）、p.mlr=断られた回数、p.mlp=認めると約束した年、p.mlo=挑戦したことがある。G.mlo=このオフに移った選手
// G.abroad={p,g:移った年,u:成長を済ませた年,y:契約が切れる年,tm,fm:元の球団,how,st:[[年,球団,成績]]}
const MLT=['ダイヤモンドバックス','アスレチックス','ブレーブス','オリオールズ','レッドソックス','カブス','ホワイトソックス','レッズ','ガーディアンズ','ロッキーズ','タイガース','アストロズ','ロイヤルズ','エンゼルス','ドジャース','マーリンズ','ブルワーズ','ツインズ','メッツ','ヤンキース','フィリーズ','パイレーツ','パドレス','ジャイアンツ','マリナーズ','カージナルス','レイズ','レンジャーズ','ブルージェイズ','ナショナルズ'],MLY=15000;
const mlW=p=>{if(p.fr||p.mlo)return 0;G.mls??=ri(1e6);const h=hash(p.i*3+11,G.mls);return h<.45?0:h<.78?1:2};
const mlFA=p=>!p.fr&&p.sv>=9,mlMin=p=>p.age<25||proY(p)<6;
// 契約の見込み。u=0〜1の運（.5がふつう）。お金の単位は100万ドル、fee は万円
function mlEst(p,u=.5){const w=Math.max(.5,war(p)),k=.75+u*.5;if(!p.fr&&!p.mlo&&mlMin(p)){const t=clamp(w*.9*k,.3,6.5);return{n:1,t,min:1,fee:Math.round(t*.25*MLY/100)*100}}
 const n=clamp(Math.round((w-2.2)*1.35*(p.age<=28?1:p.age<=31?.75:.5)*(.85+u*.3)),1,10),t=Math.round((1+.45*w*w)*k*n*10)/10;return{n,t,fee:Math.round((Math.min(t,25)*.2+clamp(t-25,0,25)*.175+Math.max(0,t-50)*.15)*MLY/100)*100}}
const mlBud=(i,f)=>Math.round(Math.min(f*.3,team(i).base*.12)/100)*100;
function goMLB(p,how,o){o??=mlEst(p,rnd());const fm=p.t>=0?p.t:p.ex??p.o??null,tm=pick(MLT),i=p.i;G.abroad??=[];G.abroad.push({p,y:G.y+o.n,g:G.y,u:G.y,tm,fm,how,st:[]});for(const t of G.T)cleanOrd(t.i,i);delete G.P[i];p.t=-1;p.fdec=0;delete p.mlq;if(!p.fr)p.mlo=1;p.mv.push(`${G.y-1}年オフ ${how} メジャー（${tm}）へ`);const r={i,n:p.n,pos:p.pos,fm,tm,how,yr:o.n,t:o.t,min:o.min||0,fee:0,y:G.y};(G.mlo??=[]).push(r);ovK='';
 news(`${p.n}が${how==='交渉決裂'?'':how+'で'}メジャーに挑戦。${tm}と${o.min?'マイナー契約':`${o.n}年契約`}`,'big',{s:clamp(Math.round(50+war(p)*4+(fm===G.me?8:0)),50,88),t:'移籍'});return r}
// ポスティング。話がまとまらなければ残留
function mlPost(p){const i=p.t,o=mlEst(p,rnd());delete p.mlq;if(rnd()<(o.min?.12:war(p)<3.8?.3:.06)){news(`${p.n}のポスティングは契約がまとまらず、${TEAMS[i].n}に残留`,i===G.me?'big':'',{s:i===G.me?74:54,t:'移籍',i:[p.i]});return{i:p.i,n:p.n,pos:p.pos,fm:i,how:'ポスティング',no:1,y:G.y}}
 const r=goMLB(p,'ポスティング',o);r.fee=o.fee;r.bud=mlBud(i,o.fee);team(i).bud+=r.bud;if(hu(i))money('trin',o.fee);return r}
// オフの初めに、挑戦を希望する選手を決める。ポスティングは契約の途中でも希望でき、海外FAは契約が切れた年だけ
function mlPre(){G.mlo=[];for(const p of Object.values(G.P)){delete p.mlq;const L=mlW(p),w=war(p);if(p.t<0||!L||p.inj>100)continue;if(mlFA(p)){if(p.yr<=0&&p.age<=37&&w>2.3&&rnd()<[0,.3,.65][L]+(p.mlr||0)*.1)p.mlq='fa'}else if(p.age>=22&&p.age<=33&&(p.mlp===G.y||w>3.3&&proY(p)>=3&&rnd()<[0,.16,.42][L]*(mlMin(p)?.25:1)*clamp((w-2)/2.5,.5,1.3)))p.mlq='post'}}
const mlMine=()=>roster(G.me).filter(p=>p.mlq&&(G.mode!=='mgr'||p.mla==null)).sort((a,b)=>war(b)-war(a));
// 引き止めが成功する見込み
const mlOdds=(p,up)=>clamp(.3+(mlW(p)<2?.15:0)+(tenY(p)>=8?.08:0)+(up?.25:0)-(p.mlr||0)*.1,.05,.85),mlUp=p=>rnd10(Math.max(nego(p,'r').cur,p.sal)*1.2);
// 自分の球団の選手への返事。post: go=認める late=来年は認める no=断る ／ fa: go=送り出す up=年俸を上げて引き止める no=引き止める
function mlAns(id,k){const p=G.P[id];if(!p||!p.mlq||p.t!==G.me)return null;const q=p.mlq,b={i:p.i,n:p.n,pos:p.pos,fm:G.me,y:G.y,k,q};if(G.mode==='mgr'){p.mla=k==='go'?1:k==='no'?-1:0;return b}
 if(q==='post'){if(k==='go')return G.mlr=mlPost(p);delete p.mlq;if(k==='late'){p.mlp=G.y+1;b.say='「分かりました。来年も結果を出します」'}else{const br=p.mlp===G.y;p.mlr=(p.mlr||0)+(br?2:1);if(br){const t=team(G.me);t.fans=clamp(t.fans-2,5,99);p.pp=clamp((p.pp||10)-4,1,99)}b.br=br?1:0;b.say=br?'「約束と違います。残念です」':'「…分かりました。でも、夢はあきらめません」'}return G.mlr={...b,st:1}}
 if(k==='go')return G.mlr=goMLB(p,'海外FA');const up=k==='up';if(up&&mlUp(p)-p.sal>room(G.me))return null;if(rnd()<mlOdds(p,up)){delete p.mlq;if(up)sign(p,mlUp(p),2,G.me);b.sal=up?p.sal:0;b.say='「もう一度、このチームで優勝を目指します」';return G.mlr={...b,st:1}}return G.mlr={...goMLB(p,'海外FA'),x:1}}
// ほかの球団（監督モードは自分の球団も）の選手
function mlCpu(){for(const p of Object.values(G.P)){if(!p.mlq||p.t<0||hu(p.t)){delete p.mlq;delete p.mla;continue}const a=p.mla||0;delete p.mla;if(p.mlq==='fa'){if(rnd()<.75-(a<0?.35:0))goMLB(p,'海外FA');else delete p.mlq;continue}
  if(rnd()<clamp(.2+p.sv*.045+(mlMin(p)?-.15:0)+(stance(p.t).pay?.15:0)+(p.mlr||0)*.12+(p.mlp===G.y?.5:0)+a*.35,.03,.95))mlPost(p);else{delete p.mlq;p.mlr=(p.mlr||0)+1}}}
const mlbOdds=p=>p.fr?(p.age<=33&&war(p)>2.5?.3:0):p.mlo?0:p.age<=33?clamp((war(p)-2.6)*.2,0,.65):0;
function breakup(p){const i=p.t;release(p,'交渉決裂');p.bk=G.y;if(rnd()<mlbOdds(p)){goMLB(p,'交渉決裂');return'mlb'}p.ex=i;return'free'}
// 1年分のメジャーの成績。能力から出した見込みを、実際のメジャーの成績の水準に合わせる。力が足りなければ3A暮らし
function mlLine(p){const w=war(p);if(w<.7&&rnd()<.75)return'3Aで過ごし、メジャー出場なし';if(!isP(p)){const g=clamp(Math.round(85+w*13+rn()*14),25,160),b=bR(p,rn()*5),h=(1-b.bb-b.k-b.hr-.012)*b.ba,hr=Math.round(b.hr*3.8*g);return`${g}試合 打率${avg3((h+b.hr)/(1-b.bb-.012)-.015)} ${hr}本 ${Math.round(g*.27+hr*1.3)}打点`}
 const d=rn()*5,q={...p,r:p.r.map((v,k)=>k<4?v+d:v)},st=p.pos==='P',er=Math.max(1.2,eraOf(q)*1.15+.1),g=st?clamp(Math.round(14+w*2.5+rn()*3),5,33):clamp(Math.round(48+rn()*9),15,75),W=Math.round(g*(st?clamp(.44-(er-3)*.09,.1,.6):.07)),l=Math.round(g*(st?clamp(.28+(er-4)*.05,.1,.5):.06)),s=!st&&w>2.6?Math.round(12+w*4+rn()*6):0;return`${g}登板 ${W}勝${l}敗${s>0?` ${s}S`:''} 防${er.toFixed(2)} 奪三振${Math.max(3,Math.round((pR(q).k-.05)*(st?25:5.2)*g))}`}
const abFix=()=>{for(const a of G.abroad||[]){a.tm??=pick(MLT);a.u??=a.g;a.st??=[];a.fm??=a.p.ex??a.p.h?.at(-1)?.[1]??null;if(!a.p.fr)a.p.mlo=1}};
// 年に1回、メジャーにいる選手を1年進める。契約が切れた時に、日本へ戻るか向こうに残るかを決める
function comeBack(){abFix();const L=G.abroad||[],N=[];G.abroad=[];ovK='';for(const a of L){const p=a.p;for(;a.u<G.y;a.u++){const s=mlLine(p);a.st.push([a.u,a.tm,s]);if(a.st.length>12)a.st.shift();if(a.u===G.y-1&&!/3A/.test(s))N.push([a,s]);for(let k=0;k<6;k++)grow(p);p.age++}const w=war(p);
  if(p.age>=42||p.age>=36&&w<.6&&rnd()<.5){keepC(p);if(!p.fr)news(`${p.n}が現役引退（${p.age}歳、${a.tm}）`,'',{s:clamp(Math.round(44+(p.pp||0)*.3),44,74),t:'引退'});continue}
  if(a.y>G.y){G.abroad.push(a);continue}
  if(!p.fr&&rnd()>=(w<1.5?.8:p.age>=35?.55:p.age>=32?.2:.08)){const o=mlEst(p,rnd());a.y=G.y+o.n;if(rnd()<.55)a.tm=pick(MLT);G.abroad.push(a);continue}
  abBack(p);p.mv.push(`${G.y-1}年オフ メジャーから復帰`);G.P[p.i]=p;if(w>1)news(`${p.n}が日本球界復帰を希望`,'big')}
 for(const[a,s]of N.filter(x=>!x[0].p.fr).sort((x,y)=>war(y[0].p)-war(x[0].p)).slice(0,3)){const k=a.u-a.g;news(`メジャー${k}年目の${a.p.n}（${a.tm}）は${s}`,'',{s:clamp(Math.round(40+war(a.p)*3+(a.fm===G.me?10:0)),42,70),t:'海外'})}}
function abBack(p){p.t=-1;p.lv=2;p.yr=0;p.sv=Math.max(p.sv,8);p.s=blankS();p.f=blankS();p.inj=0;p.sal=Math.max(3000,Math.min(market(war(p)),40000));p.wr=war(p);delete p.bk;delete p.ex;delete p.mlq;delete p.mlp;delete p.mlr}
// 「新外国人」の一覧に出す、メジャーに移った選手。移ったばかりの年（nwm）は交渉できない
const abP=a=>{const{i,mv,h,s,f,...q}=a.p,nw=a.g>=G.y,o={...q,t:-1,ix:'m'+i,lg:'MLB',tm:a.tm,en:q.en||q.n,jp:!q.fr,ml:1,nwm:nw?1:0,v:ovr(a.p),st:[`${a.g-1}年オフに${a.fm!=null?TEAMS[a.fm].n+'から':''}移籍（${a.how||'メジャー挑戦'}）`,...a.st.slice(-2).map(x=>`${x[0]}年 ${x[2]}`),a.y>G.y?`契約は${a.y-1}年まで`:''].filter(Boolean).join('<br>')},d=ovDeal(o);o.int=a.y>G.y&&a.p.age<36?0:d.int;o.ask=o.int===d.int?d.ask:Math.round(d.ask*(d.int===1?1.36:2.2)/500)*500;return o};
function abSign(x,sal,yr,by){const id=+String(x.ix).slice(1),k=G.abroad.findIndex(a=>a.p.i===id);if(k<0)return null;const p=G.abroad.splice(k,1)[0].p;abBack(p);p.sal=sal;p.yr=yr;p.t=by;p.pp=clamp((p.pp||10)+8,1,99);p.mv.push(`${G.y}年 メジャーから復帰 ${TEAMS[by].n}`);G.P[id]=p;ovK='';news(`${p.n}がメジャーから復帰。${TEAMS[by].n}と合意（${yen(sal)}×${yr}年）`,'big',{t:'移籍',i:[id],s:by===G.me?84:68});return p}
// ---- FA（3回に分けて交渉する） ----
function faBids(p,rd){const A=p.ak||(p.ak=ask(p)),b=[];if(!p.fr&&!p.fdec&&!p.cz&&(war(p)<.5||hash(p.i,G.y*3+5)<.45))return b;if(p.fdec&&p.ex!=null&&!hu(p.ex)&&roster(p.ex).length<SLOT){const s=Math.round(A*(.9+rd*.03+hash(p.i,G.y*11)*.12)/10)*10;if(s<=room(p.ex))b.push([p.ex,s,prefY(p)])}for(const i of faRivals(p)){if(i===p.ex&&p.fdec)continue;if(war(p)<.4&&roster(i).length>=62)continue;const c=roster(i).filter(x=>x.pos===p.pos&&war(x)>war(p)).length;if(c>=(p.pos==='O'?3:'PQ'.includes(p.pos)?5:1)&&hash(p.i*3+1,i+G.y)<.7&&!(i===G.me&&wished(p)))continue;const s=(i===G.me&&wished(p)?1.08:1)*A*(.88+rd*.055+hash(p.i,i+G.y*7)*(.24+clamp(room(i)/150000,0,.4)));if(s+faComp(p,s,i)<=room(i))b.push([i,Math.round(s/10)*10,Math.max(1,Math.min(4,prefY(p)+(hash(p.i,i*5)<.5?1:0)))])}
 if(rd===3&&!b.length&&war(p)>1.3){const s=Math.round(A*.99/10)*10;G.T.filter(t=>!hu(t.i)&&t.i!==p.ex&&s+faComp(p,s,t.i)<=room(t.i)&&roster(t.i).length<SLOT).sort((x,y)=>room(y.i)-room(x.i)).slice(0,2).forEach(t=>b.push([t.i,s,prefY(p)]))}return b}
function faRound(offers,rd){const out=[],TH=[0,1.14,1.05,.94][rd];for(const p of faPool()){if(p.t>=0||!G.P[p.i])continue;const A=p.ak||(p.ak=ask(p)),o=offers[p.i],b=faBids(p,rd);if(o&&p.bk!==G.y&&o.sal+faComp(p,o.sal)<=room(G.me)&&roster(G.me).length<lim(G.me))b.push([G.me,o.sal,o.yr]);
  const q=b.map(x=>[...x,mood(p,x[1],x[2],x[0],A).q]).sort((a,b)=>b[3]-a[3]),w=q[0],mine=q.find(x=>x[0]===G.me);
  if(rd===2&&p.fdec&&mlFA(p)&&mlW(p)&&(!w||w[3]<1.1)&&rnd()<mlbOdds(p)*.5){out.push([p.i,-2,0,0,!!o,[],p.n]);goMLB(p,'海外FA');continue}
  if(w&&w[3]>=TH){const c=faComp(p,w[1],w[0]),dc=p.fdec,ex=p.ex,rk=faRank(p),sal0=p.sal;if(w[0]===G.me)money('bon',0);const wy=dc?(ex===w[0]?'残留':p.fw==='home'&&homeL(p,w[0])||homeL(p,w[0])>1&&w[1]<=p.sal*1.1?'地元の近く':p.fw==='win'?'優勝を争える球団':p.fw==='play'?'出場機会':w[1]>p.sal?'年俸の上積み':'環境を変えたい'):'';sign(p,w[1],w[2],w[0],dc?'FA移籍':'入団');delete p.fw;out.push([p.i,w[0],w[1],w[2],!!o,[],p.n,dc?(ex===w[0]?'残':'FA'):'',wy]);if(c&&ex!=null&&ex!==w[0])(G.cmp??=[]).push({p:p.i,n:p.n,to:w[0],ex,rk,sal:sal0});if(war(p)>2.2)news(`${p.n}が${TEAMS[w[0]].n}${dc&&ex===w[0]?'に残留':'と合意'}（${yen(w[1])}×${w[2]}年）`,w[0]===G.me?'big':'',{t:'移籍',i:[p.i],s:clamp(Math.round(42+war(p)*4+(w[0]===G.me?10:0)),40,82)})}
  else if(o){const best=q.find(x=>x[0]!==G.me);out.push([p.i,-1,0,0,true,rd>=3?['条件が折り合わず']:!mine?['予算か支配下の枠が足りません']:best&&best[3]>mine[3]?[`${TEAMS[best[0]].n}が年${yen(best[1])}前後を提示しています`]:mine[3]<.94?['希望に届いていません']:['ほかの球団の話も聞いてから決めたいそうです'],p.n])}}
 if(rd===3)for(const p of faPool())if(p.fdec&&p.ex!=null&&!hu(p.ex)&&!p.fr&&roster(p.ex).length<SLOT){const ex=p.ex,s=Math.round(Math.min(p.ak||ask(p),p.sal*1.05)/10)*10;if(s>room(ex))team(ex).bud+=Math.ceil(s-room(ex));sign(p,s,1,ex,'残留');delete p.fw;out.push([p.i,ex,s,1,!!offers[p.i],[],p.n,'残','残留'])}
 autoComp();return out}
// ---- FAの補償（人的補償か金銭） ----
const compCash=(c,man)=>Math.round(c.sal*({A:[.8,.5],B:[.6,.4]})[c.rk][man?1:0]);
const protVal=p=>Math.max(war(p),0)*.9+Math.max(fut(p),0)*.75-(p.sal>market(war(p))*2.5?1.5:0);
const protAuto=i=>roster(i).filter(p=>!p.fr&&!p.nw&&!p.rk).sort((a,b)=>protVal(b)-protVal(a)).slice(0,28).map(p=>p.i);
function compList(c){const pr=new Set(c.to===G.me?(G.prot||protAuto(G.me)):protAuto(c.to));return roster(c.to).filter(p=>!p.fr&&!pr.has(p.i)&&!p.nw&&!p.rk&&p.i!==c.p).sort((a,b)=>protVal(b)-protVal(a))}
function compDo(c,pid){const v=compCash(c,!!pid);team(c.to).spent+=v;team(c.ex).bud+=v;if(c.to===G.me)money('bon',-v);if(c.ex===G.me)money('trin',v);if(pid){const q=G.P[pid];cleanOrd(c.to,pid);q.t=c.ex;q.lv=2;q.mv.push(`${G.y-1}年オフ 人的補償 ${TEAMS[c.to].n}→${TEAMS[c.ex].n}`);news(`${c.n}の人的補償で${q.n}が${TEAMS[c.ex].n}へ`,c.to===G.me||c.ex===G.me?'big':'')}G.cmp=G.cmp.filter(x=>x!==c);return pid}
const compPick=c=>{const b=compList(c)[0];return b&&protVal(b)>.95&&roster(c.ex).length<SLOT?b.i:0};
function autoComp(){for(const c of(G.cmp||[]).slice())if(!hu(c.to)&&!hu(c.ex))compDo(c,compPick(c))}
// ---- トレード（理由つき） ----
const faLeft=p=>p.fr?9:p.fa||p.sv>=8?0:8-p.sv;
const faNear=p=>!p.fr&&p.yr<=1&&(p.fa||p.sv>=7);
// 球団の立場：優勝争い win／若返り build／年俸を減らしたい pay
function stance(i){const t=team(i),l=TEAMS[i].lg;if(t.cr)return{win:false,build:true,pay:true};let r;if(G.ph==='season'&&t.w+t.l>25)r=table(l).findIndex(x=>x.i===i);else r=G.rank?G.rank[l].indexOf(i):2.5;const h=hash(i,G.y*13);return{win:r<=2&&h<.85,build:r>=4||(r===3&&h<.4),pay:room(i)<t.bud*(.025+h*.03)||(h>.8)}}
const SPR={P:9,Q:10,C:3,1:2,2:2,3:2,S:2,O:6};
function depthN(i,p,ex=[]){return roster(i).filter(x=>x.pos===p.pos&&!ex.includes(x.i)&&x.i!==p.i&&war(x)>=war(p)).length}
function tv(i,p,st,ex){const w=Math.max(0,war(p)),f=Math.max(0,fut(p));let a=.55,b=.6;if(st.win){a=.78;b=.38}if(st.build){a=.36;b=.82}let v=Math.pow(w*a+f*b,1.45)*10;if(faNear(p))v*=st.build?.55:st.win?.95:.78;const d=depthN(i,p,ex);v*=d>=(p.pos==='O'?4:'PQ'.includes(p.pos)?7:2)?.78:d===0?1.14:1.04;const over=Math.max(0,p.sal-market(war(p)));v-=over/(st.pay?1100:1900)*Math.min(Math.max(1,p.yr),3);return crOn(i,p)?v*.5:v}
const CU=450; // 金銭1単位（万円）
// 複数人の価値。A=受け取る側の評価、B=手放す側の評価（大きい順）。2人目からは枠を使うので割り引き、見返りのない放出は重く見る
const TMAX=5,TW=[1,.62,.4,.25,.15];
function dealV(A,B){const s=(x,y)=>y-x;A.sort(s);B.sort(s);return[A.reduce((a,v,k)=>a+v*(v<0?1:TW[k]??.1),0),B.reduce((a,v,k)=>{const w=TW[k]??.1;return a+v*(v<=0?1:w+Math.max(0,.8-w)*(1-clamp((A[k]||0)/v,0,1)))},0)]}
function tradeEval(i,give,get,cash=0){// give:自分→相手, get:相手→自分, cash:自分が払う金額（マイナスは受け取る）
 const st=stance(i),A=give.map(x=>G.P[x]),B=get.map(x=>G.P[x]);
 let[a,b]=dealV(A.map(p=>tv(i,p,st,get)),B.map(p=>tv(i,p,st,[])));const sA=A.reduce((s,p)=>s+p.sal,0),sB=B.reduce((s,p)=>s+p.sal,0),rel=sB-sA;a+=cash>0?cash/CU:0;b+=cash<0?-cash/CU:0;
 const say=[];if(rel>2000&&st.pay){a+=rel/2600;say.push('年俸を減らせるので歓迎')}else if(rel>6000){a+=rel/11000;say.push('年俸の負担が減るのは助かる')}
 if(b<0){a-=b;b=0}
 if(B.some(p=>crOn(i,p)))say.push('経営難なので、少ない見返りでも放したい');
 if(A.some(faNear))say.push(st.win?'FAが近くても、今季勝つために欲しい':'FAが近い選手には大きな見返りを出しにくい');if(B.some(p=>faNear(p)&&war(p)>1))say.push('FAで失う前に、見返りがほしい');
 if(st.build&&A.some(p=>p.age<=25&&fut(p)>1))say.push('若い選手を集めたい');if(st.win&&A.some(p=>war(p)>1.5))say.push('優勝争いの戦力になる');if(A.some(p=>war(p)>.6&&depthN(i,p,get)<=1))say.push('足りない守備位置が埋まる');
 const why=[],nR=roster(i).length+give.length-get.length,mR=roster(G.me).length-give.length+get.length;if(give.length>TMAX||get.length>TMAX)why.push(`出せるのは${TMAX}人ずつまでです`);if(nR>SLOT&&give.length>get.length)why.push('相手球団が支配下70人を超えます');if(mR>lim(G.me)&&get.length>give.length)why.push(`自分の球団が${lim(G.me)}人を超えます`);if(B.some(p=>p.pos==='C')&&roster(i).filter(p=>p.pos==='C').length-B.filter(p=>p.pos==='C').length+A.filter(p=>p.pos==='C').length<2)why.push('相手の捕手が足りなくなります');if(rel<0&&room(i)+rel-Math.min(0,cash)*0<0)why.push('相手球団の予算を超えます');if(rel>0&&room(G.me)-rel<0)why.push('自分の球団の予算を超えます');if(cash>0&&cash>team(G.me).fund)why.push('球団の資金が足りません');if(cash<0&&-cash>team(i).base*.06)why.push('相手が出せる金額を超えています');
 if(nR<45)why.push('相手の人数が足りません');const q0=(a+.4)/((b+.4)*diff().tq),q=cash>=0&&ofrHit(i,give,get)?Math.max(1,q0):q0;return{q,say,block:why,msg:why[0]||(q>=1?'応じてくれそうです':q>=.85?'あと少しだけ見返りが足りません':q>=.6?'こちらの出す見返りが足りません':'見返りがまったく足りず、断られます')}}
function mvTrade(a,b,give,get,why){for(const[L,o,n]of[[give,a,b],[get,b,a]])for(const id of L){const p=G.P[id];cleanOrd(o,id);p.t=n;p.lv=2;p.mv.push(`${G.y}年 トレード ${TEAMS[o].n}→${TEAMS[n].n}`)}
 const nm=(L)=>L.map(x=>G.P[x].n).join('・')||'金銭';news(`トレード：${TEAMS[a].n} ${nm(give)} ⇔ ${TEAMS[b].n} ${nm(get)}${why?`（${why}）`:''}`,a===G.me||b===G.me?'big':'',{i:[...give,...get],s:a===G.me||b===G.me?78:clamp(Math.round(42+Math.max(...[...give,...get].map(x=>war(G.P[x])))*4),40,66)});for(const i of[a,b])if(au(i)&&(i!==G.me||G.ph!=='off'))autoDepth(i)}
function trade(i,give,get,cash=0){const e=tradeEval(i,give,get,cash);if(e.block.length||e.q<1||give.length+get.length<1||(!give.length&&!(cash>0))||(!get.length&&!(cash<0)))return e;mvTrade(G.me,i,give,get);if(cash>0){money('trout',-cash);team(i).bud+=cash}if(cash<0){money('trin',-cash);team(i).spent+=-cash}G.ofr=(G.ofr||[]).filter(o=>!o.give.concat(o.get).some(x=>give.includes(x)||get.includes(x)));return{...e,ok:1}}
// CPU a が b に持ちかける案を1つ作る。a,b とも自分の立場で得と思える組み合わせだけ
// 今年のトレードで来た選手は、すぐには出さない
const newT=p=>!!p.mv?.at(-1)?.startsWith(`${G.y}年 トレード`);
function mkOffer(a,b){const sa=stance(a),sb=stance(b),of=new Set((G.ofr||[]).flatMap(o=>o.give)),ok=p=>!kept(p)&&!newT(p)&&!of.has(p.i)&&!p.rk&&p.inj<30&&!(p.age<=20&&p.h.length<1),Ra=roster(a).filter(ok),Rb=roster(b).filter(ok),kinds=[];
 if(sa.pay)kinds.push(['年俸を減らしたい',Ra.filter(p=>p.sal>=7000&&p.sal>market(war(p))*1.1&&war(p)>.2),Rb.filter(p=>p.sal<4000&&war(p)<1.6)]);
 if(!sa.win)kinds.push(['FAで失う前に若手と交換したい',Ra.filter(p=>faNear(p)&&war(p)>1.3),Rb.filter(p=>p.age<=25&&fut(p)>.9&&war(p)<2.4)]);
 if(sa.build)kinds.push(['若手に切り替えたい',Ra.filter(p=>p.age>=29&&war(p)>1.2),Rb.filter(p=>p.age<=25&&fut(p)>.8&&war(p)<2.2)]);
 if(sa.win)kinds.push(['優勝のために即戦力がほしい',Ra.filter(p=>p.age<=25&&fut(p)>.8&&war(p)<1.8),Rb.filter(p=>war(p)>1.2&&(faNear(p)||p.age>=28)&&depthN(a,p)<=(p.pos==='O'?2:'PQ'.includes(p.pos)?5:1))]);
 kinds.push(['お互いの足りない守備位置を埋めたい',Ra.filter(p=>war(p)>.3&&depthN(a,p)>=(p.pos==='O'?3:'PQ'.includes(p.pos)?6:1)),Rb.filter(p=>war(p)>.3&&depthN(a,p)<=1&&depthN(b,p)>=1)]);
 const L=kinds.filter(k=>k[1].length&&k[2].length);if(!L.length)return null;const[why,A,B]=pick(L);let best=null,bv=0;const ra=room(a),rb=room(b);for(let k=0;k<90;k++){const x=pick(A),y=pick(B);if(x===y)continue;const ds=x.sal-y.sal;if(ds>0&&ds>rb||ds<0&&-ds>ra)continue;const ga=(tv(a,y,sa,[x.i])+(ds>0&&sa.pay?ds/2600:0)+.6)/(Math.max(0,tv(a,x,sa,[]))+.6),gb=(tv(b,x,sb,[y.i])+(ds<0&&sb.pay?-ds/2600:0)+.6)/(Math.max(0,tv(b,y,sb,[]))+.6);const v=Math.min(ga,gb);if(ga>=1&&gb>=(b===G.me?.8:.98)&&v>bv&&Math.max(ga,gb)<2.6){bv=v;best={a,b,give:[x.i],get:[y.i],why}}}
 return rnd()<(b===G.me?.4:.2)&&mkMulti(a,b,A,B,why,Ra,Rb,sa,sb)||best}
// 1対1で釣り合わない分を、ほかの選手を足して埋める（3人ずつまで）
function mkMulti(a,b,A,B,why,Ra,Rb,sa,sb){const sal=L=>L.reduce((s,p)=>s+p.sal,0),q=(i,s,I,O)=>{const[x,y]=dealV(I.map(p=>tv(i,p,s,O.map(z=>z.i))),O.map(p=>tv(i,p,s,[]))),d=sal(O)-sal(I);return(x+(d>0&&s.pay?d/2600:0)+.6)/(Math.max(0,y)+.6)},ex=p=>war(p)>.15||fut(p)>.6,Ea=Ra.filter(ex),Eb=Rb.filter(ex),ra=room(a),rb=room(b),na=roster(a).length,nb=roster(b).length,cN=(i,O,I)=>{const c=L=>L.filter(p=>p.pos==='C').length;return!c(O)||c(roster(i))-c(O)+c(I)>=2};let best=null,bv=0;
 for(let k=0;k<10;k++){let X=[pick(A)],Y=[pick(B)],ga=q(a,sa,Y,X),gb=q(b,sb,X,Y);for(let n=0;n<3;n++){const up=ga<=gb,S=up?Y:X,E=up?Eb:Ea;if(S.length>=3||!E.length)break;let m=null;for(let j=0;j<8;j++){const z=pick(E);if(X.includes(z)||Y.includes(z))continue;const X2=up?X:[...X,z],Y2=up?[...Y,z]:Y,u=q(a,sa,Y2,X2),v=q(b,sb,X2,Y2);if(!m||Math.min(u,v)>Math.min(m.u,m.v))m={X2,Y2,u,v}}if(!m)break;X=m.X2;Y=m.Y2;ga=m.u;gb=m.v;
  const d=X.length-Y.length,ds=sal(X)-sal(Y),v=Math.min(ga,gb);if(ga>=1&&gb>=(b===G.me?.8:.98)&&v>bv&&Math.max(ga,gb)<2.6&&!(ds>0&&ds>rb||ds<0&&-ds>ra)&&!(d>0&&nb+d>lim(b)||d<0&&na-d>SLOT)&&na-d>=45&&cN(a,X,Y)&&cN(b,Y,X)){bv=v;best={a,b,give:X.map(p=>p.i),get:Y.map(p=>p.i),why}}}}return best}
// いまの条件を相手に聞く。足りなければ何を足せばよいか、応じるならほかに誰をもらえるか。no=出したくない選手
function askT(i,give,get,cash=0,no=[]){const me=G.me,T0=(g,t,c=cash)=>tradeEval(i,g,t,c),ok=e=>!e.block.length&&e.q>=1,use=p=>!p.rk&&p.inj<60,L=[],add=(k,g,t,c,n)=>L.push({k,give:g,get:t,cash:c,add:n}),val=x=>tradeV(G.P[x]);
 const two=(C,n,f)=>{const o=[];for(let a=0;a<C.length;a++)for(let b=a+1;b<C.length;b++)if(f([C[a],C[b]]))o.push([[C[a],C[b]],val(C[a])+val(C[b])]);return o.sort((a,b)=>a[1]-b[1]).slice(0,n).map(x=>x[0])};
 const now=give.length&&get.length||get.length&&cash>0?T0(give,get):null;
 if(get.length&&!(now&&ok(now))){const C=roster(me).filter(p=>use(p)&&!give.includes(p.i)&&!no.includes(p.i)).map(p=>p.i),f=N=>ok(T0([...give,...N],get));
  if(give.length<TMAX){const S=C.map(x=>{const e=T0([...give,x],get);return[x,ok(e),e.q]}),Y=S.filter(x=>x[1]).map(x=>x[0]).sort((a,b)=>val(a)-val(b)),y=Y.find(x=>isP(G.P[x])!==isP(G.P[Y[0]]));for(const x of[...new Set([Y[0],y??Y[1]])])if(x!=null)add('give',[...give,x],get,cash,[x]);
   if(give.length<TMAX-1){const Z=S.filter(x=>!x[1]).sort((a,b)=>b[2]-a[2]).slice(0,14).map(x=>x[0]),W=two(Z,40,f);if(W[0]){add('give',[...give,...W[0]],get,cash,W[0]);const w=W.find(w=>!w.some(x=>W[0].includes(x)));if(w&&L.length<4)add('give',[...give,...w],get,cash,w)}
    else if(!L.length&&give.length<TMAX-2){let b=null;const V=Z.slice(0,9);for(let a=0;a<V.length;a++)for(const[p,r]of V.slice(a+1).flatMap((p,j,R)=>R.slice(j+1).map(r=>[p,r]))){const N=[V[a],p,r],v=N.reduce((s,x)=>s+val(x),0);if((!b||v<b[1])&&f(N))b=[N,v]}if(b)add('give',[...give,...b[0]],get,cash,b[0])}}}
  if(get.length>1)for(const x of get.slice().sort((a,b)=>val(a)-val(b))){const t=get.filter(y=>y!==x);if(give.length&&ok(T0(give,t))){add('drop',give,t,cash,[x]);break}}
  for(const c of[1000,3000,5000,10000,20000,30000])if(c>cash&&ok(T0(give,get,c))){add('cash',give,get,c,[]);break}
  return{k:'need',L}}
 if(give.length&&get.length<TMAX){const C=roster(i).filter(p=>use(p)&&!get.includes(p.i)).map(p=>p.i).sort((a,b)=>val(b)-val(a)),Y=C.filter(x=>val(x)>.3&&ok(T0(give,[...get,x]))).slice(0,get.length?4:3);for(const x of Y)add('get',give,[...get,x],cash,[x]);
  if(!get.length){const hi=Y.length?val(Y[0]):1e9,W=two(C.filter(x=>val(x)<hi&&val(x)>.5).slice(0,18),400,N=>ok(T0(give,N))).reverse(),w=W[0]&&W.find(w=>!w.some(x=>W[0].includes(x)));for(const x of[W[0],w])if(x)add('get',give,x,cash,x)}}
 return{k:'more',L}}
// 球団どうしの成立と、自分への打診
function cpuTrades(n,mine){for(let k=0;k<n;k++){const a=ri(12),b=ri(12);if(a===b||hu(a)||hu(b))continue;const o=mkOffer(a,b);if(o)mvTrade(a,b,o.give,o.get,o.why)}
 if(G.mode==='mgr'){G.ofr=[];if(rnd()<(G.ph==='season'?.3:.7))wishTrade();return}
 ofrSweep();for(let k=0;k<mine&&G.ofr.length<4;k++){const a=ri(12);if(a===G.me||G.ofr.some(o=>o.a===a))continue;const o=mkOffer(a,G.me),e=o&&tradeEval(a,o.get,o.give);if(o&&e.q>=1&&!e.block.length){o.id=(G.oid=(G.oid||0)+1);o.till=G.ph==='season'?Math.min(G.day+21,G.ms.dead):0;G.ofr.push(o);news(`${TEAMS[a].n}からトレードの打診（${o.why}）`,'heal')}}}
// 自分の選手を出したとき、各球団から引き出せそうな相手を探す
function shop(pid){const x=G.P[pid],o=[],vx=tradeV(x);for(const t of G.T){if(t.i===G.me)continue;const c=roster(t.i).filter(p=>!p.rk&&p.inj<60).map(p=>[p,tradeV(p)]).sort((a,b)=>b[1]-a[1]),f=L=>{const e=tradeEval(t.i,[pid],L);return!e.block.length&&e.q>=1?e:null};let top=1e9;for(const[p,v]of c){if(v<vx*.35)break;const e=f([p.i]);if(e){o.push({a:t.i,give:[p.i],get:[pid],why:e.say[0]||'お互いの戦力になる',v});top=v;break}}
  const C=c.filter(z=>z[1]<top&&z[1]>Math.max(.5,vx*.12)).slice(0,12);let b=null;for(let j=0;j<C.length;j++)for(let k=j+1;k<C.length;k++){const v=C[j][1]+C[k][1];if(v>(b?.v??vx*.5)){const e=f([C[j][0].i,C[k][0].i]);if(e)b={a:t.i,give:[C[j][0].i,C[k][0].i],get:[pid],why:e.say[0]||'お互いの戦力になる',v}}}if(b)o.push(b)}
 const S=n=>o.filter(z=>z.give.length===n).sort((a,b)=>b.v-a.v);return[...S(1).slice(0,8),...S(2).slice(0,5)]}
// 相手が放出を考えていそうな選手
function outList(i){const st=stance(i);return roster(i).filter(p=>!p.rk).map(p=>{const w=war(p);return[p,crOn(i,p)?'経営難で放出したい':faNear(p)&&w>1&&!st.win?'FAで失う前に放出も':st.pay&&p.sal>=7000&&p.sal>market(w)*1.1?'年俸が負担':st.build&&p.age>=30&&w>1?'若返りのため':w>.6&&depthN(i,p)>=(p.pos==='O'?4:'PQ'.includes(p.pos)?8:2)?'同じ守備位置に選手が多い':'']}).filter(x=>x[1]).sort((a,b)=>war(b[0])-war(a[0])).slice(0,7)}
// 届いた打診は、その条件なら期限まで必ず応じる（金銭を足してもよい）
const sameL=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x)),ofrHit=(i,give,get)=>(G.ofr||[]).some(o=>o.a===i&&sameL(o.get,give)&&sameL(o.give,get)&&ofrOK(o));
// いま成立させられない理由（なければ空）
const ofrBlk=o=>tradeEval(o.a,o.get,o.give).block[0]||'';
// 事情が変わった打診は取り下げて知らせる。自分の側の都合（年俸の余りや人数）では取り下げない
function ofrSweep(){G.ofr=(G.ofr||[]).filter(o=>{if(!canTrade()||(G.ph==='season'&&!(o.till&&G.day<=o.till))||!o.get.every(x=>G.P[x]?.t===G.me))return false;const h=o.get.map(x=>G.P[x]).find(p=>p.inj>=45),why=!o.give.every(x=>G.P[x]?.t===o.a)?'選手が球団を離れたため':h?`${h.n}のケガのため`:tradeEval(o.a,o.get,o.give).block.some(b=>b.startsWith('相手'))?'相手球団の事情のため':'';if(why)news(`${TEAMS[o.a].n}がトレードの打診を取り下げました（${why}）`,'heal');return!why})}
function ofrOK(o){return canTrade()&&(G.ph!=='season'||(o.till&&G.day<=o.till))&&o.give.every(x=>G.P[x]?.t===o.a)&&o.get.every(x=>G.P[x]?.t===G.me)}
// ---- オフの進行 ----
const STG=[['policy','経営方針','10月'],['cut','引退・戦力外','10月〜11月'],['renew','契約更改','11月〜12月'],['fa','FA市場','11月〜1月'],['gd','現役ドラフト','12月'],['market','補強とコーチ','12月〜1月'],['moves','オフの動き','1月'],['camp','春季キャンプ','2月〜3月']];
function offNews(){for(const[n,i,l]of(G.aw||[]).flatMap((w,l)=>['MVP','新人王'].filter(k=>w?.[k]).map(k=>[k,w[k],l]))){const p=G.P[i];if(p&&p.t>=0)news(`${LN[l]}の${n}は${TEAMS[p.t].n}の${p.n}`,'',{s:n==='MVP'?72:60,t:'表彰',i:[i]})}for(const r of(G.ret||[]).filter(r=>r[3]>=12).sort((a,b)=>b[3]-a[3]).slice(0,4))news(`${TEAMS[r[0]].n}の${r[1]}が現役引退（${r[2]}歳）`,r[0]===G.me?'big':'',{s:r[0]===G.me?74:58,t:'引退',i:[],d:{t:`${r[5]}`}})}
function toOff(){G.acn={y:G.y,L:achChk()};G.snap={};for(const p of Object.values(G.P))if(!p.rk)G.snap[p.i]=[p.t,p.n,p.pos];if(!(G.mode==='mgr'?settleM():settle()))return false;G.ph='off';yearEnd();offNews();genOv();mlPre();if(G.mode==='mgr')jobEval();return true}
function stCut(){crSell();cpuTrades(5,2);for(const t of G.T)if(!hu(t.i))cpuCut(t.i);G.stage='renew';for(const p of Object.values(G.P)){delete p.ak}}
function stRenew(){if(hu(G.me))for(const p of need2(G.me)){// 未更改のまま進めたら、FA権があれば宣言、なければ希望額で自動更改
   if(p.fr)release(p,'契約満了');else if(faOK(p)&&war(p)>.8)faDeclare(p);else sign(p,nego(p,'r').cur,1,G.me)}crOut();mlCpu();for(const t of G.T)if(!hu(t.i))cpuRenew(t.i);G.stage='fa';for(const p of Object.values(G.P)){delete p.ak}}
function stFa(offers,rd){let r=[];if(rd)r=faRound(offers||{},rd);else for(let k=1;k<=3;k++)r.push(...faRound(offers||{},k).filter(x=>x[1]!==-1||k===3));if(!rd||rd>=3)G.stage='gd';return r}
const faDone=()=>{for(const c of(G.cmp||[]).slice())compDo(c,c.ex===G.me?0:compPick(c));crBack();G.stage='gd'};
// 毎年、海外に架空の選手を加える。強い選手の数が初めの年から減らないように補う
let ovB=null;function genOv(){G.ovx??=[];G.ovx.forEach((p,j)=>{if(p&&p.age+G.y-p.y>36)G.ovx[j]=0});for(let k=0;k<45;k++){const pit=rnd()<.52,u=pit?(rnd()<.5?'P':'Q'):pick(['1','1','3','O','O','2','C']),lv=pick(['3A','3A','3A','MEX','KBO','MLB']),b={'3A':47,MEX:41,KBO:49,MLB:53}[lv];G.ovx.push({n:pick(FF)+' '+pick(FN),en:'',lg:lv,tm:pick(lgT(lv))||'',y:G.y,age:22+ri(9),pos:u,bt:rnd()<.35?'L':'R',th:rnd()<.25?'L':'R',sec:'',r:(pit?[b+4,b-2,b,b,u==='P'?80:22]:[b-4,b+4,b-1,u==='1'?28:45,54,u==='1'?40:48]).map(v=>Math.round(clamp(v+rn()*9,1,97))),k:22,gp:23})}
 ovB??=(()=>{const o=[[],[]];for(let i=0;i<OV.length;i++){if(OV[i][21])continue;const p=ovP(i,0),v=ovr(p);if(v>=90)o[0].push(p);else if(v>=80)o[1].push(p)}return o})();
 const L=ovList(),n=[L.filter(p=>p.v>=90).length,L.filter(p=>p.v>=80&&p.v<90).length];[0,1].forEach(t=>{const B=ovB[t];if(!B.length)return;for(let k=Math.min(t?34:8,Math.round(B.length*.9)-n[t]);k>0;k--){const b=pick(B),c=rn()*1.5,lg=rnd()<.86?'MLB':rnd()<.6?'3A':'KBO';G.ovx.push({n:pick(FF)+' '+pick(FN),en:'',lg,tm:pick(lgT(lg))||'',y:G.y,age:22+ri(7),pos:b.pos,bt:b.bt,th:b.th,sec:b.sec||'',r:b.r.map(v=>Math.round(clamp(v+c+rn()*3,1,118))),k:Math.round(b.k),gp:b.gp})}});
 genJr();G.ovx.forEach(p=>{if(p)p.en||(p.en=p.n)});ovK=''}
function stMarketEnd(){crNew();for(const t of G.T)if(!hu(t.i)){cpuForeign(t.i);cpuFill(t.i);cpuCoach(t)}
 // 引退しなかった無所属選手の整理と、海外の新しい選手の追加
 for(const p of Object.values(G.P))if(p.t<0&&(p.age>=33||war(p)<-.5||rnd()<.4)){keepC(p);delete G.P[p.i]}
 G.stage='policy'}
function cpuCoach(t){for(const c of COACH){const x=t.co[c[0]];if(!x||x.yr<=0){const rm=room(t.i)+(x?x.sal:0);const s=rm>30000?4:rm>12000?3:2;t.co[c[0]]=mkCoach(c[0],clamp(s+(rnd()<.3?1:0),1,5))}}}
const coachCost=c=>c.sal;
function hire(k,j){const c=G.cands[k][j],t=team(G.me);const o=t.co[k]&&!t.co[k].ex?t.co[k].sal:t.co[k]?.sal||0;if(c.sal-o>room(G.me))return false;t.co[k]={...c,yr:2};G.cands[k].splice(j,1);return true}
const keepCoach=k=>{const c=team(G.me).co[k];if(c){c.yr=2;delete c.ex}};
function stCamp(){delete G.owf;for(const t of G.T)if(au(t.i))roster(t.i).forEach(p=>{if(G.y%2||!p.tr)autoTrain(p)});for(const k in team(G.me).co){const c=team(G.me).co[k];if(c?.ex)keepCoach(k)}for(const p of Object.values(G.P)){grow(p,1/6);p.inj=Math.max(0,p.inj-120);delete p.ak;delete p.nego;delete p.ex}delete G.ng;G.neg={};G.cmp=[];G.ofr=[];delete G.prot;startSeason()}
function stGd(want){const r=gdRun(want);G.stage='market';delete G.gd;offQ(12);cpuTrades(9,3);return r}
// ---- 選手の人気とファン ----
// p.pp=人気(1〜99)、p.p0=前の月の人気、p.jt/p.jy/p.mvn=今の球団、入った年、移籍の回数、p.ks=甲子園の実績の番号、p.am=架空の新人のアマチュア成績
// t.s0=始めた時のスター性の差（元の球団のまま始めた時と、前の版のデータ）。ここからの変化が集客に出る
// 実在の選手の人気は、成績、年俸、在籍年数からの目安。甲子園の実績は優勝校と準優勝校の記録で確かめたものだけ
const KOS={田中将大:['2005年夏 優勝、2006年夏 準優勝',26],堂林翔太:['2009年夏 優勝',16],浅村栄斗:['2008年夏 優勝',8],大城滉二:['2010年 春夏連覇',8],藤浪晋太郎:['2012年 春夏連覇',28],森友哉:['2012年 春夏連覇',16],田村龍弘:['2012年 春夏とも準優勝',8],小島和哉:['2013年春 優勝',8],髙橋光成:['2013年夏 優勝',12],平沼翔太:['2015年春 優勝',10],小笠原慎之介:['2015年夏 優勝',14],平沢大河:['2015年夏 準優勝',10],清宮幸太郎:['2015年夏 1年生で4強',32],村上頌樹:['2016年春 優勝',12],入江大生:['2016年夏 優勝',10],西川愛也:['2017年夏 優勝',8],清水達也:['2017年夏 優勝',6],中村奨成:['2017年夏 準優勝、1大会6本塁打の新記録',28],安田尚憲:['2017年春 準優勝',12],根尾昂:['2018年 春夏連覇',36],藤原恭大:['2018年 春夏連覇',26],吉田輝星:['2018年夏 準優勝',34],石川昂弥:['2019年春 優勝',20],奥川恭伸:['2019年夏 準優勝',30],前川右京:['2021年夏 準優勝',14],松尾汐恩:['2022年春 優勝',18],前田悠伍:['2022年春 優勝',20],山田陽翔:['2022年春 準優勝',26],浅野翔吾:['2022年夏 8強',30],佐藤龍月:['2024年春 優勝',14],石垣元気:['2024年春 優勝',18],今朝丸裕喜:['2024年春 準優勝',14]},KOSK=Object.keys(KOS);
// 新人のアマチュア時代。am=[区分,大会の結果か所属リーグ,成績…,長所,短所]
const AMC=['高校','大学','社会人','独立'],KST=['甲子園の出場なし','甲子園に出場','甲子園8強','甲子園4強','甲子園 準優勝','甲子園 優勝'],ULG=['東京六大学','東都大学','関西学生','関西六大学','首都大学','仙台六大学','愛知大学','九州六大学','地方リーグ'],TST=['都市対抗の出場なし','都市対抗に出場','都市対抗8強','都市対抗4強','都市対抗 準優勝','都市対抗 優勝'],ILG=['四国アイランドリーグ','BCリーグ'];
const AMB=[['ヒットを打つのがうまい','長打力が魅力','選球眼がいい','足が速い','肩が強い','守備がうまい'],['当てるのに苦労しそう','長打は少なめ','ボール球に手を出しがち','足は速くない','肩は並','守備に課題がある']],AMP=[['球に力がある','制球がいい','重い球で長打を防ぐ','変化球が鋭い','スタミナがある'],['球の力はこれから','制球に課題がある','一発を浴びやすい','決め球がほしい','長い回は不安']];
function mkAm(p,tier){const c=AMC.indexOf(p.cat),pit=isP(p),z=(3-tier)*.34+rn()*1.05,st=z>2.35?5:z>1.95?4:z>1.55?3:z>1.05?2:z>.15?1:0,r=p.r,a=[c];
 const hi=pit?[0,1,2,3]:[0,1,2,3,4,5],ad=pit?[0,2,-6,2]:[6,4,0,-7,-9,-5],v=k=>r[k]+ad[k],s=hi.slice().sort((x,y)=>v(y)-v(x)),x=clamp((r[0]+r[1]-62)/45+rn()*.5,-1,1.5);let f=[20,10,4,1][tier];
 if(c===0){const g=st?[0,1+ri(2),3,4,5,5+ri(2)][st]:0;a.push(st);if(pit){const ip=g*(6+ri(3)),er=Math.max(0,Math.round(ip/9*clamp(2.6-x*1.3+rn()*.7,.2,6)));a.push(g,ip,er,Math.round(ip*clamp(.95+x*.25+rn()*.12,.5,1.6)),0)}else{const ab=g*4,h=Math.round(ab*clamp(.31+x*.09+rn()*.07,.05,.62));a.push(g,ab,h,g?Math.max(0,Math.min(h,Math.round(g*clamp(.12+(r[1]-25)*.012+rn()*.22,0,1.1)))):0,clamp(Math.round(r[1]*.62+rn()*9),0,90))}
  f+=[0,8,18,29,40,52][st]*clamp(.8+x*.32+rn()*.2,.4,1.45);if(!pit&&a[5]>=3)f+=10;if(pit&&a[5]>=40)f+=8}
 else if(c===1){const l=rnd()<.24?0:rnd()<.3?1:2+ri(7);a.push(l);if(pit)a.push(clamp(Math.round(10+x*6+rn()*4),0,38),clamp(Math.round(8+rn()*3),0,25),Math.round(clamp(2.3-x*.7+rn()*.45,.6,5.5)*100),0);else a.push(Math.round(clamp(.285+x*.045+rn()*.025,.18,.43)*1000),clamp(Math.round((r[1]-12)*.28+rn()*3),0,26),0,0);const jp=tier<2&&rnd()<[.5,.16][tier]?1:0;a.push(jp);f+=[14,8,4,3,3,2,2,2,0][l]*(1+Math.max(0,x)*.6)+jp*14}
 else{a.push(c===2?st:ri(2));if(pit)a.push(ri(6)+Math.max(0,Math.round(4+x*3)),ri(6)+1,Math.round(clamp(2.7-x*.7+rn()*.5,.8,6)*100),0);else a.push(Math.round(clamp(.285+x*.05+rn()*.03,.18,.42)*1000),clamp(Math.round((r[1]-8)*.2+rn()*2.5),0,24),0,0);a.push(0);f+=c===2?[0,2,5,8,12,16][st]:1}
 p.pp=p.pp0=Math.round(clamp(f+rn()*5,1,97));a.push(c===0&&st>=3?1:p.pp>=60?2:tier<2&&p.pp<16?3:0,s[0],s.at(-1));p.am=a}
// 画面に出す文。[成績, 寸評]
function amT(p){const a=p.am;if(!a)return null;const pit=isP(p),c=a[0],n=a.length,W=pit?AMP:AMB;let s;if(c===0)s=KST[a[1]]+(pit?a[2]?`　${a[2]}試合 防御率${(a[4]*9/Math.max(1,a[3])).toFixed(2)} ${a[5]}奪三振`:'':`${a[2]?`　${a[2]}試合 打率${avg3(a[4]/Math.max(1,a[3]))} ${a[5]}本塁打`:''}　高校通算${a[6]}本塁打`);
 else s=(c===1?ULG[a[1]]+(a[1]<8?'リーグ':'')+(a[6]?'　大学日本代表':''):c===2?TST[a[1]]:ILG[a[1]])+`　通算 ${pit?`${a[2]}勝${a[3]}敗 防御率${(a[4]/100).toFixed(2)}`:`打率${avg3(a[2]/1000)} ${a[3]}本塁打`}`;
 return[s,`${W[0][a[n-2]]}。${W[1][a[n-1]]}。${['','甲子園をわかせた人気者。','知名度は全国区。','知名度は低いが、力はある。'][a[n-3]]}`]}
const legP=p=>{if(!p.cb&&!p.h.length)return 0;const c=career(p);return Math.min(36,c.h*.009+c.hr*.05+c.w*.16+c.sv*.06+c.hld*.045)};
const tenY=p=>p.t>=0&&p.jt===p.t?Math.max(0,G.y-p.jy+(G.ph==='season'||G.ph==='post'?1:0)):0,one=p=>p.mvn===0&&!p.fr&&(p.ji!=null||p.dy==null||p.jy-p.dy<=3),loy=p=>{const n=tenY(p);return one(p)?Math.min(13,Math.max(0,n-4)*1.3):Math.min(5,Math.max(0,n-5)*.6)};
// 実在の日本の選手の、始めの人気
function popNP(p){const q=p.hn||nk(p.n),d=HI?.d?(HI.d[q]||HI.d[q+'@'+TEAMS[p.o]?.id]):null,k=KOSK.indexOf(nk(p.n));p.jt=p.o;p.mvn=d?.[4]?1:0;p.jy=d?(d[4]?d[3]||2026:(d[0]||2025)+1):2027-clamp(p.age-22,1,15);p.pp=clamp(4+Math.max(0,war(p))*6.2+legP(p)*.9+Math.min(20,Math.sqrt(p.sal/1e4)*6.2)+loy(p)*(tenY(p)>=12?1.5:.7),2,92);if(k>=0){p.ks=k;p.pp+=KOS[KOSK[k]][1]*Math.max(.45,1-(p.age-18)*.035)}p.pp=Math.round(clamp(p.pp+(hash(p.i,411)-.5)*9,1,p.pp>88?97:93));p.p0=p.pp}
// 海外の選手の人気。メジャーで活躍した人ほど、来日した時の注目が大きい
const popOV=p=>{const w=Math.max(0,war(p)),h=(hash(+String(p.ix).replace('x','9'),613)-.5)*(p.lg==='MLB'?26:16);return Math.round(clamp((p.lg==='MLB'?16+w*8.5:p.lg==='KBO'?8+w*4.5:p.lg==='3A'?7+w*4.5:4+w*3.5)+(p.jp?24+w*3:0)+(p.tw?15:0)+(p.dad?4+p.dad.f*16:0)+h,2,99))};
const popL=v=>v>=85?'国民的スター':v>=68?'全国区の人気':v>=50?'人気選手':v>=32?'固定ファンが多い':v>=16?'少しずつ浸透':'まだ知られていない';
function trackP(p){if(p.pp==null){p.pp=p.o!=null&&!p.fk?null:Math.round(clamp(3+Math.max(0,war(p))*6+(p.fk?rnd()*9:3),1,80));if(p.pp==null)popNP(p)}if(p.t<0)return;if(p.jt==null){p.jt=p.t;p.jy=Math.min(G.y,...p.h.filter(h=>h[1]===p.t).map(h=>h[0]));p.mvn=0;p.ji=1}else if(p.jt!==p.t){p.jt=p.t;p.jy=G.y;p.mvn=(p.mvn||0)+1}p.p0??=p.pp}
// どれくらい試合に出ているか（0〜1）
const shr=p=>{if(p.t<0)return 0;const t=team(p.t),g=Math.max(1,t.w+t.l+t.d),q=p.tw&&!isP(p)?p.tw&&pitch(p).s.p:p.s.p,a=isP(p)||p.tw?(p.pos==='Q'?q[0]*2.9/g:q[1]*6.4/g+(q[0]-q[1])*2.5/g):0;return Math.min(1,Math.max(a,isP(p)?0:p.s.b[1]/g/3.7))};
// 毎月：出場と成績に近づいていく。下がる時はゆっくり
function popMon(){for(const p of Object.values(G.P)){trackP(p);if(p.t<0){p.p0=p.pp;p.pp=Math.round(Math.max(1,p.pp*.97)*10)/10;continue}const t=team(p.t),g=t.w+t.l+t.d;p.p0=p.pp;if(g<8)continue;const s=shr(p),f=Math.min(1,g/45),w=seasonWar(p)*143/g,T=clamp(9+clamp(w,-1,9)*6.6+legP(p)*.75+loy(p),1,98);
  if(T>p.pp)p.pp+=(T-p.pp)*.1*f;else p.pp-=(p.pp-T)*(p.inj>20?.03:s<.25?(p.age<=21?.035:.075):.055)*f;p.pp=Math.round(clamp(p.pp,1,99)*10)/10}
 for(const t of G.T)fanLog(t)}
// 年度末：表彰と、球団一筋の上積み
function popYear(){const ad=(p,v)=>{if(p)p.pp=Math.round(clamp(p.pp+v*(100-p.pp)/60,1,99)*10)/10};for(const a of G.aw||[])for(const k in AWN)if(a[k]&&G.P[a[k]])ad(G.P[a[k]],k==='MVP'?9:k==='新人王'?8:4);for(const p of Object.values(G.P)){trackP(p);if(p.t>=0&&one(p)&&tenY(p)>=6)ad(p,1.6)}}
// 球団のスター性：人気選手が1軍で試合に出るほど高い。集客は12球団の平均との差で動く
const ppW=p=>{const t=team(p.t),g=t.w+t.l+t.d;return p.lv!==1||p.inj>0?.08:G.ph!=='season'||g<12?.9:.25+.75*Math.min(1,shr(p)*1.25)},ppV=p=>Math.max(0,(p.pp??0)-30)*ppW(p)/100;
const starT=i=>roster(i).map(ppV).sort((a,b)=>b-a).slice(0,14).reduce((a,b)=>a+b,0);let stK='',stA=0;
const starD=i=>{const k=G.y+G.ph+G.day;if(stK!==k){stK=k;stA=G.T.reduce((a,t)=>a+starT(t.i),0)/12}return starT(i)-stA},SKC=.035,stD=t=>starD(t.i)-(t.s0||0),stE=t=>clamp(stD(t)*SKC,-.05,.07);
const ppN=p=>Math.round(ppV(p)*SKC*capOf(team(p.t))/10)*10;
// ファンの人数（万人）。全体2,218万人、阪神477万人は2025年の調査、ほかの球団の内訳は目安。人気50の時の人数から増減する
const FAN={t:477,g:395,h:235,f:200,c:165,db:150,d:140,m:95,e:95,b:93,l:90,s:83},fanC=(t,f=t.fans)=>FAN[TEAMS[t.i].id]*2**((f-50)/70);
const fanLog=t=>{const k=G.y*12+(G.ph==='season'?dateOf(Math.max(0,G.day-1)).getMonth():G.ph==='post'?9:1),L=t.fh??=[];if(L.at(-1)?.[0]===k)L.pop();L.push([k,Math.round(t.fans*10)/10]);if(L.length>14)L.shift()};
function fanS(i=G.me){const t=team(i),L=t.fh||[],n=fanC(t),at=m=>{const k=L.at(-1)?.[0];const x=L.filter(x=>x[0]<=k-m).at(-1);return x?fanC(t,x[1]):null},a=at(1),b=at(3)??(L.length?fanC(t,L[0][1]):null),y=at(12),r=b?n/b-1:0,H=(t.fy||[]).map((f,k)=>[Y0+k,f==null?null:fanC(t,f)]).filter(x=>x[1]!=null);return{n,H,d:a==null?null:n-a,y:y==null?null:n-y,r,tr:b==null?0:r>.045?2:r>.008?1:r<-.045?-2:r<-.008?-1:0,rk:1+G.T.filter(x=>x!==t&&fanC(x)>n).length}}
const FTR={2:'急に増えている',1:'増加傾向','0':'横ばい','-1':'減少傾向','-2':'急に減っている'};
// 人気の動きの理由
function popW(p){if(p.pp==null)return'';const o=[];if(p.ks!=null)o.push(`甲子園 ${KOS[KOSK[p.ks]][0]}`);if(!(p.t>=0))return o.join('');const n=tenY(p);if(one(p)&&n>=6)o.push(`${TEAMS[p.t].n}一筋${n}年`);const t=team(p.t),g=t.w+t.l+t.d;if(G.ph==='season'&&g>=20&&p.pp<(p.p0??p.pp)-.4)o.push(p.inj>0?'ケガで離れて下降中':shr(p)<.25?'出場が少なく下降中':'成績が振るわず下降中');else if(G.ph==='season'&&g>=20&&p.pp>(p.p0??p.pp)+.4)o.push('活躍して上昇中');return o.join('・')}
// ---- GMと親会社からの依頼 ----
// G.dem=いまの依頼 {fr:gm/own,k,v,st:0返事待ち 1引き受けた,g0,x0,n}。GM兼監督とGMは親会社から、監督はGMと親会社から届く
// 監督モードの関係の値は G.rg=GM、G.ro=親会社。GM側の親会社との関係は G.trust
const tg=(t=team(G.me))=>t.w+t.l+t.d,apr=p=>isP(p)?p.s.p[0]:Math.max(p.s.b[0],p.tw?pitch(p).s.p[0]:0),ygS=()=>roster(G.me).filter(p=>p.age<=24).reduce((a,p)=>a+apr(p),0);
const rgA=(k,v)=>{if(G.mode!=='mgr'){if(k==='own')G.trust=clamp(G.trust+v*.5,0,100);return}const q=k==='gm'?'rg':'ro';G[q]=clamp((G[q]??50)+v,0,100)};
const needA=p=>isP(p)?p.pos==='P'?.13:.3:.75;
function demNew(){const m=G.mode==='mgr',mo=dateOf(G.day-1).getMonth()+1,fr=m?(mo%2?'own':'gm'):'own';if(!m&&mo%2===0||mo>8)return null;const R=roster(G.me).filter(healthy),K=fr==='gm'?['mo','yg','mo']:m?['pop','win']:['pop','win','att','yg'];let k=K[Math.floor(rnd()*K.length)],p=null;
 if(k==='pop')p=R.filter(p=>p.pp>=40&&shr(p)<.8&&war(p)>-1).sort((a,b)=>b.pp*(1.2-shr(b))-a.pp*(1.2-shr(a)))[0];if(k==='mo')p=R.filter(p=>shr(p)<.6&&(p.age<=25||p.nwy===G.y||p.rk)&&war(p)>-.6).sort((a,b)=>potS(b)+war(b)*4-potS(a)-war(a)*4)[ri(3)];if((k==='pop'||k==='mo')&&!p)k='win';
 const t=team(G.me),g=tg(),d={fr,k,v:p?.i||0,st:0,g0:g,d0:G.day,m:mo};if(p)d.x0=apr(p);if(k==='win'){d.x0=[t.w,t.l];if(g&&pct(t)<.46)d.n=Math.max(7,Math.round(24*(pct(t)+.01)))}if(k==='att'){const a=t.att||[0,0];d.x0=a.slice();d.n=Math.round(Math.min(capOf(t)*.965,(a[1]?a[0]/a[1]:crowd(t))*1.004)/100)*100}if(k==='yg'){d.x0=ygS();d.n=Math.max(25,Math.round(d.x0/Math.max(1,g)*24+6))}return d}
function demS(d=G.dem){const t=team(G.me),g=Math.max(0,tg()-d.g0);if(d.k==='mo'||d.k==='pop'){const p=G.P[d.v];if(!p||p.t!==G.me)return{x:0,n:1,ng:1};const n=Math.max(1,Math.round((g||24)*needA(p)));return{x:Math.max(0,apr(p)-d.x0),n,u:'試合',inj:p.inj>0}}if(d.k==='win')return{x:t.w-d.x0[0],n:d.n||t.l-d.x0[1]+1,w:t.w-d.x0[0],l:t.l-d.x0[1]};if(d.k==='att'){const a=t.att||[0,0],h=a[1]-d.x0[1];return{x:h>0?Math.round((a[0]-d.x0[0])/h):0,n:d.n,u:'人'}}return{x:Math.max(0,ygS()-d.x0),n:d.n,u:'試合'}}
function demEnd(){const d=G.dem;G.demr=null;if(!d)return;const s=demS(d),p=G.P[d.v],ex=(d.k==='mo'||d.k==='pop')&&(!p||p.t!==G.me||p.inj>0&&s.x<s.n),ok=!!d.st&&!ex&&s.x>=s.n,v=!d.st?-4:ex?0:ok?9:-7;rgA(d.fr,v);if(d.st&&!ex&&d.fr==='own'&&G.mode==='mgr')G.trust=clamp(G.trust+(ok?2:-2),0,100);G.demr={...d,n:s.n,x:s.x,ok:ok?1:0,ex:ex?1:0,v,nm:p?.n};G.dem=null}
function demAns(ok){const d=G.dem;if(!d||d.st)return;if(ok)d.st=1;else{rgA(d.fr,-3);G.dem=null}}
// ---- 関係を深める手段 ---- 1か月に1回。同じことを続けると効き目が下がる
const actK=()=>rqKey(),actW=k=>Object.keys(ACT).find(w=>ACT[w].some(a=>a[0]===k)),actLeft=w=>G.ac?.k?.[w]===actK()?0:1,actN=k=>G.ac?.y===G.y&&G.ac.n[k]||0;
const ACT={mg:[['eat','食事に行く',50],['ask','面談で希望を聞く',0],['good','采配をほめる',0],['bad','采配を注意する',0],['prs','会見で監督を支持する',0],['vow','采配に口を出さないと約束',0],['pay','昇給する',0],['ext','契約を1年延ばす',0]],gm:[['geat','GMと食事に行く',0],['gtk','補強の相談をする',0],['gvow','編成に口を出さないと約束',0],['gyg','若手の育成を約束',0]],own:[['orep','チームの状況を報告',0],['oev','ファンとの催しに出る',0],['opr','会見で来月の勝ち越しを約束',0],['ogo','目標を1つ上げると約束',0]]};
const frm=()=>{const f=team(G.me).form||[];return f.length>=5?f.reduce((a,b)=>a+b,0)/f.length:0};
// できない理由。空ならできる
function actNo(k){const m=mgOf(G.me),t=team(G.me),off=G.ph!=='season';if(!actLeft(actW(k)))return'今月はもう済みました';if(['pay','ext','vow','gvow','gyg','ogo'].includes(k)&&actN(k))return'今年はもう済みました';if('good bad prs'.split(' ').includes(k)&&off)return'シーズン中だけ';if(k==='eat'&&t.fund<50)return'資金が足りません';if(k==='pay'&&t.fund<m.sal*.15)return'資金が足りません';if(k==='ext'&&m.yr>=4)return'契約が十分に残っています';if(k==='ogo'&&(G.goal<=1||off||G.day>G.last*.6))return G.goal<=1?'もう優勝が目標です':'シーズン前半だけ';if((k==='gyg'||k==='opr')&&(G.dem||off||dateOf().getMonth()>7))return G.dem?'ほかの依頼が残っています':'8月までのシーズン中だけ';return''}
function relAct(k){if(actNo(k))return null;const m=mgOf(G.me),t=team(G.me),f=frm(),n=actN(k),dn=[1,.6,.35][Math.min(2,n)];let v=0,s='';const mg=x=>{v=Math.round(x);m.rel=clamp(m.rel+v,0,100)},R=(w,x)=>{v=Math.round(x);rgA(w,v);if(w==='own'&&G.mode!=='mgr')v=Math.round(v*.5)};
 if(k==='eat'){money('ops',-50);mg(5*dn);s=n>1?'「毎回すみませんね」':'「野球の話は尽きませんね」'}
 else if(k==='ask'){mg(2);m.wi??=mgWish(m);s=`「${wiT(m.wi)}」`}
 else if(k==='good'){mg(f>0.05?5*dn:f>=-.1?1:-3);s=f>.05?'「選手たちのおかげです」':f>=-.1?'「まだまだこれからです」':'「負けが込んでいるのに、皮肉ですか」'}
 else if(k==='bad'){mg(f<-.1?-3:-7);m.sc=actK();s=f<-.1?'「分かっています。立て直します」':'「結果は出しているつもりですが」'}
 else if(k==='prs'){mg(f<-.1?8*dn:3*dn);if(f<-.1)G.trust=clamp(G.trust-2,0,100);s=f<-.1?'「苦しい時に、救われました」':'「期待に応えます」'}
 else if(k==='vow'){mg(7);m.vw=G.y;s='「任せてもらえるなら、力を出し切ります」'}
 else if(k==='pay'){const a=Math.max(500,Math.round(m.sal*.15/500)*500);m.sal+=a;mg(8);s=`「評価していただき、ありがとうございます」`}
 else if(k==='ext'){m.yr++;delete m.ex;mg(f<-.3?5:9);s='「腰をすえて強いチームを作ります」'}
 else if(k==='geat'){R('gm',5*dn);s=n>1?'「またですか。まあ行きましょう」':'「現場の話が聞けてよかったです」'}
 else if(k==='gtk'){R('gm',2);G.gtk=1;s='「要望は分かりました。本気で探してみます」'}
 else if(k==='gvow'){R('gm',7);G.gvw=G.y;s='「編成は任せてください」'}
 else if(k==='gyg'){const g=tg(),x0=ygS();R('gm',3);G.dem={fr:'gm',k:'yg',v:0,st:1,g0:g,d0:G.day,m:dateOf().getMonth()+1,x0,n:Math.max(25,Math.round(x0/Math.max(1,g)*24+6))};s='「頼みます。来月の様子を見ています」'}
 else if(k==='orep'){R('own',f>.05?5*dn:f>=-.1?1:-2);s=f>.05?'「順調ですね。この調子でお願いします」':f>=-.1?'「もう一押しほしいところです」':'「報告より結果がほしいですね」'}
 else if(k==='oev'){R('own',4*dn);t.fans=clamp(t.fans+.4*dn,5,99);s='「ファンも喜んでいました」'}
 else if(k==='opr'){R('own',2);t.fans=clamp(t.fans+.6,5,99);G.dem={fr:'own',k:'win',v:0,st:1,g0:tg(),d0:G.day,m:dateOf().getMonth()+1,x0:[t.w,t.l]};s='「言いましたね。楽しみにしています」'}
 else if(k==='ogo'){G.goal--;R('own',10);s=`「${goalN(G.goal)}、期待しています」`}
 if(!(G.ac?.y===G.y))G.ac={y:G.y,n:{},k:{}};G.ac.k[actW(k)]=actK();G.ac.n[k]=n+1;return{v,s}}
// 監督の希望：弱い守備位置の補強か、担当コーチの強化。かなえると関係が良くなる
function mgWish(m){const t=team(G.me),ps=['P','Q','C','1','2','3','S','O'].map(q=>{const n={P:5,Q:6,O:3}[q]||1,a=G.T.map(x=>roster(x.i).filter(p=>p.pos===q).map(war).sort((a,b)=>b-a).slice(0,n).reduce((a,b)=>a+b,0)/n);return[q,a[G.me]-a.reduce((x,y)=>x+y,0)/12]}).sort((a,b)=>a[1]-b[1]);const c=COACH.map(c=>[c[0],t.co[c[0]]?.s||0]).sort((a,b)=>a[1]-b[1])[0];return hash(m.id,G.y*3)<.3&&c[1]<=3?{c:c[0],s:c[1]}:{p:ps[0][0],o:roster(G.me).filter(p=>p.pos===ps[0][0]).map(p=>p.i)}}
const wiT=w=>w.c?`${COACH.find(c=>c[0]===w.c)[1]}を、もっと腕のいい人にしてほしい`:`${POS[w.p]}を補強してほしい`;
// 監督との相性（主力とコーチ）。合うコーチがいると毎月少し関係が上がり、合う主力を放出すると下がる
const affV=(m,k)=>{const h=hash(m.id*37+11,k);return h>.86?1:h<.1?-1:0},affK=c=>[...c.n].reduce((h,x)=>(h*31+x.charCodeAt(0))|0,7);
function aff(m=mgOf(G.me)){if(!m)return{g:[],b:[],c:[]};const L=roster(G.me).sort((a,b)=>war(b)-war(a)).slice(0,22);return{g:L.filter(p=>affV(m,p.i)>0).slice(0,3),b:L.filter(p=>affV(m,p.i)<0).slice(0,2),c:Object.values(team(G.me).co).filter(Boolean).map(c=>[c,affV(m,affK(c))]).filter(x=>x[1])}}
function wiChk(mon){if(G.mode!=='gm')return;const m=mgOf(G.me),w=m?.wi;if(!m)return;const A=aff(m);if(mon)m.rel=clamp(m.rel+clamp(A.c.reduce((a,x)=>a+x[1],0),-1,1),0,100);for(const[i,n]of m.lk||[])if(G.P[i]&&G.P[i].t!==G.me){m.rel=clamp(m.rel-6,0,100);news(`相性のいい${n}を手放し、${m.n}監督との関係が下がりました（−6）`,'',{s:45,t:'監督',i:[+i]})}m.lk=A.g.map(p=>[p.i,p.n]);if(!w)return;const t=team(G.me);if(w.c?(t.co[w.c]?.s||0)>w.s&&!t.co[w.c].ex:roster(G.me).some(p=>p.pos===w.p&&!w.o.includes(p.i)&&war(p)>1)){m.rel=clamp(m.rel+10,0,100);delete m.wi;news(`${m.n}監督の希望がかないました（関係＋10）`,'up',{s:45,t:'監督'})}}
// ---- 引退試合 ----
// 9月の初めに、今季限りの選手を決める。p.rt=1 引退、0 続ける。p.rm=2 引退試合、1 式だけ、0 なし
const retQ=(p,a,w)=>{let q=a>=43?.8:a>=40?.45:a>=38?.25:a>=36?.12:a>=34?.05:0;if(w>1.5)q*=.12;else if(w<0)q*=1.9;return a>=45?1:q};
const lastH=()=>{for(let d=G.last;d>=G.day;d--)if((G.sch[d]||[]).some(g=>g[0]===G.me))return d;return-1};
function rtRoll(){const o=[];for(const p of Object.values(G.P)){if(p.t<0||p.age<33)continue;const g=Math.max(1,tg(team(p.t)));p.rt=p.yr<2&&rnd()<retQ(p,p.age+1,Math.max(war(p),seasonWar(p)*143/g))?1:0;if(!p.rt)continue;if(p.t===G.me){if(tenY(p)>=5||p.pp>=25||proY(p)>=12&&!p.fr)o.push(p.i);news(`${p.n}が今季限りでの引退を申し出ました`,'big',{s:Math.min(88,55+Math.round(p.pp*.35)),t:'引退',i:[p.i]})}else if(p.pp>=50)news(`${TEAMS[p.t].n}の${p.n}が今季限りでの引退を表明`,'big',{s:Math.min(80,35+Math.round(p.pp*.45)),t:'引退',i:[p.i]})}G.rtq=o;return o.length}
// それぞれの選び方で、ファンがどれだけ動くか
const rtF=(p,k)=>{const b=(p.pp/22+Math.min(12,tenY(p))*.14)*(k===2?1:k===1?.45:-.55);return k?clamp(b,.2,6):p.pp<20&&tenY(p)<6?0:clamp(b,-4,0)},RTC=[0,300,1500],rtI=(p,k)=>k===2?Math.round(p.pp*p.pp*.75+300):k===1?Math.round(p.pp*p.pp*.2):0;
function rtAns(id,k){const p=G.P[id];if(!p||!G.rtq?.includes(id))return;p.rm=k;G.rtq=G.rtq.filter(i=>i!==id);if(!k){const t=team(G.me);t.fans=clamp(t.fans+rtF(p,0),5,99);if(G.mode==='mgr')rgA('own',p.pp>=50?-3:0)}else news(`${p.n}の${k===2?'引退試合':'引退の式'}を${ds(dateOf(lastH()))}の本拠地最終戦で行います`,'big',{s:Math.min(75,40+Math.round(p.pp*.35)),t:'引退',i:[p.i]})}
// その日の試合に出る引退選手
const rtToday=h=>G.ph==='season'&&h===G.me&&G.day===lastH()?roster(G.me).filter(p=>p.rt&&p.rm===2&&healthy(p)):[];
// 本拠地最終戦のあと：満員のお客、記念グッズ、ファンの増え方
function rtDay(g,n,mine){if(G.day!==lastH())return n;for(const i of(G.rtq||[]).slice())rtAns(i,1);const t=team(G.me),L=roster(G.me).filter(p=>p.rt&&p.rm);if(!L.length)return n;const o=[];for(const p of L){const k=p.rm===2&&healthy(p)?2:1;t.fans=clamp(t.fans+rtF(p,k),5,99);money('goods',rtI(p,k));money('ops',-RTC[k]);if(G.mode==='mgr')rgA('own',k===2&&p.pp>=40?3:1);let x='';const S=mine?.box?.find(b=>b.i===G.me);if(k===2&&S)if(isP(p)){const q=S.P.find(c=>c[0]===p.i);x=q?q[5]?'最後の打者を三振に取りました':q[1]?'最後の打者を打ち取りました':'最後の打者と力いっぱい勝負しました':''}else{const q=S.L.find(c=>c[0]===p.i)?.[2];x=q?q[5]?`最後の試合で${q[5]}本のホームランを打ちました`:q[2]?`最後の試合で${q[2]}本のヒットを打ちました`:'最後まで思い切りバットを振りました':''}o.push([p.i,k,p.n,x])}const q=Math.max(...o.map(([i,k])=>(k===2?.99:.9)*Math.min(1,.75+G.P[i].pp/120)));n=Math.max(n,Math.round(capOf(t)*q));G.rtd={y:G.y,d:G.day,L:o,n};return n}
// 断られた要望を、もう一度だけ押す。say=説得、ult=最後通告（だめなら今季限りで辞任）
function rqPush(how){const q=G.rqr,m=mgOf(G.me);delete G.rqr;if(!q||!m||q.y!==rqKey())return null;const o=how==='ult'?clamp(.45+m.rel*.004,.2,.85):clamp(rqOdds(q.k,q.v)*.6+.18,.05,.75),ok=rnd()<o;if(ok){rqPut(q.k,q.v);m.rel=clamp(m.rel-(how==='ult'?12:1),0,100)}else{m.rel=clamp(m.rel-(how==='ult'?12:4),0,100);if(how==='ult')m.qz=1}autoDepth(G.me);return{ok,o,how}}
const PLK=['up','mo','dn'],rqPut=(k,v)=>{const t=team(G.me),p=PLK.includes(k)?G.P[v]:null;t.rq=(t.rq||[]).filter(r=>p?!(PLK.includes(r.k)&&r.v===v):r.k!==k);t.rq.push(p?{k,v,g0:tg(),x0:apr(p)}:{k,v})},moP=p=>p.t===G.me&&G.mode==='gm'&&(team(G.me).rq||[]).some(r=>r.k==='mo'&&r.v===p.i);
// 要望のあと、何試合中何試合に出たか
const rqSt=r=>{const p=G.P[r.v];return PLK.includes(r.k)&&p&&r.g0!=null?{g:Math.max(0,tg()-r.g0),x:Math.max(0,apr(p)-r.x0)}:null};
const gvBrk=()=>{if(G.mode==='mgr'&&G.gvw===G.y){delete G.gvw;rgA('gm',-10);return true}return false};
// この経営方針なら、人気が1か月にいくつ動くか（oに変えたい方針）
const fanMv=(o={})=>{const t=team(G.me),z={...pol(),...o},f=POL.ad[z.ad].fn*(1+.2*gE(z)*Math.sign(POL.ad[z.ad].fn))+dpFn(z)+tkFn(z.tkm)+POL.fd[z.fd].fn+(spOn()?.fn||0)+sb().L.reduce((a,c)=>a+(c.fn||0),0)+(ownT(t)?.fn||0);return(t.w+t.l>=20?(pct(t)-.5)*14:0)+(f>0?f*(110-t.fans)/60:f)+clamp(stD(t)*.45,-.7,1)-Math.max(0,t.fans-62)*.035};
function upV6(){for(const p of Object.values(G.P)){if(p.o!=null&&!p.fk){popNP(p);if(p.t>=0&&p.t!==p.o){p.jt=null;const y=p.h.filter(h=>h[1]===p.t).map(h=>h[0]);p.jt=p.t;p.jy=Math.min(G.y,...y);p.mvn=0;p.ji=1}}else{const o=p.en?(OV||[]).findIndex(o=>o[0]===p.en):-1;if(o>=0)p.pp=Math.round(popOV({...p,ix:o,lg:OV[o][2],jp:!p.fr,tw:p.tw}));trackP(p)}p.p0=p.pp}for(const t of G.T){fanLog(t);t.s0=starD(t.i)}G.v=6}
const fameOf=p=>Math.round(p.pp??30);
// ---- おまかせ ----
const fillMe=()=>cpuFill(G.me);
const autoTrain=p=>{const pit=isP(p);if(p.age>=31){p.tr=0;return}if(pit){const k=[0,1,2,3].sort((a,b)=>p.r[a]-p.r[b])[0];p.tr=k+1}else{const w=[p.r[0]+4,p.r[1]+(p.pos==='1'?-14:p.pos==='O'||p.pos==='3'?-2:14),p.r[2]+10,p.r[3]+24,p.r[5]+('CS2'.includes(p.pos)?-2:14)];p.tr=w.indexOf(Math.min(...w))+1}};
const save=()=>JSON.stringify(G);
let NP=null;const nk=n=>n.replace(/[\s　]/g,'');
// 前の版のデータ：投手の見直し分（年ごとに薄める）と特殊能力、公式の球速を足す
function upV2(){const M={},Q={};for(const a of NP||[])M[nk(a[1])+a[3]]=a;for(const o of OV||[])Q[o[0]+(o[4])]=o;const dy=G.y-2027,f=Math.max(0,1-dy*.25);
 for(const p of Object.values(G.P)){const a=p.o!=null?M[nk(p.n)+(p.age-dy)]:null,o=p.en?Q[p.en+(p.age-dy)]:null;if(a&&a[17]&&f)p.r=p.r.map((v,k)=>clamp(Math.round((v+(a[17][k]||0)*f)*10)/10,1,130));
  if(o&&o[18]&&isP(p)&&!p.o){p.vo=Math.round((+o[18].slice(0,3)-spBase(p))*10)/10-dy*.3;p.br=o[18].slice(3)||p.br}if(p.r?.length)mkAb(p,a?a[16]:o?o[19]:'',p.i,!!(a||o))}
 (G.rd?.c||[]).forEach(p=>mkAb(p,'',p.id+G.y*300));G.v=2}
// 日本の投手の球速、球種、変化量と、野手の走力、肩力の見直し
function upV3(){const M={};for(const a of NP||[])M[nk(a[1])+a[3]]=a;const dy=G.y-2027,f=Math.max(0,1-dy*.25);for(const p of Object.values(G.P)){const a=p.o!=null?M[nk(p.n)+(p.age-dy)]:null;if(!a)continue;if(a[20]&&f)p.r=p.r.map((v,k)=>clamp(Math.round((v+(a[20][k]||0)*f)*10)/10,1,130));
 if(isP(p)&&a[19]){const q=a[18].slice(3),ex=[...p.br||''].filter(c=>!q.includes(c));p.vo=Math.round((+a[18].slice(0,3)-spBase({...p,r:a[11],age:a[3]}))*10)/10;p.br=q;p.bv=a[19];p.b3=a[11][3]*.7+a[11][0]*.3}
 for(let i=0;i<a[16].length;i+=3){const c=a[16].slice(i,i+3);if(aOf(p)[c.slice(0,2)]==null)setAb(p,c.slice(0,2),+c[2])}}G.v=3}
// 複数の情報から見直した能力との差を足す（年ごとに薄める）
function upV4(){const M={};for(const a of NP||[])M[nk(a[1])+a[3]]=a;const dy=G.y-2027,f=Math.max(0,1-dy*.25);for(const p of Object.values(G.P)){const a=p.o!=null?M[nk(p.n)+(p.age-dy)]:null;if(a&&a[21]&&f&&a[21].length===p.r.length)p.r=p.r.map((v,k)=>clamp(Math.round((v+a[21][k]*f)*10)/10,1,130))}G.v=4}
// モードと監督。前の版のデータは「GM兼監督」で続ける
function upV5(){G.mode='both';G.wish={pos:[],ids:[],keep:[]};G.rep=30;initMg();for(const t of G.T)for(const i of[...t.ord.map(x=>x[0]),...t.rot,...t.su,t.cl])if(i&&!G.P[i])cleanOrd(t.i,i);G.v=5}
// 前の版の「外野」を、守備力の合計がいちばん高くなるようレフト、センター、ライトに分ける
function ofFix(t){const O=t.ord.filter(x=>x[1]==='O');if(!O.length)return;const fr=['M','R','L'].filter(q=>!t.ord.some(x=>x[1]===q));let best=null,bv=-1e9;const go=(k,left,a,v)=>{if(k===O.length||!left.length){if(v>bv){bv=v;best=a}return}for(const q of left){const p=G.P[O[k][0]];go(k+1,left.filter(z=>z!==q),[...a,q],v+(p?defRuns(p,q):0))}};go(0,fr,[],0);O.forEach((x,k)=>x[1]=best[k]||'D')}
function upNames(){let M=null;for(const p of Object.values(G.P))if(p.en&&/^[\x20-\x7e\u00c0-\u024f]+$/.test(p.n)){M??=Object.fromEntries((OV||[]).map(o=>[o[0],o[1]||o[20]]));p.n=M[p.en]||knF(p.en)}}
// 前の版で投手だけだった二刀流の選手を直す
function upTw(){const o=(OV||[]).find(o=>o[21]);if(!o)return;for(const p of Object.values(G.P))if(p.en===o[0]&&!p.tw&&isP(p)){const z={r:p.r,ab:p.ab,br:p.br,vo:p.vo,lg:p.lg,h:p.h},dy=G.y-2027;delete p.br;delete p.vo;p.pos=o[5];p.sec=o[8];p.r=o.slice(9,15).map(v=>clamp(v-dy*1.5,1,130));p.k=o[15];p.gp=o[17];p.lg=[];p.h=[];p.tr=0;p.ab=null;mkAb(p,o[19],p.i,1);mkTw(p,z,p.i)}}
const load=s=>{G=typeof s==='string'?JSON.parse(s):s;ovK='';upNames();G.mx??=1;G.T.forEach(t=>{t.b0??=t.base;ofFix(t);if(t.f0==null){t.f0=50;t.eco??=0;t.spm??=1}});{const z=pol();z.sal??=2;z.adm??=2;z.sx??=0;z.jx??=0}if(G.pol.sp&&!G.pol.sp.d)G.pol.sp=null;for(const t of G.T)for(const k in t.co)if(t.co[k])t.co[k].a??=1+Math.floor(hash(t.i*7+k.length,91)*5);for(const k in G.cands||{})G.cands[k].forEach((c,j)=>c.a??=1+(j*3)%5);{const xn=new Set((G.ovx||[]).filter(Boolean).map(p=>knF(p.en||p.n)));for(const p of [...Object.values(G.P),...(G.abroad||[]).map(a=>a.p)]){setCb(p);if(p.o==null&&!p.fk&&(/ドラフト\d+位（/.test(p.mv?.[0]||'')||/^(MLB|3A|KBO|メキシカンリーグ)$/.test(p.mv?.[0]||'')&&xn.has(p.n)))p.fk=1}}for(const p of Object.values(G.P))if(isP(p))mkPit(p,p.i);(G.rd?.c||[]).forEach(p=>isP(p)&&mkPit(p,p.id+G.y*200));if(!G.over&&G.diff==null){initGM(1);if(G.cal0)G.cal=G.cal0;delete G.ga;delete G.env}if((G.v||1)<2)upV2();if(G.v<3)upV3();if(G.v<4)upV4();if(G.v<5)upV5();stK='';if(G.v<6)upV6();upTw();if(!G.gv)upG();if(!G.pol.sb&&G.ph!=='draft'){const s=sb();if(G.ph==='season'){s.y0=G.y;if(G.day<G.last-30)sbOpen()}else if(G.ph==='post')s.y0=G.y}return G};
return{power,preR,achL,achN,achChk,pot,potS,peak,future,_t:{lvNow,cpuRenew,cpuForeign,cpuFill,cpuCoach,GB,SLOW,WV},get G(){return G},lim,setOV:o=>OV=o,setNPB:o=>NP=o,setHist:h=>{HI=h},sh,shD,abs_,abSum,aOf,AB,abN,TEAMS,POS,PORD,BAB,PAB,TRB,TRP,COACH,STG,INT,SLOT,REG,FRMAX,isP,war,fut,ovr,grade,market,newGame,save,load,team,roster,payroll,coachPay,room,drStart,drPool,drCan,drBid,drBest,drCpu,drMe,drPass,drTurn,drAuto,drNext,drFinish,drSkip,drOrder,
 askT,TMAX,newsTop,newsWho,voices,autoDepth,autoReg,autoOrder,autoPit,regIssues,reg1,reg1P,pitch,cnt1,defAt,batScore,healthy,dateOf,ds,dayOf,openDate,startSeason,stepDay,liveNew,psMine,psHome,proY,homeL,PREF,rkOK,useP,isNew,canQ,lockOrd,dayChg,FWN,nextGame,nextSP,table,pct,ecoN,CLUB,POL,pol,capOf,tkY,spOff,puChg,puErr,puAmt,puBack,setSp:k=>trk('sp',()=>setSp(k)),spOn,spGot,spAuto,canSp,setPol:(k,v)=>trk('in',()=>setPol(k,v)),canTk,DPL,dpC,dpE,dpA,dpEst,dpOdd,dpCan,dpAsk,setDp:(k,v)=>trk('ks',()=>setDp(k,v)),upCost,doUp:k=>trk('st',()=>doUp(k)),facC,facMax,facUp,doFac:k=>trk('fa',()=>doFac(k)),seatC,seatOK,doSeat:d=>trk('st',()=>doSeat(d)),stadBuy,doBuy:()=>trk('st',doBuy),loanMax,loanRate,LRX,mkR,borrow:v=>trk('lo',()=>borrow(v)),repay:v=>trk('lo',()=>repay(v)),est,perHead,offT,sight,AWN,records,RK,career,moves,yearFix,MXL,OWT,ownT,ownAns,ownQ,ownV,supY,setMx,rescOf,resc,rbY,crT,b0,crowd,gb,bs,ps,avg3,seasonWar,leaders,endRegular,psStep,rdStart,rdBid,rdCpu,rdMe,rdPass,rdOrd,rdFinish,rdBest,BON,toOff,release,cutScore,cpuCut,stCut,ask,sign,need2,faOK,prefY,mood,yen,lowLim,faDeclare,stRenew,faPool,faRank,faComp,faRivals,stFa,faDone,DIFF,diff,goalN,forecast,plan,finSnap,finBase,finRep,facY,seatY,addMax,addInfo,addBud,nego,feel,talk,breakup,mlbOdds,mlW,mlFA,mlMin,mlEst,mlBud,mlMine,mlOdds,mlUp,mlAns,mlPre,compCash,compList,compDo,compPick,protAuto,protVal,faLeft,faNear,speed,balls,brk,shop,outList,stance,ofrOK,ofrBlk,ofrSweep,cpuTrades,gdElig,gdPick,gdStart,stGd,canTrade,tradeEval,trade,ovList,ovSign,ovClosed,stMarketEnd,hire,keepCoach,stCamp,autoTrain,careerLine,eraOf,offRuns,cleanOrd,news,fillMe,mgOf,mgFree,mgStyle,mgHab,mgHb,mgHr,dayNine,pf,mgOut,hireMg,keepMg,reqMg,rqLeft,rqOdds,unReq,jobGo,LGR,amT,dadT,popL,popW,ppN,ppV,starD,starT,stD,stE,fanC,fanS,grI,FTR,fanMv,tenY,one,shr,demS,demAns,demNew,actLeft,actNo,ACT,relAct,wiT,rtF,RTC,rtI,rtAns,lastH,rqPush,rqSt,gvBrk,aff,fameOf,goalN,sb,sbN,sbTo,sbUse,sbFree,sbCan,sbEnd,sbMo,sbNext,sbSign,sbOdds,sbAsk,sbGo,sbAuto,sbP,sbEv,sbLeft,sbDrop,sbCut1,sbOld}
})();
if(typeof module!=='undefined')module.exports=E;
