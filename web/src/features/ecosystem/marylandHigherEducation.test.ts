import {expect,it} from 'vitest'
import {marylandSupport,supportAmount,supportInstitutions,supportStatus,supportYear,supportYears} from './marylandHigherEducation'

const umb='source-label:maryland_comptroller:recipient:7c14b7208d28f1feb8f00d3c36a5d298'
it('uses reported annual totals, preserving Baltimore versus Baltimore County',()=>{
 const rows=supportInstitutions(umb)
 expect(rows.map(row=>row.id)).toEqual(['umb'])
 expect(supportAmount(rows[0],'2025')).toBe(377623000)
 expect(supportAmount(supportInstitutions('org-university-of-maryland-baltimore-county')[0],'2025')).toBe(220951000)
 expect(supportAmount(supportInstitutions('org-johns-hopkins-university')[0],'2025')).toBe(19735989)
 expect(supportInstitutions('org-johns-hopkins-university')[0].series).toBe('sellinger')
})

it('keeps unmatched hospitals, foundations, generic names and USM system totals separate',()=>{
 for(const id of [
  'source-label:maryland_comptroller:recipient:930ec159cee4b8f18bd6ab1356d75c7a', // UMB foundation
  'source-label:maryland_comptroller:recipient:4aadb917bf71ee554b77b473ede2743c', // Medical Center
  'source-label:maryland_comptroller:recipient:3fc8297cd099daa2845fbb80d46b4cae', // unspecified UM
  'org-university-system-of-maryland', // system != system office
  'org-johns-hopkins-hospital',
 ])expect(supportInstitutions(id)).toEqual([])
})

it('deduplicates current group members and respects their removal',()=>{
 expect(supportInstitutions('reviewed-group',[umb,umb])).toHaveLength(1)
 expect(supportInstitutions('reviewed-group',[])).toEqual([])
 expect(supportInstitutions('research-state-maryland')).toHaveLength(29)
 expect(supportYears(umb)).toEqual([2027,2026,2025,2024,2023,2022])
 expect(supportYears('unrelated')).toEqual([])
})

it('never combines years or disguises estimates as actuals or missing figures as zero',()=>{
 const row=supportInstitutions(umb)[0]
 expect(supportYear('all')).toBe('2025')
 expect(supportAmount(row,'all')).toBe(377623000)
 expect(supportAmount(row,'2026')).toBe(363091000)
 expect(supportStatus('public-support','2026')).toBe('Adjusted working budget')
 expect(supportStatus('sellinger','2026')).toBe('Estimated')
 expect(supportStatus('public-support','2027')).toBe('Adjusted allowance')
 for(const year of ['2020','unassigned']){
  expect(supportAmount(row,year)).toBeUndefined()
  expect(supportStatus('public-support',year)).toBeUndefined()
 }
})

it('retains source subtotals and rounding precision, with unique source cross-references',()=>{
 const ids=new Set<string>()
 for(const row of marylandSupport.institutions)for(const id of row.organizationIds){expect(ids.has(id)).toBe(false);ids.add(id)}
 for(const [key,source] of Object.entries(marylandSupport.sources)){
  expect(source.sha256).toMatch(/^[a-f0-9]{64}$/)
  expect(source.url).toMatch(/^https:\/\/(mgaleg|dbm)\.maryland\.gov\/.+#page=\d+$/)
  const rows=marylandSupport.institutions.filter(row=>row.series===key)
  for(const [year,total] of Object.entries(source.totals)){
   const sum=rows.reduce((n,row)=>n+supportAmount(row,year)!,0)
   expect(Math.abs(sum-total)).toBeLessThanOrEqual(source.precisionUsd*rows.length/2)
  }
 }
})
