import http from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Readable} from 'node:stream';
import gateway from './gateway.mjs';
const root=fileURLToPath(new URL('./public/',import.meta.url));
const shell=new Set(['/','/account','/community','/messages','/professional','/orbit-social']);
const dynamic=new Set(['/api','/upload','/healthz','/media-list','/sponsor.jpg']);
const security={'Content-Security-Policy':"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'self'",'Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'camera=(self), microphone=(self), geolocation=()','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.mp4':'video/mp4','.webm':'video/webm'};
const port=Number(process.env.PORT||10000), origin=new URL(process.env.RENDER_EXTERNAL_URL||'http://127.0.0.1:'+port).origin;
function err(res,code,error){res.writeHead(code,{...security,'cache-control':'no-store','content-type':'application/json; charset=utf-8'});res.end(JSON.stringify({error}))}
export function createServer({base=origin,handle=gateway}={}){
 return http.createServer(async(req,res)=>{
  try{
   if(!req.url?.startsWith('/')||req.url.startsWith('//'))return err(res,400,'عنوان غير صالح');
   let u=new URL(req.url,base);
   if(u.origin!==base)return err(res,400,'عنوان غير صالح');
   if(u.pathname==='/gateway-health'){res.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});return res.end('{"gateway":"render-1"}')}
   if(dynamic.has(u.pathname)){
    if(req.method==='POST'&&req.headers.origin!==base)return err(res,403,'راجع المعلومات المدخلة');
    const isPost=req.method==='POST';
    const max=u.pathname==='/upload'?10485760:65536;
    let n=0, chunks=[];
    if(isPost)for await(const c of req){n+=c.length;if(n>max)return err(res,413,'الملف كبير');chunks.push(c)}
    const r=await handle(new Request(u,{method:req.method,headers:req.headers,...(isPost?{body:Buffer.concat(chunks)}:{})}));
    res.writeHead(r.status,Object.fromEntries(r.headers));
    if(r.body)Readable.fromWeb(r.body).pipe(res);else res.end();
    return;
   }
   if(req.method!=='GET'&&req.method!=='HEAD')return err(res,405,'الطريقة غير مسموحة');
   let path=shell.has(u.pathname)?'/index.html':u.pathname==='/owner'?'/owner.html':u.pathname==='/privacy'?'/privacy.html':u.pathname;
   const p=resolve(root,'.'+decodeURIComponent(path));
   if(!p.startsWith(resolve(root)+sep)||!mime[extname(p)])return err(res,404,'المسار غير موجود');
   let s;try{s=await stat(p)}catch{return err(res,404,'المسار غير موجود')}
   if(!s.isFile())return err(res,404,'المسار غير موجود');
   const h={...security,'Content-Type':mime[extname(p)],'Cache-Control':'no-cache','Accept-Ranges':'bytes'};
   let start=0,end=s.size-1,code=200;
   if(req.headers.range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if(!m||(!m[1]&&!m[2])){res.writeHead(416,{...h,'Content-Range':'bytes */'+s.size});return res.end()}
    if(m[1]){start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));}
    else start=Math.max(0,s.size-Number(m[2]));
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end){res.writeHead(416,{...h,'Content-Range':'bytes */'+s.size});return res.end()}
    code=206;h['Content-Range']='bytes '+start+'-'+end+'/'+s.size;
   }
   h['Content-Length']=end-start+1;res.writeHead(code,h);
   if(req.method==='HEAD')return res.end();
   createReadStream(p,{start,end}).on('error',()=>res.destroy()).pipe(res);
  }catch{if(!res.headersSent)err(res,502,'تعذر الاتصال بخادم لقاء');else res.destroy()}
 });
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1]))createServer().listen(port,'0.0.0.0',()=>console.log('Liqa Render gateway ready on '+port));
