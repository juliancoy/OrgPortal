import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {expect,it} from 'vitest'
import {OrganizationRecordCard,type OrganizationRecord} from './OrganizationRecordCard'

const record:OrganizationRecord={id:'record-1',source:'agency',target:'recipient',sourceLabel:'State agency',targetLabel:'Community university',kind:'transfer',financialMeasure:'reported_disbursement',amount:1234567.89,currency:'USD',date:'2025-05-16',description:'Laboratory equipment and installation',sourceSystem:'maryland_comptroller',sourceDataset:'mdview',sourceUrl:'https://example.gov/ledger?id=123#record-1'}
const render=(changes:Partial<OrganizationRecord>={},ids=['recipient'])=>renderToStaticMarkup(createElement(OrganizationRecordCard,{row:{...record,...changes},scope:new Set(ids)}))

it('shows purpose, exact amount and the original source before the disclosure',()=>{
 const html=render(),visible=html.split('<details>')[0]
 for(const text of ['Laboratory equipment and installation','USD 1,234,567.89','State agency','Community university','2025-05-16','Maryland Comptroller','View original source'])expect(visible).toContain(text)
 expect(visible).toContain('href="https://example.gov/ledger?id=123#record-1"')
 expect(html).toContain('data-direction="received" data-payment="true"')
 expect(html).toContain('rel="noopener noreferrer"')
 expect(render({},['agency'])).toContain('data-direction="disbursed" data-payment="true"')
 expect(render({},['agency'])).toContain('Disbursed')
})

it('BPW approvals are never presented as received/disbursed payments, including conflicting legacy flags',()=>{
 for(const changes of [{sourceDataset:'bpw'},{transactionRecordId:'md-bpw:2025-123'},{id:'md-bpw:2025-123'}]){
  const html=render(changes)
  expect(html).toContain('BPW approval');expect(html).toContain('Not a payment')
  expect(html).toContain('data-payment="false"');expect(html).toContain('To this organization')
  expect(html).not.toContain('Recorded payment');expect(html).not.toContain('>Received<')
 }
})

it('distinguishes obligations, awards, annual statements and voided records from cash',()=>{
 for(const [changes,label] of [
  [{kind:'approval',financialMeasure:undefined},'Award / approval'],
  [{financialFactType:'obligation'},'Obligation'],
  [{financialFactType:'appropriation'},'Appropriation'],
  [{financialFactType:'revenue'},'Annual revenue'],
  [{financialFactType:'expense'},'Annual expense'],
  [{status:'voided'},'Voided record'],
 ] as [Partial<OrganizationRecord>,string][]){
  const html=render(changes)
  expect(html).toContain(label);expect(html).toContain('data-payment="false"')
  expect(html).not.toContain('>Received<')
 }
})

it('preserves signed adjustments, foreign currencies and unavailable amounts',()=>{
 const html=render({amount:-125,currency:'EUR',status:'corrected'})
 for(const text of ['EUR -125.00','Signed adjustment','Status: corrected'])expect(html).toContain(text)
 for(const amount of [null,undefined,NaN]){
  expect(render({amount})).toContain('Amount unavailable')
  expect(render({amount})).not.toContain('USD 0.00')
 }
 expect(render({amount:0})).toContain('USD 0.00')
 expect(render({currency:null})).toContain('Currency unavailable')
})

it('does not invent source links, purpose descriptions or a direction',()=>{
 for(const sourceUrl of [undefined,'javascript:alert(1)','data:text/html,hello','/relative']){
  const html=render({sourceUrl,description:'',type:'transfer'},[])
  expect(html).not.toContain('href=')
  expect(html).toContain('Original source link unavailable')
  expect(html).toContain('No purpose description supplied by the source.')
  expect(html).toContain('Direction unavailable')
 }
 expect(render({},['agency','recipient'])).toContain('Internal to this grouping; excluded')
 expect(render({description:'<script>alert(1)</script>'})).toContain('&lt;script&gt;')
})
