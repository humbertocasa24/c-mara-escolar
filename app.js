// Pega aquí URL y clave pública (anon/publishable) de tu proyecto Supabase.
// Nunca coloques service_role, claves secretas ni contraseñas de administrador en este archivo.
const SUPABASE_URL = "PEGA_AQUI_TU_PROJECT_URL";
const SUPABASE_ANON_KEY = "PEGA_AQUI_TU_PUBLISHABLE_OR_ANON_KEY";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.startsWith("PEGA_");
const sb = configured ? window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY) : null;
const $ = id => document.getElementById(id);
let currentInitiative = null, currentDeputy = null;
const show=(id)=>$(id).classList.remove("hidden"), hide=(id)=>$(id).classList.add("hidden");
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest(".modal").classList.add("hidden"));
$("loginOpen").onclick=()=>show("loginModal"); $("adminOpen").onclick=()=>show("adminModal");
$("menuBtn").onclick=()=>document.querySelector(".top").classList.toggle("nav-open");
function notice(id,msg){$(id).textContent=msg}
function needConfig(){if(!sb){alert("Falta configurar Supabase. Abre README.md y sigue los pasos de instalación.");return false}return true}
async function loadPublic(){
 if(!sb){$("partyList").innerHTML='<div class="empty">Configura Supabase para mostrar datos reales. La estructura visual ya está lista.</div>';return}
 const [p,d,i]=await Promise.all([sb.from("parties").select("*").order("name"),sb.from("deputies_public").select("*").order("full_name"),sb.from("initiatives").select("*").in("status",["En votación","Resultados publicados"]).order("id",{ascending:false})]);
 if(p.error||d.error||i.error){console.error(p.error||d.error||i.error);return}
 $("statParties").textContent=p.data.length;$("statDeputies").textContent=d.data.length;
 $("statOpen").textContent=i.data.filter(x=>x.status==="En votación").length;$("statDone").textContent=i.data.filter(x=>x.status==="Resultados publicados").length;
 $("partyList").innerHTML=p.data.map(x=>`<article class="party"><div class="party-mark" style="background:${safeColor(x.color)}">${esc(x.acronym)}</div><h3>${esc(x.name)}</h3><p>${esc(x.acronym)}</p></article>`).join("")||'<div class="empty">Todavía no hay partidos registrados.</div>';
 $("deputyList").innerHTML=d.data.map(x=>`<article class="person"><div class="avatar">${esc(initials(x.full_name))}</div><div><h3>${esc(x.full_name)}</h3><p>${esc(x.acronym||"Sin partido")}</p></div></article>`).join("")||'<div class="empty">Todavía no hay diputados registrados.</div>';
 $("dParty").innerHTML=p.data.map(x=>`<option value="${x.id}">${esc(x.name)} (${esc(x.acronym)})</option>`).join("");
 const open=i.data.filter(x=>x.status==="En votación"),done=i.data.filter(x=>x.status==="Resultados publicados");
 $("initiativeList").innerHTML=open.map(x=>`<article class="initiative"><div><span class="tag open">VOTACIÓN ABIERTA</span><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p></div><button class="btn primary" data-vote="${x.id}" data-title="${attr(x.title)}" data-desc="${attr(x.description)}">Votar</button></article>`).join("")||'<div class="empty">No hay votaciones abiertas.</div>';
 $("resultsList").innerHTML=done.map(x=>`<article class="initiative"><div><span class="tag">RESULTADOS PUBLICADOS</span><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p></div><button class="btn ghost" data-results="${x.id}">Consultar</button></article>`).join("")||'<div class="empty">Aún no hay resultados publicados.</div>';
 document.querySelectorAll("[data-vote]").forEach(b=>b.onclick=()=>{currentInitiative=b.dataset.vote;$("voteTitle").textContent=b.dataset.title;$("voteDesc").textContent=b.dataset.desc;notice("voteMsg","");show("voteModal")});
 document.querySelectorAll("[data-results]").forEach(b=>b.onclick=()=>loadResults(b.dataset.results));
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function attr(s){return esc(s).replace(/`/g,"&#96;")}
function safeColor(c){return /^#[0-9a-f]{6}$/i.test(c||"")?c:"#1769aa"}
function initials(n){return String(n||"?").split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()}
$("deputyLogin").onclick=async()=>{if(!needConfig())return;const num=$("deputyNumber").value.trim(),pin=$("deputyPin").value.trim();const {data,error}=await sb.rpc("deputy_login",{p_number:num,p_pin:pin});if(error||!data||!data.ok){notice("loginMsg","No se pudo validar el número y PIN.");return}currentDeputy={id:data.deputy_id,name:data.full_name,party:data.acronym};hide("loginModal");alert(`Bienvenido/a, ${currentDeputy.name} (${currentDeputy.party}). Selecciona una iniciativa abierta para votar.`)};
document.querySelectorAll("[data-choice]").forEach(b=>b.onclick=async()=>{if(!needConfig()||!currentDeputy||!currentInitiative){notice("voteMsg","Primero ingresa con tu número y PIN.");return}const pin=$("deputyPin").value.trim();const {data,error}=await sb.rpc("cast_vote",{p_initiative_id:Number(currentInitiative),p_deputy_id:currentDeputy.id,p_pin:pin,p_choice:b.dataset.choice});if(error||!data?.ok){notice("voteMsg",data?.message||error?.message||"No se pudo registrar el voto.");return}notice("voteMsg","Voto registrado correctamente.");setTimeout(()=>hide("voteModal"),1200)});
async function loadResults(id){if(!needConfig())return;const {data,error}=await sb.rpc("published_results",{p_initiative_id:Number(id)});if(error){alert("No fue posible consultar los resultados.");return}const r=data||{};alert(`Resultados publicados\nA favor: ${r.a_favor||0}\nEn contra: ${r.en_contra||0}\nAbstenciones: ${r.abstencion||0}`)}
$("addParty").onclick=async()=>{if(!needConfig())return;const {error}=await sb.from("parties").insert({name:$("pName").value.trim(),acronym:$("pAcr").value.trim().toUpperCase(),color:$("pColor").value});notice("adminMsg",error?error.message:"Para seguridad, el alta administrativa se completa desde el panel protegido de Supabase en esta versión.");};
$("addDeputy").onclick=()=>notice("adminMsg","El registro seguro de PIN y diputado se administra mediante el procedimiento SQL documentado. No publiques PIN en una página pública.");
$("addInitiative").onclick=()=>notice("adminMsg","La creación y el cambio de estado de iniciativas requieren sesión administrativa protegida; sigue el apartado Administración del README.");
loadPublic();