import reported from '../../data/maryland-higher-education-support.json'

export type SupportSeries = keyof typeof reported.sources
export type SupportInstitution = typeof reported.institutions[number]
export const marylandSupport = reported
export const isMarylandState = (id:string) => id==='research-state-maryland'||id==='state-of-maryland'

// Report cross-references do not merge identities or change the payment ledger.
// A grouped page only inherits cross-references from its current active members.
export function supportInstitutions(organizationId:string, members:string[]=[]):SupportInstitution[] {
 if(isMarylandState(organizationId))return reported.institutions
 const ids=new Set([organizationId,...members])
 return reported.institutions.filter(row=>row.organizationIds.some(id=>ids.has(id)))
}

export function supportYear(fy?:string):string {
 // An all-years payment view must never sum annual budgets and actuals together.
 return !fy||fy==='all'?'2025':fy
}

export function supportYears(organizationId:string,members:string[]=[]):number[] {
 return [...new Set(supportInstitutions(organizationId,members).flatMap(row=>Object.keys(row.amounts).map(Number)))].sort((a,b)=>b-a)
}

export function supportAmount(row:SupportInstitution,fy?:string):number|undefined {
 return (row.amounts as Record<string,number>)[supportYear(fy)]
}

export function supportSource(series:string) {
 return reported.sources[series as SupportSeries]
}

export function supportStatus(series:string,fy?:string):string|undefined {
 return (supportSource(series).statuses as Record<string,string>)[supportYear(fy)]
}
