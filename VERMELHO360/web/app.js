const videos=[
 {title:"Gameplay clássico no Xbox 360",channel:"Canal V360",views:"12 mil visualizações",age:"há 2 dias",tag:"Jogos",duration:"18:42"},
 {title:"Como organizar sua biblioteca de vídeos",channel:"Oficina Digital",views:"4,8 mil visualizações",age:"há 1 semana",tag:"Tecnologia",duration:"09:15"},
 {title:"Mix para jogar — sessão especial",channel:"Som da Sala",views:"28 mil visualizações",age:"há 3 dias",tag:"Música",duration:"32:08"},
 {title:"Novidades da comunidade homebrew",channel:"360 News",views:"8,1 mil visualizações",age:"há 5 dias",tag:"Tecnologia",duration:"11:04"},
 {title:"Transmissão da comunidade",channel:"V360 Live",views:"Ao vivo",age:"agora",tag:"Ao vivo",duration:"AO VIVO"},
 {title:"Os melhores momentos da semana",channel:"Clipes V360",views:"2,2 mil visualizações",age:"há 1 dia",tag:"Jogos",duration:"06:51"}
];
const grid=document.querySelector("#videoGrid"), title=document.querySelector("#pageTitle");
let filter="Todos", query="";
function render(){
 const shown=videos.filter(v=>(filter==="Todos"||v.tag===filter)&&(`${v.title} ${v.channel}`.toLowerCase().includes(query)));
 grid.innerHTML=shown.length?shown.map((v,i)=>`<article class="video-card" tabindex="0" data-index="${videos.indexOf(v)}"><div class="thumb"><span class="play">▶</span><small>${v.duration}</small></div><h3>${v.title}</h3><div class="meta">${v.channel}<br>${v.views} · ${v.age}</div></article>`).join(""):"<p>Nenhum vídeo encontrado nesta demonstração.</p>";
}
function openVideo(v){document.querySelector("#playerTitle").textContent=v.title;document.querySelector("#playerDialog").showModal();}
grid.addEventListener("click",e=>{const card=e.target.closest(".video-card");if(card)openVideo(videos[+card.dataset.index]);});
grid.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches(".video-card")){e.preventDefault();openVideo(videos[+e.target.dataset.index]);}});
document.querySelector("#closePlayer").onclick=()=>{document.querySelector("#videoPlayer").pause();document.querySelector("#playerDialog").close();};
document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{document.querySelectorAll(".chip").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");filter=b.dataset.filter;render();});
document.querySelectorAll(".nav").forEach(b=>b.onclick=()=>{document.querySelectorAll(".nav").forEach(x=>x.classList.remove("active"));b.classList.add("active");title.textContent=b.dataset.page;filter="Todos";query="";document.querySelector("#searchInput").value="";render();});
document.querySelector("#searchForm").onsubmit=e=>{e.preventDefault();query=document.querySelector("#searchInput").value.trim().toLowerCase();render();};
document.querySelector("#menuBtn").onclick=()=>document.querySelector("#sidebar").classList.toggle("collapsed");

const accountPanel=document.querySelector("#accountPanel");
const accountData=document.querySelector("#accountData");
let activeAccountTab="subscriptions";
async function api(path){
 const response=await fetch(path,{credentials:"same-origin"});
 const data=await response.json().catch(()=>({}));
 if(!response.ok) throw new Error(data.error||"Erro ao consultar a conta.");
 return data;
}
function safeText(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function loadAccountTab(tab){
 activeAccountTab=tab;
 document.querySelectorAll(".account-tab").forEach(b=>b.classList.toggle("selected",b.dataset.accountTab===tab));
 accountData.innerHTML='<p class="empty-state">Carregando dados da sua conta…</p>';
 try{
  const data=await api(tab==="subscriptions"?"/api/subscriptions":"/api/playlists");
  const items=data.items||[];
  if(!items.length){accountData.innerHTML='<p class="empty-state">Nenhum item disponível nesta seção.</p>';return;}
  accountData.innerHTML=items.map(item=>{
   const s=item.snippet||{}, thumbs=s.thumbnails||{};
   const thumb=thumbs.medium?.url||thumbs.default?.url||"";
   const title=s.title||s.channelTitle||"Item do YouTube";
   const subtitle=tab==="subscriptions"?"Canal inscrito":`${item.contentDetails?.itemCount??0} vídeos`;
   return `<article class="data-item">${thumb?`<img src="${safeText(thumb)}" alt="">`:""}<strong>${safeText(title)}</strong><span class="meta">${safeText(subtitle)}</span></article>`;
  }).join("");
 }catch(err){accountData.innerHTML=`<p class="empty-state">${safeText(err.message)}</p>`;}
}
async function refreshAccount(){
 try{
  const status=await api("/api/status");
  if(!status.configured){document.querySelector("#accountStatus").textContent="OAuth ainda não configurado no servidor. Configure server/.env conforme o README.";return;}
  if(!status.connected){document.querySelector("#accountBtn").textContent="Conectar YouTube";accountPanel.hidden=true;return;}
  const me=await api("/api/me"), channel=me.channel;
  document.querySelector("#accountBtn").textContent="Minha conta";
  document.querySelector("#channelName").textContent=channel.snippet?.title||"Canal conectado";
  const stats=channel.statistics||{};
  document.querySelector("#channelStats").textContent=`${stats.subscriberCount||"—"} inscritos · ${stats.videoCount||"—"} vídeos`;
  accountPanel.hidden=false;
  await loadAccountTab(activeAccountTab);
 }catch(err){document.querySelector("#accountStatus").textContent=err.message;}
}
document.querySelector("#accountBtn").onclick=async()=>{await refreshAccount();if(accountPanel.hidden)document.querySelector("#accountDialog").showModal();else accountPanel.scrollIntoView({behavior:"smooth"});};
document.querySelector("#closeAccount").onclick=()=>document.querySelector("#accountDialog").close();
document.querySelectorAll(".account-tab").forEach(b=>b.onclick=()=>loadAccountTab(b.dataset.accountTab));
document.querySelector("#logoutBtn").onclick=async()=>{await fetch("/auth/logout",{method:"POST",credentials:"same-origin"});accountPanel.hidden=true;document.querySelector("#accountBtn").textContent="Conectar YouTube";};
refreshAccount();

document.querySelector("#closeAccount").onclick=()=>document.querySelector("#accountDialog").close();
document.querySelector("#saveAccount").onclick=()=>{const name=document.querySelector("#displayName").value.trim();document.querySelector("#accountStatus").textContent=name?`Modo demonstração: ${name}`:"Modo demonstração ativado.";document.querySelector("#accountBtn").textContent=name||"Demonstração";};
render();
