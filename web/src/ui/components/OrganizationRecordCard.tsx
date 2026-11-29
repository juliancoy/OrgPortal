import type {CSSProperties} from 'react'
import {financialEvidence} from '../../features/ecosystem/financial-evidence.js'
import {organizationEvidenceLabel} from './organizationEvidenceLabel'
import './organization-record-card.css'

export type OrganizationRecord = {
 id:string;transactionRecordId?:string;source?:string;target?:string;sourceLabel?:string;targetLabel?:string;
 kind:string;amount?:number|null;currency?:string|null;amountLabel?:string;date?:string;periodStart?:string;periodEnd?:string;fiscalYear?:number;
 sourceUrl?:string;sourceSystem?:string;sourceDataset?:string;description?:string;notes?:string;financialFactType?:string;
 financialMeasure?:string;measurement?:string;status?:string;grantStatus?:string;type?:string;evidence?:string;sourceAgency?:{label:string;code:string}
}
const sourceUrl=(value?:string)=>{try{const url=new URL(value||'');return ['https:','http:'].includes(url.protocol)?url.href:undefined}catch{return undefined}}
const factLabels:Record<string,string>={reported_award:'Award / approval',obligation:'Obligation',appropriation:'Appropriation',program_ceiling:'Program ceiling',balance:'Balance observation',rescission:'Rescission',administration:'Administrative record',revenue:'Annual revenue',expense:'Annual expense'}
const readable=(value:string)=>value.replaceAll('_',' ')

/** Presentation only: original records, amounts and financial classifications remain intact. */
export function OrganizationRecordCard({row,scope}:{row:OrganizationRecord;scope:ReadonlySet<string>}){
 const incoming=!!row.target&&scope.has(row.target),outgoing=!!row.source&&scope.has(row.source)
 const direction=incoming&&outgoing?'internal':incoming?'received':outgoing?'disbursed':'unknown'
 const bpw=row.sourceDataset?.toLowerCase()==='bpw'||(row.transactionRecordId||row.id).startsWith('md-bpw:')
 const fact=bpw||row.kind==='approval'?'reported_award':financialEvidence(row)||(['obligation','appropriation','revenue','expense'].includes(row.kind)?row.kind:'')
 const voided=row.status==='voided'
 const payment=!voided&&(fact==='disbursement'||(!fact&&row.kind==='transfer'))
 const annual=fact==='revenue'||fact==='expense'
 const label=voided?'Voided record':bpw?'BPW approval':factLabels[fact]||organizationEvidenceLabel(row)
 const directionLabel=payment?({received:'Received',disbursed:'Disbursed',internal:'Internal transfer',unknown:'Direction unavailable'}[direction]):({received:'To this organization',disbursed:'From this organization',internal:'Within this grouping',unknown:'Direction unavailable'}[direction])
 const source=sourceUrl(row.sourceUrl),hasAmount=typeof row.amount==='number'&&Number.isFinite(row.amount)
 const currency=row.currency||(/^\$/.test(row.amountLabel||'')?'USD':null)
 const width=144+Math.min(80,Math.log10(1+Math.abs(hasAmount?row.amount!:0))*9)
 const description=row.description?.trim()||(row.type&&row.type!==row.kind?row.type.trim():'')||'No purpose description supplied by the source.'
 const from=row.sourceLabel||row.source||'Unspecified source',to=row.targetLabel||row.target||'Unspecified recipient'
 const provider=bpw?'Maryland Board of Public Works':row.sourceSystem==='maryland_comptroller'?'Maryland Comptroller':row.sourceSystem==='usaspending'?'USAspending.gov':row.sourceSystem?readable(row.sourceSystem):source?new URL(source).hostname:'Source not supplied'
 return <article className="organization-record-card" data-direction={direction} data-payment={payment} data-record-id={row.id}>
  <div className="organization-record-badges">
   <span className="organization-record-badge">{label}</span>
   {!payment&&<span className="organization-record-badge organization-record-nonpayment">{annual?'Not an individual payment':fact==='reported_award'||fact==='obligation'||fact==='appropriation'||fact==='program_ceiling'||voided?'Not a payment':'Non-payment evidence'}</span>}
   {hasAmount&&row.amount!<0&&<span className="organization-record-badge">Signed adjustment</span>}
   {row.status&&<span className="organization-record-badge">Status: {readable(row.status)}</span>}
   {row.grantStatus&&row.grantStatus!==row.status&&<span className="organization-record-badge">Grant: {readable(row.grantStatus)}</span>}
  </div>
  <div className="organization-transaction-bubble" data-direction={direction} data-record-id={row.id} style={{'--transaction-width':`${width}px`} as CSSProperties}>
   <span>{directionLabel}</span>
   <strong>{hasAmount?`${currency||'Currency unavailable'} ${row.amount!.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}`:'Amount unavailable'}</strong>
   {!payment&&<span>{annual?'Statement amount':'Recorded amount'}</span>}
  </div>
  <div className="organization-record-body">
   <p className="organization-record-description">{description}</p>
   <p className="organization-record-parties"><span>From <strong>{from}</strong></span><span>To <strong>{to}</strong></span></p>
   <p className="organization-record-date">{row.periodStart&&row.periodEnd?`${row.periodStart} – ${row.periodEnd}`:row.date||(row.fiscalYear?`FY${row.fiscalYear}`:'Date unavailable')}</p>
   <div className="organization-record-source"><span>{provider}{row.sourceDataset&&!bpw?` · ${readable(row.sourceDataset)}`:''}</span>
    {source?<a href={source} target="_blank" rel="noopener noreferrer">View original source ↗</a>:<span>Original source link unavailable</span>}
   </div>
   <details><summary>Record details</summary>
    {row.notes&&<p>{row.notes}</p>}
    {row.amountLabel&&<p>Source amount: {row.amountLabel}</p>}
    {row.sourceAgency&&<p>Source agency: {row.sourceAgency.label} ({row.sourceAgency.code})</p>}
    <p>Record: <code>{row.transactionRecordId||row.id}</code></p>
    {direction==='internal'&&<p>Internal to this grouping; excluded from received and disbursed totals.</p>}
    {fact==='reported_award'&&<p>Approval or award evidence does not establish that money was paid.</p>}
   </details>
  </div>
 </article>
}
