// @ts-nocheck
"use strict";

const KEY = "omixDigitalProjects_v2";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

let projects = [];
let selectedId = null;
let filter = "all";
let toastTimer;

function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
}

function escapeHTML(v) {
    return String(v ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#39;"
    }[c]));
}

function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify(projects));
        return true;
    } catch (e) {
        toast("Tidak dapat menyimpan data browser.");
        return false;
    }
}

function load() {
    try {
        const x = JSON.parse(localStorage.getItem(KEY) || "[]");
        projects = Array.isArray(x)
            ? x.filter(p => p && p.id && p.name)
            : [];
    } catch (e) {
        projects = [];
    }
}

// NAVIGASI
function page(name) {
    $$(".page").forEach(p => {
        p.classList.toggle("active", p.id === name);
    });

    $$("[data-page]").forEach(b => {
        b.classList.toggle("active", b.dataset.page === name);
    });

    $("#crumb").textContent =
        name[0].toUpperCase() + name.slice(1);

    $("#sidebar").classList.remove("open");
}

$$("[data-page]").forEach(b => {
    b.addEventListener("click", () => page(b.dataset.page));
});

$("#menu").onclick = () =>
    $("#sidebar").classList.toggle("open");

// FORM PROYEK
function openForm() {
    $("#createShade").classList.remove("hidden");
    $("#projectName").focus();
}

function closeForm() {
    $("#createShade").classList.add("hidden");
}

$("#addDash").onclick = openForm;
$("#addProject").onclick = openForm;
$("#closeCreate").onclick = closeForm;

$("#createShade").addEventListener("click", e => {
    if (e.target === $("#createShade")) closeForm();
});

// KARTU PROYEK
function card(p) {
    return `
    <article class="project" data-id="${escapeHTML(p.id)}" tabindex="0">
        <div class="cover">✦</div>
        <div class="project-body">
            <span class="pill ${p.status === "done" ? "done" : ""}">
                ${p.status === "done" ? "Selesai" : "Berjalan"}
            </span>
            <h3>${escapeHTML(p.name)}</h3>
            <p>${escapeHTML(p.description || "Belum ada deskripsi.")}</p>
            <small>${escapeHTML(p.type)} · Lihat detail →</small>
        </div>
    </article>`;
}

function render() {
    const q = ($("#search").value || "").toLowerCase().trim();

    const shown = projects.filter(p =>
        (filter === "all" || p.status === filter) &&
        `${p.name} ${p.type} ${p.description}`.toLowerCase().includes(q)
    );

    $("#projectCards").innerHTML = shown.map(card).join("");
    $("#dashCards").innerHTML = projects.slice(0, 3).map(card).join("");

    $("#noResults").classList.toggle("hidden", shown.length > 0);
    $("#dashEmpty").classList.toggle("hidden", projects.length > 0);

    $("#total").textContent = projects.length;
    $("#progress").textContent =
        projects.filter(p => p.status !== "done").length;
    $("#done").textContent =
        projects.filter(p => p.status === "done").length;
    $("#navCount").textContent = projects.length;

    $$(".project").forEach(el => {
        el.onclick = () => detail(el.dataset.id);
        el.onkeydown = e => {
            if (e.key === "Enter") detail(el.dataset.id);
        };
    });
}

// SIMPAN PROYEK
$("#projectForm").onsubmit = e => {
    e.preventDefault();

    const name = $("#projectName").value.trim();
    if (!name) return;

    const p = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2),
        name,
        type: $("#projectType").value,
        description: $("#projectDescription").value.trim(),
        status: "progress",
        createdAt: new Date().toISOString()
    };

    projects.unshift(p);

    if (!save()) {
        projects.shift();
        return;
    }

    $("#projectForm").reset();
    closeForm();

    $("#search").value = "";
    filter = "all";
    $("#filter").value = "all";

    render();
    page("projects");
    toast("Proyek berhasil disimpan.");
};

// DETAIL PROYEK
function detail(id) {
    const p = projects.find(x => x.id === id);
    if (!p) return;

    selectedId = id;

    $("#detailName").textContent = p.name;
    $("#detailType").textContent =
        p.type + " · " + (p.status === "done" ? "Selesai" : "Sedang berjalan");

    $("#detailDescription").textContent =
        p.description || "Belum ada deskripsi proyek.";

    $("#preview").innerHTML = `
        <small>PRATINJAU HASIL</small>
        <h3>${escapeHTML(p.name)}</h3>
        <p>${escapeHTML(p.description || "Ini adalah pratinjau konsep proyekmu.")}</p>
        <b>OMIX DIGITAL</b>
    `;

    $("#toggleDone").textContent =
        p.status === "done" ? "Tandai berjalan" : "Tandai selesai";

    $("#detailShade").classList.remove("hidden");
}

function closeDetail() {
    $("#detailShade").classList.add("hidden");
    selectedId = null;
}

$("#closeDetail").onclick = closeDetail;

$("#detailShade").addEventListener("click", e => {
    if (e.target === $("#detailShade")) closeDetail();
});

$("#toggleDone").onclick = () => {
    const p = projects.find(x => x.id === selectedId);
    if (!p) return;

    p.status = p.status === "done" ? "progress" : "done";

    save();
    render();
    detail(p.id);
    toast("Status proyek diperbarui.");
};

// FILE HTML HASIL PROYEK
function projectHTML(p) {
    return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHTML(p.name)}</title>
<style>
body {
    font-family: Arial;
    background: #f5f3ff;
    color: #25253c;
    margin: 0;
    padding: 8vh 7vw;
}
.box {
    max-width: 760px;
    margin: auto;
    background: white;
    border-radius: 22px;
    padding: 42px;
    box-shadow: 0 15px 40px #2221;
}
small {
    color: #7867e6;
    letter-spacing: 2px;
    font-weight: bold;
}
h1 { font-size: clamp(32px,7vw,58px); }
p { line-height: 1.8; color: #777; }
footer { margin-top: 30px; color: #999; font-size: 12px; }
</style>
</head>
<body>
<main class="box">
<small>OMIX DIGITAL · ${escapeHTML(p.type).toUpperCase()}</small>
<h1>${escapeHTML(p.name)}</h1>
<p>${escapeHTML(p.description || "Deskripsi belum ditambahkan.")}</p>
<footer>Dibuat melalui OMIX DIGITAL Workspace</footer>
</main>
</body>
</html>`;
}

function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
}

$("#download").onclick = () => {
    const p = projects.find(x => x.id === selectedId);
    if (!p) return;
    const filename = (p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "proyek-omix") + ".html";
    downloadFile(filename, projectHTML(p), "text/html;charset=utf-8");
    toast("Ringkasan HTML sedang diunduh.");
};

// PENCARIAN DAN FILTER
$("#search").oninput = render;

$("#filter").onchange = e => {
    filter = e.target.value;
    render();
};

$("#globalSearch").onkeydown = e => {
    if (e.key === "Enter") {
        $("#search").value = e.target.value;
        page("projects");
        render();
    }
};

// HAPUS PROYEK
$("#clear").onclick = () => {
    if (!projects.length) {
        toast("Belum ada proyek.");
        return;
    }

    if (confirm("Hapus semua proyek di browser ini?")) {
        projects = [];
        save();
        render();
        toast("Semua proyek dihapus.");
    }
};

// TOMBOL ESCAPE
document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
        closeForm();
        closeDetail();
    }
});

// AI WEBSITE BUILDER
// Untuk AI sungguhan, isi URL endpoint backend (mis. Supabase Edge Function).
// Jangan pernah menaruh API key model AI di file JavaScript publik.
const AI_ENDPOINT = "";
let generatedSite = null;

function makeStarterSite(prompt, style, accent) {
    const title = (prompt.match(/(?:bernama|nama)\s+([^.,\n]+)/i) || [])[1] || "Website Impianmu";
    const safeTitle = escapeHTML(title.trim().slice(0, 60));
    const safePrompt = escapeHTML(prompt.trim());
    const bg = style === "elegant" ? "#171522" : style === "bright" ? "#fff8ed" : "#f7f7fc";
    const fg = style === "elegant" ? "#fff" : "#24243a";
    const html = `<!doctype html>\n<html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle}</title><link rel="stylesheet" href="style.css"></head><body><header class="top"><b>${safeTitle}</b><a href="#kontak">Kontak</a></header><main class="hero"><span class="tag">DIBUAT DENGAN OMIX DIGITAL</span><h1>${safeTitle}</h1><p>${safePrompt}</p><a class="cta" href="#kontak">Mulai sekarang</a></main><section class="content"><h2>Selamat datang</h2><p>Website ini adalah titik awal. Sesuaikan teks, gambar, dan bagian halaman sesuai kebutuhan bisnismu.</p><div class="tiles"><article><b>Kenali layanan</b><p>Jelaskan produk atau layanan utama.</p></article><article><b>Keunggulan</b><p>Tampilkan alasan pelanggan memilihmu.</p></article><article><b>Hubungi kami</b><p>Arahkan pengunjung ke langkah berikutnya.</p></article></div></section><footer id="kontak">© <span id="year"></span> ${safeTitle}. Dibuat dengan OMIX.</footer><script src="script.js"></script></body></html>`;
    const css = `:root{--accent:${accent};--bg:${bg};--fg:${fg}}*{box-sizing:border-box}body{margin:0;font-family:Inter,Arial,sans-serif;background:var(--bg);color:var(--fg)}.top{display:flex;justify-content:space-between;padding:22px 7%;border-bottom:1px solid #8882}.top a{color:var(--accent);text-decoration:none}.hero{padding:12vh 8% 10vh;max-width:1000px;margin:auto}.tag{color:var(--accent);font-size:12px;font-weight:800;letter-spacing:2px}.hero h1{font-size:clamp(42px,8vw,78px);line-height:1.02;margin:18px 0}.hero p,.content p{line-height:1.8;max-width:680px;opacity:.75}.cta{display:inline-block;background:var(--accent);color:white;padding:14px 20px;border-radius:10px;text-decoration:none;margin-top:18px}.content{padding:55px 8%;background:#8881}.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:25px}.tiles article{padding:22px;border:1px solid #8883;border-radius:15px}footer{text-align:center;padding:30px;opacity:.65}@media(max-width:650px){.tiles{grid-template-columns:1fr}.hero{padding-top:9vh}}`;
    const script = `document.getElementById('year').textContent = new Date().getFullYear();`;
    return {html, css, js:script, title:safeTitle};
}

function renderGeneratedSite(site) {
    const frame = $("#siteFrame");
    const src = site.html.replace('<link rel="stylesheet" href="style.css">', `<style>${site.css}</style>`).replace('<script src="script.js"></script>', `<script>${site.js.replace(/<\/script/gi, '<\\/script')}</script>`);
    frame.srcdoc = src;
    $("#previewState").textContent = "Pratinjau siap";
}

$("#generateSite").onclick = async () => {
    const prompt = $("#sitePrompt").value.trim();
    if (!prompt) { toast("Tulis dulu konsep website yang kamu inginkan."); $("#sitePrompt").focus(); return; }
    const style = $("#siteStyle").value;
    const accent = $("#siteColor").value;
    const button = $("#generateSite");
    button.disabled = true; button.textContent = "Sedang membuat...";
    try {
        if (AI_ENDPOINT) {
            const response = await fetch(AI_ENDPOINT, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,style,accent})});
            if (!response.ok) throw new Error("Server AI tidak merespons dengan benar.");
            const data = await response.json();
            if (!data.html || !data.css || !data.js) throw new Error("Respons AI harus berisi html, css, dan js.");
            generatedSite = {html:data.html,css:data.css,js:data.js,title:data.title || "website-omix"};
            $("#builderStatus").textContent = "Website dibuat oleh layanan AI yang terhubung.";
        } else {
            generatedSite = makeStarterSite(prompt, style, accent);
            $("#builderStatus").textContent = "Ini prototipe template lokal, bukan hasil AI generatif. Hubungkan backend aman untuk mengaktifkan AI sungguhan.";
        }
        renderGeneratedSite(generatedSite);
        toast("Pratinjau website berhasil dibuat.");
    } catch (error) {
        $("#builderStatus").textContent = error.message;
        toast(error.message || "Gagal membuat website.");
    } finally {
        button.disabled = false; button.textContent = "✧ Buat pratinjau website";
    }
};

function downloadGeneratedPart(part) {
    if (!generatedSite) { toast("Buat pratinjau website terlebih dahulu."); return; }
    const base = (generatedSite.title || "website-omix").toLowerCase().replace(/[^a-z0-9]+/g,"-") || "website-omix";
    const map = {html:["index.html",generatedSite.html,"text/html;charset=utf-8"],css:["style.css",generatedSite.css,"text/css;charset=utf-8"],js:["script.js",generatedSite.js,"text/javascript;charset=utf-8"]};
    const [name, content, type] = map[part];
    downloadFile(name, content, type);
}
$("#downloadHtml").onclick = () => downloadGeneratedPart("html");
$("#downloadCss").onclick = () => downloadGeneratedPart("css");
$("#downloadJs").onclick = () => downloadGeneratedPart("js");
$("#downloadAll").onclick = () => {
    if (!generatedSite) { toast("Buat pratinjau website terlebih dahulu."); return; }
    ["html","css","js"].forEach((part, i) => setTimeout(() => downloadGeneratedPart(part), i * 350));
    toast("Tiga file mulai diunduh satu per satu.");
};

// MULAI APLIKASI
load();
render();
page("dashboard");
