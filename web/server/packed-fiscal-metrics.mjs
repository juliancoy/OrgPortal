// Read each physical file once per query, even when several visible rows
// reference different logical shards in the same packed file.
export async function readFiscalMetricShards(read,manifest,fy,positions){
 const packing=manifest.fiscalMetricPacking
 if(packing!==undefined&&packing!==10)throw Error('Unsupported fiscal metric packing')
 const files=new Map(),metrics=new Map(),path=`${manifest.version}/fiscal/${fy}/metrics`
 for(const index of new Set(positions.map(position=>Math.floor(position/100)))){
  const file=packing?`packed-${Math.floor(index/packing)}`:String(index)
  if(!files.has(file))files.set(file,[])
  files.get(file).push(index)
 }
 const queue=[...files]
 await Promise.all(Array.from({length:Math.min(6,queue.length)},async()=>{
  while(queue.length){
   const [file,indices]=queue.shift(),rows=await read(`${path}/${file}.json`)
   for(const index of indices){
    const shard=packing?rows[index%packing]:rows
    if(!Array.isArray(shard))throw Error('Missing fiscal metric shard')
    metrics.set(index,shard)
   }
  }
 }))
 return metrics
}
