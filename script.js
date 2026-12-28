// @ts-nocheck
"use strict";
const KEY="omixDigitalProjects_v2";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let projects=[],selectedId=null,filter="all",toastTimer;
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2400)}
function escapeHTML(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function save(){try{localStorage.setItem(KEY,JSON.stringify(projects));return true}catch(e){toast("Tidak dapat menyimpan data browser.");return false}}
function load(){try{const x=JSON.parse(localStorage.getItem(KEY)||"[]");projects=Array.isArray(x)?x.filter(p=>p&&p.id&&p.name):[]}catch(e){projects=[]}}
function page(name){$$(".page").forEach(p=>p.classList.toggle("active",p.id===name));$("#crumb").textContent=name[0].toUpperCase()+name.slice(1);$("#sidebar").classList.remove("open")}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>page(b.dataset.page)));
$("#menu").onclick=()=>$("#sidebar").classList.toggle("open");
function openForm(){$("#createShade").classList.remove("hidden");$("#projectName").focus()}
function closeForm(){$("#createShade").classList.add("hidden")}
$("#addDash").onclick=$("#addProject").onclick=openForm;
$("#closeCreate").onclick=closeForm;
$("#createShade").addEventListener("click",e=>{if(e.target===$("#createShade"))closeForm()});
function card(p){return `<article class="project" data-id="${escapeHTML(p.id)}" tabindex="0"><div class="cover">✦</div><div class="project-body"><span class="pill ${p.status==="done"?"done":""}">${p.status==="done"?"Selesai":"Berjalan"}</span><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.description||"Belum ada deskripsi.")}</p><small>${escapeHTML(p.type)} · Lihat detail →</small></div></article>`}
function render(){let q=($("#search").value||"").toLowerCase().trim();let shown=projects.filter(p=>(filter==="all"||p.status===filter)&&(`${p.name} ${p.type} ${p.description}`.toLowerCase().includes(q)));$("#projectCards").innerHTML=shown.map(card).join("");$("#dashCards").innerHTML=projects.slice(0,3).map(card).join("");$("#noResults").classList.toggle("hidden",shown.length>0);$("#dashEmpty").classList.toggle("hidden",projects.length>0);$("#total").textContent=projects.length;$("#progress").textContent=projects.filter(p=>p.status!=="done").length;$("#done").textContent=projects.filter(p=>p.status==="done").length;$("#navCount").textContent=projects.length;$$(".project").forEach(el=>{el.onclick=()=>detail(el.dataset.id);el.onkeydown=e=>{if(e.key==="Enter")detail(el.dataset.id)}})}
$("#projectForm").onsubmit=e=>{e.preventDefault();let name=$("#projectName").value.trim();if(!name)return;let p={id:Date.now().toString(36)+Math.random().toString(36).slice(2),name,type:$("#projectType").value,description:$("#projectDescription").value.trim(),status:"progress",createdAt:new Date().toISOString()};projects.unshift(p);if(!save()){projects.shift();return}$("#projectForm").reset();closeForm();$("#search").value="";filter="all";$("#filter").value="all";render();page("projects");toast("Proyek berhasil disimpan.")};
function detail(id){let p=projects.find(x=>x.id===id);if(!p)return;selectedId=id;$("#detailName").textContent=p.name;$("#detailType").textContent=p.type+" · "+(p.status==="done"?"Selesai":"Sedang berjalan");$("#detailDescription").textContent=p.description||"Belum ada deskripsi proyek.";$("#preview").innerHTML=`<small>PRATINJAU HASIL</small><h3>${escapeHTML(p.name)}</h3><p>${escapeHTML(p.description||"Ini adalah pratinjau konsep proyekmu.")}</p><b>OMIX DIGITAL</b>`;$("#toggleDone").textContent=p.status==="done"?"Tandai berjalan":"Tandai selesai";$("#detailShade").classList.remove("hidden")}
function closeDetail(){$("#detailShade").classList.add("hidden");selectedId=null}
$("#closeDetail").onclick=closeDetail;$("#detailShade").addEventListener("click",e=>{if(e.target===$("#detailShade"))closeDetail()});
$("#toggleDone").onclick=()=>{let p=projects.find(x=>x.id===selectedId);if(!p)return;p.status=p.status==="done"?"progress":"done";save();render();detail(p.id);toast("Status proyek diperbarui.")};
function projectHTML(p){return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHTML(p.name)}</title><style>body{font-family:Arial;background:#f5f3ff;color:#25253c;margin:0;padding:8vh 7vw}.box{max-width:760px;margin:auto;background:white;border-radius:22px;padding:42px;box-shadow:0 15px 40px #2221}small{color:#7867e6;letter-spacing:2px;font-weight:bold}h1{font-size:clamp(32px,7vw,58px)}p{line-height:1.8;color:#777}footer{margin-top:30px;color:#999;font-size:12px}</style></head><body><main class="box"><small>OMIX DIGITAL · ${escapeHTML(p.type).toUpperCase()}</small><h1>${escapeHTML(p.name)}</h1><p>${escapeHTML(p.description||"Deskripsi belum ditambahkan.")}</p><footer>Dibuat melalui OMIX DIGITAL Workspace</footer></main></body></html>`}
$("#download").onclick=()=>{let p=projects.find(x=>x.id===selectedId);if(!p)return;let blob=new Blob([projectHTML(p)],{type:"text/html;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=(p.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")||"proyek-omix")+".html";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("File HTML sedang diunduh.")};
$("#search").oninput=render;$("#filter").onchange=e=>{filter=e.target.value;render()};
$("#globalSearch").onkeydown=e=>{if(e.key==="Enter"){$("#search").value=e.target.value;page("projects");render()}};
$("#clear").onclick=()=>{if(!projects.length){toast("Belum ada proyek.");return}if(confirm("Hapus semua proyek di browser ini?")){projects=[];save();render();toast("Semua proyek dihapus.")}};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeForm();closeDetail()}});
load();render();
