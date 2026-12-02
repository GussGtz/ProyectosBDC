// ============================================
// PROYECTOS BDC — Interacciones del sitio (v4)
// ============================================

// Número de WhatsApp (el mismo de las imágenes de cotización): 998 321 8897
const BDC = {
  whatsappNumber: "529983218897",
  defaultMessage: "Hola Proyectos BDC, me gustaría cotizar la renta de un equipo."
};

document.addEventListener("DOMContentLoaded", () => {
  setYear();
  initMobileNav();
  initActiveLink();
  initReveal();
  initWhatsAppLinks();
  initContactForm();
  initHeroSlider();
  initLightbox();
  initPromoFilter();
});

function setYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
}

function initMobileNav() {
  const toggle = document.querySelector(".nav-toggle");
  const row = document.querySelector(".nav-row");
  if (!toggle || !row) return;
  const close = () => {
    row.classList.remove("open");
    toggle.classList.remove("active");
    toggle.setAttribute("aria-expanded", "false");
  };
  toggle.addEventListener("click", () => {
    const open = row.classList.toggle("open");
    toggle.classList.toggle("active", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
  row.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));
  window.addEventListener("resize", () => { if (window.innerWidth > 960) close(); });
}

function initActiveLink() {
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a").forEach((a) => {
    if (a.getAttribute("href") === current) a.classList.add("active");
  });
}

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((i) => i.classList.add("in-view"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0 });
  items.forEach((i) => observer.observe(i));
}

function buildWaLink(message) {
  const text = encodeURIComponent(message || BDC.defaultMessage);
  return `https://wa.me/${BDC.whatsappNumber}?text=${text}`;
}

function initWhatsAppLinks() {
  document.querySelectorAll("[data-wa-link]").forEach((el) => {
    el.setAttribute("href", buildWaLink(el.getAttribute("data-wa-message")));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });
}

function initHeroSlider() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const slides = Array.from(hero.querySelectorAll(".hero-slide"));
  if (slides.length < 2) return;
  const dots = Array.from(hero.querySelectorAll(".hero-dots button"));
  let current = 0;
  let timer = null;

  const show = (index) => {
    slides[current].classList.remove("active");
    dots[current] && dots[current].classList.remove("active");
    current = (index + slides.length) % slides.length;
    slides[current].classList.add("active");
    dots[current] && dots[current].classList.add("active");
    const img = slides[current].querySelector("img[loading=lazy]");
    if (img) img.loading = "eager";
  };
  const restart = () => {
    clearInterval(timer);
    timer = setInterval(() => show(current + 1), 7000);
  };

  const next = hero.querySelector(".hero-arrow.next");
  const prev = hero.querySelector(".hero-arrow.prev");
  next && next.addEventListener("click", () => { show(current + 1); restart(); });
  prev && prev.addEventListener("click", () => { show(current - 1); restart(); });
  dots.forEach((d, i) => d.addEventListener("click", () => { show(i); restart(); }));
  hero.addEventListener("mouseenter", () => clearInterval(timer));
  hero.addEventListener("mouseleave", restart);
  restart();
}

function initLightbox() {
  const links = Array.from(document.querySelectorAll(".gallery-grid a"));
  if (!links.length) return;

  const sources = links.map((a) => {
    const img = a.querySelector("img");
    return { src: img.src, alt: img.alt };
  });
  const total = sources.length;

  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `
    <button class="lightbox-close" aria-label="Cerrar"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/></svg></button>
    <button class="lightbox-arrow prev" aria-label="Foto anterior"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5"/></svg></button>
    <button class="lightbox-arrow next" aria-label="Foto siguiente"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/></svg></button>
    <div class="lightbox-book">
      <div class="lightbox-page lightbox-page-under"><img alt=""></div>
      <div class="lightbox-page lightbox-page-over"><img alt=""></div>
    </div>
    <div class="lightbox-counter"></div>
  `;
  document.body.appendChild(lightbox);

  const book = lightbox.querySelector(".lightbox-book");
  const pageUnder = lightbox.querySelector(".lightbox-page-under img");
  const pageOver = lightbox.querySelector(".lightbox-page-over");
  const pageOverImg = pageOver.querySelector("img");
  const counter = lightbox.querySelector(".lightbox-counter");
  const closeBtn = lightbox.querySelector(".lightbox-close");
  const prevBtn = lightbox.querySelector(".lightbox-arrow.prev");
  const nextBtn = lightbox.querySelector(".lightbox-arrow.next");

  let current = 0;
  let animating = false;

  const setOver = (index) => {
    pageOverImg.src = sources[index].src;
    pageOverImg.alt = sources[index].alt;
  };
  const setUnder = (index) => {
    pageUnder.src = sources[index].src;
    pageUnder.alt = sources[index].alt;
  };
  const updateCounter = () => {
    counter.textContent = `${current + 1} / ${total}`;
  };

  const resetPage = () => {
    pageOver.style.transition = "none";
    pageOver.classList.remove("turning-next", "turning-prev");
    pageOver.style.transform = "rotateY(0deg)";
    pageOver.style.transformOrigin = "left center";
    pageOver.style.removeProperty("--shadow-opacity");
    void pageOver.offsetWidth; // forzar reflow antes de reactivar la transición
    pageOver.style.transition = "";
  };

  const open = (index) => {
    current = index;
    setOver(current);
    setUnder((current + 1) % total);
    resetPage();
    updateCounter();
    lightbox.classList.add("active");
    document.body.style.overflow = "hidden";
  };
  const close = () => {
    lightbox.classList.remove("active");
    document.body.style.overflow = "";
  };

  const turn = (direction) => {
    if (animating || total < 2) return;
    animating = true;
    const targetIndex = (current + direction + total) % total;
    setUnder(targetIndex);
    pageOver.style.transformOrigin = direction === 1 ? "left center" : "right center";
    void pageOver.offsetWidth;
    pageOver.classList.add(direction === 1 ? "turning-next" : "turning-prev");
    pageOver.style.transform = direction === 1 ? "rotateY(-180deg)" : "rotateY(180deg)";

    const onEnd = () => {
      pageOver.removeEventListener("transitionend", onEnd);
      current = targetIndex;
      setOver(current);
      setUnder((current + 1) % total);
      resetPage();
      updateCounter();
      animating = false;
    };
    pageOver.addEventListener("transitionend", onEnd);
  };
  const next = () => turn(1);
  const prev = () => turn(-1);

  links.forEach((a, i) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      open(i);
    });
  });

  closeBtn.addEventListener("click", close);
  nextBtn.addEventListener("click", next);
  prevBtn.addEventListener("click", prev);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  // Arrastrar la hoja para pasar de página, como un libro real
  let startX = 0;
  let dragging = false;
  let dragDir = 0;

  const dragStart = (x) => {
    if (animating) return;
    dragging = true;
    dragDir = 0;
    startX = x;
    book.classList.add("grabbing");
    pageOver.style.transition = "none";
  };
  const dragMove = (x) => {
    if (!dragging) return;
    const delta = x - startX;
    const dir = delta < 0 ? 1 : -1;
    if (dragDir !== dir) {
      dragDir = dir;
      setUnder((current + dragDir + total) % total);
      pageOver.style.transformOrigin = dragDir === 1 ? "left center" : "right center";
    }
    const width = book.offsetWidth || 1;
    const progress = Math.min(Math.abs(delta) / width, 1);
    const angle = dragDir === 1 ? -progress * 180 : progress * 180;
    pageOver.style.transform = `rotateY(${angle}deg)`;
    pageOver.style.setProperty("--shadow-opacity", String(Math.min(progress * 1.6, 1)));
  };
  const dragEnd = () => {
    if (!dragging) return;
    dragging = false;
    book.classList.remove("grabbing");
    const m = /rotateY\((-?[0-9.]+)deg\)/.exec(pageOver.style.transform || "");
    const angle = m ? parseFloat(m[1]) : 0;
    pageOver.style.transition = "";
    if (Math.abs(angle) > 60 && dragDir !== 0) {
      animating = true;
      const finishDir = dragDir;
      pageOver.classList.add(finishDir === 1 ? "turning-next" : "turning-prev");
      pageOver.style.transform = finishDir === 1 ? "rotateY(-180deg)" : "rotateY(180deg)";
      const onEnd = () => {
        pageOver.removeEventListener("transitionend", onEnd);
        current = (current + finishDir + total) % total;
        setOver(current);
        setUnder((current + 1) % total);
        resetPage();
        updateCounter();
        animating = false;
      };
      pageOver.addEventListener("transitionend", onEnd);
    } else {
      pageOver.style.transform = "rotateY(0deg)";
      pageOver.style.setProperty("--shadow-opacity", "0");
      const onEnd = () => {
        pageOver.removeEventListener("transitionend", onEnd);
        resetPage();
      };
      pageOver.addEventListener("transitionend", onEnd);
    }
    dragDir = 0;
  };

  book.addEventListener("mousedown", (e) => { e.preventDefault(); dragStart(e.clientX); });
  window.addEventListener("mousemove", (e) => dragMove(e.clientX));
  window.addEventListener("mouseup", dragEnd);
  book.addEventListener("touchstart", (e) => dragStart(e.touches[0].clientX), { passive: true });
  book.addEventListener("touchmove", (e) => dragMove(e.touches[0].clientX), { passive: true });
  book.addEventListener("touchend", dragEnd);

  // Scroll del mouse/trackpad para pasar de página
  let wheelLock = false;
  lightbox.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (wheelLock || animating) return;
    if (e.deltaY > 15) { next(); wheelLock = true; }
    else if (e.deltaY < -15) { prev(); wheelLock = true; }
    if (wheelLock) setTimeout(() => { wheelLock = false; }, 500);
  }, { passive: false });
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const nombre = data.get("nombre") || "";
    const telefono = data.get("telefono") || "";
    const servicio = data.get("servicio") || "";
    const ubicacion = data.get("ubicacion") || "";
    const tiempo = data.get("tiempo") || "";
    const mensaje = data.get("mensaje") || "";

    const texto =
      `Hola Proyectos BDC, soy ${nombre}.\n` +
      `Teléfono: ${telefono}\n` +
      `Equipo o servicio: ${servicio}\n` +
      `Ubicación: ${ubicacion}\n` +
      `Modalidad: ${tiempo}\n` +
      `Detalles: ${mensaje}`;

    window.open(buildWaLink(texto), "_blank", "noopener");
  });
}

function initPromoFilter() {
  const buttons = document.querySelectorAll("[data-promo-filter]");
  const items = document.querySelectorAll(".promo-grid a[data-category]");
  if (!buttons.length || !items.length) return;
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.getAttribute("data-promo-filter");
      items.forEach((it) => {
        it.classList.toggle("is-hidden", f !== "all" && it.getAttribute("data-category") !== f);
      });
    });
  });
}
