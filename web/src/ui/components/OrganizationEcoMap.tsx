import {useEffect,useRef,useState} from 'react'
import {mountNetworkFullscreen} from '../../features/ecosystem/network-fullscreen'
import {Link,useLocation,useNavigate,useSearchParams} from 'react-router-dom'
import {ecosystemUrl} from '../../features/ecosystem/ecosystemApi'
import {readEvidenceResponse} from '../../features/ecosystem/readEvidenceResponse.js'
import {loadOrganizationMap,type MapNode,type MapPage} from '../../features/ecosystem/organizationMap'
import {OrganizationMapCanvas,type OrganizationMapMode} from './OrganizationMapCanvas'
import {defaultOrganizationMapView,organizationNodePath,rememberMapView,visitedMapView,type OrganizationMapView} from '../../features/ecosystem/organizationMapNavigation'
import './organization-ecomap.css'
import {useOrganizationGrouping} from './OrganizationGrouping'
import {defaultOrganizationYear,useOrganizationYear} from '../../features/ecosystem/organizationYear'
import {supportYears} from '../../features/ecosystem/marylandHigherEducation'
// Cache only complete, snapshot-consistent neighborhoods, with a short lifetime and memory bound.
const neighborhoods=new Map<string,{data:MapPage;at:number}>()
function cacheNeighborhood(handle:string,data:MapPage){
 neighborhoods.delete(handle);neighborhoods.set(handle,{data,at:Date.now()})
 let count=[...neighborhoods.values()].reduce((sum,item)=>sum+item.data.organizations.length,0)
 while(neighborhoods.size>12||count>20000){const key=neighborhoods.keys().next().value!;count-=neighborhoods.get(key)!.data.organizations.length;neighborhoods.delete(key)}
}
export function OrganizationEcoMap({organization}:{organization:{id:string;name:string;slug:string}}) {
 const fullscreenHost=useRef<HTMLElement>(null)
 const {fy,setYear}=useOrganizationYear()
 const [params,setParams]=useSearchParams()
 const level=(key:string)=>/^[123]$/.test(params.get(key)||'')?params.get(key)!:'1'
 const parentDepth=level('parentDepth'),childDepth=level('childDepth')
 const grouping=useOrganizationGrouping(),members=grouping.group?.members.length?JSON.stringify(grouping.group.members):undefined
 const handle=grouping.group?.slug||organization.slug,cacheKey=JSON.stringify([handle,members,fy,parentDepth,childDepth])
 const location=useLocation(),navigate=useNavigate()
 const [initialView]=useState<OrganizationMapView>(()=>visitedMapView(location.key)||location.state?.organizationMapView||defaultOrganizationMapView)
 const [mode,setMode]=useState<OrganizationMapMode>(initialView.mode)
 const [result,setResult]=useState<{slug:string;key:string;fy:string;data:MapPage}|null>(null),[error,setError]=useState(''),[progress,setProgress]=useState(''),[revision,setRevision]=useState(0)
 useEffect(()=>{
  if(!grouping.ready)return
  const abort=new AbortController();setError('');setProgress('Loading connections…')
  const cached=neighborhoods.get(cacheKey)
  if(cached&&Date.now()-cached.at<60000){setResult({slug:organization.slug,key:cacheKey,fy,data:cached.data});setProgress('');return()=>abort.abort()}
  void loadOrganizationMap(async(offset,version)=>{const response=await fetch(ecosystemUrl('organization-map',{org:handle,members,fy,parentDepth,childDepth,offset,limit:250,version}),{signal:AbortSignal.any([abort.signal,AbortSignal.timeout(20000)]),credentials:'omit'});return readEvidenceResponse<MapPage>(response)},(loaded,total)=>{if(!abort.signal.aborted)setProgress(`Loading connections: ${loaded} of ${total}`)},data=>{if(!abort.signal.aborted)setResult({slug:organization.slug,key:cacheKey,fy,data})}).then(data=>{if(!abort.signal.aborted){if(!data.anchor)data={...data,anchor:organization.id,organizations:[{...organization,category:'general'}]};cacheNeighborhood(cacheKey,data);setResult({slug:organization.slug,key:cacheKey,fy,data});setProgress('')}}).catch(error=>{if(!abort.signal.aborted){setError(error.name==='TimeoutError'?'The connection map took too long to load.':error.message);setProgress('')}})
  return()=>abort.abort()
 },[organization.id,organization.name,organization.slug,revision,grouping.ready,handle,members,cacheKey,fy,parentDepth,childDepth])
 // Keep the renderer and display preferences alive while another year loads.
 // The previous map and its bubbles retain their own year until replaced.
 const data=result?.data||null
 const years=[...new Set([2025,...supportYears(organization.id,grouping.group?.members),...(result?.data.fiscalYears||[]),...(/^\d{4}$/.test(fy)?[Number(fy)]:[])])].sort((a,b)=>b-a)
 const updating=Boolean(data&&(result?.slug!==organization.slug||result?.key!==cacheKey||result?.fy!==fy))
 const partial=Boolean(data&&data.nextOffset!==null)
 const hasMap=Boolean(data?.organizations.some(node=>node.id!==data.anchor))
 useEffect(()=>{if(hasMap&&fullscreenHost.current)return mountNetworkFullscreen(fullscreenHost.current)},[hasMap])
 const anchor=data?.organizations.find(node=>node.id===data.anchor)
 const name=anchor?.name||organization.name
 const mapPath=mode==='3d'?'/ecosystem/network/3d':'/ecosystem/network'
 const mapUrl=`${mapPath}?${new URLSearchParams({org:data?.anchor||organization.id,direction:'both',depth:String(Math.max(Number(parentDepth),Number(childDepth))),fy})}`
 const depthControls=<>{(['parentDepth','childDepth'] as const).map(key=><label key={key}>{key==='parentDepth'?'Parent levels':'Child levels'}<select aria-label={key==='parentDepth'?'Parent levels':'Child levels'} value={level(key)} onChange={event=>{const next=new URLSearchParams(params);next.set(key,event.target.value);setParams(next,{state:location.state})}}>{[1,2,3].map(value=><option key={value} value={value}>{value}</option>)}</select></label>)}</>
 const yearControl=<label className="organization-ecomap-year">Fiscal year <select aria-label="Fiscal year" value={fy} onChange={event=>setYear(event.target.value)}><option value="all">All years</option>{years.map(year=><option key={year} value={year}>FY{year}</option>)}<option value="unassigned">Year unavailable</option></select></label>
 return <section ref={fullscreenHost} className="organization-ecomap" aria-label={`EcoMap for ${name}`}>
  <div className="organization-ecomap-heading"><h2>Relationship EcoMap</h2>{hasMap&&<Link to={mapUrl}>Open full EcoMap ↗</Link>}</div>
  {!hasMap&&yearControl}
  {error&&<p role="alert">{error} <button onClick={event=>{neighborhoods.delete(cacheKey);setRevision(n=>n+1);event.currentTarget.closest('.organization-ecomap')?.querySelector('canvas')?.focus({preventScroll:true})}}>Retry map</button></p>}
  {!data&&progress&&<p role="status">{progress}</p>}
  {data&&<>
   <div className="organization-ecomap-summary"><p role="status" aria-live="polite">{updating?(error?'Showing previous connections; update failed.':`Updating connections… ${progress}`):partial?`${error?'Loading stopped.':progress} Showing ${Math.max(0,data.organizations.length-1).toLocaleString()} of ${data.total.toLocaleString()} connected nodes.`:data.total?`All ${data.total.toLocaleString()} connected nodes · ${data.incoming.toLocaleString()} upstream · ${data.outgoing.toLocaleString()} downstream`:fy==='all'?'No documented connected nodes in this snapshot.':fy==='unassigned'?'No connections among records without an assigned year.':`No documented connections for FY${fy}.`}</p>{hasMap?<div className="organization-ecomap-legend"><span className="incoming">● Incoming</span><span className="outgoing">● Outgoing</span><span>Dashed: affiliation</span></div>:!updating&&fy!=='all'&&<button type="button" onClick={()=>setYear('all')}>Show all years</button>}</div>
   {!updating&&!hasMap&&data.hiddenParent&&<p><Link to={`${organizationNodePath(data.hiddenParent)}?${new URLSearchParams({fy,parentDepth,childDepth})}`}>View parent organization {data.hiddenParent.name}</Link></p>}
   {!updating&&hasMap&&data.hiddenParent&&<p>Click the selected node to return to {data.hiddenParent.name}. Its incoming link is outside this year filter; navigation keeps your selected year.</p>}
   {hasMap&&<OrganizationMapCanvas yearControl={yearControl} depthControls={depthControls} data={data} mode={mode} initialView={initialView} onModeChange={setMode} onResetFilters={()=>{const next=new URLSearchParams(params);next.set('fy',defaultOrganizationYear);next.set('parentDepth','1');next.set('childDepth','1');setParams(next,{replace:true,state:location.state})}} onSelect={(node:MapNode,view)=>{
    rememberMapView(location.key,view)
    navigate(`${organizationNodePath(node)}?${new URLSearchParams({fy,parentDepth,childDepth})}`,{state:{organizationMapView:view}})
   }}/>}
  </>}
 </section>
}
