const API = (window.V360_CONFIG?.API_BASE || "").replace(/\/$/,"");
const $ = s => document.querySelector(s);
const grid=$("#videoGrid"), resources=$("#resourceList"), pageTitle=$("#pageTitle");
let currentPage="Início", activePoll=null, account=null;
const demoVideos=[
 {title:"Gameplay clássico no Xbox 360",channel:"Catálogo de exemplo",views:"Vídeo de demonstração",age:"",tag:"Jogos",duration:"18:42"},
 {title:"Organizando uma biblioteca de vídeos",channel:"Catálogo de exemplo",views:"Vídeo de demonstração",age:"",tag:"Tecnologia",duration:"09:15"},
 {title:"Música para jogar",channel:"Catálogo de exemplo",views:"Vídeo de demonstração",age:"",tag:"Música",duration:"32:08"}
];
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function setPage(name,desc=""){
 currentPage=name;pageTitle.textContent=name;$("#pageDescription").textContent=desc;
 document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
 grid.innerHTML="";resources.innerHTML="";
}
function renderDemo(){
 grid.innerHTML=demoVideos.map(v=>`<article class="video-card"><div class="thumb"><span class="play">▶</span><small>${v.duration}</small></div><h3>${esc(v.title)}</h3><div class="meta">${esc(v.channel)} · ${esc(v.views)}</div></article>`).join("");
}
function showMessage(msg){resources.innerHTML=`<p class="muted">${esc(msg)}</p>`;}
async function api(path,opts={}){
 const r=await fetch(API+"/api"+path,{credentials:"same-origin",...opts,headers:{"Content-Type":"application/json",...(opts.headers||{})}});
 const data=await r.json().catch(()=>({error:"Resposta inválida do servidor"}));
 if(!r.ok)throw new Error(data.error||`Erro HTTP ${r.status}`);
 return data;
}
function renderItems(items){
 if(!items?.length){showMessage("Nenhum item foi retornado pela conta.");return;}
 resources.innerHTML=items.map(x=>{
  const sn=x.snippet||{}, rid=x.id||"", videoId=sn.resourceId?.videoId||sn.resourceId?.channelId||"";
  const thumb=sn.thumbnails?.medium?.url||sn.thumbnails?.default?.url||"";
  const channelId=sn.resourceId?.channelId||rid;
  const url=x.kind==="channel"?`https://www.youtube.com/channel/${encodeURIComponent(channelId)}`:
    x.kind==="playlist"?`https://www.youtube.com/playlist?list=${encodeURIComponent(rid)}`:
    `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
  return `<article class="resource-item"><img src="${esc(thumb)}" alt=""><div><h3><a href="${url}" target="_blank" rel="noopener">${esc(sn.title||"Sem título")}</a></h3><p>${esc(sn.channelTitle||sn.description||"")}</p>${x.kind==="playlist"?`<button class="secondary open-playlist" data-playlist-id="${esc(rid)}">Ver vídeos</button>`:""}</div></article>`;
 }).join("");
}
async function loadPage(name){
 setPage(name);
 if(!account){showMessage("Conecte sua conta Google para acessar seus dados.");return;}
 try{
  if(name==="Início"){ $("#pageDescription").textContent="Conta Google conectada. Escolha uma seção no menu.";renderDemo();return;}
  if(name==="Inscrições"){
   $("#pageDescription").textContent="Canais aos quais sua conta está inscrita.";
   const d=await api("/subscriptions");renderItems((d.items||[]).map(x=>({...x,kind:"channel"})));return;
  }
  if(name==="Playlists"||name==="Biblioteca"){
   $("#pageDescription").textContent="Playlists disponíveis na sua conta.";
   const d=await api("/playlists");renderItems((d.items||[]).map(x=>({...x,kind:"playlist"})));return;
  }
  if(name==="Vídeos curtidos"){
   $("#pageDescription").textContent="Vídeos curtidos, se disponibilizados pela API para sua conta.";
   const d=await api("/liked");renderItems(d.items);return;
  }
  if(name==="Histórico"){
   $("#pageDescription").textContent="Limitação da API oficial.";
   showMessage("O YouTube Data API v3 não oferece um método para ler o histórico pessoal de visualização. O VERMELHO360 não vai tentar extrair cookies nem raspar dados privados. Seu histórico continua disponível diretamente na sua conta do YouTube.");return;
  }
  if(name==="Perfil"){
   $("#pageDescription").textContent="Dados de canal que você autorizou compartilhar.";
   const d=await api("/me");renderItems((d.items||[]).map(x=>({...x,kind:"channel"})));return;
  }
  showMessage("Esta seção ainda não está conectada.");
 }catch(e){showMessage(e.message);}
}
async function refreshAccount(){
 try{
  const d=await api("/me");account=d.items?.[0]||{};$("#accountBtn").textContent="Conta conectada";
  $("#accountSummary").classList.remove("hidden");
  $("#accountSummary").textContent="Conectado: "+(account.snippet?.title||"canal do YouTube");
 }catch{account=null;$("#accountBtn").textContent="Conectar Google";$("#accountSummary").classList.add("hidden");}
}
function stopPoll(){if(activePoll){clearTimeout(activePoll);activePoll=null;}}
$("#startAuth").onclick=async()=>{
 $("#authError").textContent="";
 try{
  const d=await api("/auth/start",{method:"POST",body:JSON.stringify({})});
  $("#authStartArea").classList.add("hidden");$("#authCodeArea").classList.remove("hidden");
  $("#userCode").textContent=d.user_code;$("#verifyLink").href=d.verification_url||"https://www.google.com/device";
  $("#authStatus").textContent="Código válido por tempo limitado. Autorize no celular.";
  pollAuth(d.interval||5,d.expires_in||900);
 }catch(e){$("#authError").textContent=e.message;}
};
async function pollAuth(interval,expires){
 const deadline=Date.now()+expires*1000;
 const tick=async()=>{
  if(Date.now()>deadline){$("#authStatus").textContent="Código expirado. Gere outro.";stopPoll();return;}
  try{
   const d=await api("/auth/poll",{method:"POST",body:JSON.stringify({})});
   if(d.status==="authorized"){
    stopPoll();$("#accountDialog").close();await refreshAccount();loadPage("Início");return;
   }
   $("#authStatus").textContent=d.status==="slow_down"?"Aguardando (intervalo ajustado)...":"Aguardando você autorizar no celular...";
  }catch(e){$("#authStatus").textContent=e.message;}
  activePoll=setTimeout(tick,interval*1000);
 };
 activePoll=setTimeout(tick,interval*1000);
}
$("#cancelAuth").onclick=async()=>{stopPoll();try{await api("/auth/cancel",{method:"POST",body:"{}"});}catch{}$("#authCodeArea").classList.add("hidden");$("#authStartArea").classList.remove("hidden");};
$("#accountBtn").onclick=()=>$("#accountDialog").showModal();
$("#closeAccount").onclick=()=>$("#accountDialog").close();
$("#menuBtn").onclick=()=>$("#sidebar").classList.toggle("collapsed");
$("#closePlayer").onclick=()=>{$("#videoPlayer").pause();$("#playerDialog").close();};
document.querySelectorAll(".nav").forEach(b=>b.onclick=()=>loadPage(b.dataset.page));
resources.addEventListener("click",async e=>{
 const b=e.target.closest(".open-playlist");if(!b)return;
 try{const d=await api("/playlist-items?id="+encodeURIComponent(b.dataset.playlistId));renderItems(d.items||[]);}
 catch(err){showMessage(err.message);}
});
$("#searchForm").onsubmit=e=>{e.preventDefault();const q=$("#searchInput").value.trim();setPage("Pesquisa","A pesquisa pública será conectada na próxima etapa.");showMessage(q?`Pesquisa solicitada: ${q}. Configure a API pública do YouTube para habilitar resultados.`:"Digite um termo para pesquisar.");};
document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");});
refreshAccount().then(()=>loadPage("Início"));
