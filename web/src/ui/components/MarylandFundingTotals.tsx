import {Link} from 'react-router-dom'
import {isMarylandState,marylandSupport,supportAmount,supportInstitutions,supportSource,supportStatus,supportYear,type SupportSeries} from '../../features/ecosystem/marylandHigherEducation'
import {useOrganizationGrouping} from './OrganizationGrouping'
import './maryland-funding-totals.css'

const dollars=(amount:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(amount)

export function MarylandFundingTotals({organizationId,fy,compact=false}:{organizationId:string;fy?:string;compact?:boolean}) {
 const {group}=useOrganizationGrouping()
 const members=group?.organizationId===organizationId?group.members:[]
 const rows=supportInstitutions(organizationId,members)
 if(!rows.length)return null
 const state=isMarylandState(organizationId),year=supportYear(fy)
 const series=Object.keys(marylandSupport.sources) as SupportSeries[]
 return <section className={`maryland-funding${compact?' maryland-funding-compact':''}`} aria-label="Maryland funding totals">
  <h3>Funding from Maryland</h3>
  <p className="maryland-funding-period">{fy==='all'||!fy?'Latest reported actuals · ':''}{year==='unassigned'?'Year unavailable':`FY${year}`}</p>
  {series.map(key=>{
   const source=supportSource(key),selected=rows.filter(row=>row.series===key),status=supportStatus(key,fy)
   if(!selected.length)return null
   if(!status)return <p key={key}>{source.label}: total unavailable for {year==='unassigned'?'an unassigned year':`FY${year}`}. This report covers {Object.keys(source.statuses).join(', ')}.</p>
   const listed=[...selected].sort((a,b)=>(supportAmount(b,fy)??0)-(supportAmount(a,fy)??0))
   const total=(source.totals as Record<string,number>)[year]
   const entries=<dl className="maryland-funding-entries">{listed.map(row=>{
    const amount=supportAmount(row,fy),target=row.organizationIds.find(id=>id.startsWith('org-'))||row.organizationIds.find(id=>id.includes(':agency:'))||row.organizationIds[0]
    return <div key={row.id} data-support-institution={row.id}>
     <dt>{state&&target?<Link to={`/ecosystem/organizations/${encodeURIComponent(target)}?${new URLSearchParams({fy:year})}`}>{row.name}</Link>:row.name}</dt>
     <dd><span className="maryland-funding-amount">{amount===undefined?'Unavailable':dollars(amount)}</span></dd>
    </div>
   })}</dl>
   return <div className="maryland-funding-series" key={key} data-support-series={key}>
    <header><h4>{source.label}</h4><span className="maryland-funding-status" data-actual={status==='Actual'}>{status}</span></header>
    {state&&<p className="maryland-funding-total"><span className="maryland-funding-amount">{dollars(total)}</span><span>{key==='public-support'?'Public four-year institutions and listed system programs':'Sellinger program · 13 independent institutions'}</span></p>}
    {state?<details open={!compact&&key==='public-support'}><summary>By institution ({listed.length})</summary>{entries}</details>:entries}
    <p className="maryland-funding-scope">{key==='public-support'?'Reported operating support. Capital grants, contracts and other programs are outside this table.':'Sellinger program total only. Other Maryland funding is outside this program.'}</p>
    <a href={source.url} target="_blank" rel="noreferrer">{source.publisher} · Source table ↗</a>
    <details className="maryland-funding-provenance"><summary>Source details</summary>
     <p>{source.scope}</p>
     <p>{source.title}. PDF page {source.page}. {source.precisionUsd===1000?'Amounts reported to the nearest $1,000.':'Amounts reported in whole dollars.'} Source totals may differ from the sum of displayed rows due to rounding.</p>
     <p>Reviewed {marylandSupport.reviewedAt}. Report SHA-256: <code>{source.sha256}</code></p>
    </details>
   </div>
  })}
  <p className="maryland-funding-note">Cash payments may overlap these totals; they are not added again. Budgets and estimates are not payments.</p>
 </section>
}
