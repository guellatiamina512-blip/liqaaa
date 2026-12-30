import test from 'node:test';
import assert from 'node:assert/strict';
import {makeGateway, config} from '../gateway.mjs';
const front='https://liqa-test.netlify.app', back='https://liqa-cf.guellatiamina512.workers.dev';
const request=(p, data, origin=front, extra={})=>new Request(front+p,{method:'POST',headers:{origin,'content-type':'application/json',...extra},body:JSON.stringify(data)});
test('same origin request and session cookie, no attacker-controlled target',async()=>{
 const g=makeGateway(back,async(u,o)=>{
  assert.equal(u.href,back+'/api');
  assert.equal(o.headers.get('origin'),back);
  assert.equal(o.headers.get('cookie'),'__Host-liqaSession=test');
  assert.equal(o.headers.get('x-forwarded-for'),null);
  assert.deepEqual(JSON.parse(new TextDecoder().decode(o.body)),{action:'state'});
  return Response.json({ok:true},{headers:{'set-cookie':'__Host-liqaSession=fresh; Secure; HttpOnly; SameSite=Strict; Path=/','cache-control':'public,max-age=100'}});
 });
 const r=await g(request('/api',{action:'state'},front,{cookie:'other=private; __Host-liqaSession=test','x-forwarded-for':'spoof'}));
 assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.match(r.headers.get('set-cookie'),/HttpOnly/);
 assert.deepEqual(await r.json(),{ok:true});
});
test('block cross-origin and unknown routes without backend traffic',async()=>{
 const g=makeGateway(back,()=>{throw new Error('must not call')});
 assert.equal((await g(request('/api',{action:'state'},'https://evil.example'))).status,403);
 assert.equal((await g(new Request(front+'/api'))).status,403);
 assert.equal((await g(new Request(front+'/foreign'))).status,404);
 assert.equal((await g(request('/api',{action:'state'},front,{'content-type':'text/plain'}))).status,415);
});
test('binary transfer, safe headers and errors',async()=>{
 const bytes=new Uint8Array([0,1,127,255]);
 const g=makeGateway(back,async(u,o)=>{
  assert.equal(u.href,back+'/upload?job=x&ext=bin');
  assert.deepEqual(new Uint8Array(o.body),bytes);
  return new Response(bytes,{headers:{'content-type':'application/octet-stream','content-disposition':'attachment; filename="file.bin"'}});
 });
 const r=await g(new Request(front+'/upload?job=x&ext=bin',{method:'POST',headers:{origin:front,'content-type':'application/octet-stream'},body:bytes}));
 assert.equal(r.status,200);assert.deepEqual(new Uint8Array(await r.arrayBuffer()),bytes);
 assert.equal((await makeGateway(back,()=>{throw new Error('offline')})(new Request(front+'/healthz'))).status,502);
});
test('live read-only backend responds (no accounts touched)',async()=>{
 const g=makeGateway();
 const h=await g(new Request(front+'/healthz'));
 assert.equal(h.status,200);assert.equal((await h.json()).release,'CF2');
 const r=await g(request('/api',{action:'state'}));
 assert.equal(r.status,200);assert.equal((await r.json()).approvalRequired,true);
});
