import test from 'node:test'
import assert from 'node:assert/strict'
import {sphereTitleLines,paintSphereTitle,sphereTitleReadable} from '../src/features/ecosystem/sphere-title-text.js'
import {shortReceivedAmount,receivedAmountColor,cashFlowLabel} from '../src/features/ecosystem/received-amount.js'
test('surface titles wrap words and long tokens, preserving text until the bounded overflow',()=>{
 const title='University of Maryland Department of Health'
 assert.equal(sphereTitleLines(title).join(' '),title)
 assert(sphereTitleLines(title).every(line=>line.length<=18))
 assert.deepEqual(sphereTitleLines(''),[])
 assert.deepEqual(sphereTitleLines('a'.repeat(30),10,2),['aaaaaaaaaa','aaaaaaaaa…'])
 assert.equal(sphereTitleLines('one two three four five six seven eight nine',8,3).length,3)
})
test('surface text is centered and outlined without a label box',()=>{
 const calls=[],context={save(){},restore(){},strokeText(...args){calls.push(['stroke',...args])},fillText(...args){calls.push(['fill',...args])}}
 paintSphereTitle(context,'MD Department of Health',100,50,180,90)
 const text=calls.filter(c=>c[0]==='fill')
 assert(text.length>1);assert(text.every(c=>c[2]===100));assert.equal((text[0][3]+text.at(-1)[3])/2,50)
 assert.equal(context.fillStyle,'#fff');assert(context.lineWidth>0)
})

test('surface titles require readable screen pixels, even with adaptive low resolution',()=>{
 const name='MD Department of Health'
 for(const curved of [false,true]){
  assert.equal(sphereTitleReadable(name,16,curved),curved)
  assert.equal(sphereTitleReadable(name,160,curved),true)
  assert.equal(sphereTitleReadable(name,80,curved,1),true)
  assert.equal(sphereTitleReadable(name,80,curved,.4),curved)
  assert.equal(sphereTitleReadable(name,7,curved,3),false,'high DPI cannot rescue subpixel CSS text')
  assert.equal(sphereTitleReadable('UMD',32,curved),true)
  assert.equal(sphereTitleReadable('',100,curved),false)
 }
})
test('curved titles stay visible at twice the previous distance without changing flat labels',()=>{
 const name='MD Department of Health'
 assert.equal(sphereTitleReadable(name,40,true),true)
 assert.equal(sphereTitleReadable(name,40,false),false)
 assert.equal(sphereTitleReadable(name,20,true),true,'retain titles at half their previous projected radius')
 assert.equal(sphereTitleReadable(name,20,true,.4),false,'respect actual render resolution')
 assert.equal(sphereTitleReadable('UMD',4,true),true)
 assert.equal(sphereTitleReadable('UMD',3,true),false)
})
test('received labels abbreviate money without confusing missing, zero or signed adjustments',()=>{
 for(const [amount,label] of [[5e9,'5B'],[1.25e6,'1.3M'],[12500,'12.5K'],[999950,'1M'],[1e12,'1T'],[0,'0'],[-2500,'-2.5K'],[null,'—'],[undefined,'—'],[NaN,'—']])assert.equal(shortReceivedAmount(amount),label)
})
test('received subtitle paints below the name in a distinct color',()=>{
 const rows=[],context={save(){},restore(){},strokeText(){},fillText(text,x,y){rows.push({text,x,y,color:this.fillStyle})}}
 paintSphereTitle(context,'State of MD',100,50,180,90,'5B')
 assert.deepEqual(rows.map(r=>r.text),['State of MD','5B'])
 assert(rows[1].y>rows[0].y);assert.equal(rows[0].color,'#fff');assert.equal(rows[1].color,receivedAmountColor)
 assert.equal(sphereTitleReadable('UMD',5,true,1),true)
 assert.equal(sphereTitleReadable('UMD',5,true,1,'5B'),false,'subtitle participates in the available surface space')
})

test('cash labels distinguish payers, recipients, reciprocal transfers, signed adjustments and unavailable amounts',()=>{
 assert.equal(cashFlowLabel({receivedUsd:0,disbursedUsd:2.5e9}),'↑2.5B')
 assert.equal(cashFlowLabel({receivedUsd:52.1e6,disbursedUsd:0}),'↓52.1M')
 assert.equal(cashFlowLabel({receivedUsd:5e6,disbursedUsd:2e6}),'↓5M · ↑2M')
 assert.equal(cashFlowLabel({receivedUsd:0,disbursedUsd:0}),'↓0 · ↑0')
 assert.equal(cashFlowLabel({receivedUsd:0,disbursedUsd:-2500}),'↑-2.5K')
 assert.equal(cashFlowLabel({receivedUsd:null,disbursedUsd:null}),'↓— · ↑—')
 assert.equal(cashFlowLabel({financialAmount:5e9}),'↓— · ↑—')
})
