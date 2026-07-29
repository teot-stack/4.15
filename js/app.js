const $=s=>document.querySelector(s);
const state={data:null,week:null,day:null};
const zoneColor=z=>({Z1:"#72a7d8",Z2:"#58c472",Z3:"#e0c23b",Z4:"#ff9b45",Z5:"#ef6262"})[(z||"").match(/Z[1-5]/)?.[0]]||"#718096";

async function init(){
  const res=await fetch("./data/entrenamiento.json");
  if(!res.ok) throw new Error("No se pudo cargar el plan");
  state.data=await res.json();
  const savedWeek=Number(localStorage.getItem("rpc.week"))||1;
  const savedDay=localStorage.getItem("rpc.day")||"Martes";
  $("#weekSelect").innerHTML=state.data.weeks.map(w=>`<option value="${w.number}">${w.number}${w.recovery?" · Descarga":""}</option>`).join("");
  $("#weekSelect").value=state.data.weeks.some(w=>w.number===savedWeek)?savedWeek:1;
  loadDays(savedDay);
  $("#weekSelect").addEventListener("change",()=>loadDays("Martes"));
  $("#daySelect").addEventListener("change",render);
  $("#prepareButton").addEventListener("click",openPrepare);
  $("#backButton").addEventListener("click",closePrepare);
  const savedView=localStorage.getItem("rpc.view")||"home";
  if(savedView==="prepare") openPrepare(false);
  if("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
}
function currentWeek(){return state.data.weeks.find(w=>w.number===Number($("#weekSelect").value))}
function loadDays(preferred){
  const w=currentWeek();
  const names=Object.keys(w.days);
  $("#daySelect").innerHTML=names.map(d=>`<option>${d}</option>`).join("");
  $("#daySelect").value=names.includes(preferred)?preferred:names[0];
  render();
}
function render(){
  const w=currentWeek(),day=$("#daySelect").value,d=w.days[day];
  state.week=w;state.day=d;
  localStorage.setItem("rpc.week",w.number);localStorage.setItem("rpc.day",day);
  $("#weekTitle").textContent=`Semana ${w.number} · ${w.title}`;
  $("#phaseName").textContent=w.phase;
  $("#phaseObjective").textContent=w.phaseObjective;
  $("#duration").textContent=d.duration||"—";
  $("#zone").textContent=d.zone||"Según fase";
  $("#cadence").textContent=d.cadence||"Según fase";
  $("#type").textContent=d.type||"MTB";
  $("#distance").textContent=d.distance?`Distancia estimada: ${d.distance}`:"";
  $("#nutrition").textContent=d.nutrition;
  $("#technique").textContent=d.technique;
}
function openPrepare(pushHistory=true){
  const w=state.week,d=state.day;
  $("#prepareTitle").textContent=d.title;
  $("#prepareWeek").textContent=`Semana ${w.number}`;
  $("#prepareDuration").textContent=d.duration;
  $("#phaseList").innerHTML=(d.phases.length?d.phases:[{name:"Sesión continua",duration:d.duration,zone:d.zone}]).map((p,i)=>`
    <article class="phase-row" style="--zone:${zoneColor(p.zone||p.name)}">
      <span class="phase-index">${i+1}</span>
      <div><h3>${p.name}</h3><p>${p.zone||"Intensidad según indicación"}</p></div>
      <span class="phase-time">${p.duration||"—"}</span>
    </article>`).join("");
  $("#homeView").hidden=true;$("#prepareView").hidden=false;scrollTo(0,0);
  localStorage.setItem("rpc.view","prepare");
  if(pushHistory&&!location.hash) history.pushState({prepare:true},"","#preparar");
}
function closePrepare(){
  $("#prepareView").hidden=true;$("#homeView").hidden=false;
  localStorage.setItem("rpc.view","home");
  if(location.hash) history.replaceState(null,"",location.pathname);
}
addEventListener("popstate",()=>{if(!location.hash)closePrepare()});
init().catch(err=>{document.body.innerHTML=`<main class="app"><section class="card"><h2>Error</h2><p>${err.message}</p></section></main>`});
