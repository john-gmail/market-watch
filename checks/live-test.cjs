const assert=require('node:assert/strict'),P=require('../dist/live-logic.js');
// 人工构造数据，仅用于字段解析和异常校验，不代表真实报价。
const a=Array(50).fill('');a[1]='测试指数';a[3]='3600';a[30]='20261105100000';a[32]='1.25';const q=P.tencent(a.join('~'),'sh000001');assert.equal(q.price,3600);assert.equal(q.pct,1.25);assert.equal(q.time,'2026-11-05T10:00:00+08:00');assert.throws(()=>P.tencent('', 'sh000001'));
assert.equal(P.num('-'),null);assert.equal(P.num(''),null);assert.throws(()=>P.eastQuote({f2:'-',f3:1}));
const rows=[{f12:'600000',f13:1,f3:2,f6:1e8,f124:1793844000},{f12:'000001',f13:0,f3:-1,f6:2e8,f124:1793844000},{f12:'000002',f13:0,f3:0,f6:0,f124:1793844000}];const r=P.aggregate(rows,3);assert.equal(r.amount,3);assert.equal(r.breadth,50);assert.equal(r.flat,1);assert.throws(()=>P.aggregate(rows,4));assert.throws(()=>P.aggregate([rows[0],rows[0]],2));assert.equal(P.aggregate([{...rows[0],f6:'-'}],1).amount,null);assert.equal(P.aggregate([{...rows[0],f6:'-'}],1).up,1);assert.equal(P.aggregate([{...rows[0],f124:null}],1).time,null);
console.log('通过：行情解析、缺失值处理、金额换算、广度统计、缺页拒绝、重复拒绝、金额缺失不阻断广度、时间缺失明确标空。');
