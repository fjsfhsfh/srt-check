'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict'), test=require('node:test');
const listeners={}, elements={};
const make=()=>({value:'',valueAsNumber:24,hidden:false,children:[],addEventListener(k,f){this[k]=f},replaceChildren(){this.children=[]},append(x){this.children.push(x)}});
const document={getElementById(id){return elements[id]??=make()},createElement(){return make()}};
const script=fs.readFileSync(__dirname+'/index.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const c=vm.createContext({document,TextDecoder});vm.runInContext(script,c);
const codes=r=>Array.from(r.issues,x=>x.code);
const check=c.inspectSrt;
test('BOM, CRLF, leading whitespace, coincident boundary and dot timestamps',()=>{
 const r=check('\uFEFF1\r\n00:00:01,000 --> 00:00:02,000\r\nhi\r\n \r\n2\r\n00:00:02.000 --> 00:00:03.000\r\nbye');
 assert.equal(r.total,2);assert.equal(r.valid,2);assert.deepEqual(codes(r),[]);
});
test('invalid timing and nonpositive duration',()=>{
 assert.deepEqual(codes(check('1\n00:00:67,000 --> 00:00:12,000\nhello\n\n2\n00:00:02,000 --> 00:00:02,000\nworld')),['timing','duration']);
});
test('nested overlap is found even when immediately preceding cue does not overlap',()=>{
 let r=check('1\n00:00:00,000 --> 00:00:10,000\na\n\n2\n00:00:01,000 --> 00:00:02,000\nb\n\n3\n00:00:04,000 --> 00:00:05,000\nc');
 assert.deepEqual(codes(r),['overlap','overlap']);
});
test('order, duplicate numeric ID and formatting-aware unicode speed',()=>{
 let r=check('1\n00:00:02,000 --> 00:00:03,000\n<b>我😀</b>\n\n01\n00:00:00,000 --> 00:00:01,000\nabc',2);
 assert.deepEqual(codes(r),['index','order','cps']);
});
test('empty input and missing index',()=>{
 assert.equal(check(' \n ').total,0);
 assert.deepEqual(codes(check('00:00:00,000 --> 00:00:01,000')),['index','empty']);
});
test('demo button traverses UI flow and produces a copyable report',()=>{
 elements.demo.click();assert.match(elements.summary.textContent,/检查 3 段.*发现 3 项/);
 assert.equal(elements.issues.children.length,3);assert.equal(elements.copy.hidden,false);
 assert.match(elements.report.value,/重叠 0.500 秒/);
});
test('file input auto-checks UTF-8 and rejects invalid bytes',async()=>{
 const valid=new TextEncoder().encode('1\n00:00:00,000 --> 00:00:01,000\nHi');
 await elements.file.change({target:{files:[{size:valid.length,arrayBuffer:async()=>valid.buffer}]}});
 assert.match(elements.summary.textContent,/检查 1 段.*发现 0 项/);
 await elements.file.change({target:{files:[{size:1,arrayBuffer:async()=>new Uint8Array([255]).buffer}]}});
 assert.match(elements.summary.textContent,/无法读取 UTF-8/);
});

