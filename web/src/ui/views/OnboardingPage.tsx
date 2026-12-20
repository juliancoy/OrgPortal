import { invalidatePublicOrganizationData } from '../../data/publicOrganization/cache'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../app/AppProviders'
import { refreshRuntimeTokenFromSession } from '../../infrastructure/auth/sessionToken'
import { signalTasksChanged, useTaskQueue } from '../tasks/TaskQueue'
import { readAvailabilityDraft, writeAvailabilityDraft, clearAvailabilityDraft } from './availabilityDraft'
import { usePersonnelScheme } from '../components/OrganizationPersonnelScheme'
import { personnelSchemes } from '../../../../shared/organizationPersonnel'
import { resolveBrandPalette } from '../../../../shared/brandPalette'
import { useGroupSite } from '../../config/timebankCommunity'
import { OnboardingStepCard } from '../components/OnboardingStepCard'
import './availability.css'
import './onboarding.css'

type Step = { id: string; title: string; description: string; href: string }
type Onboarding = { enabled: boolean; organizationName: string; organizationId?: string; start_date: string; end_date: string; completed_at: string | null; availability_saved_at: string | null; acknowledgements: Record<string,string>; steps: Step[] }
type Calendar = { start:string; end:string; timezone:string; slots:string[]; selected:string[]; suggested_slots:string[] }
const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
async function request(base:string,token:string|null,path='',init:RequestInit={}) {
 const send=(auth:string|null)=>fetch(`/api/org/api${base}${path}`,{...init,headers:{'Content-Type':'application/json',...(auth?{Authorization:`Bearer ${auth}`}:{})}})
 let response=await send(token)
 if(response.status===401){const refreshed=await refreshRuntimeTokenFromSession();if(refreshed)response=await send(refreshed)}
 if(!response.ok)throw new Error((await response.text())||'Unable to update onboarding.')
 return response.json()
}
function OnboardingTitle({data,busy,onApply}:{data:Onboarding;busy:boolean;onApply:(title:string)=>Promise<void>}) {
 const tenant=useGroupSite()
 const {scheme,error}=usePersonnelScheme(data.organizationId||'')
 const titles=scheme?Object.values(personnelSchemes[scheme].classes).filter(value=>!['Public','Persona Non Grata'].includes(value.label)).map(value=>value.label):[]
 const saved=data.acknowledgements.selected_title||''
 const [title,setTitle]=useState(saved)
 const [custom,setCustom]=useState(false)
 useEffect(()=>{setTitle(saved)},[saved])
 const gold=resolveBrandPalette(tenant||{}).find(color=>color.label==='BioTech Gold')?.value||'#D4AF37'
 return <form className="onboarding-title" onSubmit={event=>{event.preventDefault();void onApply(title.trim())}}>
  <h2>Select your title</h2>
  <p>Choose a title from the organization’s scheme or enter your own.</p>
  {error&&<p role="alert">{error} You can still enter your own title.</p>}
  <label>Title<select aria-label="Title" value={custom||!!title&&!titles.includes(title)?'custom':title} disabled={busy} onChange={event=>{const value=event.target.value;setCustom(value==='custom');setTitle(value==='custom'?'':value)}}>
   <option value="">Select a title…</option>{titles.map(value=><option key={value} value={value}>{value}</option>)}<option value="custom">Enter your own</option>
  </select></label>
  {(custom||!!title&&!titles.includes(title))&&<label>Your title<input required maxLength={100} value={title} disabled={busy} onChange={event=>setTitle(event.target.value)} /></label>}
  {saved&&<p role="status">Saved title: {saved}</p>}
  <button type="submit" className="onboarding-apply" style={{background:gold,borderColor:gold,color:'#17201c'}} disabled={busy||!title.trim()||title.trim()===saved}>{busy?'Saving…':'Apply'}</button>
 </form>
}
export function OnboardingBanner() {
 const queue=useTaskQueue()
 const task=queue.tasks.find(task=>task.href && /(?:^|\/)onboarding(?:#|$)/.test(task.href))
 return task ? <aside className="onboarding-banner"><strong>{task.title}</strong><span>Complete your onboarding tasks, starting with when you can meet.</span><Link to={task.href!}>Continue onboarding</Link></aside> : null
}
export function OnboardingPage({ availabilityOnly = false }: { availabilityOnly?: boolean } = {}) {
 const {token,user}=useAuth()
 const tenant=useGroupSite()
 const navigate=useNavigate()
 const gold=resolveBrandPalette(tenant||{}).find(color=>color.label==='BioTech Gold')?.value||'#D4AF37'
 const teal=resolveBrandPalette(tenant||{}).find(color=>color.label==='HealthTech Teal')?.value||tenant?.accent_color||'#155e59'
 const {hash,pathname}=useLocation()
 const {organization}=useParams()
 const base=organization ? `/orgs/${encodeURIComponent(organization)}/onboarding` : '/onboarding'
 const [data,setData]=useState<Onboarding|null>(null),[calendar,setCalendar]=useState<Calendar|null>(null)
 const [selected,setSelected]=useState(new Set<string>()),[dirty,setDirty]=useState(false)
 const selectionRef=useRef(new Set<string>()),saveQueue=useRef(Promise.resolve()),[saving,setSaving]=useState(false),[retry,setRetry]=useState(0)
 const [showDates,setShowDates]=useState(false)
 const [showOvernight,setShowOvernight]=useState(false)
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('')
 useEffect(()=>{
  let active=true
  setData(null);setCalendar(null);setSelected(new Set());setError('');setDirty(false)
  if(token&&user)void request(base,token).then(async d=>{
   if(!active)return
   setData(d)
   if(d.enabled){const c=await request(base,token,`/availability?timezone=${encodeURIComponent(timezone)}`);if(active){const draft=readAvailabilityDraft(user!.id,c.start,timezone,c.slots);setCalendar(c);selectionRef.current=new Set(draft??c.selected);setSelected(selectionRef.current);setDirty(draft!==null)}}
  }).catch(e=>{if(active)setError(e.message)})
  return()=>{active=false}
 },[base,user?.id,!!token])
 useEffect(()=>{
  if(!data?.enabled||!calendar||!hash)return
  document.getElementById(hash.slice(1))?.scrollIntoView({block:'start'})
 },[hash,data,calendar])
 async function save(path:string,body:unknown,method='POST') {
  setBusy(true);setError('');setMessage('')
  try {await request(base,token,path,{method,body:JSON.stringify(body)});if(path==='/availability'&&user&&calendar){clearAvailabilityDraft(user.id,calendar.start,timezone);setDirty(false)}setData(await request(base,token));signalTasksChanged();setMessage(path==='/availability'?'Availability saved to your account. You can update it here anytime.':path==='/title'?'Title saved.':'Progress saved.')}catch(e){setError(e instanceof Error?e.message:'Unable to save.')}finally{setBusy(false)}
 }
 useEffect(()=>{
  if(!dirty||!calendar||!user||!token)return
  const snapshot=[...selected],userId=user.id,start=calendar.start
  const timer=setTimeout(()=>{
   saveQueue.current=saveQueue.current.then(async()=>{
    setSaving(true);setError('')
    try{
     await request(base,token,'/availability',{method:'PUT',body:JSON.stringify({timezone,slots:snapshot,reviewed:true})})
     if(snapshot.length===selectionRef.current.size&&snapshot.every(slot=>selectionRef.current.has(slot))){clearAvailabilityDraft(userId,start,timezone);setDirty(false)}
     setData(await request(base,token));signalTasksChanged()
    }catch(e){setError(e instanceof Error?e.message:'Unable to save availability. Your draft is kept in this browser.');setRetry(value=>value+1)}
    finally{setSaving(false)}
   })
  },retry?Math.min(30000,retry*5000):150)
  return()=>clearTimeout(timer)
 },[dirty,selected,calendar,user?.id,token,retry])
 const dateFormat=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'})
 const timeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:timezone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const weekdayFormat=new Intl.DateTimeFormat(undefined,{timeZone:timezone,weekday:'short'})
 const optionalDateFormat=new Intl.DateTimeFormat(undefined,{timeZone:timezone,month:'short',day:'numeric'})
 const days:Record<string,string[]>={}
 for(const slot of calendar?.slots||[]){const day=dateFormat.format(new Date(slot));(days[day]??=[]).push(slot)}
 const allDays=Object.keys(days),visible=allDays.slice(0,7)
 const dayLabel=(day:string)=>{const date=new Date(days[day]![0]);return `${weekdayFormat.format(date)}${showDates?` (${optionalDateFormat.format(date)})`:''}`}
 const slotVisible=(slot:string)=>{const time=timeFormat.format(new Date(slot));return showOvernight||(time>='08:00'&&time<'23:00')}
 const times=Array.from({length:48},(_,i)=>`${String(Math.floor(i/2)).padStart(2,'0')}:${i%2?'30':'00'}`).filter(time=>showOvernight||(time>='08:00'&&time<'23:00'))
 function toggle(slots:string[]) {const next=new Set(selected),add=!slots.every(s=>next.has(s));for(const s of slots){if(add)next.add(s);else next.delete(s)}selectionRef.current=next;setSelected(next);setDirty(true);setMessage('');setRetry(0);if(user&&calendar)writeAvailabilityDraft(user.id,calendar.start,timezone,[...next])}
 async function joinOrganization() {
  if(!data?.organizationId||!token||!readyToJoin||busy)return
  setBusy(true);setError('');setMessage('')
  try {
   const send=(auth:string)=>fetch(`/api/org/api/network/orgs/${encodeURIComponent(data.organizationId!)}/membership`,{method:'POST',headers:{Authorization:`Bearer ${auth}`}})
   let response=await send(token)
   if(response.status===401){const refreshed=await refreshRuntimeTokenFromSession();if(refreshed)response=await send(refreshed)}
   if(!response.ok)throw new Error((await response.text())||'Unable to join. Please try again.')
   await invalidatePublicOrganizationData();signalTasksChanged()
   navigate(`/orgs/${encodeURIComponent(tenant?.home_org_slug||tenant?.slug||data.organizationId)}`)
  } catch(error){setError(error instanceof Error?error.message:'Unable to join. Please try again.')} finally{setBusy(false)}
 }
 const readyToJoin=Boolean(data?.enabled&&data.completed_at&&data.availability_saved_at&&data.steps.every(step=>data.acknowledgements[step.id])&&data.acknowledgements.selected_title?.trim()&&!dirty&&!saving)
 const completed=data?.enabled ? data.steps.filter(s=>data.acknowledgements[s.id]).length+Number(!!data.availability_saved_at) : 0
 return <section style={{'--onboarding-completed-teal':teal,'--onboarding-biotech-gold':gold} as CSSProperties} className={`availability-page onboarding-page${availabilityOnly ? ' profile-availability-matrix' : ''}`}>
  {!availabilityOnly && <h1>{data?.organizationName||'Community'} onboarding</h1>}
  {!token&&<p><Link to={`/users/login?next=${encodeURIComponent(pathname + hash)}`}>Sign in</Link> to start your onboarding.</p>}
  {error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}
  {token&&!data&&!error&&<p>{availabilityOnly ? 'Loading availability…' : 'Loading onboarding…'}</p>}
  {data&&!data.enabled&&<p>{availabilityOnly ? <>Open <Link to="/availability">availability scheduling</Link> to enter your times.</> : 'This portal does not have an onboarding flow enabled.'}</p>}
  {data?.enabled&&<>
   {!availabilityOnly && <>
   <p>Set your availability, then complete the two introductions below.</p>
   <p role="status"><strong>{data.completed_at?'Onboarding complete':`${completed} of ${data.steps.length+1} steps complete`}</strong></p>
   <progress value={completed} max={data.steps.length+1} aria-label="Onboarding progress" />
   </>}
   <section id="availability" className={`onboarding-calendar${data.availability_saved_at?' is-complete':''}`}>
    <h2>When can you meet? {data.availability_saved_at?'✓':''}</h2>
    <p>Select the times you’re usually free in {timezone}. Changes save automatically. Unselected times mean unavailable; update your week anytime.</p>
    {calendar&&<>
     {calendar.suggested_slots.length>0&&<p>Some selections are suggestions from your saved history. Review them before saving.</p>}
     <label><input type="checkbox" checked={showDates} onChange={e=>setShowDates(e.target.checked)}/>Show dates</label>
     <label><input type="checkbox" checked={showOvernight} onChange={e=>setShowOvernight(e.target.checked)}/>Show 11 pm–8 am</label>
     <div className="availability-grid-wrap"><table className="availability-grid"><caption>Your availability in {timezone}. Day and time buttons toggle visible times in their column or row.</caption><thead><tr><th>Time</th>{visible.map(day=><th key={day} scope="col"><button disabled={busy} onClick={()=>toggle(days[day]!.filter(slotVisible))} aria-label={`Toggle visible times on ${dayLabel(day)}`}>{dayLabel(day)}</button></th>)}</tr></thead><tbody>{times.map(time=><tr key={time}><th scope="row"><button disabled={busy} onClick={()=>toggle(visible.flatMap(day=>days[day]!.filter(s=>timeFormat.format(new Date(s))===time)))}>{time}</button></th>{visible.map(day=><td key={day}>{days[day]!.filter(s=>timeFormat.format(new Date(s))===time).map(slot=><button key={slot} disabled={busy} aria-pressed={selected.has(slot)} aria-label={`${dayLabel(day)} ${time}, ${selected.has(slot)?'available':'unavailable'}, UTC ${slot.slice(11,16)}`} onClick={()=>toggle([slot])}>{selected.has(slot)?'✓':'·'}</button>)}</td>)}</tr>)}</tbody></table></div>
     <button disabled={busy} onClick={()=>{selectionRef.current=new Set();setSelected(new Set());setDirty(true);setRetry(0);if(user&&calendar)writeAvailabilityDraft(user.id,calendar.start,timezone,[])}}>Clear week</button>
     <p>{selected.size} half-hour slots selected for your typical week.</p>
     <p role="status">{error&&dirty?'Changes not saved yet. Retrying; your draft is kept in this browser.':dirty||saving?'Saving changes…':data.availability_saved_at?'Saved to your account.':'Select a time to start. Changes save automatically.'}</p>
     <p><Link to="/availability">Open When I Meet scheduling polls</Link> · <Link to="/meetings">Manage member meeting bookings</Link></p>
    </>}
   </section>
   {!availabilityOnly && <>
   <details className="onboarding-checklist"><summary>Finish onboarding · {data.steps.filter(s=>data.acknowledgements[s.id]).length} of {data.steps.length} complete</summary><ol className="onboarding-steps">{data.steps.map(step=><OnboardingStepCard key={step.id} step={step} completed={!!data.acknowledgements[step.id]} busy={busy}
    organization={{id:data.organizationId||tenant?.home_org_slug||'',slug:tenant?.home_org_slug||tenant?.slug||'',name:data.organizationName}}
    onComplete={()=>void save(`/steps/${step.id}`,{acknowledged:true})} />)}</ol></details>
   <OnboardingTitle data={data} busy={busy} onApply={title=>save('/title',{title},'PUT')} />
   {readyToJoin&&data.organizationId&&<div className="onboarding-join-footer">
    <button type="button" className="onboarding-join" disabled={busy} onClick={()=>void joinOrganization()}><span>{busy?'Joining…':'JOIN NOW'}</span></button>
   </div>}
   </>}
  </>}
 </section>
}
