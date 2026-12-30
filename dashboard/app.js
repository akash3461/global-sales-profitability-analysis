'use strict'
const $=id=>document.getElementById(id), I=n=>icons[n]||'', num=x=>x.toLocaleString('en-US',{maximumFractionDigits:2}),pct=x=>Number.isFinite(x)?x.toFixed(2)+'%':'—'
const short=x=>!Number.isFinite(x)?'—':(x<0?'−':'')+(Math.abs(x)>=1e9?(Math.abs(x)/1e9).toFixed(2)+'B':Math.abs(x)>=1e6?(Math.abs(x)/1e6).toFixed(2)+'M':Math.abs(x)>=1e3?(Math.abs(x)/1e3).toFixed(2)+'K':num(Math.abs(x)))
const pages=['Sales overview','Product mix','Discount simulator','Shipping performance'],labels=['Overview','Product mix','Discount lab','Shipping'],glyphs=['LayoutDashboard','Boxes','Percent','Truck']
const month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const dates=Array.from({length:2766},(_,i)=>{const d=new Date(Date.UTC(2010,0,1+i));return [d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()]})
const buf=new DataView(Uint8Array.from(atob(encoded),x=>x.charCodeAt(0)).buffer)
const orders=Array.from({length:buf.byteLength/18},(_,i)=>{
 const b=i*18,[y,m,d]=dates[buf.getUint16(b+5,true)],r=buf.getUint32(b+10,true),c=buf.getUint32(b+14,true)
 return {y,m,d,region:dimensions[0][buf.getUint8(b)],country:dimensions[1][buf.getUint8(b+1)],product:dimensions[2][buf.getUint8(b+2)],channel:dimensions[3][buf.getUint8(b+3)],priority:({C:'Critical',H:'High',L:'Low',M:'Medium'})[dimensions[4][buf.getUint8(b+4)]],days:buf.getUint8(b+7),units:buf.getUint16(b+8,true),r,p:r-c}
})
function summarize(a){
 let r=0,p=0,u=0,t=0,late=0,n=a.length,h=Array(51).fill(0)
 for(const x of a){r+=x.r;p+=x.p;u+=x.units;t+=x.days;late+=x.days>30;h[x.days]++}
 function at(k){for(let i=0;i<h.length;i++){k-=h[i];if(k<0)return i}return 0}
 let k=(n-1)*.9
 return {r:r/100,p:p/100,n,u,margin:100*p/r,avg:r/100/n,days:t/n,late:100*late/n,p90:at(Math.floor(k))+(at(Math.ceil(k))-at(Math.floor(k)))*(k%1)}
}
function group(a,key){
 const map=new Map()
 for(const x of a){let k=typeof key==='function'?key(x):x[key];if(!map.has(k))map.set(k,[]);map.get(k).push(x)}
 return [...map].map(([name,rows])=>({name,...summarize(rows)}))
}
function scenario(s,discount,lift=0){
 const base=s.p-s.r*discount/100, factor=1+lift/100,profit=base*factor,revenue=s.r*(1-discount/100)*factor
 return {profit,revenue,change:profit-s.p,newMargin:100*profit/revenue,required:base>0?100*(s.p/base-1):Infinity}
}
let page=0,filter={y:'',region:'',product:'',channel:''},period='Quarter',metric='r',discount=10,lift=0,sortKey='r',direction=-1,exportData=[],total,products,regions,filtered,tips=[]
const colors=['#008c80','#526ce0','#ba6e13','#8c56c8'],washes=['#e1f7f2','#eef0ff','#fff2de','#f3edff']
const options=[['y','All years','CalendarDays',[2017,2016,2015,2014,2013,2012,2011,2010]],['region','All regions','Globe2',dimensions[0]],['product','All products','Package',dimensions[2]],['channel','All channels','Store',dimensions[3]]]
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function controls(){
 $('nav').innerHTML=labels.map((x,i)=>'<button data-page="'+i+'" class="'+(page===i?'active':'')+'" '+(i===page?'aria-current="page"':'')+'>'+I(glyphs[i])+x+'</button>').join('')
 $('title').textContent=pages[page]
 $('filters').innerHTML=options.map(([k,name,icon,list])=>'<label>'+I(icon)+'<select aria-label="'+name+'" data-field="'+k+'"><option value="">'+name+'</option>'+[...list].sort((a,b)=>k==='y'?b-a:a.localeCompare(b)).map(v=>'<option value="'+esc(v)+'" '+(String(v)===filter[k]?'selected':'')+'>'+esc(v)+(v===2017?' YTD':'')+'</option>').join('')+'</select>'+I('ChevronDown')+'</label>').join('')+'<button id="reset">'+I('RotateCcw')+'Reset</button>'
}
function spark(values,i){
 const lo=Math.min(...values),hi=Math.max(...values),line=values.map((v,j)=>[j*108/Math.max(1,values.length-1),36-30*(v-lo)/(hi-lo||1)].join(',')).join(' ')
 return '<svg class="spark" viewBox="0 0 108 44" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="s'+i+'" x2="0" y2="1"><stop stop-color="'+colors[i]+'" stop-opacity=".22"/><stop offset="1" stop-color="'+colors[i]+'" stop-opacity="0"/></linearGradient></defs><polygon points="0,44 '+line+' 108,44" fill="url(#s'+i+')"/><polyline points="'+line+'" fill="none" stroke="'+colors[i]+'" stroke-width="2" stroke-linejoin="round"/></svg>'
}
function card(n,v,icon,i,sub,arr){
 return '<article class="kpi" style="--c:'+colors[i]+';--wash:'+washes[i]+'"><div class="klabel"><span class="icon">'+I(icon)+'</span>'+n+'</div><b class="value">'+v+'</b><div class="caption">'+sub+'</div>'+(arr?spark(arr,i):'')+'</article>'
}
function kpis(pool){
 const year=Number(filter.y)||2017
 const compare=y=>summarize(pool.filter(x=>x.y===y&&(year!==2017||x.m<6||x.m===6&&x.d<=28)))
 const a=compare(year),b=compare(year-1),trend=group(filtered,x=>x.y*12+x.m).sort((a,b)=>a.name-b.name).slice(-12)
 const defs=page===3?[['Orders','n','ShoppingBag',num],['Avg. ship time','days','Truck',x=>x.toFixed(1)+' days'],['P90 ship time','p90','Timer',x=>num(x)+' days'],['Over 30 days','late','Clock',pct]]:[['Total revenue','r','CircleDollarSign',short],['Gross profit','p','Wallet',short],['Gross margin','margin','ChartPie',pct],['Total orders','n','ShoppingBag',num]]
 return '<div class="kpis">'+defs.map(([label,k,ic,format],i)=>{
 const pp=['margin','late'].includes(k),delta=pp?a[k]-b[k]:100*(a[k]/b[k]-1),good=(page===3&&k!=='n')?delta<=0:delta>=0
 const sub=b.n&&isFinite(delta)?'<span class="'+(good?'pos':'neg')+'">'+I(delta<0?'ArrowDownRight':'ArrowUpRight')+((delta<0?'−':'+')+Math.abs(delta).toFixed(2))+(pp?' pp':'%')+'</span>'+year+(year===2017?' YTD':'')+' YoY':'No prior period'
 return card(label,format(total[k]),ic,i,sub,trend.map(s=>s[k]))
 }).join('')+'</div>'
}
function chart(){
 const unit=period==='Month'?1:period==='Quarter'?3:12
 const series=group(filtered,x=>x.y*12+Math.floor(x.m/unit)*unit).sort((a,b)=>a.name-b.name)
 const w=Math.max(260,Math.floor(($('chartHost')?.clientWidth||Math.min(1320,innerWidth*.93)*.63)-46)),h=258,l=53,right=w-16,b=224
 const max=Math.max(...series.map(x=>x.r))*1.08,step=(right-l)/Math.max(series.length-1,1)
 const x=i=>l+step*i,y=v=>b-v*(b-15)/max
 const label=t=>(unit===12?'':unit===3?'Q'+(t%12/3+1)+' ':month[t%12]+' ')+Math.floor(t/12)
 let svg='<svg class="plot" role="img" aria-label="Revenue and gross profit by period" viewBox="0 0 '+w+' '+h+'">'
 for(let i=0;i<=4;i++){let v=max*i/4;svg+='<path d="M'+l+' '+y(v)+' H'+right+'" stroke="#e1e9ee" stroke-dasharray="4 4"/><text x="'+(l-8)+'" text-anchor="end" y="'+(y(v)+4)+'">'+short(v).replace(/\.00/,'')+'</text>'}
 for(const [j,k] of ['r','p'].entries()){
 const points=series.map((a,i)=>x(i)+','+y(a[k])).join(' ')
 svg+='<defs><linearGradient id="g'+j+'" x2="0" y2="1"><stop stop-color="'+colors[j]+'" stop-opacity=".2"/><stop offset="1" stop-color="'+colors[j]+'" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#g'+j+')" points="'+l+','+b+' '+points+' '+x(series.length-1)+','+b+'"/><polyline class="series" points="'+points+'" stroke="'+colors[j]+'" stroke-width="2.7" fill="none"/>'
 if(series.length<=32)svg+=series.map((a,i)=>'<circle cx="'+x(i)+'" cy="'+y(a[k])+'" r="3.1" fill="'+colors[j]+'" stroke="white"/>').join('')
 }
 tips=series.map(s=>label(s.name)+'\nRevenue    '+num(s.r)+'\nProfit          '+num(s.p)+'\nOrders       '+num(s.n))
 series.forEach((s,i)=>{
 if(i%Math.ceil(series.length/Math.max(2,Math.floor(w/88)))===0)svg+='<text x="'+x(i)+'" y="248" text-anchor="'+(i===series.length-1?'end':'middle')+'">'+label(s.name)+'</text>'
 svg+='<rect x="'+Math.max(0,x(i)-step/2)+'" y="0" height="230" width="'+Math.min(step,w-x(i)+step/2)+'" fill="transparent" data-point="'+i+'"/>'
 })
 return svg+'</svg>'
}
function bars(title,sub,data,k,key,format=short){
 const sorted=[...data].sort((a,b)=>b[k]-a[k]),max=Math.max(...sorted.map(s=>s[k]),.01)
 return '<article><h2>'+title+'</h2><p>'+sub+'</p><div class="bars">'+sorted.map(s=>{
 const text='<div class="barhead"><span>'+esc(s.name)+'</span><b>'+format(s[k])+'</b></div><div class="track"><div style="width:'+Math.max(.5,100*s[k]/max)+'%"></div></div>'
 return key?'<button class="row" title="Filter to '+esc(s.name)+'" data-key="'+key+'" data-val="'+esc(s.name)+'">'+text+'</button>':'<div class="row">'+text+'</div>'
 }).join('')+'</div></article>'
}
const fields={name:['Category',esc],n:['Orders',num],u:['Units',num],r:['Revenue',short],p:['Gross profit',short],margin:['Margin',pct],share:['Profit share',pct],profit:['New profit',short],change:['Profit change',short],newMargin:['New margin',pct],required:['Volume lift',v=>isFinite(v)?pct(v):'Not feasible'],days:['Avg. days',num],p90:['P90 days',num],late:['Over 30 days',pct]}
function table(title,sub,rows,keys){
 let k=keys.includes(sortKey)?sortKey:keys[1]
 let sorted=[...rows].sort((a,b)=>direction*(k==='name'?a.name.localeCompare(b.name):a[k]-b[k]))
 exportData=[keys.map(k=>fields[k][0]),...sorted.map(s=>keys.map(k=>typeof s[k]==='number'?isFinite(s[k])?+s[k].toFixed(5):'Not feasible':s[k]))]
 if(page===2)exportData.forEach((r,i)=>r.push(...(i?[discount,lift]:['Discount %','Expected volume change %'])))
 return '<section><article><h2>'+title+'</h2><p>'+sub+'</p><div class="scroll"><table><thead><tr>'+keys.map(f=>'<th><button data-sort="'+f+'" style="border:0;padding:0;background:none;color:inherit;margin-left:'+(f==='name'?0:'auto')+'">'+fields[f][0]+(k===f?direction===1?' ↑':' ↓':' ↕')+'</button></th>').join('')+'</tr></thead><tbody>'+sorted.map(s=>'<tr>'+keys.map(f=>'<td class="'+(s[f]<0||s[f]===Infinity?'bad':'')+'">'+fields[f][1](s[f])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></article></section>'
}
function overview(){
 const trend='<article id="chartHost"><div class="between"><h2>Revenue & gross profit</h2><div class="switch">'+['Month','Quarter','Year'].map(k=>'<button class="'+(period===k?'selected':'')+'" data-period="'+k+'">'+k+'</button>').join('')+'</div></div><div class="legend"><span style="--c:#008c80">Revenue</span><span style="--c:#526ce0">Gross profit</span></div><div id="plot"></div>'+(!filter.y||filter.y==='2017'?'<p class="note">Partial final period · Data ends 28 July 2017.</p>':'')+'</article>'
 return '<div class="grid">'+trend+bars('Revenue by region','Select a region to filter the report',regions,'r','region')+'</div><div class="callout"><div class="icon">'+I('Percent')+'</div><div><h2>How much volume would offset a 10% discount?</h2><p>'+ (total.margin>10?'Sales volume would need to rise by '+pct(scenario(total,10).required)+' at the current product mix.':'The discount would eliminate gross profit at the current mix.')+'</p></div><button data-page="2" data-demo="1">Model a discount '+I('ArrowRight')+'</button></div>'+table('Regional performance','Select a column heading to sort.',regions,['name','n','u','r','p','margin'])
}
function mix(){
 return '<div class="pair">'+bars('Revenue by product','Select a product to focus the report',products,'r','product')+bars('Gross margin by product','Profit as a percentage of sales',products,'margin','product',pct)+'</div>'+table('Product contribution','Share of gross profit within the current selection.',products.map(s=>({...s,share:100*s.p/total.p})),['name','n','r','p','margin','share'])
}
function shipping(){
 return '<div class="pair">'+bars('Average days to ship','Order date to dispatch date',regions,'days','region',num)+bars('Orders over 30 days','Share within each priority group',group(filtered,'priority'),'late','',pct)+'</div>'+table('Dispatch performance','P90 is the time by which 90% of orders shipped. The 30-day threshold is illustrative.',regions,['name','n','days','p90','late'])
}
function lab(){
 return '<article class="lab"><div class="labgrid"><div><div class="between"><div><div class="eyebrow">PRICE SCENARIO</div><h2>Discount</h2></div><b id="discountLabel" class="big"></b></div><input type="range" min="0" max="50" step="0.5" id="discount" aria-label="Discount percent" value="'+discount+'"><div class="between">'+[0,5,10,15,20,25,30].map(v=>'<button data-rate="'+v+'">'+v+'%</button>').join('')+'</div></div><div><div class="between"><div><div class="eyebrow">DEMAND ASSUMPTION</div><h2>Expected volume change</h2></div><b id="liftLabel" class="big"></b></div><input type="range" min="-50" max="300" step="1" id="lift" aria-label="Expected volume change percent" value="'+lift+'"><div class="between"><span>−50%</span><button id="breakEven">Match original profit</button><span>+300%</span></div></div></div><p>What-if model · Fixed cost per unit and constant product mix. Volume is an assumption, not a forecast.</p></article><section id="scenario"></section>'
}
function updateLab(){
 $('discountLabel').textContent=discount+'%';$('liftLabel').textContent=(lift>0?'+':'')+num(lift)+'%'
 $('lift').value=lift;$('discount').value=discount
 document.querySelectorAll('[data-rate]').forEach(b=>b.classList.toggle('picked',Number(b.dataset.rate)===discount))
 const f=scenario(total,discount,lift),rows=products.map(s=>({...s,...scenario(s,discount,lift)})),losses=rows.filter(s=>s.profit<0)
 const match=$('breakEven')
 match.disabled=!(f.required<=300);match.textContent=!isFinite(f.required)?'No break-even':match.disabled?'Above 300%':'Match original profit'
 const cards=[['Simulated revenue',short(f.revenue),'Banknote','Original '+short(total.r)],['Gross profit',short(f.profit),'Wallet','Original '+short(total.p)],['New margin',pct(f.newMargin),'ChartPie','Original '+pct(total.margin)],['Required lift',isFinite(f.required)?pct(f.required):'Not feasible','TrendingUp','To restore original profit']]
 const diff=Math.abs(f.change)<.01?'Original gross profit restored':short(Math.abs(f.change))+(f.change>0?' above':' below')+' original gross profit'
 const comparison=[0,5,10,15,20,25,30,discount].filter((v,i,a)=>a.indexOf(v)===i).sort((a,b)=>a-b).map(d=>({d,...scenario(total,d,lift)}))
 const scale=Math.max(1,...comparison.map(v=>Math.abs(v.profit)))
 $('scenario').innerHTML='<div class="kpis">'+cards.map((v,i)=>card(v[0],v[1],v[2],i,v[3])).join('')+'</div><div class="pair"><article><h2>Profit sensitivity</h2><p>At '+num(lift)+'% volume change. Select a discount to test it.</p><div class="bars">'+comparison.map(v=>'<button class="row" data-rate="'+v.d+'"><div class="barhead"><span>'+v.d+'% '+(v.d===discount?' · Selected':'')+'</span><b>'+short(v.profit)+'</b></div><div class="track"><div style="width:'+100*Math.abs(v.profit)/scale+'%;background:'+(v.profit<0?'#cf5243':v.d===discount?'#00796e':'#92acdf')+'"></div></div></button>').join('')+'</div></article><article><h2>Scenario impact</h2><p>Compared with the current selection</p><div class="box"><h2>'+diff+'</h2><p>'+(isFinite(f.required)?'At a '+discount+'% discount, restoring original gross profit requires '+pct(f.required)+' more units than the original volume.':'At this price, the portfolio has no positive unit contribution. Extra volume cannot restore profit.')+'</p></div><section><b class="bigstat">'+losses.length+' / '+rows.length+'</b><h3>Loss-making categories</h3><p>'+ (losses.length?losses.map(s=>esc(s.name)).join(', '):'No category has a negative gross profit.')+'</p></section><p class="note">The portfolio reaches zero gross margin at a '+pct(total.margin)+' discount. This threshold varies by product.</p></article></div>'+table('Category simulation','Volume lift is measured from original units. Negative profit is highlighted.',rows,['name','p','profit','change','newMargin','required'])
}
function draw(){
 if($('plot'))$('plot').innerHTML=chart()
}
function render(){
 $('tip').hidden=true;controls()
 const pool=orders.filter(x=>(!filter.region||filter.region===x.region)&&(!filter.channel||filter.channel===x.channel)&&(!filter.product||filter.product===x.product))
 filtered=pool.filter(x=>!filter.y||x.y===+filter.y)
 if(!filtered.length){$('report').innerHTML='<article>No orders match these filters. Use Reset to clear them.</article>';$('export').disabled=true;return}
 $('export').disabled=false
 total=summarize(filtered);products=group(filtered,'product');regions=group(filtered,'region')
 $('report').innerHTML=page===2?lab():kpis(pool)+(page===0?overview():page===1?mix():shipping())
 if(page===2)updateLab();else draw()
}
function download(){
 const content=exportData.map((row,i)=>[...row,...(i?[filter.y||'All',filter.region||'All',filter.product||'All',filter.channel||'All']:['Year filter','Region filter','Product filter','Channel filter'])]).map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+content],{type:'text/csv;charset=utf-8'}))
 a.download=['Meridian',labels[page],...Object.values(filter).filter(Boolean)].join('-')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function start(){
 $('info').innerHTML=I('Info')+'About data';$('export').innerHTML=I('Download')+'Export CSV'
 $('export').onclick=download
 $('info').onclick=$('about').onclick=()=>$('notes').showModal()
 document.addEventListener('change',e=>{const k=e.target.dataset.field;if(k){filter[k]=e.target.value;render()}})
 document.addEventListener('input',e=>{if(e.target.id==='discount')discount=+e.target.value;else if(e.target.id==='lift')lift=+e.target.value;else return;updateLab()})
 document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.page!=null){page=+d.page;if(d.demo){discount=10;lift=0}sortKey=page===3?'days':'r';direction=-1;window.scrollTo(0,0)}
 else if(b.id==='reset'){Object.keys(filter).forEach(k=>filter[k]='');discount=10;lift=0;period='Quarter'}
 else if(d.period)period=d.period
 else if(d.key)filter[d.key]=filter[d.key]===d.val?'':d.val
 else if(d.sort){direction=d.sort===sortKey?-direction:d.sort==='name'?1:-1;sortKey=d.sort}
 else if(d.rate!=null){discount=+d.rate;return updateLab()}
 else if(b.id==='breakEven'){lift=scenario(total,discount).required;return updateLab()}
 else return
 render()
 })
 document.addEventListener('pointermove',e=>{
 const t=e.target.dataset.point,el=$('tip');el.hidden=t==null
 if(t!=null){el.textContent=tips[t];el.style.left=Math.max(4,Math.min(e.clientX+12,innerWidth-el.offsetWidth-9))+'px';el.style.top=Math.max(4,Math.min(e.clientY+12,innerHeight-el.offsetHeight-10))+'px'}
 })
 window.addEventListener('scroll',()=>$('tip').hidden=true);window.addEventListener('resize',draw);render()
}
if(typeof document!=='undefined')start()
