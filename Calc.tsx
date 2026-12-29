import {useState} from 'react';
import {k,fx,price,money,Cur} from './content/pricing';
type F=[key:string,label:string,min:number,max:number,def:number,opts?:string[]];
type V=Record<string,number>;
const tools:Record<string,{name:string,fields:F[],how:string,run:(v:V,c:Cur)=>string[]}>={
retainer:{name:'Monthly retainer',how:'Base £150, plus £0.50 per transaction above 100, £20 per account above 2, £150 per extra entity and the reporting fee. A 5-day close adds 20%. Range ±10%.',
fields:[['tx','Monthly transactions',0,3000,250],['acc','Accounts',1,15,2],['ent','Entities',1,10,1],['rep','Reporting level',0,2,0,['Statements','Monthly MIS','Board pack']],['fast','5-day close',0,1,0,['No','Yes']]],
run:(v,c)=>{if(v.tx>1500)return['Custom scope'];const p=[k.base,Math.max(0,v.tx-k.freeTx)*k.perTx,Math.max(0,v.acc-2)*k.perAcc,(v.ent-1)*k.perEnt,k.report[v.rep]];const t=p.reduce((a,b)=>a+b)*(v.fast?k.fast:1);
const pod=v.ent>1||v.rep===2||v.tx>500?'Advisory':v.rep===1||v.tx>150?'Controller':'Essential';
return[`${price(t*.9,c)} to ${price(t*1.1,c)} per month`,`Suggested: ${pod} Pod`,`Base ${money(p[0]*fx[c],c)}, transactions ${money(p[1]*fx[c],c)}, accounts ${money(p[2]*fx[c],c)}, entities ${money(p[3]*fx[c],c)}, reporting ${money(p[4]*fx[c],c)}${v.fast?', plus 20% for 5-day close':''}`]}},
backlog:{name:'Backlog cleanup',how:'Months × volume rate × condition, plus £15 per month for each account above 2. Minimum £350.',
fields:[['m','Months behind',1,36,6],['vol','Monthly volume',0,3,0,['Up to 100','101–300','301–800','Over 800']],['con','Condition',0,2,0,['Partly maintained','Unreconciled','No books']],['acc','Accounts',1,15,2]],
run:(v,c)=>{if(v.vol===3)return['Custom scope'];const t=Math.max(k.min,v.m*k.band[v.vol]*k.cond[v.con]+Math.max(0,v.acc-2)*v.m*k.accMonth);return[`${price(t*.9,c)} to ${price(t*1.2,c)}`,`Estimated duration: ${Math.ceil(v.m/6)+1} weeks`]}},
savings:{name:'Outsourcing savings',how:'Salary × share × (1 + on-cost) + software, compared with 12 × monthly fee. Inputs are in GBP.',
fields:[['sal','In-house salary (£)',0,200000,30000],['sh','Share of role needed %',10,100,50],['on','On-cost %',0,100,25],['sw','Annual software and training (£)',0,50000,2000],['fee','Monthly outsourced fee (£)',0,20000,600]],
run:(v,c)=>{const a=v.sal*v.sh/100*(1+v.on/100)+v.sw,b=v.fee*12,f=(n:number)=>money(n*fx[c],c);return[`In-house: ${f(a)} per year`,`Outsourced: ${f(b)} per year`,a>=b?`Difference: ${f(a-b)} lower when outsourced`:`Outsourcing costs ${f(b-a)} more on these inputs`]}},
runway:{name:'Runway and break-even',how:'Net burn = fixed + variable costs − revenue. Break-even = fixed ÷ (1 − variable %). Inputs are in GBP.',
fields:[['cash','Cash (£)',0,5000000,50000],['rev','Monthly revenue (£)',0,1000000,20000],['fix','Fixed costs (£)',0,1000000,18000],['vc','Variable cost %',0,100,35]],
run:(v,c)=>{const r=v.vc/100,burn=v.fix+v.rev*r-v.rev,f=(n:number)=>money(n*fx[c],c);return[burn<=0?'Cash-flow positive':`Runway: ${(v.cash/burn).toFixed(1)} months`,r===1?'Break-even not reachable':`Break-even revenue: ${f(v.fix/(1-r))} per month`,`Projected cash in 12 months: ${f(v.cash-12*burn)}`]}}};
export default function Calc({id,cur}:{id:string,cur:Cur}){
const t=tools[id]??tools.retainer,init=()=>Object.fromEntries(t.fields.map(f=>[f[0],f[4]])) as V;
const[v,set]=useState(init);
return <div className="grid gap-8 lg:grid-cols-2"><div className="space-y-4">{t.fields.map(([key,label,min,max,,opts])=>{const up=(s:string)=>set({...v,[key]:Math.min(max,Math.max(min,Number(s)||0))});
return <label key={key} className="block">{label}{opts?<select className="field" value={v[key]} onChange={e=>up(e.target.value)}>{opts.map((o,i)=><option key={o} value={i}>{o}</option>)}</select>:<><input type="range" className="block h-11 w-full accent-navy" aria-label={label+' slider'} min={min} max={max} value={v[key]} onChange={e=>up(e.target.value)}/><input type="number" className="field" min={min} max={max} value={v[key]} onChange={e=>up(e.target.value)}/><small>{min} to {max}</small></>}</label>})}
<button className="btn btn2" onClick={()=>set(init())}>Reset</button></div>
<div><div className="card bg-paper" aria-live="polite">{t.run(v,cur).map((s,i)=><p key={i} className={i?'mt-2':'font-serif text-2xl text-navy'}>{s}</p>)}<p className="mt-4 text-sm text-brassd">Indicative estimate, not a quote.</p></div>
<details className="card mt-4"><summary>How this is calculated</summary><p>{t.how} Planning rates: €{fx.EUR}, ${'$'}{fx.USD} per £1.</p></details></div></div>}
export const names=Object.entries(tools).map(([id,t])=>[id,t.name]);
