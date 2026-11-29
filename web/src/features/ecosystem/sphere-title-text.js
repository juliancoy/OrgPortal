import {receivedAmountColor} from './received-amount.js'
// Shared wrapping keeps the flat and curved surface titles consistent.
export function sphereTitleLines(title,columns=18,maxLines=5){
 const words=String(title||'').trim().split(/\s+/).filter(Boolean).flatMap(word=>{
  const chars=Array.from(word),chunks=[]
  for(let i=0;i<chars.length;i+=columns)chunks.push(chars.slice(i,i+columns).join(''))
  return chunks
 }),lines=[]
 for(const word of words){const last=lines.length-1;if(last>=0&&Array.from(lines[last]+' '+word).length<=columns)lines[last]+=' '+word;else lines.push(word)}
 if(lines.length>maxLines){lines.length=maxLines;lines[maxLines-1]=Array.from(lines[maxLines-1]).slice(0,columns-1).join('')+'…'}
 return lines
}
// Use projected CSS pixels. Curved titles stay enabled at half the previous
// projected size (roughly twice the camera distance), without downsampling their
// textures or the renderer. Flat titles retain their native-text fallback.
const titleMetrics=new Map()
export function sphereTitleReadable(title,radius,curved=false,pixelRatio=1,subtitle=''){
 if(!title||!Number.isFinite(radius)||radius<(curved?4:12))return false
 const key=JSON.stringify([title,subtitle])
 let metrics=titleMetrics.get(key)
 if(!metrics){
  const lines=sphereTitleLines(title)
  if(!lines.length)return false
  if(subtitle)lines.push(subtitle)
  metrics={lines:lines.length,columns:Math.max(...lines.map(line=>Array.from(line).length))}
  titleMetrics.set(key,metrics)
  if(titleMetrics.size>512)titleMetrics.delete(titleMetrics.keys().next().value)
 }
 const size=curved
  ?Math.min(224/(metrics.lines*1.18),480/(metrics.columns*.64))*2*Math.sin(.55)*radius/256
  :Math.min(1.3*radius/(metrics.lines*1.18),1.65*radius/(metrics.columns*.64))
 return size*Math.min(1,pixelRatio)>=(curved?3:12)
}
export function paintSphereTitle(context,title,x,y,width,height,subtitle=''){
 const lines=sphereTitleLines(title)
 if(!lines.length)return
 if(subtitle)lines.push(subtitle)
 const size=Math.min(height/(lines.length*1.18),width/(Math.max(...lines.map(line=>Array.from(line).length))*.64))
 context.save();context.font=`600 ${size}px sans-serif`;context.textAlign='center';context.textBaseline='middle';context.lineJoin='round'
 context.strokeStyle='rgba(0,0,0,.85)';context.fillStyle='#fff';context.lineWidth=size*.16
 lines.forEach((line,i)=>{context.fillStyle=subtitle&&i===lines.length-1?receivedAmountColor:'#fff';const top=y+(i-(lines.length-1)/2)*size*1.18;context.strokeText(line,x,top);context.fillText(line,x,top)})
 context.restore()
}
