// OMIX DIGITAL app navigation and interactions
// Ganti dengan nomor WhatsApp admin: 62 + nomor, tanpa tanda + atau angka 0 di depan.
const ADMIN_WA = "6281234567890";
const pageNames = {home:"Beranda",services:"Layanan",portfolio:"Portfolio",about:"Tentang",contact:"Kontak"};
const pages = [...document.querySelectorAll(".page")];
const title = document.getElementById("pageTitle");
const toast = document.getElementById("toast");
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.classList.remove("show"),2600);}
function showPage(id){
 if(!pageNames[id]) return;
 pages.forEach(page=>page.classList.toggle("active",page.id===id));
 document.querySelectorAll(".side-link").forEach(button=>button.classList.toggle("active",button.dataset.page===id));
 title.textContent=pageNames[id];
}
document.querySelectorAll("[data-page]").forEach(button=>button.addEventListener("click",()=>{
 const id=button.dataset.page; showPage(id);
 const service=button.dataset.service;
 if(service){const select=document.getElementById("service");if(select)select.value=service;}
}));
document.querySelectorAll(".filter").forEach(button=>button.addEventListener("click",()=>{
 const filter=button.dataset.filter;
 document.querySelectorAll(".filter").forEach(item=>item.classList.toggle("active",item===button));
 document.querySelectorAll(".work-card").forEach(card=>card.hidden=filter!=="all"&&card.dataset.kind!==filter);
}));
const form=document.getElementById("contactForm");
form.addEventListener("submit",event=>{
 event.preventDefault();if(!form.reportValidity())return;
 if(!/^\d{10,15}$/.test(ADMIN_WA)||ADMIN_WA==="6281234567890"){notify("Atur nomor WhatsApp admin di script.js terlebih dahulu.");return;}
 const data=new FormData(form);
 const message=["Halo OMIX DIGITAL, saya ingin konsultasi proyek.","",`Nama: ${data.get("name")}`,data.get("email")?`Email: ${data.get("email")}`:"",`Layanan: ${data.get("service")}`,`Kebutuhan: ${data.get("message")}`].filter(Boolean).join("\n");
 window.open(`https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(message)}`,"_blank","noopener,noreferrer");
});
document.getElementById("year").textContent=new Date().getFullYear();
