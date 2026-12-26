// Ganti nomor ini dengan nomor WhatsApp admin OMIX (format 62xxxxxxxxxx, tanpa + atau 0 di depan).
const ADMIN_WA = "6281234567890";

const pages = ["dashboard","projects","team","calendar","messages","analytics","settings","help"];
const pageNames = {dashboard:"Dashboard",projects:"Projects",team:"Team",calendar:"Calendar",messages:"Messages",analytics:"Analytics",settings:"Settings",help:"Help center"};
const navButtons = document.querySelectorAll("[data-page]");
const pageViews = document.querySelectorAll(".page-view");
const crumbCurrent = document.getElementById("crumbCurrent");
const toast = document.getElementById("toast");
let toastTimer;
function showToast(message){
  toast.textContent = message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>toast.classList.remove("show"),2400);
}
function showPage(name){
  if(!pages.includes(name)) return;
  pageViews.forEach(p=>p.classList.toggle("active",p.id===`page-${name}`));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  crumbCurrent.textContent = pageNames[name];
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
}
navButtons.forEach(button=>button.addEventListener("click",()=>showPage(button.dataset.page)));

document.getElementById("mobileMenu").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("notificationBtn").addEventListener("click",()=>showToast("You’re all caught up. No new notifications."));
document.querySelectorAll(".upgrade-button").forEach(b=>b.addEventListener("click",()=>showToast("Project workspace opened.")));

// Project filtering and search
const projectGrid = document.getElementById("projectGrid");
let activeFilter = "all";
function filterProjects(){
  const query = document.getElementById("projectSearch").value.toLowerCase().trim();
  let visible = 0;
  projectGrid.querySelectorAll(".project-card").forEach(card=>{
    const statusMatch = activeFilter==="all" || card.dataset.status===activeFilter;
    const textMatch = card.dataset.name.includes(query) || card.innerText.toLowerCase().includes(query);
    const show = statusMatch && textMatch;
    card.classList.toggle("hidden",!show); if(show) visible++;
  });
  document.getElementById("projectEmpty").classList.toggle("hidden",visible!==0);
}
document.getElementById("projectFilters").addEventListener("click",e=>{
  const button=e.target.closest("[data-filter]"); if(!button)return;
  activeFilter=button.dataset.filter;
  document.querySelectorAll(".filter-tab").forEach(b=>b.classList.toggle("active",b===button));
  filterProjects();
});
document.getElementById("projectSearch").addEventListener("input",filterProjects);
document.getElementById("globalSearch").addEventListener("keydown",e=>{
  if(e.key==="Enter"){
    const q=e.target.value.trim();
    showPage("projects"); document.getElementById("projectSearch").value=q; filterProjects();
  }
});

// Project storage
const PROJECT_STORAGE_KEY = "omixDigitalProjects";
const modal = document.getElementById("projectModal");

function makeProjectCard(project) {
  const card = document.createElement("article");

  card.className = "project-card";
  card.dataset.status = "progress";
  card.dataset.name = project.name.toLowerCase();

  card.innerHTML = `
    <div class="project-cover cover-lilac">
      <span></span>
      <div class="cover-art art-web">
        <div></div>
        <i></i>
        <b>new.</b>
      </div>
    </div>

    <div class="project-card-body">
      <div class="project-meta">
        <span class="status status-progress">In progress</span>
        <span class="project-menu">•••</span>
      </div>

      <h3></h3>
      <p>New studio project</p>

      <div class="project-progress">
        <div>
          <span>Progress</span>
          <b>0%</b>
        </div>
        <i><span style="width:0%"></span></i>
      </div>

      <div class="project-bottom">
        <span class="client-chip">Internal</span>
        <span>Just created</span>
      </div>
    </div>
  `;

  card.querySelector("h3").textContent = project.name;
  card.querySelector(".project-cover > span").textContent =
    (project.type || "PROJECT").toUpperCase();

  return card;
}

function updateProjectCounts() {
  const count = String(
    projectGrid.querySelectorAll(".project-card").length
  ).padStart(2, "0");

  document.getElementById("activeProjectCount").textContent = count;
  document.querySelector(".title-count").textContent = count;
}

// Load saved projects
function loadSavedProjects() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(PROJECT_STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(saved)) return;

    saved.forEach(project => {
      if (project && project.name) {
        projectGrid.prepend(makeProjectCard(project));
      }
    });
  } catch (error) {
    console.error("Failed to load projects:", error);
  }
}

loadSavedProjects();
updateProjectCounts();

// Open and close modal
document.getElementById("addProjectBtn").addEventListener("click", () => {
  modal.classList.remove("hidden");
});

document.getElementById("closeModal").addEventListener("click", () => {
  modal.classList.add("hidden");
});

modal.addEventListener("click", e => {
  if (e.target === modal) {
    modal.classList.add("hidden");
  }
});

// Save new project
document.getElementById("projectForm").addEventListener("submit", e => {
  e.preventDefault();

  const name = document.getElementById("newProjectName").value.trim();
  const type = document.getElementById("newProjectType").value;

  if (!name) return;

  const project = {
    name: name,
    type: type,
    createdAt: new Date().toISOString()
  };

  try {
    const saved = JSON.parse(
      localStorage.getItem(PROJECT_STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(saved)) {
      throw new Error("Invalid project data");
    }

    saved.unshift(project);

    localStorage.setItem(
      PROJECT_STORAGE_KEY,
      JSON.stringify(saved)
    );
  } catch (error) {
    showToast("Gagal menyimpan proyek di browser.");
    console.error(error);
    return;
  }

  projectGrid.prepend(makeProjectCard(project));

  document.getElementById("newProjectName").value = "";
  modal.classList.add("hidden");

  updateProjectCounts();

  activeFilter = "all";

  document.querySelectorAll(".filter-tab").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.filter === "all"
    );
  });

  document.getElementById("projectSearch").value = "";

  filterProjects();
  renderDashboardProjects();

  showToast("Proyek berhasil disimpan!");
});
  modal.classList.add("hidden"); document.getElementById("activeProjectCount").textContent=String(projectGrid.querySelectorAll(".project-card").length).padStart(2,"0");
  document.querySelector(".title-count").textContent=String(projectGrid.querySelectorAll(".project-card").length).padStart(2,"0");
  activeFilter="all";document.querySelectorAll(".filter-tab").forEach(b=>b.classList.toggle("active",b.dataset.filter==="all"));
  document.getElementById("projectSearch").value="";filterProjects();renderDashboardProjects();showToast("Project added to this demo workspace.");

renderDashboardProjects();

// Team actions
document.getElementById("inviteBtn").addEventListener("click",()=>showToast("Invite flow is a demo. Connect a backend to send real invitations."));
// Calendar with month navigation and event markers
let shownMonth=new Date(2026,11,1);
function renderCalendar(){
  const grid=document.getElementById("calendarGrid");grid.innerHTML="";
  ["SUN","MON","TUE","WED","THU","FRI","SAT"].forEach(day=>{const el=document.createElement("span");el.textContent=day;grid.append(el)});
  const year=shownMonth.getFullYear(),month=shownMonth.getMonth();
  document.getElementById("calendarMonth").textContent=shownMonth.toLocaleDateString("en-US",{month:"long",year:"numeric"});
  const offset=new Date(year,month,1).getDay(),days=new Date(year,month+1,0).getDate();
  for(let i=0;i<offset;i++){const blank=document.createElement("span");grid.append(blank)}
  for(let d=1;d<=days;d++){
    const b=document.createElement("button");b.textContent=d;
    if(year===2026&&month===11&&d===24)b.classList.add("today");
    if(year===2026&&month===11&&[26,28,30].includes(d))b.classList.add("has-event");
    b.addEventListener("click",()=>showToast(`Selected ${d} ${shownMonth.toLocaleDateString("en-US",{month:"long"})} ${year}`));grid.append(b);
  }
}
document.getElementById("prevMonth").addEventListener("click",()=>{shownMonth.setMonth(shownMonth.getMonth()-1);renderCalendar()});
document.getElementById("nextMonth").addEventListener("click",()=>{shownMonth.setMonth(shownMonth.getMonth()+1);renderCalendar()});
renderCalendar();
document.getElementById("addEventBtn").addEventListener("click",()=>showToast("Event form demo: connect a calendar database to save events."));

// Demo messaging
document.getElementById("chatForm").addEventListener("submit",e=>{
  e.preventDefault();const input=document.getElementById("chatInput");const message=input.value.trim();if(!message)return;
  const bubble=document.createElement("div");bubble.className="bubble bubble-me";bubble.textContent=message;
  document.getElementById("chatMessages").append(bubble);input.value="";document.getElementById("chatMessages").scrollTop=99999;
  showToast("Message added to this demo conversation.");
});
document.querySelectorAll(".conversation").forEach((b,i)=>b.addEventListener("click",()=>{
  document.querySelectorAll(".conversation").forEach(x=>x.classList.toggle("active",x===b));
  if(i!==0)showToast("This conversation is sample content. Backend needed for real chat.");
}));

// Other controls
document.getElementById("revenuePeriod").addEventListener("change",e=>showToast(`Chart range: ${e.target.value} (sample data)`));
document.getElementById("analyticsRange").addEventListener("change",e=>showToast(`Analytics range: ${e.target.value} (sample data)`));
document.getElementById("saveSettings").addEventListener("click",()=>showToast("Settings saved in this page preview only."));
document.querySelectorAll(".help-topic").forEach(b=>b.addEventListener("click",()=>showToast(b.dataset.answer)));
document.getElementById("helpSearch").addEventListener("input",e=>{
  const q=e.target.value.toLowerCase();
  document.querySelectorAll(".help-cards .panel").forEach(card=>card.classList.toggle("hidden",!card.innerText.toLowerCase().includes(q)));
});
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();document.getElementById("globalSearch").focus()}if(e.key==="Escape")modal.classList.add("hidden")});

// Contact shortcut: opens WhatsApp using the admin number configured at the top of this file.
document.getElementById("contactOmix").addEventListener("click",()=>{
  const message=encodeURIComponent("Halo OMIX DIGITAL, saya ingin bertanya tentang layanan website dan produk digital.");
  if(!ADMIN_WA || ADMIN_WA==="6281234567890"){
    showToast("Ganti ADMIN_WA di script.js dengan nomor WhatsApp admin sebelum digunakan.");
    return;
  }
  window.open(`https://wa.me/${ADMIN_WA}?text=${message}`,"_blank","noopener");
});


