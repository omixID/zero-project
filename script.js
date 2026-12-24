// OMIX DIGITAL — interaksi website
// Ganti angka di bawah dengan nomor WhatsApp admin: kode negara 62, tanpa + atau 0 di depan.
const ADMIN_WA = "6281234567890";

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const navLinks = document.querySelectorAll(".nav-link");
const toast = document.getElementById("toast");

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "×" : "☰";
  });
  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "☰";
    });
  });
}

const sections = [...document.querySelectorAll("main section[id]")];
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach(section => observer.observe(section));
}

document.querySelectorAll(".filter-btn").forEach(button => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach(item => item.classList.toggle("active", item === button));
    document.querySelectorAll(".portfolio-card").forEach(card => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

document.querySelectorAll(".service-link").forEach(link => {
  link.addEventListener("click", () => {
    const service = link.dataset.service;
    const select = document.getElementById("service");
    if (select) select.value = service;
  });
});

const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    if (!/^\d{10,15}$/.test(ADMIN_WA) || ADMIN_WA === "6281234567890") {
      showToast("Nomor WhatsApp admin belum diatur di script.js.");
      return;
    }

    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const service = String(data.get("service") || "").trim();
    const message = String(data.get("message") || "").trim();

    const text = [
      "Halo OMIX DIGITAL! Saya ingin konsultasi proyek.",
      "",
      `Nama: ${name}`,
      email ? `Email: ${email}` : "",
      `Layanan: ${service}`,
      `Kebutuhan: ${message}`
    ].filter(Boolean).join("\n");

    const whatsappURL = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(text)}`;
    window.open(whatsappURL, "_blank", "noopener,noreferrer");
  });
}

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
