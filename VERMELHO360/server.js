// VERMELHO360 companion API - Node.js 20+, sem dependências externas.
const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const ROOT=__dirname, WEB=path.join(ROOT,"web"), PORT=Number(process.env.PORT||3000);
const CLIENT_ID=process.env.GOOGLE_CLIENT_ID||"";
const SCOPES=["https://www.googleapis.com/auth/youtube.readonly","openid","email","profile"].join(" ");
const sessions=new Map();
const mime={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"application/javascript; charset=utf-8",".png":"image/png",".json":"application/json"};
function send(res,status,obj){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});res.end(JSON.stringify(obj));}
function cookies(req){return Object.fromEntries((req.headers.cookie||"").split(";").map(x=>x.trim().split("=")).filter(x=>x.length===2));}
function getSession(req,res){let sid=cookies(req).v360sid,s=sid&&sessions.get(sid);if(!s){sid=crypto.randomBytes(24).toString("hex");s={};sessions.set(sid,s);const secure=req.headers["x-forwarded-proto"]==="https"||process.env.COOKIE_SECURE==="1";res.setHeader("Set-Cookie",`v360sid=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400${secure?"; Secure":""}`);}return s;}
async function body(req){let b="";for await(const c of req)b+=c;return b?JSON.parse(b):{};}
async function googlePost(url,params){const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(params)});const d=await r.json();if(!r.ok)throw new Error(d.error_description||d.error||"Falha no OAuth Google");return d;}
async function apiGet(s,url){
 if(!s.token?.access_token)throw new Error("Conta Google não conectada.");
 if(s.token.expires_at<Date.now()+60000&&s.token.refresh_token){
  const t=await googlePost("https://oauth2.googleapis.com/token",{client_id:CLIENT_ID,grant_type:"refresh_token",refresh_token:s.token.refresh_token});
  s.token={...s.token,...t,refresh_token:s.token.refresh_token,expires_at:Date.now()+(t.expires_in||3600)*1000};
 }
 const r=await fetch("https://youtube.googleapis.com/youtube/v3/"+url,{headers:{Authorization:"Bearer "+s.token.access_token}});
 const d=await r.json();if(!r.ok)throw new Error(d.error?.message||"YouTube Data API retornou erro");return d;
}
const server=http.createServer(async(req,res)=>{
 const s=getSession(req,res),u=new URL(req.url,"http://localhost");
 if(req.method==="GET"&&u.pathname.startsWith("/assets/")){const p=path.join(ROOT,"assets",path.basename(u.pathname));if(!fs.existsSync(p)){res.writeHead(404);return res.end();}res.writeHead(200,{"Content-Type":mime[path.extname(p)]||"application/octet-stream"});return fs.createReadStream(p).pipe(res);}
 if(req.method==="GET"&&(u.pathname==="/"||u.pathname.startsWith("/web/"))){const rel=u.pathname==="/"?"index.html":u.pathname.slice(5);const p=path.resolve(WEB,rel);if(!p.startsWith(WEB)||!fs.existsSync(p)||fs.statSync(p).isDirectory()){res.writeHead(404);return res.end("Not found");}res.writeHead(200,{"Content-Type":mime[path.extname(p)]||"application/octet-stream","X-Content-Type-Options":"nosniff"});return fs.createReadStream(p).pipe(res);}
 if(!u.pathname.startsWith("/api/")){res.writeHead(404);return res.end();}
 try{
  if(req.method==="POST"&&u.pathname==="/api/auth/start"){
   if(!CLIENT_ID)throw new Error("Configure GOOGLE_CLIENT_ID nas variáveis de ambiente do servidor.");
   const d=await googlePost("https://oauth2.googleapis.com/device/code",{client_id:CLIENT_ID,scope:SCOPES});
   s.device={device_code:d.device_code,interval:d.interval||5,expires_at:Date.now()+d.expires_in*1000};
   return send(res,200,{user_code:d.user_code,verification_url:d.verification_url||"https://www.google.com/device",interval:d.interval||5,expires_in:d.expires_in});
  }
  if(req.method==="POST"&&u.pathname==="/api/auth/poll"){
   if(!s.device)throw new Error("Nenhuma autorização pendente.");
   if(Date.now()>s.device.expires_at){s.device=null;throw new Error("Código expirado. Gere outro.");}
   const d=await googlePost("https://oauth2.googleapis.com/token",{client_id:CLIENT_ID,device_code:s.device.device_code,grant_type:"urn:ietf:params:oauth:grant-type:device_code"}).catch(e=>{if(/authorization_pending/.test(e.message))return {pending:true};if(/slow_down/.test(e.message))return {slow:true};throw e;});
   if(d.pending)return send(res,200,{status:"pending"});
   if(d.slow){s.device.interval+=5;return send(res,200,{status:"slow_down"});}
   s.token={...d,expires_at:Date.now()+(d.expires_in||3600)*1000};s.device=null;
   return send(res,200,{status:"authorized"});
  }
  if(req.method==="POST"&&u.pathname==="/api/auth/cancel"){s.device=null;return send(res,200,{ok:true});}
  if(req.method==="POST"&&u.pathname==="/api/logout"){sessions.delete(cookies(req).v360sid);res.setHeader("Set-Cookie","v360sid=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");return send(res,200,{ok:true});}
  if(req.method==="GET"&&u.pathname==="/api/me"){const d=await apiGet(s,"channels?part=snippet,contentDetails,statistics&mine=true");return send(res,200,d);}
  if(req.method==="GET"&&u.pathname==="/api/subscriptions"){const d=await apiGet(s,"subscriptions?part=snippet,contentDetails&mine=true&maxResults=50");return send(res,200,d);}
  if(req.method==="GET"&&u.pathname==="/api/playlists"){const d=await apiGet(s,"playlists?part=snippet,contentDetails&mine=true&maxResults=50");return send(res,200,d);}
  if(req.method==="GET"&&u.pathname==="/api/liked"){const d=await apiGet(s,"playlistItems?part=snippet,contentDetails&playlistId=LL&maxResults=50");return send(res,200,d);}
  if(req.method==="GET"&&u.pathname==="/api/playlist-items"){const id=u.searchParams.get("id")||"";if(!/^[A-Za-z0-9_-]{1,128}$/.test(id))throw new Error("ID de playlist inválido.");const d=await apiGet(s,"playlistItems?part=snippet,contentDetails&playlistId="+encodeURIComponent(id)+"&maxResults=50");return send(res,200,d);}
  if(req.method==="GET"&&u.pathname==="/api/history"){return send(res,200,{available:false,message:"A YouTube Data API v3 não disponibiliza o histórico pessoal de visualização."});}
  return send(res,404,{error:"Rota não encontrada"});
 }catch(e){return send(res,400,{error:e.message||"Erro interno"});}
});
server.listen(PORT,"0.0.0.0",()=>console.log(`VERMELHO360 em http://localhost:${PORT}`));
