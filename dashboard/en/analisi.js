// R33 aggregate estimates, in US dollars per 1,000 eligible customers.
const $=id=>document.getElementById(id);
const refs=['category','recent'];
const names={random:'Random selection',category:'Category',recent:'Recency',dual_recent:'Category + recency',all:'Email everyone'};
const estimate=data.list['500'];
let ref='category', tab='lists', cap=60, previousExport=[], sendCost=0, fee=20;
const number=(x,n=2)=>Math.abs(x).toLocaleString('en-US',{minimumFractionDigits:n,maximumFractionDigits:n,useGrouping:'always'});
const sign=x=>x<=-.005?'−':x>=.005?'+':'';
const signed=x=>sign(x)+number(x);
const price=x=>'$'+number(x), usd=x=>sign(x)+price(x);
const interval=a=>usd(a[1])+' to '+usd(a[2]);

const net=k=>estimate[k].slice(0,3).map(v=>v-fee);
const announce=s=>{$('live').textContent=s};
const moneyInput=x=>String(x);
function read(id,max){
 const raw=$(id).value.trim(), v=Number(raw.replace(',','.'));
 const ok=/^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(raw)&&v>=0&&v<=max;
 $(id).setAttribute('aria-invalid',!ok);
 return ok?v:null;
}
// Accept decimal commas from mobile keyboards and display a US decimal point.
// Keep the original validation rules, including rejection of thousands separators.
for(const field of ['price','rPrice','fee','mail']){
 $(field).addEventListener('input',event=>{
  const input=event.currentTarget;
  if(event.isComposing||!/^\d*,\d{0,2}$/.test(input.value))return;
  const start=input.selectionStart,end=input.selectionEnd;
  input.value=input.value.replace(',','.');
  input.setSelectionRange(start,end);
 },true);
}
function setButtons(){
 for (const id of refs){
  $(id).setAttribute('aria-pressed',ref===id);
  $('t'+id).setAttribute('aria-pressed',ref===id);
 }
}
// Use unrounded inclusion probabilities to draw the two sets of flows.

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
 'Customers who bought both menswear and womenswear come first, followed by menswear-only buyers, then womenswear-only buyers.':
 'Customers who bought most recently come first, regardless of what they bought.';

 $('start').textContent=names[ref];
 el.setAttribute('viewBox','0 0 '+W+' '+H);
 el.setAttribute('aria-label','Out of 500 recipients, about '+a+' stay on the list, '+k+' join and '+k+' leave. Another '+a+' are on neither list.');
 const acts=[
 ['both','#374E5C',a+' on both lists','About '+a+' customers would get the email either way. Their contribution cancels out when comparing lists.'],
 ['none','#96AAA4',a+' on neither list','About '+a+' customers would receive no email under either approach. They still count toward the 1,000 eligible customers.'],
 ['out','url(#hatch)',k+' removed',k+' customers would get the email only under the baseline strategy. Each one frees up a spot.'],
 ['in','#247658',k+' added',k+' customers would get the email only with the new list. The total stays at 500 emails.']

 ];
 // D3 Sankey computes the flow widths. Both layouts keep the nodes in the same order.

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
 // A vertical translation preserves the width of each band.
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
   // Extend the touch target without changing the displayed flow width.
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
    html+=text(xx,Y+base/2-9,500,'cnt',anchor)+text(xx,Y+base/2+11,i?'off list':'on list','who',anchor);
   }
  }
 }
 html+='<g pointer-events="none" aria-hidden="true"><path id="trail" d="'+paths(links.in).center+'" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray="3 5" visibility="hidden"/><g id="traveller" visibility="hidden"><circle r="16" stroke="#247658" stroke-width="1.5" fill="#fff"/><path d="M-10-7H10V7H-10Z" fill="#247658"/><path d="M-10 -7L0 2 10-7M-10 7L-3-.5M10 7L3-.5" fill="none" stroke="white" stroke-width="1.3"/></g></g>';
 el.innerHTML=html;
 const prompt='Select a band to see who moves. Each new recipient replaces someone on the original list.';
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
  watch.setAttribute('aria-label',value?'Show all recipients':'Follow customers added to the new list');
  watch.querySelector('span').textContent=value?'Show all':'See who joins';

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
 return [-e,0,e].map((x,i)=>'<span class="tick">'+(i===1?'0':sign(x)+'$'+number(x,0))+'</span>').join('');
}
// Campaign intervals use a common linear scale centered on zero.

function whisker([v,l,h],e,labels=false){

 const p=x=>50+50*x/e;
 return '<i class="zero"></i><i class="line" style="left:'+p(l)+'%;width:'+(p(h)-p(l))+'%"></i><i class="dot" style="left:'+p(v)+'%"></i>'+
 (labels?'<span class="ends" style="--lo:'+p(l)+'%;--hi:'+p(h)+'%"><span>'+signed(l)+'</span><span>'+signed(h)+'</span></span>':'');
}
function limits(){
 if(fee===null)return;
 $('slider').max=cap;$('slider').value=fee;
 $('rail').style.setProperty('--pos',fee*100/cap+'%');
 $('cap').setAttribute('aria-label','Set the fee to $'+number(cap,0));
 $('cap').textContent='$'+number(cap,0);
 $('slider').setAttribute('aria-valuetext',price(fee)+' to select 500 recipients from 1,000 customers');

}
// The list comparison fixes volume at 500, margin at 30%, and commission and send cost at zero.
// Deduct the selection fee once from each applicable estimate and both bounds.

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
// No email defines the common zero baseline and has no confidence interval.

const baseCase=data.campaign['500-30-0'];
const strategies=['category','recent','dual_recent'];
// Compare full-precision values. Report differences below one cent as a practical tie.

const closeLeaders=(keys,series)=>{
 const first=Math.max(...keys.map(k=>series[k][0]));
 return keys.filter(k=>first-series[k][0]<.01-1e-10);
};
function nearTie(keys){
 const choices=keys.map(k=>names[k]);
 return '<b>Less than a cent separates</b> '+choices.slice(0,-1).join(', ')+' and '+choices.at(-1)+'.';

}
function showIntervals(open){
 $('toggleCI').setAttribute('aria-expanded',String(open));
 for(const item of document.querySelectorAll('.barCI'))item.hidden=!open;
}
$('toggleCI').onclick=()=>showIntervals($('toggleCI').getAttribute('aria-expanded')!=='true');
function campaignBars(full){
 const series={category:baseCase.category,recent:baseCase.recent,dual_recent:full};
 // Preserve a common linear scale when the fee exceeds the incremental margin.
 const low=Math.min(0,shown(full[0])), high=160, span=high-low;
 const zero=100*(-low)/span;
 $('yieldBars').style.setProperty('--origin',zero+'%');
 $('yieldBars').classList.toggle('leftTag',zero>50);
 $('barValue-none').textContent='$0';
 $('strategy-none').setAttribute('aria-label','No email is the baseline. Its incremental margin is zero.');

 for(const k of strategies){
  const a=series[k], v=shown(a[0]),row=$('strategy-'+k);
  $('barValue-'+k).textContent=usd(v);
  $('barCI-'+k).textContent=interval(a);
  row.style.setProperty('--from',(100*(Math.min(0,v)-low)/span)+'%');
  row.style.setProperty('--len',(100*Math.abs(v)/span)+'%');
  row.classList.toggle('loss',v<0);
 }
 const leaders=closeLeaders(strategies,series);
 $('barWinner').innerHTML=leaders.length>1 ? nearTie(leaders) :
  '<b>'+names[leaders[0]]+'</b> has the highest estimated margin.';
 for(const k of strategies)$('strategy-'+k).classList.toggle('best',leaders.length===1&&k===leaders[0]);
}
// Paired differences use the same customers. The scale stays symmetric around zero.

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
  trace.setAttribute('aria-label','Use '+names[k]+' as the baseline. Estimated net gain from the service over 14 days is '+usd(val)+' per 1,000 eligible customers. The 95% confidence interval runs from '+interval(a)+'.');
 }
}
function reading(full,a){
 const v=shown(a[0]), alternative=ref==='category'?'category alone':'purchase recency alone';
 const txtFee=price(fee).replace(/\.00$/,'');
 let camp='<b>The campaign’s estimated incremental margin is positive.</b> ';
 if(shown(full[0])<=0)camp='<b>Both lists that avoid the fee have positive estimated margins.</b> ';
 else if(full[1]<=0)camp='<b>With the service, the campaign may not cover its costs.</b> ';
 if(!fee)return camp+'Even at no charge, it’s unclear whether the service improves on '+alternative+'.';
 if(v===0)return camp+'The estimated gain over '+alternative+' rounds to zero. The actual result could go either way.';
 if(a[2]<0)return camp+'The service reduces the estimated margin compared with '+alternative+'. '+(shown(a[2])===0?'The upper confidence limit is less than a cent below zero.':'Even the upper confidence limit is negative.');
 if(v<0)return camp+'Compared with '+alternative+', the service lowers the estimated margin by '+price(v)+'. The interval still allows for a gain.';
 return camp+'The gain over '+alternative+' is too uncertain to justify the '+txtFee+' fee.';

}
function list(){
 const ok=fee!==null;
 $('breakeven').textContent=price(estimate[ref][0]);
 $('evenRef').textContent=names[ref];
 $('rail').classList.toggle('invalid',!ok);
 $('even').setAttribute('aria-label','Set the break-even fee of '+price(estimate[ref][0])+' relative to '+names[ref]);
 $('warning').hidden=ok;
 $('arcResult').hidden=$('barGroup').hidden=!ok;
 $('robust').disabled=!ok;
 $('rTease').hidden=!ok;
 if(!ok){
  for(const id of ['thresholdFlow','gain','calc','afterBlocks','verdict','barWinner'])$(id).textContent='';
  $('sensitivity').textContent='Enter a valid fee to update the results.';
  $('slider').setAttribute('aria-valuetext','Invalid fee. Use the slider to set a price.');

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
 $('ciLabel').textContent='95% confidence interval';
 $('calc').innerHTML='<b>'+price(diff[0])+'</b> in additional margin − '+price(fee)+' selection fee = <b>'+usd(v)+'</b>.';

 const required=100*fee/diff[3];
 const unit=required>=100?price(required/100):(required<.005?'less than 0.01¢':number(required,2)+'¢');
 $('thresholdFlow').textContent=fee>0?'To cover the '+price(fee)+' fee, each replacement must add an average of '+unit+' in margin.':'With no fee, the estimated net gain equals the extra margin from switching lists.';

 $('verdict').innerHTML=reading(full,active);
 const alt=folds[ref].mean-fee;
 $('gain').textContent=usd(v);
 $('afterBlocks').textContent=usd(alt);
 const from=ref==='category'?'category alone':'recency alone';
 $('sensitivity').textContent=shown(v)>0&&shown(alt)<0?
  'The estimated gain over '+from+' turns into a loss when the same campaign is evaluated in five groups.':
  'The estimate relative to '+from+' falls when the same campaign is evaluated in five groups.';

 if($('robustDialog').open)robustness();
 previousExport=[
  ...strategies.map(k=>[names[k],'No email',500,30,0,0,k==='dual_recent'?fee:0,...(k==='dual_recent'?full:baseCase[k]),'']),
  ...refs.map(k=>[names.dual_recent,names[k],500,30,0,'same',fee,...net(k),Math.round(estimate[k][3])])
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
  $('rSlider').setAttribute('aria-valuetext','Use the slider to enter a valid fee.');
  return;
 }
 const start=estimate[ref][0], mean=part.mean, v=start-fee, avg=mean-fee;
 $('rSlider').max=cap;$('rSlider').value=fee;
 $('rSlider').style.setProperty('--pos',(fee*100/cap)+'%');
 $('rSlider').setAttribute('aria-valuetext',price(fee)+' per 1,000 eligible customers');
 $('rGross').textContent=usd(start);$('rInitial').textContent=usd(v);
 $('rAverage').textContent=usd(mean);$('rMean').textContent=usd(avg);
 let reading;
 if(shown(v)>0&&shown(avg)<0) reading='<b>The estimated gain turns into a loss.</b> Only the initial estimate covers the selection fee.';
 else if(shown(avg)>0) reading='<b>Both estimates cover the fee.</b> The five-fold average is lower, and the gain remains uncertain.';
 else if(shown(avg)===0) reading='<b>The five-fold average rounds to zero.</b> The fee absorbs the estimated gain to the nearest cent.';
 else if(shown(v)===0) reading='<b>The initial estimate breaks even to the nearest cent.</b> The five-fold average points to a loss.';
 else reading='<b>Both estimates point to a loss.</b> The expected gain from switching lists falls short of the fee.';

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
 $('rExplain').textContent=(count===0?'None of the five folds shows a gain.':count===1?'Only one of the five folds shows a gain.':count+' of the five folds show a gain.')+' Each fold carries equal weight in the average. ';
 $('rSource').textContent=ref==='category'?'Source · Report, Section 7.2, Table 12 and paired estimates from R33.':'Source · Report, Section 7.2, R33 results and replicated confidence intervals for each fold.';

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

// Commission is already included. The selection fee applies only to the new list and its paired contrasts.

function campaign(){
 const [n,m,d]=['q','margin','duty'].map(k=>Number($(k).value)), c=sendCost;
 const ok=fee!==null&&c!==null;
 $('problem').hidden=ok;$('table').hidden=!ok;
 if(!ok){
  $('problem').textContent=(c===null?'Enter a cost between 0 and 500 cents per email. ':'')+
   (fee===null?'Enter a selection fee between $0 and $5,000. ':'')+'Use up to two decimal places and no thousands separators.';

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
 $('nSent').textContent=n===1000?'All five strategies reach 1,000 customers. Only Category + recency incurs the selection fee.':'The first four strategies each send '+n+' emails. The highlighted row uses the selection service. The last row covers all 1,000 customers.';
 if(n===1000)text='<b>Everyone gets the email.</b> All five lists are identical. The entire difference of <b>'+usd(a[0])+'</b> relative to emailing everyone directly comes from the selection fee.';

 else {
  const lists=series.filter(k=>k!=='all');
  const leaders=closeLeaders(lists,r);
  lead=lists.every(k=>r[k][0]<0)?'All four lists of '+n+' recipients have negative estimated margins.':
   leaders.length>1?nearTie(leaders):
   '<b>'+names[leaders[0]]+'</b> has the highest estimated margin among the lists of '+n+' recipients.';
  text='The estimated net gain from Category + recency is <b>'+usd(a[0])+'</b> vs. Category (95% CI '+interval(a)+')';

  const recent=r.dual_recent[0]-r.recent[0];
  text+=' and <b>'+usd(recent)+'</b> vs. Recency';
  if(!d&&m===30){
   const paired=data.list[n].recent.slice(0,3).map(v=>v-fee);
   text+=' (95% CI '+interval(paired)+'). ';
  }else text+='. The aggregate data do not include a paired confidence interval for the comparison with Recency under these assumptions. ';
  more='Switching from the new list to emailing everyone'+(fee?', which avoids the selection fee,':'')+' would change net margin by an estimated <b>'+usd(delta)+'</b>.';

 }
 $('morePairs').hidden=n===1000;
 const allNegative=series.every(k=>r[k][0]<0);
 let decision=n===1000?text:lead+' '+more;
 if(allNegative){
  decision='<b>Skip the campaign in this scenario.</b> Sending no email gives a baseline of $0. ';
  if(n===1000){
   decision+='Sending 1,000 emails would result in an estimated loss of '+price(-r.all[0])+
    (fee?' without the service and '+price(-r.dual_recent[0])+' with it.':'.');

  }else{
   decision+='Every email strategy has a negative estimated margin.';
   text+=' '+more;
  }
  if(series.some(k=>r[k][2]>=0))decision+=' At least one 95% confidence interval includes zero, so a loss is uncertain.';
 }
 $('campaignDecision').innerHTML=decision;
 $('explain').innerHTML=text;

 previousExport=series.map(k=>[names[k],'No email',k==='all'?1000:n,m,d,c,k==='dual_recent'?fee:0,...r[k],'']);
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
 if(fee!==null)announce(names[ref]+'. '+Math.round(estimate[ref][3])+' replacements. '+$('gain').textContent+'. 95% confidence interval '+$('bounds').textContent+'. '+$('verdict').textContent);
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
 ref='category';setButtons();limits();show(tab);announce('Defaults restored. The fee is $20 to select 500 out of 1,000 customers.');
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
  if(fee!==null&&tab==='lists')announce(names[ref]+'. '+usd(net(ref)[0])+'. 95% confidence interval '+interval(net(ref)));
 };
}
$('slider').onkeydown=ev=>{
 const step=['ArrowLeft','ArrowDown'].includes(ev.key)?-1:['ArrowRight','ArrowUp'].includes(ev.key)?1:0;
 if(step&&!ev.altKey&&!ev.ctrlKey){
  ev.preventDefault();$('slider').value=+($('slider').value)+step*(ev.shiftKey ? 0.01 : 1);changeFee('slider');
  $('slider').dispatchEvent(new Event('change'));
 }
};
// The break-even fee depends on the selected baseline.
function preset(value){
 $('price').value=moneyInput(Number(value.toFixed(2)));
 changeFee('price');
 announce('Selection fee '+price(fee)+'. Estimated net gain '+usd(net(ref)[0])+'.');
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
 const cols=['Strategy','Baseline','Emails per 1,000 eligible customers','Margin (%)','Commission (%)','Cost per email (US cents)','Selection fee (USD per 1,000 eligible customers)','Net gain (USD per 1,000 eligible customers)','95% CI lower bound (USD)','95% CI upper bound (USD)','Estimated replacements','Outcome window (days)','Estimator'];
 const escapeCSV=value=>/[",\r\n]/.test(String(value))?'"'+String(value).replaceAll('"','""')+'"':String(value);
 const csv=[cols,...previousExport.map(row=>[...row,14,'AIPW'])].map(row=>row.map((x,i)=>escapeCSV(typeof x==='number'&&i>=5&&i<=9?(Math.abs(x)<.005?0:x).toFixed(2):x)).join(',')).join('\r\n');

 const url=URL.createObjectURL(new Blob(['\ufeff'+csv+'\r\n'],{type:'text/csv;charset=utf-8'})),link=document.createElement('a');
 link.href=url;link.download=tab==='lists'?'Marketing_audience_selection.csv':'Marketing_campaign_economics.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
};
const base=data.base, initial=data.campaign['500-30-0'];
$('standard').textContent='At a 30% margin with no other costs, standardizing by purchase category yields an estimated '+price(base[1][2])+' in additional spending and '+price(base[2][2])+' in incremental margin per 1,000 eligible customers. For the same customers, the AIPW estimate of incremental margin is '+price(initial.all[0])+'. A 20% commission on all sales to recipients brings the standardized estimate to '+usd(base[3][2])+' (95% CI '+interval(base[3].slice(2))+').';
$('thresholds').textContent='With no commission or other costs, the estimated break-even cost for the full campaign is '+number(base[2][2]/10)+'¢ per email. The lower confidence bound gives a more conservative threshold of '+number(base[2][3]/10)+'¢. Starting with the new list of 500 recipients, the estimated break-even cost for the additional 500 emails alone is '+number((initial.all[0]-initial.dual_recent[0])/5)+'¢ each, assuming no selection fee.';

reset();

// The help dialog reflects the active view and its assumptions.
function help(){
 const listing=tab==='lists', result=$('infoCalculation');
 $('howToRead').textContent=listing?'In the second chart, a green circle marks an estimated gain and a dark diamond marks an estimated loss. An open circle means the difference rounds to zero. Values to the left of zero indicate lower margin, and values to the right indicate higher margin. The line shows the 95% confidence interval (CI). Select either row to change the baseline.':'The table shows incremental margin after costs. The 95% CI column gives the lower and upper bounds of the 95% confidence interval.';
 $('calc').hidden=!listing||fee===null;
 $('infoTitle').textContent=listing?'Audience selection':'Campaign economics';
 $('infoContext').innerHTML=listing?
  'The retailer sends the same menswear offer to <b>500 of 1,000 customers</b>. The bars show each strategy’s incremental margin relative to sending no email. Only Category + recency incurs a selection fee. A different strategy could lead in another campaign.':
  'Each strategy’s estimated margin is measured against <b>sending no email</b>. The highlighted row always shows Category + recency, even if another strategy has a higher estimate.';

 if(fee===null||(!listing&&sendCost===null)){
  result.textContent='Correct the highlighted amounts to see the estimate for this scenario.';
  return;
 }
 if(listing){
  const n=Math.round(estimate[ref][3]),v=net(ref)[0];
  const unit=fee>0?' ('+(fee/10).toLocaleString('en-US',{maximumFractionDigits:3})+'¢ per eligible customer)':'';
  result.innerHTML='At a 30% margin with no commission or sending costs, Category + recency yields an estimated <b>'+usd(fixedCampaign[0]-fee)+'</b> relative to sending no email. Switching from '+names[ref]+' replaces about <b>'+n+' recipients</b>. The selection fee is '+price(fee)+unit+'. The message and the number of emails stay the same.';

 }else{
  const qty=+$('q').value;
  const amount=data.campaign[[qty,$('margin').value,$('duty').value].join('-')].dual_recent[0];
  result.innerHTML='The estimated incremental margin for Category + recency after commission is '+usd(amount)+'. After deducting '+price(qty*sendCost/100)+' for '+number(qty,0)+' emails and a selection fee of '+price(fee)+' per 1,000 eligible customers, the net gain is <b>'+usd(amount-qty*sendCost/100-fee)+'</b>.';
 }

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

// Keep the keyboard sequence aligned with the responsive layout.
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
