// 秘書。経営とチームの様子を見て、短い一言と打つ手を出す。ui.js から Sec(道具) で作る
'use strict';
const Sec=c=>{
const{E,T,A,X,oku,esc}=c,NM='あかり';
let SL=2,last='',ask='';try{SL=+(localStorage.getItem('ddp1h')??2)}catch(e){}
const G=()=>c.G(),me=()=>G().T[G().me],mgr=()=>G().mode==='mgr',gm=()=>G().mode==='gm',se=()=>G().ph==='season';
// ---- 絵。頭の形、目、線の太さは選手の顔（index.html の #fc）と同じ。首から下げた名札のひもは球団の色 ----
const L='stroke="#3a2a20" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"',HR='#70452f',HL='#9a6847';
const EYE=(x,s)=>`<g class="ey"><ellipse cx="${x}" cy="26.8" rx="2.3" ry="3.5" fill="#1d1d22"/><circle cx="${x+.8}" cy="25.4" r=".9" fill="#fff"/><path d="M${x-s*3.2} 23.9q${s*.6}-1.700 ${s*3.200}-1.600" fill="none" stroke="#1d1d22" stroke-width="1.200" stroke-linecap="round"/></g>`;
const ARC=x=>`<path d="M${x-3} 27.500q3-4 6 0" fill="none" stroke="#1d1d22" stroke-width="1.500" stroke-linecap="round"/>`;
const BR={n:'M11.500 20.600q2.300-1.300 4.400-.5M28.500 20.600q-2.300-1.300-4.400-.5',h:'M11.500 20.200q2.300-1.500 4.400-.6M28.500 20.200q-2.300-1.500-4.400-.6',w:'M11.300 21.700q2.200-.4 4.200-2M28.700 21.700q-2.200-.4-4.200-2',u:'M11.300 20.600q2.200-2.400 4.400-1.500M28.700 20.600q-2.200-2.400-4.400-1.500'};
const MO={n:'<path class="mo" d="M17 32.600q3 2.100 6 0" fill="none" stroke="#1d1d22" stroke-width="1.300" stroke-linecap="round"/>',h:'<path class="mo" d="M16.300 31.800h7.400q-.7 4.300-3.700 4.300t-3.700-4.300z" fill="#c8453b" stroke="#1d1d22" stroke-width="1" stroke-linejoin="round"/>',w:'<path class="mo" d="M17.400 34q2.600-2.200 5.200 0" fill="none" stroke="#1d1d22" stroke-width="1.300" stroke-linecap="round"/>',u:'<ellipse class="mo" cx="20" cy="33.500" rx="1.900" ry="2.300" fill="#c8453b" stroke="#1d1d22" stroke-width="1"/>'};
function pic(m='n',s=72,talk){return`<svg class="sc ${m}${talk?' tk':''}" width="${s}" height="${s}" viewBox="0 0 60 60" aria-hidden="true"><g class="bd"><g class="hb_"><path d="M30 5C15 5 9.500 15 9.800 27c.2 8-1.300 13-3 16.500 4 2.500 9 2.800 12 1.500h22.400c3 1.300 8 1 12-1.500-1.700-3.500-3.200-8.500-3-16.500C50.500 15 45 5 30 5z" fill="${HR}" ${L}/></g>
<path d="M12.500 62c0-9.500 4.500-14.500 11-16h13c6.500 1.500 11 6.500 11 16z" fill="#3b4250" ${L}/><path d="M24 45.500l6 11 6-11z" fill="#fff" ${L}/><path d="M26.500 42v4.200q3.500 3 7 0V42z" fill="#f6d0a8" ${L}/><path d="M23.700 45.800L20.500 51l4 1.200-1 2.600L30 62M36.300 45.800l3.200 5.200-4 1.200 1 2.600L30 62" fill="#4d5566" ${L}/><path d="M25.300 46.500l4.700 11 4.700-11" fill="none" stroke="#3a2a20" stroke-width="2.800" stroke-linejoin="round"/><path d="M25.300 46.500l4.700 11 4.700-11" fill="none" stroke="var(--team,#c2261d)" stroke-width="1.500" stroke-linejoin="round"/><rect x="27.300" y="56.300" width="5.400" height="6" rx=".8" fill="#fff" ${L}/></g>
<g class="hd"><g transform="translate(10 6.500)"><path d="M5 22a15 15.500 0 0 1 30 0q0 16-15 16T5 22z" fill="#fde3c8" ${L}/><g fill="#f29b8b" opacity=".55"><ellipse cx="10.300" cy="31.200" rx="2.300" ry="1.300"/><ellipse cx="29.700" cy="31.200" rx="2.300" ry="1.300"/></g>${m==='h'?ARC(14)+ARC(26):EYE(14,1)+EYE(26,-1)}<path d="${BR[m]}" fill="none" stroke="#5a3826" stroke-width="1.200" stroke-linecap="round"/>${MO[m]}
<path d="M20 2.500C9 2.500 3 9.500 3 20.500c0 6 .3 10.500-1 14.500 3 0 5.300-1.500 5.900-4.500.5-3 .1-5.500 1.100-8.500 3.200-1 5.500-3.300 6.700-6 .1 2 0 3.500-.6 5 5-1 8.300-3.500 9.900-6.500 1 3.500 3.200 6 6 7.500 1 3 .6 5.500 1.100 8.500.6 3 2.900 4.500 5.900 4.500-1.300-4-1-8.500-1-14.500 0-11-6-18-17-18z" fill="${HR}" ${L}/><path d="M9.500 11.500Q13 6.800 19 6.300M31 11.200q-1.600-2.300-4-3.600" fill="none" stroke="${HL}" stroke-width="1.800" stroke-linecap="round"/><g fill="#fff" stroke="#3a2a20" stroke-width=".8"><circle cx="5.600" cy="33.800" r="1.300"/><circle cx="34.400" cy="33.800" r="1.300"/></g>${m==='w'?'<path class="sw" d="M34.800 20.500q3 3.900 0 4.700-3-.8 0-4.700z" fill="#8fd0f5" stroke="#2f6f9a" stroke-width=".8"/>':''}</g></g>${m==='u'?'<g class="ex"><path d="M53 6l-1.600 8M52 18.300v.1" stroke="#c2261d" stroke-width="3" stroke-linecap="round"/></g>':''}</svg>`}
// ---- 見立て ----
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0),rk=i=>E.LGR(i)+1,rank=()=>se()?E.table(T[G().me].lg).findIndex(t=>t.i===G().me)+1:0,gp=t=>t.w+t.l+t.d;
const left=()=>{if(!se())return 1;let h=0;for(let d=G().day;d<=G().last;d++)if((G().sch[d]||[]).some(g=>g[0]===G().me))h++;return h/71};
// 1か月の人気の動き（engine.js の dayMoney と同じ式。方針 o に変えたらどうなるか）
const fanM=(o={})=>E.fanMv(o);
const inc=o=>(E.est(o).y-E.est().y)*left(),fx=(v,f)=>`${Math.abs(v)>=500?`<b class="${v<0?'bad':'good'}">${v<0?'−':'＋'}${oku(Math.abs(v))}</b>`:''}${Math.abs(f)>=.05?`<b class="${f<0?'bad':'good'}">人気 ${f<0?'−':'＋'}${Math.abs(f).toFixed(1)}/月</b>`:''}`;
const gyo=()=>{const p=E.plan().fin;return sum(p)-(p.bor||0)-(p.rep||0)-(p.up||0)-(p.inv||0)};
// 打つ手：[ボタン, 行き先, 効き目]。行き先は「経営の中の見出し」か画面
const P_=(s,...r)=>['sgo','p',s,...r],V=(t,s)=>['sgo','v',t,s];
const bestT=()=>{let b=null;for(let m=.7;m<=1.201;m+=.05){const k=Math.round(m*100)/100;if(k===E.pol().tkm)continue;const v=inc({tkm:k});if(!b||v>b[1])b=[k,v]}return b};
function money(){const z=E.pol(),o=[],mn=me().base*.0015,f0=fanM(),S=E.spOn(),ad=E.POL.ad,put=(l,a,q)=>{const v=inc(q);if(v>mn)o.push([l,a,fx(v,fanM(q)-f0),v])};
 if(E.canSp())o.push([S?'代わりのスポンサーを探す':'スポンサーと契約する',P_('sp'),'',9e9]);
 if(E.canTk()){const b=bestT();put(`チケットを${E.tkY(b[0]).toLocaleString()}円に${b[0]>z.tkm?'上げる':'下げる'}`,P_('in'),{tkm:b[0]})}
 for(const[k,n]of[['gd','グッズ'],['fd','飲食']]){const B=E.POL[k].map((x,i)=>[i,i===z[k]?-1e9:inc({[k]:i})]).sort((a,b)=>b[1]-a[1])[0];put(`${n}を「${E.POL[k][B[0]].n}」に`,P_('in'),{[k]:B[0]})}
 if(z.ad>0)put(`宣伝を「${ad[z.ad-1].n}」に減らす`,P_('in'),{ad:z.ad-1});
 {const D0=E.dpEst(),B=[['sal','営業'],['adm','事務']].filter(([k])=>z[k]>0).map(([k,n])=>[k,n,E.dpEst({[k]:z[k]-1})]).map(([k,n,e])=>[k,n,(e.y-D0.y)*left(),e.fn-D0.fn]).sort((a,b)=>b[2]-a[2])[0],C=[['sal','営業'],['adm','事務']].filter(([k])=>z[k]<2).map(([k,n])=>[k,n,E.dpEst({[k]:z[k]+1})]).map(([k,n,e])=>[k,n,(e.y-D0.y)*left(),e.fn-D0.fn]).sort((a,b)=>b[2]-a[2])[0];for(const[q,w]of[[B,'減らす'],[C,'戻す']])if(q&&q[2]>mn)o.push([`${q[1]}の経費を${w}`,P_('ks'),fx(q[2],q[3]),q[2]])}
 if(se()&&G().day<=G().ms.dead||G().stage==='market'){const p=E.roster(G().me).filter(p=>p.sal>=8000&&!p.nw).sort((a,b)=>b.sal/Math.max(1,E.ovr(b)-45)-a.sal/Math.max(1,E.ovr(a)-45))[0];if(p)o.push([`${p.n}のトレードを探す`,V('club','tr'),`年俸 ${E.yen(p.sal)}`,mn])}
 return o.sort((a,b)=>b[3]-a[3])}
// 2軍にいる人気選手。1軍に上げると客足が伸びる
const idol=()=>E.roster(G().me).filter(p=>p.lv!==1&&p.pp>=60&&p.inj<=0&&!p.rt).sort((a,b)=>b.pp-a.pp)[0],useP=()=>gm()?V('team','rq'):V('team','reg');
const man=n=>`${n>=100?Math.round(n):n.toFixed(1)}万人`,TR=['大きく減っています','減っています','横ばいです','増えています','大きく増えています'];
function fans(){const ip=se()&&idol();const z=E.pol(),o=[],f0=fanM(),put=(l,q)=>{const d=fanM(q)-f0;if(d>.05)o.push([l,P_('in'),fx(inc(q),d),d])};
 if(z.ad<3)put(`宣伝を「${E.POL.ad[z.ad+1].n}」に増やす`,{ad:z.ad+1});if(E.canTk()&&z.tkm>.75){const k=Math.min(bestT()[0],Math.round((z.tkm-.1)*100)/100);put(`チケットを${E.tkY(k).toLocaleString()}円に下げる`,{tkm:k})}if(z.fd!==0)put('飲食を「安さ重視」に',{fd:0});
 o.sort((a,b)=>b[3]-a[3]);if(ip)o.splice(1,0,[`人気の${ip.n}を${gm()?'使うよう頼む':'1軍に上げる'}`,useP(ip),`人気 ${Math.round(ip.pp)}`,0]);if(!se()||G().day<=G().ms.dead)o.push([gm()&&se()?'監督に要望を伝える':'補強して勝ちを増やす',gm()&&se()?V('team','rq'):V('club','tr'),'勝つほど人気が上がります',0]);return o}
// チームの強み弱み：得点と失点のリーグ順位、いちばん見劣りする守備位置
function weak(){const g=G(),lg=T[g.me].lg,S=g.T.filter(t=>T[t.i].lg===lg),r=(f,d)=>S.slice().sort((a,b)=>d*(f(a)-f(b))).findIndex(t=>t.i===g.me)+1,n=t=>Math.max(1,gp(t));const top=(i,q)=>{const a=E.roster(i).filter(p=>p.pos===q).map(E.ovr).sort((x,y)=>y-x).slice(0,{P:5,Q:4,O:3}[q]||1);return a.length?a.reduce((x,y)=>x+y,0)/a.length:30};
 const Q=['P','Q','C','1','2','3','S','O'].map(q=>[q,top(g.me,q)-S.reduce((a,t)=>a+top(t.i,q),0)/6]).sort((a,b)=>a[1]-b[1]);return{at:r(t=>t.rf/n(t),-1),df:r(t=>t.ra/n(t),1),lo:Q[0],hi:Q.at(-1),n:gp(me())}}
const PN={P:'先発',Q:'救援',C:'捕手',1:'一塁',2:'二塁',3:'三塁',S:'遊撃',O:'外野'};
const teamO=()=>{const w=weak(),o=[],q=PN[w.lo[0]];if(mgr())o.push([`球団に${q}の補強を頼む`,V('club','wi'),'']);else if(!se()||G().day<=G().ms.dead)o.push([`${q}をトレードで探す`,V('club','tr'),''],[`${q}の新外国人を探す`,V('club','ov'),'']);o.push(gm()?['監督に要望を伝える',V('team','rq'),'']:['スタメンを見直す',V('team','ord'),'']);return o};
// いま気になること：[重さ3〜1, 表情, ひとこと, 理由, 打つ手]。重い順
function issues(){const g=G(),t=me(),o=[],add=(...x)=>o.push(x),off=!se()&&g.ph!=='post',n=gp(t),k=rank();
 if(!mgr()&&g.owf)add(3,'h','親会社の乗り換えの話が来ています','開幕までに返事をしましょう',[['話を見る',['owo'],'']]);
 if(!mgr()){const z=E.pol(),S=E.spOn(),M=se()?E.finBase():[],f=se()?E.forecast():t.fund,net=se()?gyo():0,cap=E.capOf(t),C=E.CLUB[T[g.me].id],at=t.att?.[1]?t.att[0]/t.att[1]/cap:0,room=E.room(g.me),df=se()?t.fans-M[0].fans:0,d1=M.length>2?M.at(-1).fans-M.at(-2).fans:0;
  const why=[],cut=[['年俸の高い選手を見る',V('club','bu'),'オフに見直しましょう']];if(S?.stop)why.push('スポンサー料が止まった');if(at&&at<C[1]/C[0]-.04)why.push('お客さんが少ない');if(E.stD(t)<-1.2)why.push('1軍に人気選手が少ない');if(room<0||E.payroll(g.me)>t.base*1.02)why.push('年俸が重い');if((t.eco||0)<-.4)why.push('親会社が不調');if(z.loan>t.base*.25)why.push('借金の利息');const W=why.length?`原因：${why.slice(0,2).join('、')}`:'';
  if(S?.stop)add(3,'u','スポンサーの支払いが止まりました','早く代わりを探しましょう',[['代わりを探す',P_('sp'),'']]);else if(E.canSp()&&(g.stage==='policy'||g.ph==='off'&&g.pdk!==g.y))add(2,'n','今年のスポンサーを選びましょう','',[['スポンサーを選ぶ',P_('sp'),'']]);
  if(E.sbCan()&&E.sb().O.length)add(2,'h','スポンサーの商談が来ています',`広告枠が${E.sbFree()}つ空いています`,[['商談をする',['sbo'],'']]);if(se()&&f<0){const a=money().filter(x=>x[1][2]!=='sp').slice(0,2),need=Math.ceil(-f/1000)*1000,cn=E.loanMax()-z.loan;if(cn>=need)a.push([`${oku(need)}を借りる`,P_('lo'),'利息がかかります']);add(3,'u',`このままだと年度末に${oku(-f)}足りません`,cn>=need?W:'借りられる額を超えています。このままだと破産のおそれがあります',a.length?a:cut)}
  else if(se()&&net<-t.base*.06&&n>=10)add(2,'w',`今年は${oku(-net)}の赤字になりそうです`,W,(x=>x.length?x:cut)(money().slice(0,3)));
  if(se()&&n>=20&&(df<=-6||d1<=-3||t.fans<35))add(t.fans<30||df<=-12?3:2,'w',df<=-6?`人気が開幕から${Math.round(-df)}下がっています`:d1<=-3?`人気がこの1か月で${Math.round(-d1)}下がりました`:`人気が${Math.round(t.fans)}しかありません`,E.pct(t)<.47?'負けが続くと、お客さんも離れます':z.tkm>1.1?'チケットの高さも響いています':E.stD(t)<-1.2?'1軍に人気選手が少ないのも響いています':'',fans().slice(0,3));
  if(z.loan&&z.loan>E.loanMax()*.75)add(2,'w','借金が上限に近づいています',`残り${oku(z.loan)}　金利${(E.loanRate()*100).toFixed(1)}%`,[['借金を見る',P_('lo'),'']]);else if(z.loan&&t.fund-z.loan>t.base*.35)add(1,'n','いまの資金なら借金を返せます',`金利${(E.loanRate()*100).toFixed(1)}%`,[['借金を返す',P_('lo'),'']]);
  {const e=E.dpE(z),a=E.dpA(z);if(Math.min(e,a)<-.9){const w=e<a?'営業':'事務';add(z[e<a?'sal':'adm']<2?2:1,'w',`${w}の人手が足りていません`,e<a?'スポンサー料やお客さんが減り始めています':'仕入れのむだや手違いが増え、選手の疲れも抜けにくくなっています',[['経費を見直す',P_('ks'),'']])}}
  if(room<0)add(2,'w',`年俸が上限を${oku(-room)}超えています`,'',[['トレードで減らす',V('club','tr'),''],['使える額を増やす',V('club','bu'),'']]);
  if(g.trust<30)add(2,'w','オーナーの信頼が下がっています',`目標は${E.goalN(g.goal)}です`,teamO().slice(0,2));
  if(gm()&&E.mgOf(g.me)?.rel<30)add(2,'w','監督との関係が悪くなっています','',[['監督を見る',V('team','mg'),'']]);
  if(se()&&at>.95&&n>=30&&E.canTk()&&z.tkm<1.15){const q={tkm:Math.round((z.tkm+.05)*100)/100};if(inc(q)>3000)add(1,'h','球場がほぼ満員です','少し値上げしても来てもらえそうです',[[`チケットを${E.tkY(q.tkm).toLocaleString()}円に`,P_('in'),fx(inc(q),fanM(q)-fanM())]])}
  if((g.stage==='policy'||g.ph==='off'&&g.pdk!==g.y)&&t.fund-z.loan>t.base*.3)add(1,'h','資金に余裕があります','ためすぎた分は、決算で親会社に納めます',[['設備に投資する',P_('fa'),''],['球場を見る',P_('st'),'']]);
  if(se()&&n>=60&&g.day<=g.ms.dead){const p=E.roster(g.me).filter(p=>E.faLeft(p)===0&&p.yr<=1&&!p.fr).sort((a,b)=>E.ovr(b)-E.ovr(a))[0];if(p&&E.ovr(p)>=72)add(1,'n',`${p.n}が今オフFAになるかもしれません`,'残すなら年俸の余裕を。放出するなら7月31日までです',[['選手を見る',['p',p.i],''],['トレードを考える',V('club','tr'),'']])}
 }else{
  if(se()&&g.trust<30)add(3,'u','球団からの評価が下がっています','20を切ると解任されます。',teamO());
  if(se()&&n>=25&&k>g.goal)add(2,'w',`目標まであと${k-g.goal}つ順位を上げたいです`,`いま${k}位。目標は${E.goalN(g.goal)}です`,teamO());
  const w=g.wish;if((se()&&g.day<=g.ms.dead&&n>=15||g.stage==='camp')&&!(w?.pos?.length||w?.ids?.length))add(1,'n','ほしい選手を球団に伝えておきましょう',`いま手薄なのは${PN[weak().lo[0]]}です`,[['要望を出す',V('club','wi'),'']])}
 if(mgr()&&se()&&n>=20){const p=idol();if(p)add(1,'n',`ファンは${p.n}を見たがっています`,`いま2軍にいます。人気は${Math.round(p.pp)}です`,[['1軍と2軍を見る',useP(),'']])}
 if(!gm()&&se()){const B=t.ord.map(x=>g.P[x[0]]).filter(Boolean),c=B.filter(p=>p.cd===-2&&p.inj<=0);if(c.length>=2)add(1,'n',`スタメンの${c.length}人が絶不調です`,c.slice(0,3).map(p=>p.n).join('、'),[['スタメンを見直す',V('team','ord'),'']])}
 return o.sort((a,b)=>b[0]-a[0])}
// 気になることがない時のひとこと
function calm(){const g=G(),t=me(),k=rank(),n=gp(t);if(se()){if(n>=20&&k===1)return['h','首位です！この調子でいきましょう'];if(mgr())return['n',n<20?'開幕しましたね。まずは勝率5割からです':k<=g.goal?`${k}位。目標どおりに来ています`:`いま${k}位です。まだまだこれからです`];return['n',n<20?'今年もよろしくお願いします':`経営は順調です。年度末の資金は${oku(E.forecast())}の見込みです`]}return['n',mgr()?'来季もがんばりましょう':'大きな心配ごとはありません']}
const acts=(a,N)=>a.slice(0,N).map(x=>`<button ${A(...x[1])}><span>${esc(x[0])}</span>${x[2]?`<small>${x[2]}</small>`:''}</button>`).join('');
const say=(m,h,s)=>{const t=h!==last;last=h;return`<div class="scr">${pic(m,s,t)}<div class="bb">${h}</div></div>`};
const on=()=>SL>0&&G()&&!G().mg0;
// ホームの一言。show=false の時は、気になることがある時だけ
function card(show=true){if(!on())return'';const I=issues().filter(i=>i[2]!=='スポンサーの商談が来ています'),x=I[0];if(!x&&(!show||SL<2))return'';const y=x||[0,...calm(),'',[]];return`<section class="scb l${y[0]}"><button class="sct" aria-label="秘書に相談する" ${A('sec')}>${say(y[1],`<b>${esc(y[2])}</b><small>${I.length>1?`ほか${I.length-1}件・`:''}押すと相談できます</small>`,76)}</button></section>`}
// 月の概要に添える一言
function month(){if(!on()||mgr())return'';const x=issues().find(x=>x[0]>1);return x?`<div class="scm">${pic(x[1],60)}<div class="bb"><b>${esc(x[2])}</b>${x[3]?`<small>${esc(x[3])}</small>`:''}</div></div>`:''}
function view(){const g=G();let m,h,b;const K=mgr()?[['tm','チームの弱点']]:[['mo','お金'],['fa','人気'],['tm','戦力']];
 if(ask){if(ask==='tm'){const w=weak(),q=PN[w.lo[0]];m=w.at+w.df>8&&w.n>9?'w':'n';h=`<b>手薄なのは${q}です</b><small>${w.n>9?`得点はリーグ${w.at}位、失点の少なさは${w.df}位。`:''}強みは${PN[w.hi[0]]}です</small>`;b=`<div class="sca">${acts(teamO(),3)}</div>`}
  else{const a=ask==='mo'?money():fans(),f=fanM();m=ask==='fa'?(E.fanS().tr<0?'w':E.fanS().tr>0?'h':'n'):a.length?'n':'h';h=ask==='mo'?`<b>${a.length?'効き目の大きい順です':'いまの方針がいちばん稼げています'}</b><small>${se()?'年度末まで':'1年間'}の見込みです</small>`:`<b>ファンは約${man(E.fanS().n)}。${TR[E.fanS().tr+2]}</b><small>人気${Math.round(me().fans)}、1か月で${f<0?'−':'＋'}${Math.abs(f).toFixed(1)}の見込み</small>`;b=`<div class="sca">${acts(a,4)}</div>`}}
 else{const I=issues(),x=I[0],y=x||[0,...calm(),'',[]];m=y[1];h=`<b>${esc(y[2])}</b>${y[3]?`<small>${esc(y[3])}</small>`:''}`;b=(x?`<div class="sca">${acts(x[4],3)}</div>`:'')+I.slice(1,3).map(y=>`<div class="card scx"><b>${esc(y[2])}</b>${y[3]?`<small class="muted">${esc(y[3])}</small>`:''}<div class="sca">${acts(y[4],2)}</div></div>`).join('')}
 return`${X(`秘書 ${NM}`)}${say(m,h,128)}${b}<h3>相談する</h3><div class="${K.length>1?'three':''}">${K.map(([k,l])=>`<button class="${ask===k?'on':''}" ${A('sec',ask===k?'':k)}>${l}</button>`).join('')}</div>`}
const set=()=>`<h3>秘書</h3><div class="seg">${[[2,'いつも出す'],[1,'問題がある時'],[0,'出さない']].map(([k,l])=>`<button class="${SL===k?'on':''}" ${A('seco',k)}>${l}</button>`).join('')}</div>`;
return{card,month,view,set,on,issues,pic,open:k=>{ask=k||''},lv:k=>{SL=+k;try{localStorage.setItem('ddp1h',k)}catch(e){}}}};
