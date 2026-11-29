import {useEffect,useState} from 'react'
import {ecosystemUrl} from '../../features/ecosystem/ecosystemApi'
import {readEvidenceResponse} from '../../features/ecosystem/readEvidenceResponse.js'
import {OrganizationRecordCard,type OrganizationRecord} from './OrganizationRecordCard'
import {useGroupingMembers} from './OrganizationGrouping'
import type {MapNode,MapPage} from '../../features/ecosystem/organizationMap'

type Page={version:string;records:OrganizationRecord[];total:number;nextOffset:number|null;financialMembers?:string[];members?:{id:string}[]}
// Only public evidence, bounded to 32 pages. Keys include snapshot, year, node,
// grouping and offset; returning to a hovered node reuses its completed page.
const pages=new Map<string,Page>()
export function OrganizationTransactionBubbles({node,data}:{node:MapNode;data:MapPage}){
 const members=useGroupingMembers(node.slug||node.id),[offset,setOffset]=useState(0),[attempt,setAttempt]=useState(0)
 useEffect(()=>setOffset(0),[members])
 const url=ecosystemUrl('organization-evidence',{org:node.id,members,fy:data.fy,version:data.version,sort:'amount-desc',offset,limit:20})
 const [result,setResult]=useState<{url:string;page:Page}|null>(null),[failure,setFailure]=useState<{url:string;message:string}|null>(null)
 useEffect(()=>{
  if(pages.has(url)){setResult({url,page:pages.get(url)!});return}
  const abort=new AbortController()
  const timer=setTimeout(()=>{
   void fetch(url,{signal:abort.signal,credentials:'omit'}).then(readEvidenceResponse<Page>).then(page=>{
    if(page.version!==data.version||!Array.isArray(page.records))throw Error('The evidence snapshot changed. Refresh the map.')
    if(abort.signal.aborted)return
    pages.set(url,page);if(pages.size>32)pages.delete(pages.keys().next().value!)
    setResult({url,page});setFailure(null)
   }).catch(error=>{if(!abort.signal.aborted)setFailure({url,message:error.message})})
  },180)
  return()=>{clearTimeout(timer);abort.abort()}
 },[url,data.version,attempt])
 const page=result?.url===url?result.page:pages.get(url),error=failure?.url===url?failure.message:null
 const scope=new Set(page?.financialMembers||page?.members?.map(member=>member.id)||[node.id])
 return <section className="organization-transaction-bubbles" aria-label="Individual recorded transactions">
  <h4>Recorded transactions</h4>
  <p className="muted">Largest first within each currency · USD first. Bubble sizes use a compressed scale. Green: received · amber: disbursed · purple: non-payment evidence.</p>
  {error?<p role="alert">Transactions unavailable: {error} <button type="button" onClick={()=>{setFailure(null);setAttempt(n=>n+1)}}>Retry transactions</button></p>:!page?<p role="status">Loading transactions…</p>:<>
   <p role="status">{page.total?`${offset+1}–${offset+page.records.length} of ${page.total.toLocaleString()} records`:'No financial transactions recorded for this year.'}</p>
   <ol start={offset+1}>{page.records.map(row=><li key={row.transactionRecordId||row.id}><OrganizationRecordCard row={row} scope={scope}/></li>)}</ol>
   <div className="organization-transaction-pagination"><button type="button" disabled={offset===0} onClick={()=>setOffset(Math.max(0,offset-20))}>Previous</button><button type="button" disabled={page.nextOffset===null} onClick={()=>setOffset(page.nextOffset!)}>Next records</button></div>
  </>}
 </section>
}
