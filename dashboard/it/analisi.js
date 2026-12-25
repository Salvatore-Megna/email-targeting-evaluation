// I risultati iniziali sono aggregati R33. Importi in dollari per 1.000 idonei.
const $=id=>document.getElementById(id);
const refs=['category','recent'];
const names={random:'Sorteggio',category:'Categoria',recent:'Ultimo acquisto',dual_recent:'Categoria e data',all:'Invio a tutti'};
const estimate=data.list['500'];
let ref='category', tab='lists', cap=60, previousExport=[], sendCost=0, fee=20;
const number=(x,n=2)=>Math.abs(x).toLocaleString('it-IT',{minimumFractionDigits:n,maximumFractionDigits:n,useGrouping:'always'});
const signed=x=>(x<=-.005?'−':x>=.005?'+':'')+number(x);
const usd=x=>signed(x)+' $', price=x=>number(x)+' $';
const interval=a=>'da '+usd(a[1])+' a '+usd(a[2]);
const net=k=>estimate[k].slice(0,3).map(v=>v-fee);
const announce=s=>{$('live').textContent=s};
const moneyInput=x=>String(x).replace('.',',');
function read(id,max){
 const raw=$(id).value.trim(), v=Number(raw.replace(',','.'));
 const ok=/^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(raw)&&v>=0&&v<=max;
 $(id).setAttribute('aria-invalid',!ok);
 return ok?v:null;
}
function setButtons(){
 for (const id of refs){
  $(id).setAttribute('aria-pressed',ref===id);
  $('t'+id).setAttribute('aria-pressed',ref===id);
 }
}
// Diagramma alluvionale a due colonne. La geometria usa le probabilità
// aggregate prima di arrotondare i conteggi visualizzati.
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let stopFlying=()=>{}, finishedLayout=()=>{};
let clearSelection=()=>{},activeFlow=()=>null;
function drawFlow(from=null,retain=false){
 const saved=retain?activeFlow():null;
 const focused=retain?document.activeElement?.dataset?.key:null;
 stopFlying();finishedLayout();
 const el=$('flow'), small=el.clientWidth<490;
 el.previousElementSibling.style.marginInline=small?'0':'64px';
 const W=Math.max(266,Math.min(el.clientWidth||620,900)), H=small?202:234,gap=small?71:78;
 const x=small?0:64,z=W-x,center=H/2;
 const base=(H-gap)/2,n=estimate[ref][3],k=Math.round(n),a=500-k;
 $('changes').textContent=k;
 $('remain').textContent=a;
 $('ruleName').textContent=names[ref];
 $('ruleText').textContent=ref==='category'?
 'Prima chi ha acquistato capi sia da uomo sia da donna, poi chi ha acquistato solo capi da uomo e infine solo da donna.':
 'La precedenza va a chi ha comprato più di recente, qualunque sia la categoria dei capi acquistati.';
 $('start').textContent=names[ref];
 el.setAttribute('viewBox','0 0 '+W+' '+H);
 el.setAttribute('aria-label','Su 500 invii, circa '+a+' destinatari confermati, '+k+' entrano, '+k+' escono e '+a+' restano fuori.');
 const acts=[
 ['both','#374E5C',a+' restano in lista','Circa '+a+' clienti riceverebbero l’email in entrambi i casi. Il loro contributo si annulla nel confronto.'],
 ['none','#96AAA4',a+' restano fuori','Circa '+a+' clienti resterebbero esclusi da entrambe le liste. Sono compresi nei 1.000 idonei.'],
 ['out','url(#hatch)',k+' escono',k+' clienti riceverebbero l’email solo con la lista di partenza. Ogni uscita libera un posto.'],
 ['in','#247658',k+' entrano',k+' clienti riceverebbero l’email solo con la nuova lista. Il numero di invii resta 500.']
 ];
 // D3 Sankey ordina le coppie e determina direttamente gli spessori,
 // con nodi in posizione fissa in entrambe le configurazioni.
 const build=geometria.sankey().nodeWidth(4).nodePadding(gap).nodeSort(null).linkSort(null).extent([[x-4,0],[z+4,H]]);
 function layout(count){
  const graph=build({nodes:[{},{},{},{}],links:[
   {id:'both',source:0,target:2,value:500-count},
   {id:'out',source:0,target:3,value:count},
   {id:'in',source:1,target:2,value:count},
   {id:'none',source:1,target:3,value:500-count}
  ]});
  return Object.fromEntries(graph.links.map(d=>[d.id,d]));
 }
 const links=layout(n),curve=geometria.sankeyLinkHorizontal();
 const off=(z-x)*.12;
 // I due bordi seguono la stessa curva, traslata in verticale per preservare lo spessore.
 function paths({y0:l,y1:r,width:h}){
  const link={source:{x1:x+off},target:{x0:z-off},y0:l,y1:r};
  const path=curve(link),f=(y1,y2)=>curve({...link,y0:y1,y1:y2}).slice(1);
  const back=curve({source:{x1:z-off},target:{x0:x+off},y0:r+h/2,y1:l+h/2}).slice(1);
  return {band:'M'+x+','+(l-h/2)+' L'+f(l-h/2,r-h/2)+' H'+z+' v'+h+' L'+back+' H'+x+'Z',
          center:'M'+x+','+l+' L'+path.slice(1)+' H'+z};
 }
 function text(X,Y,txt,cls,anchor='middle'){
   return '<text x="'+X+'" y="'+Y+'" class="'+cls+'" dominant-baseline="central" text-anchor="'+anchor+'">'+txt+'</text>';
 }
 let html='<defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="7" height="7" fill="#96AAA4"/><path d="M1 0V7" stroke="#fff" stroke-width="1"/></pattern></defs>';
 for(let [key,fill,label] of acts){
  const link=links[key];
  let mark='';
  if(key==='none'||key==='both'){
   mark=text(W/2,link.y0,label,'flat '+key);
  }else{
   const fresh=key==='in', X=fresh?z-12:x+12;
   // Area tattile sull'etichetta. Lo spessore della fascia resta quello calcolato da D3.
   const top=center+(small?-6:0);
   mark='<rect class="target" x="'+(fresh?z-113:x)+'" y="'+(top-17)+'" width="113" height="34" fill="transparent"/>';
   mark+=text(X,top,label,'move '+key,fresh?'end':'start');
   const p=fresh?z-6:x+6;
   mark+='<path d="M'+p+' '+(base-3)+'V'+(center-1)+'" stroke="'+(fresh?'#247658':'#374E5C')+'" stroke-width="1.5" fill="none"/>';
  }
  html+='<g class="strand '+key+'" data-key="'+key+'" role="button" aria-label="'+label+'" tabindex="0" aria-pressed="false"><path class="ribbon" d="'+paths(link).band+'" fill="'+fill+'" stroke="white" stroke-width="1.6"/>'+mark+'</g>';
 }
 for(let [u,anchor] of [[x,'end'],[z,'start']]){
  for(let i=0;i<2;i++){
   const Y=(base+gap)*i;
   if(!small){
    html+='<rect x="'+(u-2.5)+'" width="5" y="'+Y+'" height="'+base+'" fill="'+(i?'#96AAA4':'#161818')+'"/>';
    const xx=u+(u===x?-12:12);
    html+=text(xx,Y+base/2-9,500,'cnt',anchor)+text(xx,Y+base/2+11,i?'esclusi':'in lista','who',anchor);
   }
  }
 }
 html+='<g pointer-events="none" aria-hidden="true"><path id="trail" d="'+paths(links.in).center+'" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray="3 5" visibility="hidden"/><g id="traveller" visibility="hidden"><circle r="16" stroke="#247658" stroke-width="1.5" fill="#fff"/><path d="M-10-7H10V7H-10Z" fill="#247658"/><path d="M-10 -7L0 2 10-7M-10 7L-3-.5M10 7L3-.5" fill="none" stroke="white" stroke-width="1.3"/></g></g>';
 el.innerHTML=html;
 const prompt='Seleziona una fascia per seguire i clienti. A ogni ingresso corrisponde un’uscita.';
 const defaultText='<span>'+prompt+'</span> <span id="thresholdFlow"></span>';
 let selected=null;
 const parts=[...el.querySelectorAll('.strand')];
 function paint(key){
  for(let g of parts){
   g.classList.toggle('dim',!!key&&g.dataset.key!==key);
   g.setAttribute('aria-pressed',selected===g.dataset.key);
  }
  const msg=acts.find(a=>a[0]===key)?.[3];
  $('reading').firstElementChild.textContent=msg||prompt;
 }
 const prev=$('thresholdFlow')?.textContent;
 $('reading').innerHTML=defaultText;
 $('thresholdFlow').textContent=prev||'';
 let moving=false,flight=0;
 const watch=$('watch'),flightIcon=$('playIcon'),traveller=$('traveller'),trail=$('trail');
 function play(value){
  moving=value;
  watch.setAttribute('aria-pressed',value);
  watch.setAttribute('aria-label',value?'Termina la selezione':'Segui i clienti che entrano nella lista proposta');
  watch.querySelector('span').textContent=value?'Mostra tutti':'Segui chi entra';
  flightIcon.setAttribute('d',value?'M2 2H14V14H2Z':'M3 1L14 8 3 15Z');
  for(const el of [traveller,trail])el.setAttribute('visibility',value?'visible':'hidden');
 }
 stopFlying=()=>{
  if(!moving)return;
  cancelAnimationFrame(flight);play(false);paint(selected);
 };
 watch.onclick=()=>{
  if(moving){stopFlying();return}
  selected=null; finishedLayout();play(true);paint('in');
  const len=trail.getTotalLength(),start=performance.now(),duration=2100;
  function step(now){
   const f=reduce.matches?1:Math.min(1,Math.max(0,(now-start)/duration));
   const offset=18;
   const point=trail.getPointAtLength(offset+geometria.easeCubicInOut(f)*(len-2*offset));
   traveller.setAttribute('transform','translate('+point.x+','+point.y+')');
   if(f<1)flight=requestAnimationFrame(step);
  }
  step(start);
 };
 clearSelection=()=>{selected=null;stopFlying();paint(null)};
 activeFlow=()=>moving?'in':selected;
 if(saved)selected=saved;
 paint(selected);
 for(let g of parts){
  g.onpointerenter=ev=>{if(ev.pointerType==='mouse'&&!moving&&!selected)paint(g.dataset.key)};
  g.onpointerleave=ev=>{if(ev.pointerType==='mouse'&&!moving)paint(selected)};
  g.onfocus=()=>{stopFlying();if(!selected)paint(g.dataset.key)};
  g.onblur=()=>paint(selected);
  g.onclick=()=>{stopFlying();finishedLayout();selected=selected===g.dataset.key?null:g.dataset.key;paint(selected)};
  g.onkeydown=ev=>{if([' ','Enter'].includes(ev.key)){ev.preventDefault();g.onclick()}};
 }
 finishedLayout=()=>{};
 if(focused)parts.find(p=>p.dataset.key===focused)?.focus({preventScroll:true});
 if(from&&from!==ref&&!reduce.matches){
  const before=layout(estimate[from][3]),start=performance.now();
  let transition;
  const items=parts.map(g=>[g.dataset.key,g.querySelector('.ribbon'),g.querySelector('text.flat')]);
  const update=p=>{
   for(let [key,path,flat] of items){
    const l=before[key],r=links[key],f=t=>l[t]+(r[t]-l[t])*p;
    const cur={y0:f('y0'),y1:f('y1'),width:f('width')};
    path.setAttribute('d',paths(cur).band);
    if(flat)flat.setAttribute('y',cur.y0);
   }
  };
  const frame=now=>{
   const t=Math.max(0,Math.min(1,(now-start)/440));
   update(geometria.easeCubicInOut(t));
   if(t<1)transition=requestAnimationFrame(frame);
   else finishedLayout=()=>{};
  };
  frame(start);
  finishedLayout=()=>{cancelAnimationFrame(transition);update(1);finishedLayout=()=>{}};
 }
}
function tick(x){return (x>0?'+':x<0?'−':'')+number(x,0)}
function ticks(e){
 return [-e,0,e].map((x,i)=>'<span class="tick">'+tick(x)+(i===1?'':' $')+'</span>').join('');
}
// Per costi eccezionali la finestra degli intervalli resta lineare e comune.
// Dopo la doppia barra rimane visibile, separato, il riferimento a zero.
function whisker([v,l,h],e,labels=false){
 // Stessa scala lineare per le righe. Le cifre estreme restano leggibili anche per costi fuori scala iniziale.
 const p=x=>50+50*x/e;
 return '<i class="zero"></i><i class="line" style="left:'+p(l)+'%;width:'+(p(h)-p(l))+'%"></i><i class="dot" style="left:'+p(v)+'%"></i>'+
 (labels?'<span class="ends" style="--lo:'+p(l)+'%;--hi:'+p(h)+'%"><span>'+signed(l)+'</span><span>'+signed(h)+'</span></span>':'');
}
function limits(){
 if(fee===null)return;
 $('slider').max=cap;$('slider').value=fee;
 $('rail').style.setProperty('--pos',fee*100/cap+'%');
 $('cap').setAttribute('aria-label','Imposta un costo di '+number(cap,0)+' dollari');
 $('cap').textContent=number(cap,0)+' $';
 $('slider').setAttribute('aria-valuetext',number(fee)+' dollari per selezionare 500 destinatari su 1.000 clienti');
}
// I confronti iniziali usano sempre la stessa configurazione 500–30–0, con invio gratuito.
// Il prezzo del servizio si sottrae una sola volta da ogni stima e dai relativi limiti.
const fixedCampaign=data.campaign['500-30-0'].dual_recent;
const costAdjusted=x=>x.map(y=>y-fee);
const shown=x=>Math.abs(x)<.005?0:x;
const compactIC=a=>signed(a[1])+' / '+signed(a[2]);
function sharedAxis(el,low,high){
 const cut=fee>300;
 const lo=cut?-Math.ceil(fee)+low:fee<=60?(low===-40?-100:-200):Math.floor((low-fee)/50)*50;
 const hi=cut?-Math.ceil(fee)+high:fee<=60?(high===250?250:200):Math.max(200,Math.ceil((high-fee)/50)*50);
 const pos=x=>100*(x-lo)/(hi-lo)*(cut ? .78 : 1);
 const zero=cut?100:pos(0);
 el.innerHTML=(cut?[[lo,0],[hi,78],[0,100]]:[[lo,0],[0,zero],[hi,100]]).map(([v,p])=>
  '<span class="tick'+(!v?' origin':'')+'" style="left:'+p+'%">'+tick(v)+'</span>').join('');
 return {zero,pos,cut};
}
function drawInterval(el,a,axis){
 const z=axis.zero, x=axis.pos;
 let out='<i class="zero" style="left:'+z+'%"></i>';
 if(a.length===3)out+='<i class="line" style="left:'+x(a[1])+'%;width:'+(x(a[2])-x(a[1]))+'%"></i>';
 el.innerHTML=out+'<i class="dot" style="left:'+x(a[0])+'%"></i>';
}
// Quattro livelli espressi rispetto allo stesso punto di partenza.
// Il mancato invio è l'origine del grafico. Nessun intervallo gli viene imputato.
const baseCase=data.campaign['500-30-0'];
const strategies=['category','recent','dual_recent'];
// Il confronto usa le stime originali. Se distano meno di un centesimo,
// non attribuiamo un primato economico in base all'arrotondamento.
const closeLeaders=(keys,series)=>{
 const first=Math.max(...keys.map(k=>series[k][0]));
 return keys.filter(k=>first-series[k][0]<.01-1e-10);
};
function nearTie(keys){
 const choices=keys.map(k=>'«'+names[k]+'»');
 return '<b>Sostanziale parità</b> tra '+choices.slice(0,-1).join(', ')+' e '+choices.at(-1)+'.';
}
function showIntervals(open){
 $('toggleCI').setAttribute('aria-expanded',String(open));
 for(const item of document.querySelectorAll('.barCI'))item.hidden=!open;
}
$('toggleCI').onclick=()=>showIntervals($('toggleCI').getAttribute('aria-expanded')!=='true');
function campaignBars(full){
 const series={category:baseCase.category,recent:baseCase.recent,dual_recent:full};
 // Un'unica scala lineare, anche se il costo del servizio supera il ricavo.
 const low=Math.min(0,shown(full[0])), high=160, span=high-low;
 const zero=100*(-low)/span;
 $('yieldBars').style.setProperty('--origin',zero+'%');
 $('yieldBars').classList.toggle('leftTag',zero>50);
 $('barValue-none').textContent='0 $';
 $('strategy-none').setAttribute('aria-label','Nessun invio, riferimento, 0 dollari di margine aggiuntivo.');
 for(const k of strategies){
  const a=series[k], v=shown(a[0]),row=$('strategy-'+k);
  $('barValue-'+k).textContent=usd(v);
  $('barCI-'+k).textContent=interval(a).replaceAll(' $',' $');
  row.style.setProperty('--from',(100*(Math.min(0,v)-low)/span)+'%');
  row.style.setProperty('--len',(100*Math.abs(v)/span)+'%');
  row.classList.toggle('loss',v<0);
 }
 const leaders=closeLeaders(strategies,series);
 $('barWinner').innerHTML=leaders.length>1 ? nearTie(leaders) :
  '<b>«'+names[leaders[0]]+'»</b> ha il margine stimato più alto.';
 for(const k of strategies)$('strategy-'+k).classList.toggle('best',leaders.length===1&&k===leaders[0]);
}
// Contrasti appaiati. I limiti provengono dalle differenze stimate sugli stessi
// clienti. La scala rimane simmetrica in ogni scenario.
function differenceChart(){
 const edge=fee<=60?90:Math.ceil((fee+25)/25)*25;
 const axis={pos:x=>50+50*x/edge,zero:50};
 $('scale').innerHTML='<span class="tick">'+tick(-edge)+'</span><span class="tick origin">0</span><span class="tick">'+tick(edge)+'</span>';
 for(const k of refs){
  const a=net(k), val=shown(a[0]), trace=$('t'+k);
  const el=$('w'+k);
  drawInterval(el,a,axis);
  trace.dataset.sign=val>0?'plus':val<0?'minus':'equal';
  $('v'+k).textContent=usd(val);
  $('b'+k).textContent=compactIC(a);
  trace.setAttribute('aria-label','Usa «'+names[k]+'» come riferimento. Il servizio comporta un saldo di '+usd(val)+' per 1.000 clienti a 14 giorni. Intervallo di confidenza al 95% '+interval(a)+'.');
 }
}
function reading(full,a){
 const v=shown(a[0]), alternative=ref==='category'?'alla categoria':'all’ultimo acquisto';
 const txtFee=price(fee).replace(',00 ',' ').replace(' $',' $');
 let camp='<b>L’invio ha un margine stimato positivo.</b> ';
 if(shown(full[0])<=0)camp='<b>Le due liste senza servizio hanno un margine stimato positivo.</b> ';
 else if(full[1]<=0)camp='<b>Con il servizio il rendimento della campagna è incerto.</b> ';
 if(!fee)return camp+'Con il servizio gratuito il vantaggio rispetto '+alternative+' resta incerto.';
 if(v===0)return camp+'Rispetto '+alternative+' il servizio è in pareggio al centesimo. Il risultato effettivo resta incerto.';
 if(a[2]<0)return camp+'Rispetto '+alternative+' il servizio riduce il margine stimato. '+(shown(a[2])===0?'Il limite superiore è sotto zero per meno di un centesimo.':'Anche il limite superiore dell’intervallo è negativo.');
 if(v<0)return camp+'Rispetto '+alternative+', pagare il servizio riduce il margine stimato di '+price(v).replace(' $',' $')+'. L’intervallo comprende anche un possibile guadagno.';
 return camp+'Il vantaggio del servizio rispetto '+alternative+' è troppo incerto per giustificare la spesa di '+txtFee+'.';
}
function list(){
 const ok=fee!==null;
 $('breakeven').textContent=price(estimate[ref][0]);
 $('evenRef').textContent='«'+names[ref]+'»';
 $('rail').classList.toggle('invalid',!ok);
 $('even').setAttribute('aria-label','Prova il pareggio a '+number(estimate[ref][0])+' dollari rispetto a '+names[ref]);
 $('warning').hidden=ok;
 $('arcResult').hidden=$('barGroup').hidden=!ok;
 $('robust').disabled=!ok;
 $('rTease').hidden=!ok;
 if(!ok){
  for(const id of ['thresholdFlow','gain','calc','afterBlocks','verdict','barWinner'])$(id).textContent='';
  $('sensitivity').textContent='Correggi il costo per aggiornare i risultati.';
  $('slider').setAttribute('aria-valuetext','Costo non valido. Usa la barra per impostare un prezzo.');
  if($('robustDialog').open)robustness();
  return;
 }
 limits();
 const full=costAdjusted(fixedCampaign), diff=estimate[ref], active=net(ref), v=active[0];
 $('comparison').classList.toggle('extreme',fee>60);
 $('comparison').classList.toggle('bigFigures',fee>=980);
 campaignBars(full);
 differenceChart();
 $('bounds').textContent=interval(active);
 $('ciLabel').textContent='Intervallo di confidenza al 95%';
 $('calc').innerHTML='<b>'+price(diff[0])+'</b> di margine in più − '+price(fee)+' per la selezione = <b>'+usd(v)+'</b>.';
 const required=100*fee/diff[3];
 const unit=required>=100?price(required/100):(required<.005?'meno di 0,01':number(required,2))+' centesimi';
 $('thresholdFlow').textContent=fee>0?'Per recuperare '+price(fee)+' servono in media '+unit+' di margine in più per sostituzione.':'Con la selezione gratuita, il saldo coincide con il margine aggiuntivo stimato.';
 $('thresholdFlow').textContent=$('thresholdFlow').textContent.replaceAll(' $',' $');
 $('verdict').innerHTML=reading(full,active);
 const alt=folds[ref].mean-fee;
 $('gain').textContent=usd(v);
 $('afterBlocks').textContent=usd(alt);
 const from=ref==='category'?'alla categoria':'all’ultimo acquisto';
 $('sensitivity').textContent=shown(v)>0&&shown(alt)<0?
  'Rispetto '+from+', il saldo cambia segno quando si valutano tutti i clienti della stessa campagna, un blocco alla volta.':
  'Rispetto '+from+', la stima scende valutando tutti i clienti della stessa campagna in cinque blocchi.';
 if($('robustDialog').open)robustness();
 previousExport=[
  ...strategies.map(k=>[names[k],'Nessun invio',500,30,0,0,k==='dual_recent'?fee:0,...(k==='dual_recent'?full:baseCase[k]),'']),
  ...refs.map(k=>[names.dual_recent,names[k],500,30,0,'comune',fee,...net(k),Math.round(estimate[k][3])])
 ];
}

function robustness(){
 const part=folds[ref], ok=fee!==null;
 $('rCategory').setAttribute('aria-pressed',ref==='category');
 $('rRecent').setAttribute('aria-pressed',ref==='recent');
 $('rPrice').setAttribute('aria-invalid',!ok);
 $('rError').hidden=ok;
 $('rContent').hidden=!ok;
 if(!ok){
  $('rSlider').setAttribute('aria-valuetext','Correggi il costo con la barra.');
  return;
 }
 const start=estimate[ref][0], mean=part.mean, v=start-fee, avg=mean-fee;
 $('rSlider').max=cap;$('rSlider').value=fee;
 $('rSlider').style.setProperty('--pos',(fee*100/cap)+'%');
 $('rSlider').setAttribute('aria-valuetext',price(fee)+' per 1.000 clienti esaminati');
 $('rGross').textContent=usd(start);$('rInitial').textContent=usd(v);
 $('rAverage').textContent=usd(mean);$('rMean').textContent=usd(avg);
 let reading;
 if(shown(v)>0&&shown(avg)<0) reading='<b>Il saldo cambia segno.</b> Il vantaggio stimato copre il prezzo del servizio solo nella valutazione iniziale.';
 else if(shown(avg)>0) reading='<b>Entrambe le stime superano il costo.</b> La verifica sui cinque blocchi riduce il vantaggio stimato. Il guadagno resta incerto.';
 else if(shown(avg)===0) reading='<b>La media è in pareggio al centesimo.</b> Il costo assorbe tutto il vantaggio medio stimato nei cinque blocchi.';
 else if(shown(v)===0) reading='<b>La stima iniziale è in pareggio al centesimo.</b> La media dei cinque blocchi indica una perdita.';
 else reading='<b>Entrambe le stime indicano una perdita.</b> Il vantaggio di cambiare lista non basta a coprire il costo del servizio.';
 $('rMessage').innerHTML=reading;
 const axis=sharedAxis($('rScale'),-150,200);
 $('rChart').classList.toggle('cut',axis.cut);
 part.values.forEach((value,i)=>{
  const a=costAdjusted([value,...part.ci[i]]), n=i+1;
  $('rVal'+n).textContent=usd(a[0]);
  $('rCI'+n).textContent=compactIC(a);
  drawInterval($('rBand'+n),a,axis);
 });
 $('rVal6').textContent=usd(avg);
 $('rCI6').textContent='';drawInterval($('rBand6'),[avg],axis);
 const count=part.values.filter(x=>shown(x-fee)>0).length;
 $('rExplain').textContent=(count===0?'Nessun blocco ha un saldo positivo.':count===1?'Un solo blocco ha un saldo positivo.':'Il saldo è positivo in '+count+' blocchi su 5.')+' Ciascun blocco pesa un quinto nella media. ';
 $('rSource').textContent=ref==='category'?'Fonte · Rapporto, § 7.2, tabella 12 e stime appaiate R33.':'Fonte · Rapporto, § 7.2, risultati R33 e replica degli intervalli per blocco.';
}
$('robust').onclick=()=>{
 if(fee===null)return;
 stopFlying();
 $('rPrice').value=moneyInput(fee);
 $('robustDialog').showModal();robustness();$('robustDialog').scrollTop=0;
};
$('rClose').onclick=()=>$('robustDialog').close();
$('robustDialog').onclick=ev=>{if(ev.target===$('robustDialog'))$('robustDialog').close()};
$('rCategory').onclick=()=>pick('category');
$('rRecent').onclick=()=>pick('recent');
$('rPrice').oninput=()=>{$('price').value=$('rPrice').value;changeFee('price')};
function adjustRobust(v){
 $('slider').value=v;changeFee('slider');$('rPrice').value=moneyInput(fee);
}
$('rSlider').oninput=()=>adjustRobust(Math.round(Number($('rSlider').value)));
$('rSlider').onkeydown=ev=>{
 const step=['ArrowLeft','ArrowDown'].includes(ev.key)?-1:['ArrowRight','ArrowUp'].includes(ev.key)?1:0;
 if(step&&!ev.altKey&&!ev.ctrlKey){
  ev.preventDefault();adjustRobust(Number($('rSlider').value)+step*(ev.shiftKey ? .01 : 1));
 }
};

// Tutte le commissioni sono già incluse nei valori dello scenario.
// Il supplemento riguarda solo dual_recent e il relativo contrasto appaiato.
function campaign(){
 const [n,m,d]=['q','margin','duty'].map(k=>Number($(k).value)), c=sendCost;
 const ok=fee!==null&&c!==null;
 $('problem').hidden=ok;$('table').hidden=!ok;
 if(!ok){
  $('problem').textContent=(c===null?'Indica da 0 a 500 centesimi per email. ':'')+
   (fee===null?'Indica da 0 a 5.000 dollari per la selezione. ':'')+'Usa al massimo due decimali, senza separatori delle migliaia.';
  return;
 }
 const current=data.campaign[[n,m,d].join('-')], r={};
 for(const k in current){
  const cost=(k==='diff'?0:(k==='all'?1000:n))*c/100+((k==='dual_recent'||k==='diff')?fee:0);
  r[k]=current[k].map(x=>x-cost);
 }
 const series=Object.keys(names);
 const max=Math.max(1,...series.flatMap(k=>r[k].map(Math.abs)));
 const step=max>1000?500:max>100?50:10;
 const e=Math.ceil(max/step)*step;
 $('axis').innerHTML=ticks(e);
 $('results').innerHTML=series.map(k=>{
  const [v,l,h]=r[k];
  return '<tr class="'+(k==='dual_recent'?'marked':'')+'"><td>'+names[k]+'</td><td>'+signed(v)+'</td><td><div class="bandarea" aria-hidden="true">'+whisker(r[k],e)+'</div></td><td><span>'+signed(l)+'</span><span class="sep"> / </span><span>'+signed(h)+'</span></td></tr>';
 }).join('');
 const a=r.diff, delta=r.all[0]-r.dual_recent[0];
 let text,lead='',more='';
 $('nSent').textContent=n===1000?'Tutte le strategie raggiungono 1.000 clienti. Solo la nuova lista include il costo di selezione.':'Le prime quattro strategie prevedono '+n+' invii. La riga evidenziata indica la nuova lista. L’ultima strategia raggiunge tutti i 1.000 clienti.';
 if(n===1000)text='<b>Tutti ricevono l’email.</b> Le liste coincidono. La differenza di <b>'+usd(a[0])+'</b> rispetto all’invio senza selezione dipende esclusivamente dal prezzo del servizio.';
 else {
  const lists=series.filter(k=>k!=='all');
  const leaders=closeLeaders(lists,r);
  lead=lists.every(k=>r[k][0]<0)?'Tutte le liste da '+n+' invii hanno un saldo stimato negativo.':
   leaders.length>1?nearTie(leaders):
   'Fra le liste da '+n+' invii, <b>«'+names[leaders[0]]+'»</b> ha il saldo stimato più alto.';
  text='La nuova lista vale <b>'+usd(a[0])+'</b> rispetto alla categoria (IC 95% '+interval(a)+')';
  const recent=r.dual_recent[0]-r.recent[0];
  text+=' e <b>'+usd(recent)+'</b> rispetto all’ultimo acquisto';
  if(!d&&m===30){
   const paired=data.list[n].recent.slice(0,3).map(v=>v-fee);
   text+=' (IC 95% '+interval(paired)+'). ';
  }else text+='. Per il secondo confronto gli aggregati non riportano l’intervallo appaiato con queste ipotesi. ';
  more='Passare dalla nuova lista all’invio a tutti'+(fee?', evitando il costo di selezione,':'')+' cambierebbe il saldo di <b>'+usd(delta)+'</b> (stima puntuale).';
 }
 $('morePairs').hidden=n===1000;
 const allNegative=series.every(k=>r[k][0]<0);
 let decision=n===1000?text:lead+' '+more;
 if(allNegative){
  decision='<b>In questo scenario conviene rinunciare all’invio.</b> Senza email il saldo è 0 $. ';
  if(n===1000){
   decision+='Con 1.000 invii la perdita stimata è di '+price(-r.all[0])+
    (fee?' senza il servizio e di '+price(-r.dual_recent[0])+' con il servizio.':'.');
  }else{
   decision+='Tutte le strategie di invio hanno un margine stimato negativo.';
   text+=' '+more;
  }
  if(series.some(k=>r[k][2]>=0))decision+=' Almeno un intervallo al 95% comprende lo zero, quindi la perdita resta incerta.';
 }
 $('campaignDecision').innerHTML=decision.replaceAll(' $',' $');
 $('explain').innerHTML=text.replaceAll(' $',' $');
 previousExport=series.map(k=>[names[k],'Nessun invio',k==='all'?1000:n,m,d,c,k==='dual_recent'?fee:0,...r[k],'']);
 if(n<1000){
  const recentCI=m===30&&!d?data.list[n].recent.slice(1,3).map(z=>z-fee):['',''];
  previousExport.push([names.dual_recent,names.recent,n,m,d,c,fee,r.dual_recent[0]-r.recent[0],...recentCI,Math.round(data.list[n].recent[3])]);
 }
 previousExport.push([names.dual_recent,names.category,n,m,d,c,fee,a[0],...(n===1000?['','']:a.slice(1)),Math.round(data.list[n].category[3])]);
}
function refresh(){
 const qty=tab==='lists'?500:+$('q').value;
 const stamp=$('qtyStamp');
 stamp.textContent=number(qty,0);
 stamp.setAttribute('font-size',qty===1000?28:41);
 stamp.setAttribute('y',qty===1000?85:89);
 previousExport=[];
 if(tab==='lists')list();else campaign();
 $('csv').disabled=!previousExport.length;
}
function show(id){
 stopFlying();
 tab=id;$('listIntro').hidden=id!=='lists';$('allIntro').hidden=id!=='total';
 $('comparison').hidden=id!=='lists';$('campaign').hidden=id!=='total';
 $('lists').setAttribute('aria-pressed',id==='lists');$('total').setAttribute('aria-pressed',id==='total');
 if(tab==='lists')drawFlow();refresh();window.scrollTo(0,0);
}
function pick(k){
 const previous=ref;ref=k;setButtons();drawFlow(previous);refresh();
 if(fee!==null)announce(names[ref]+'. '+Math.round(estimate[ref][3])+' sostituzioni. '+$('gain').textContent+'. IC 95% '+$('bounds').textContent+'. '+$('verdict').textContent);
}
function changeFee(id){
 const raw=$(id).value;
 if(id==='slider'){
  fee=Number(raw);
  $('price').value=$('fee').value=moneyInput(fee);
 }else{
  $(id==='price'?'fee':'price').value=raw;
  fee=read(id,5000);
  if(fee!==null)cap=Math.max(60,Math.ceil(fee/10)*10);
 }
 for(const i of ['price','fee']){
  $(i).setAttribute('aria-invalid',fee===null);
  $(i).classList.toggle('longNumber',$(i).value.length>=6);
 }
 if(fee!==null)limits();
 refresh();
}
function reset(){
 $('price').value=$('fee').value='20';
 $('q').value=500;$('margin').value=30;$('duty').value=0;
 $('mail').value=0;sendCost=0;fee=20;cap=60;
 for(const k of ['price','fee','mail'])$(k).setAttribute('aria-invalid','false');
 $('more').open=false;showIntervals(false);$('morePairs').open=false;
 for(const id of ['price','fee'])$(id).classList.remove('longNumber');
 ref='category';setButtons();limits();show(tab);announce('Ipotesi iniziali ripristinate. Costo di selezione di 20 dollari per 500 destinatari su 1.000 clienti.');
}
for(const k of refs){
 $(k).onclick=()=>pick(k);
 $('t'+k).onclick=()=>pick(k);
}
for(const k of ['lists','total'])$(k).onclick=()=>show(k);
for(const [k,dest] of [['full','total'],['back','lists']])$(k).onclick=()=>{show(dest);$(dest).focus()};
for(const k of ['price','fee','slider']){
 $(k).oninput=()=>{
  if(k==='slider') $('slider').value=Math.round(Number($('slider').value));
  changeFee(k);
 };
 $(k).onchange=()=>{
  if(fee!==null&&tab==='lists')announce(names[ref]+'. '+usd(net(ref)[0])+'. Intervallo al 95% '+interval(net(ref)));
 };
}
$('slider').onkeydown=ev=>{
 const step=['ArrowLeft','ArrowDown'].includes(ev.key)?-1:['ArrowRight','ArrowUp'].includes(ev.key)?1:0;
 if(step&&!ev.altKey&&!ev.ctrlKey){
  ev.preventDefault();$('slider').value=+($('slider').value)+step*(ev.shiftKey ? 0.01 : 1);changeFee('slider');
  $('slider').dispatchEvent(new Event('change'));
 }
};
// Impostazioni rapide. La soglia di pareggio segue il criterio iniziale.
function preset(value){
 $('price').value=moneyInput(Number(value.toFixed(2)));
 changeFee('price');
 announce('Costo di selezione '+price(fee)+'. Saldo stimato '+usd(net(ref)[0])+'.');
}
$('free').onclick=()=>preset(0);
$('cap').onclick=()=>preset(cap);
$('even').onclick=()=>preset(estimate[ref][0]);
$('toCost').onclick=()=>{
 $('marginQ').scrollIntoView({block:'start'});
 (fee===null?$('price'):$('slider')).focus({preventScroll:true});
};

for(const id of ['q','margin','duty','mail'])$(id).oninput=()=>{sendCost=read('mail',500);refresh()};
$('reset').onclick=reset;
$('csv').onclick=()=>{
 if(!previousExport.length)return;
 const cols=['Strategia','Riferimento','Invii su 1000','Margine %','Commissione %','Centesimi per email','Selezione USD per 1000 clienti esaminati','Saldo USD per 1000','IC 95% inferiore','IC 95% superiore','Sostituzioni circa','Orizzonte giorni','Metodo'];
 const csv=[cols,...previousExport.map(row=>[...row,14,'AIPW'])].map(row=>row.map((x,i)=>typeof x==='number'&&i>=5&&i<=9?(Math.abs(x)<.005?0:x).toFixed(2).replace('.',','):x).join(';')).join('\r\n');
 const url=URL.createObjectURL(new Blob(['\ufeff'+csv+'\r\n'],{type:'text/csv;charset=utf-8'})),link=document.createElement('a');
 link.href=url;link.download=tab==='lists'?'Marketing_cambio_lista.csv':'Marketing_campagna.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
const base=data.base, initial=data.campaign['500-30-0'];
$('standard').textContent='Al 30%, senza altri oneri, la standardizzazione per categoria dà '+price(base[1][2])+' di spesa aggiuntiva e '+price(base[2][2])+' di margine in più per 1.000 idonei. Sugli stessi clienti l’AIPW stima '+price(initial.all[0])+' di margine aggiuntivo. Una commissione del 20% su tutte le vendite ai destinatari porta la stima standardizzata a '+usd(base[3][2])+' (IC 95% '+interval(base[3].slice(2))+').';
$('thresholds').textContent='In assenza di commissioni e altri costi, il pareggio medio dell’intera campagna è di '+number(base[2][2]/10)+' centesimi per invio. Usando il limite inferiore si ottiene la soglia prudenziale di '+number(base[2][3]/10)+' centesimi. Passando dalla nuova lista di 500 clienti a tutti, il pareggio stimato per le sole 500 email aggiuntive è di '+number((initial.all[0]-initial.dual_recent[0])/5)+' centesimi, senza costo di selezione.';

reset();

// Le due basi di confronto restano distinte anche nella finestra di aiuto.
function help(){
 const listing=tab==='lists', result=$('infoCalculation');
 $('howToRead').textContent=listing?'Nel secondo grafico il cerchio verde indica un vantaggio stimato e il rombo scuro una perdita. Un cerchio vuoto indica il pareggio al centesimo. A sinistra dello zero il negozio perderebbe margine, a destra lo aumenterebbe. La linea indica l’intervallo di confidenza al 95% (IC). Puoi selezionare una delle due righe per cambiare il criterio di partenza.':'Nella tabella il saldo indica il margine aggiuntivo dopo i costi. La colonna «IC 95%» riporta i limiti dell’intervallo di confidenza al 95%.';
 $('calc').hidden=!listing||fee===null;
 $('infoTitle').textContent=listing?'Il cambio di lista':'L’intera campagna';
 $('infoContext').innerHTML=listing?
  'Il negozio invia la stessa offerta sulla collezione uomo a <b>500 clienti su 1.000</b>. Le barre mostrano il margine aggiuntivo di ciascuna strategia rispetto al mancato invio, fissato a zero. Solo «Categoria e data» richiede il servizio. La strategia col margine stimato più alto potrebbe cambiare in un’altra campagna.':
  'Quanto guadagna il negozio rispetto al <b>mancato invio</b>? La riga evidenziata identifica la nuova lista, anche quando altre strategie hanno un saldo stimato più alto.';
 if(fee===null||(!listing&&sendCost===null)){
  result.textContent='Correggi gli importi segnalati nella pagina per leggere il saldo dello scenario.';
  return;
 }
 if(listing){
  const n=Math.round(estimate[ref][3]),v=net(ref)[0];
  const unit=fee>0?' ('+(fee/10).toLocaleString('it-IT',{maximumFractionDigits:3})+(fee===10?' centesimo':' centesimi')+' per cliente esaminato)':'';
  result.innerHTML='Con invii gratuiti, margine del 30% e nessuna commissione, il margine della lista «Categoria e data» è <b>'+usd(fixedCampaign[0]-fee)+'</b> rispetto al mancato invio. Rispetto a «'+names[ref]+'» cambiano circa <b>'+n+' destinatari</b>. Il servizio costa '+price(fee)+unit+'. Il suo valore si calcola a parità di messaggio e di invii.';
 }else{
  const qty=+$('q').value;
  const amount=data.campaign[[qty,$('margin').value,$('duty').value].join('-')].dual_recent[0];
  result.innerHTML='Per «Categoria e data», il margine aggiuntivo stimato dopo le commissioni è '+usd(amount)+'. Si sottraggono '+price(qty*sendCost/100)+' per '+number(qty,0)+' invii e '+price(fee)+' per la selezione su 1.000 clienti. Il saldo è <b>'+usd(amount-qty*sendCost/100-fee)+'</b>.';
 }
 result.innerHTML=result.innerHTML.replaceAll(' $',' $');
}
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'&&!$('dialog').open&&!$('robustDialog').open&&tab==='lists')clearSelection();
});
reduce.addEventListener('change',ev=>{
 if(ev.matches&&tab==='lists'){finishedLayout();stopFlying()}
});
function explain(open){
 help();
 $('more').open=open;
 $('dialog').showModal();
 $('dialog').scrollTop=0;
 if(open){
  $('more').scrollIntoView({block:'start'});
  $('more').querySelector('summary').focus({preventScroll:true});
 }
}
$('info').onclick=()=>explain(false);
$('method').onclick=()=>explain(true);
$('close').onclick=()=>$('dialog').close();
$('dialog').onclick=ev=>{if(ev.target===$('dialog'))$('dialog').close()};
let width=window.innerWidth;
window.addEventListener('resize',()=>{
 if(window.innerWidth===width)return;
 width=window.innerWidth;
 if(tab==='lists')drawFlow(null,true);
});

// La sequenza da tastiera segue le colonne affiancate o impilate.
const narrow=matchMedia('(max-width:1000px)');
function arrange(){
 const grid=$('comparison').querySelector('.columns');
 const anchor=narrow.matches?null:$('pricePanel');
 const figure=grid.querySelector('figure');
 if((narrow.matches&&figure===grid.lastElementChild)||(!narrow.matches&&figure===grid.firstElementChild))return;
 if(grid.moveBefore)grid.moveBefore(figure,anchor);
 else grid.insertBefore(figure,anchor);
}
narrow.addEventListener('change',arrange);
arrange();
