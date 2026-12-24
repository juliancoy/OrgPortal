import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {MAP_METRIC_PAGE_SIZE} from '../server/organization-map.mjs'
import {PAGE_SIZE} from '../server/ecosystem-query.mjs'
import {readFiscalMetricShards} from '../server/packed-fiscal-metrics.mjs'

function metric(row) {
 if(!row)return null
 const {amount,receivedUsd,disbursedUsd,financialObservations}=row
 return {amount,receivedUsd,disbursedUsd,financialObservations}
}

// Keep row positions aligned with the main organization and fiscal collections.
export async function indexOrganizationMapDetails(source,target,manifest) {
 const total=manifest.totals?.organizations
 if(!Number.isSafeInteger(total)||total<1)return manifest
 const path=join(target,'organization-map')
 await mkdir(path,{recursive:true})
 const read=key=>readFile(join(source,key.slice(manifest.version.length+1)),'utf8').then(JSON.parse)
 const write=async(name,rows)=>{
  const bytes=JSON.stringify(rows)
  if(Buffer.byteLength(bytes)>16*1024*1024)throw Error(`Organization map projection exceeds 16 MiB: ${name}`)
  await writeFile(join(path,name+'.json'),bytes)
 }
 const writeMetrics=async(year,rows)=>{
  await mkdir(join(path,year),{recursive:true})
  for(let offset=0;offset<rows.length;offset+=MAP_METRIC_PAGE_SIZE){
   await write(`${year}/${offset/MAP_METRIC_PAGE_SIZE}`,rows.slice(offset,offset+MAP_METRIC_PAGE_SIZE))
  }
 }
 const nodes=[],allYears=[]
 for(let offset=0;offset<total;offset+=PAGE_SIZE){
  const page=await read(`${manifest.version}/organizations/${offset/PAGE_SIZE}.json`)
  for(const {id,name,portalSlug,category,type,networkMetrics} of page){
   nodes.push({id,name,portalSlug,category,type})
   allYears.push(metric(networkMetrics))
  }
 }
 if(nodes.length!==total)throw Error('Organization map projection is incomplete')
 await write('nodes',nodes)
 await writeMetrics('all',allYears)
 const positions=Array.from({length:Math.ceil(total/100)},(_,index)=>index*100)
 for(const year of [...(manifest.fiscalYears||[]),'unassigned']){
  const rows=[]
  // Bound full-detail allocations while compacting densely populated years.
  for(let offset=0;offset<positions.length;offset+=1000){
   const batch=positions.slice(offset,offset+1000)
   const shards=await readFiscalMetricShards(read,manifest,String(year),batch)
   for(const position of batch)rows.push(...shards.get(position/100).map(metric))
  }
  if(rows.length!==total)throw Error(`Fiscal map projection is incomplete: ${year}`)
  await writeMetrics(String(year),rows)
 }
 return {...manifest,organizationMapDetails:1}
}
