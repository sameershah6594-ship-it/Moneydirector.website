import {useEffect,useRef,useState,FormEvent,ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Link,useLocation,useSearchParams} from 'react-router-dom';
import {Menu,ShieldCheck} from 'lucide-react';
import {firm,services,cases,sample,team,security,faq} from './content/site';
import {pods,price,fx,Cur} from './content/pricing';
import Calc,{names} from './Calc';
import './index.css';
const nav=['Services','Calculators','Case Studies','Team','Pricing','Security','FAQ'].map(n=>[n,'/'+n.toLowerCase().replace(' ','-')]);
const Book=()=><Link className="btn" to="/contact">Book a Diagnostic Call</Link>;
const Ph=({v}:{v:string})=>!v.startsWith('[')?<span className="block">{v}</span>:import.meta.env.DEV?<span className="block border border-dashed p-1">{v}</span>:null;
const Page=({h,children}:{h:string,children:ReactNode})=><section className="sec"><nav aria-label="Breadcrumb" className="mb-4 text-sm"><Link to="/">Home</Link> / {h}</nav><h1 className="mb-10">{h}</h1>{children}</section>;
const Rows=({d}:{d:string[][]})=><div className="divide-y divide-line border-y border-line">{d.map(([a,b],i)=><article id={'s'+i} key={a} className="grid gap-2 py-6 md:grid-cols-3"><h3>{a}</h3><p className="md:col-span-2">{b}</p></article>)}</div>;
const Cases=({d}:{d:string[][]})=><div className="grid gap-6 md:grid-cols-2">{d.map(([n,c,o])=><article className="card" key={n}><p className="text-sm text-brassd">{sample}</p><h3 className="mt-3">{n}</h3><p><b>Challenge:</b> {c}</p><p><b>Illustrative outcome:</b> {o}</p></article>)}</div>;
const Currency=({cur,set}:{cur:Cur,set:(c:Cur)=>void})=><div role="group" aria-label="Currency" className="mb-6 flex gap-2">{(Object.keys(fx) as Cur[]).map(c=><button key={c} aria-pressed={c===cur} className={'btn '+(c===cur?'':'btn2')} onClick={()=>set(c)}>{c}</button>)}</div>;
function Home(){return <><section className="sec grid gap-12 lg:grid-cols-2"><div><p className="mb-4 text-xs uppercase tracking-[.12em] text-brassd">Accounting & financial reporting · UK · EU · US · Global</p><h1>Books you can defend. Numbers you can decide on.</h1><p className="my-6">Senior-reviewed bookkeeping, reconciliations and management reporting from a Pakistan-based team with more than 10 years of practice.</p><div className="flex flex-wrap gap-3"><Book/><Link className="btn btn2" to="/calculators">Estimate Your Retainer</Link></div></div>
<div className="card"><h3>Month-End Close</h3><p className="text-sm text-brassd">Sample schedule</p><ol>{['Cut-off and collection','Bank and gateway reconciliation','Accruals and adjustments','Review','Management pack'].map((s,i)=><li key={s} className="flex gap-6 border-t border-line py-3"><b>Day {i+1}</b>{s}</li>)}</ol></div></section>
<div className="bg-deep text-white"><div className="wrap grid gap-4 py-8 md:grid-cols-4">{['10+ years in practice','5-business-day close target','3 tiers of review','NDA before access'].map(s=><b key={s}>{s}</b>)}<p className="text-sm md:col-span-4">Close target applies after onboarding, when records and responses arrive on time. It is agreed per engagement.</p></div></div>
<div className="wrap border-b border-line py-6">QuickBooks Online · Xero · Odoo · Microsoft Excel</div>
<section className="sec"><h2>Services</h2>{services.map(([n],i)=><Link key={n} to={'/services#s'+i} className="block border-b border-line py-4 underline">{n} →</Link>)}
<h2 className="mt-20">How review works</h2><div className="grid gap-4 md:grid-cols-3">{['1. Prepare','2. Review','3. Sign-off'].map(s=><div className="card" key={s}>{s}</div>)}</div>
<h2 className="mt-20">Featured case study</h2><Cases d={cases.slice(0,1)}/>
<h2 className="mt-20">Security</h2><div className="flex flex-wrap gap-3">{['NDA on request','Least-privilege access','Multi-factor sign-in','Three-tier review'].map(s=><Link key={s} to="/security" className="btn btn2 gap-2"><ShieldCheck size={18} strokeWidth={1.5}/>{s}</Link>)}</div>
<h2 className="mt-20">Common questions</h2><Faq/></section></>}
const Faq=()=><>{faq.map(([q,a])=><details key={q} className="border-b border-line py-4"><summary className="min-h-11 font-semibold">{q}</summary><p>{a}</p></details>)}</>;
function Calculators({cur,set}:{cur:Cur,set:(c:Cur)=>void}){const[q,setQ]=useSearchParams();const id=q.get('tool')??'retainer';
return <Page h="Calculators"><div className="mb-6 flex flex-wrap gap-2">{names.map(([i,n])=><button key={i} aria-pressed={i===id} className={'btn '+(i===id?'':'btn2')} onClick={()=>setQ({tool:i})}>{n}</button>)}</div><Currency cur={cur} set={set}/><Calc key={id} id={id} cur={cur}/></Page>}
function Contact(){const[state,set]=useState('idle'),[mail,setMail]=useState('');const busy=useRef(false);
async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>;if(d.website||busy.current)return;busy.current=true;set('loading');
try{const url=import.meta.env.VITE_FORM_ENDPOINT;if(!url)throw 0;const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});if(!r.ok)throw 0;set('ok')}
catch{set('error');setMail(`mailto:${firm.email.startsWith('[')?'':firm.email}?subject=Diagnostic call&body=${encodeURIComponent(Object.entries(d).map(x=>x.join(': ')).join('\n'))}`)}busy.current=false}
return <Page h="Book a Diagnostic Call"><form onSubmit={submit} className="max-w-xl space-y-4"><p>Do not send statements, passwords or ID documents here.</p>{['Name','Work email','Company','Country'].map(l=><label key={l} className="block">{l}<input required name={l} type={l==='Work email'?'email':'text'} className="field"/></label>)}<label className="block">Main challenge<textarea required name="Challenge" className="field" rows={4}/></label><input name="website" tabIndex={-1} aria-hidden="true" className="hidden"/><label className="flex gap-3"><input type="checkbox" required/>I consent to being contacted about this enquiry.</label><button className="btn" disabled={state==='loading'}>{state==='loading'?'Sending…':'Send request'}</button><div aria-live="polite">{state==='ok'&&'Request received.'}{state==='error'&&<>We could not send this. Your entries are kept. <a className="underline" href={mail}>Send by email</a></>}</div></form></Page>}
function App(){const[cur,setCur]=useState<Cur>('GBP');const d=useRef<HTMLDialogElement>(null);const{pathname,hash}=useLocation();
useEffect(()=>{d.current?.close();document.title=(nav.find(n=>n[1]===pathname)?.[0]??'Accounting')+' | '+firm.name;hash?document.querySelector(hash)?.scrollIntoView():scrollTo(0,0)},[pathname,hash]);
const links=nav.map(([n,p])=><Link key={p} to={p} className="flex min-h-11 items-center">{n}</Link>);
return <><a href="#main" className="sr-only focus:not-sr-only">Skip to content</a><div className="bg-deep px-5 py-2 text-center text-sm text-white">Confidential engagements · NDA available before any data access</div>
<header className="sticky top-0 z-10 border-b border-line bg-white"><div className="wrap flex min-h-20 items-center justify-between gap-4"><Link to="/" className="font-serif text-2xl text-navy">{firm.name}</Link><nav className="hidden gap-5 text-sm xl:flex">{links}</nav><span className="hidden xl:block"><Link className="btn" to="/contact">Book a Diagnostic</Link></span><button className="btn btn2 xl:hidden" aria-label="Open menu" onClick={()=>d.current?.showModal()}><Menu/></button></div></header>
<dialog ref={d} className="w-80 p-6"><button className="btn btn2" onClick={()=>d.current?.close()}>Close</button><nav>{links}</nav></dialog>
<main id="main"><Routes><Route path="/" element={<Home/>}/>
<Route path="/services" element={<Page h="Services"><Rows d={services}/><p className="mt-8"><Book/></p></Page>}/>
<Route path="/calculators" element={<Calculators cur={cur} set={setCur}/>}/>
<Route path="/case-studies" element={<Page h="Case Studies"><Cases d={cases}/></Page>}/>
<Route path="/team" element={<Page h="Team"><p className="mb-6">Our team includes qualified Chartered Accountants. Sign-off is an internal quality review of management information, not an audit opinion.</p><div className="grid gap-6 md:grid-cols-3">{team.map(t=>{const[r,tier]=t.split('|');return <div className="card" key={r}><h3>{r}</h3><p>{tier}</p>{['[Full Name]','[Qualification]','[Professional body and membership no.]','[Years]','[Focus areas]','[LinkedIn]'].map(x=><Ph key={x} v={x}/>)}</div>})}</div></Page>}/>
<Route path="/pricing" element={<Page h="Pricing"><Currency cur={cur} set={setCur}/><div className="grid gap-6 md:grid-cols-3">{pods.map(([n,p,s])=><div className="card" key={n}><h3>{n}</h3><p className="font-serif text-2xl">from {price(p,cur)}/month</p><p>{s}</p></div>)}</div><p className="mt-6">Cleanup projects and custom scope are quoted separately. Excludes statutory audit, tax filing and regulated advice. 30 days’ notice. Taxes, software subscriptions excluded.</p></Page>}/>
<Route path="/security" element={<Page h="Security"><Rows d={security}/></Page>}/>
<Route path="/faq" element={<Page h="FAQ"><Faq/></Page>}/>
<Route path="/contact" element={<Contact/>}/>
<Route path="*" element={<Page h="Page not found"><Link className="underline" to="/">Return home →</Link></Page>}/></Routes>
<div className="bg-navy py-16 text-center text-white"><h2 className="!text-white">Start with a diagnostic, not a sales pitch.</h2><Link className="btn btn2" to="/contact">Book a Diagnostic Call</Link></div></main>
<footer className="wrap py-12 pb-28 text-sm"><nav className="flex flex-wrap gap-4">{links}</nav>{[firm.legal,firm.address,firm.email,firm.phone].map(x=><Ph key={x} v={x}/>)}<p className="mt-4 text-slate">{firm.disclosure}</p></footer>
<div className="fixed inset-x-0 bottom-0 border-t border-line bg-white p-3 text-center lg:hidden"><Book/></div></>}
createRoot(document.getElementById('root')!).render(<BrowserRouter><App/></BrowserRouter>);
