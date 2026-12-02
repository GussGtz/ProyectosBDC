// ============================================
// PROYECTOS BDC — Generador de cotizaciones
// Formato basado en la cotización F-001507 (A3)
// ============================================
(function () {
  "use strict";

  const MAX_ITEMS = 10;
  const FOLIO_KEY = "bdc_folio_ultimo";
  const DRAFT_KEY = "bdc_cotizacion_borrador";
  const FIRST_FOLIO = 1508; // la última cotización de referencia es F-001507

  const DEFAULT_CONDITIONS = [
    "Pago anticipado de contado.",
    "Vigencia de esta cotización: {vigencia} días, dependiendo de las condiciones económicas del país o del tipo de cambio.",
    "La renta no incluye el diésel, solo para pruebas de arranque."
  ].join("\n");
  const DEFAULT_REQUIREMENTS = [
    "INE del representante legal",
    "INE del encargado del equipo",
    "Comprobante de domicilio",
    "Constancia de situación fiscal",
    "Ficha de pago al 100%"
  ].join("\n");
  const DEFAULT_CLOSING = "Sin más por el momento, nos ponemos a su disposición para cualquier consulta o información adicional.";

  const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const money = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: 2 });

  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const num = (v) => { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, "")); return isFinite(n) ? n : 0; };

  // ---------- Estado ----------
  const form = $("#quote-form");
  if (!form) return;
  const itemsWrap = $("#items");
  const tpl = $("#item-template");
  const doc = $("#q-doc");
  const scaleBox = $("#preview-scale");
  const status = $("#q-status");
  let titleDirty = false;
  let introDirty = false;

  function nextFolio() {
    const last = parseInt(localStorage.getItem(FOLIO_KEY) || "0", 10);
    return Math.max(FIRST_FOLIO, last + 1);
  }
  const folioText = (n) => "F-" + String(n).padStart(6, "0");

  function todayISO() {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  function longDate(iso, city) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return `${city} ${DAYS[dt.getDay()]}, ${d} de ${MONTHS[m - 1]} del ${y}`;
  }

  // ---------- Conceptos ----------
  function addItem(data = {}) {
    if (itemsWrap.children.length >= MAX_ITEMS) return;
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.querySelector('[name="concepto"]').value = data.concepto || "";
    node.querySelector('[name="piezas"]').value = data.piezas || 1;
    node.querySelector('[name="periodo"]').value = data.periodo || "";
    node.querySelector('[name="precio"]').value = data.precio || "";
    node.querySelector(".item-remove").addEventListener("click", () => {
      if (itemsWrap.children.length > 1) node.remove();
      else node.querySelectorAll("input").forEach((i) => (i.value = i.name === "piezas" ? 1 : ""));
      update();
    });
    itemsWrap.appendChild(node);
    renumber();
  }
  function renumber() {
    [...itemsWrap.children].forEach((n, i) => (n.querySelector(".item-n").textContent = "Concepto " + (i + 1)));
    $("#add-item").disabled = itemsWrap.children.length >= MAX_ITEMS;
  }
  function readItems() {
    return [...itemsWrap.children].map((n) => {
      const piezas = Math.max(1, Math.round(num(n.querySelector('[name="piezas"]').value) || 1));
      const precio = num(n.querySelector('[name="precio"]').value);
      return {
        el: n,
        concepto: n.querySelector('[name="concepto"]').value.trim(),
        piezas,
        periodo: n.querySelector('[name="periodo"]').value.trim(),
        precio,
        total: piezas * precio
      };
    });
  }
  function qtyLabel(it) {
    if (it.periodo) return it.piezas > 1 ? `${it.piezas} × ${it.periodo}` : it.periodo;
    return it.piezas === 1 ? "1 pza" : `${it.piezas} pzas`;
  }

  // ---------- Textos automáticos ----------
  const CATEGORIES = [
    [/planta|generador|torre|tablero|transformador/i, "GENERADORES"],
    [/plataforma|manipulador|montacargas/i, "PLATAFORMAS DE ELEVACIÓN"],
    [/grúa|grua|remolque|flete/i, "GRÚAS Y FLETE"],
    [/excavadora|volquete|retro|maquinaria/i, "MAQUINARIA PESADA"],
    [/mantenimiento/i, "MANTENIMIENTO A PLANTAS"]
  ];
  function autoTitle(tipo, first) {
    let cat = "EQUIPO";
    for (const [re, name] of CATEGORIES) if (re.test(first || "")) { cat = name; break; }
    if (tipo === "Mantenimiento") return cat === "MANTENIMIENTO A PLANTAS" ? "SERVICIO DE MANTENIMIENTO" : "SERVICIO DE MANTENIMIENTO";
    return `${tipo.toUpperCase()} DE ${cat}`;
  }
  function autoIntro(tipo, items) {
    const names = items.map((i) => i.concepto).filter(Boolean)
      .map((c) => c.replace(/^(renta|venta|servicio)\s+de\s+/i, "").replace(/^\w/, (x) => x.toLowerCase()));
    const what = names.length === 0 ? "equipo"
      : names.length === 1 ? names[0]
      : names.length === 2 ? names[0] + " y " + names[1]
      : (tipo === "Mantenimiento" ? "los equipos" : "el equipo y los servicios") + " que se detallan a continuación";
    const verb = tipo === "Venta" ? "venta" : tipo === "Mantenimiento" ? "prestación del servicio de mantenimiento" : "renta";
    const art = verb === "renta" || verb === "venta" ? `a la ${verb}` : `a la ${verb}`;
    if (names.length > 2) return `Por medio de la presente ponemos a su consideración la propuesta económica de cotización vinculada ${art} del equipo y los servicios que se detallan a continuación.`;
    return `Por medio de la presente ponemos a su consideración la propuesta económica de cotización vinculada ${art} de ${what}.`;
  }

  // ---------- Render del documento ----------
  function lines(text) {
    return text.split("\n").map((s) => s.trim()).filter(Boolean);
  }

  function collect() {
    const f = new FormData(form);
    const items = readItems();
    const tipo = f.get("tipo") || "Renta";
    const iva = $("#iva").checked;
    const subtotal = items.reduce((a, i) => a + i.total, 0);
    const ivaAmt = iva ? Math.round(subtotal * 0.16 * 100) / 100 : 0;
    const vigencia = Math.max(1, parseInt(f.get("vigencia") || "10", 10));
    return {
      folio: (f.get("folio") || "").trim(),
      fecha: f.get("fecha"),
      ciudad: (f.get("ciudad") || "").trim(),
      tipo,
      empresa: (f.get("empresa") || "").trim(),
      telefono: (f.get("telefono") || "").trim(),
      correo: (f.get("correo") || "").trim(),
      ubicacion: (f.get("ubicacion") || "").trim(),
      titulo: (f.get("titulo") || "").trim(),
      intro: (f.get("intro") || "").trim(),
      condiciones: lines((f.get("condiciones") || "").replace(/\{vigencia\}/g, vigencia)),
      requisitos: lines(f.get("requisitos") || ""),
      cierre: (f.get("cierre") || "").trim(),
      vigencia, items, iva, subtotal, ivaAmt, total: subtotal + ivaAmt
    };
  }

  function renderDoc(q) {
    const rows = q.items.filter((i) => i.concepto || i.precio).map((it, idx) => `
      <div class="q-tr">
        <div class="c-num">${idx + 1}</div>
        <div class="c-concept">${esc(it.concepto || "Concepto")}</div>
        <div>${esc(qtyLabel(it))}</div>
        <div>${it.precio ? money.format(it.precio) : "Por definir"}</div>
        <div>${it.precio ? money.format(it.total) : "Por definir"}</div>
      </div>`).join("");

    doc.innerHTML = `
      <div class="q-gold-top"></div><div class="q-dark-top"></div><div class="q-side-shade"></div>
      <div class="q-side"></div>
      <div class="q-folio">${esc(q.folio)}</div>
      <img class="q-logo" src="assets/img/cotizacion/logo-lateral.png" alt="Proyectos BDC">
      <img class="q-tabs-img" src="assets/img/cotizacion/pestanas.png" alt="Venta, renta y mantenimiento">
      <img class="q-tel-img" src="assets/img/cotizacion/tel.png" alt="Teléfono 9983218897">
      <img class="q-mail-img" src="assets/img/cotizacion/correo.png" alt="Correo proyectoss.bdc@gmail.com">

      <div class="q-title q-serif">COTIZACIÓN</div>
      <div class="q-title-line"></div>
      <div class="q-date q-serif">${esc(longDate(q.fecha, q.ciudad))}</div>

      <div class="q-pill lbl r1" style="left:202px;width:126px;">EMPRESA:</div>
      <div class="q-pill r1" style="left:337px;width:480px;">${esc(q.empresa)}</div>
      <div class="q-pill lbl r2" style="left:206px;width:122px;">TELÉFONO</div>
      <div class="q-pill r2" style="left:337px;width:113px;">${esc(q.telefono)}</div>
      <div class="q-pill lbl r2" style="left:459px;width:104px;">CORREO:</div>
      <div class="q-pill r2" style="left:568px;width:249px;">${esc(q.correo)}</div>
      <div class="q-pill lbl r3" style="left:206px;width:122px;">UBICACIÓN:</div>
      <div class="q-pill r3" style="left:337px;width:480px;">${esc(q.ubicacion)}</div>

      <div class="q-flow" id="q-flow">
        <p class="q-intro">${esc(q.intro)}</p>
        <div class="q-gline"></div>
        <div class="q-band">${esc(q.titulo)}</div>
        <div class="q-gline"></div>
        <div class="q-thead"><div>#</div><div>Concepto</div><div>Cant.</div><div>Precio<br>Unitario</div><div>Total MXN</div></div>
        <div class="q-rows">${rows}</div>
        <div class="q-gline"></div>
        <div class="q-totals">
          <div class="t"><span>Subtotal</span><span>${money.format(q.subtotal)}</span></div>
          <div class="t"><span>${q.iva ? "IVA(16%)" : "IVA"}</span><span>${q.iva ? money.format(q.ivaAmt) : "No incluido"}</span></div>
          <div class="t grand"><span>TOTAL</span><span>${money.format(q.total)}</span></div>
          <div class="t empty"></div>
        </div>
        <div class="q-spacer"></div>
        ${q.condiciones.length ? `<div class="q-cond"><h4>CONDICIONES <span>COMERCIALES:</span></h4><ul>${q.condiciones.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>` : ""}
        ${q.requisitos.length ? `<div class="q-req"><h4>REQUISITOS <span>(COPIAS):</span></h4><ul>${q.requisitos.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></div>` : ""}
        ${q.cierre ? `<p class="q-close">${esc(q.cierre)}</p>` : ""}
      </div>

      <img class="q-brands" src="assets/img/cotizacion/marcas.png" alt="Marcas con las que trabajamos">
      <svg class="q-diag" viewBox="0 0 842 1191" aria-hidden="true"><polygon points="661,1056 842,1056 842,1137 707,1137" fill="#1c201f"/></svg>
      <div class="q-gold-bottom"></div><div class="q-gray-bottom"></div>`;

    // Píldoras: reducir la letra para que el dato quepa completo
    doc.querySelectorAll(".q-pill:not(.lbl)").forEach((el) => {
      let fs = 16;
      while (fs > 11 && el.scrollWidth > el.clientWidth + 1) { fs -= 0.5; el.style.fontSize = fs + "px"; }
    });

    // Compactar si el contenido no cabe en la hoja
    doc.classList.remove("dense", "denser");
    const flow = $("#q-flow", doc);
    if (flow.scrollHeight > flow.clientHeight + 1) doc.classList.add("dense");
    if (flow.scrollHeight > flow.clientHeight + 1) doc.classList.add("denser");
    return flow.scrollHeight <= flow.clientHeight + 1;
  }

  // ---------- Actualización ----------
  function update() {
    const items = readItems();
    const tipo = new FormData(form).get("tipo") || "Renta";
    const first = (items.find((i) => i.concepto) || {}).concepto || "";
    if (!titleDirty) form.titulo.value = autoTitle(tipo, first);
    if (!introDirty) form.intro.value = autoIntro(tipo, items);

    items.forEach((it) => {
      it.el.querySelector(".item-total strong").textContent = it.precio ? money.format(it.total) : "Por definir";
    });

    const q = collect();
    $("#sum-sub").textContent = money.format(q.subtotal);
    $("#sum-iva").textContent = q.iva ? money.format(q.ivaAmt) : "No incluido";
    $("#sum-total").textContent = money.format(q.total);

    const fits = renderDoc(q);
    setStatus(fits ? "" : "El contenido es muy largo para una hoja. Reduce conceptos, condiciones o requisitos.", fits ? "" : "err");
    fitPreview();
    saveDraft();
  }

  function setStatus(msg, kind) {
    status.textContent = msg;
    status.className = "q-status" + (kind ? " " + kind : "");
  }

  function fitPreview() {
    const w = scaleBox.parentElement.clientWidth - 32;
    const s = Math.min(1, w / 842);
    doc.style.transform = `scale(${s})`;
    scaleBox.style.width = 842 * s + "px";
    scaleBox.style.height = 1191 * s + "px";
  }

  // ---------- Borrador ----------
  function saveDraft() {
    const f = new FormData(form);
    const data = Object.fromEntries([...f.entries()].filter(([k]) => !["concepto", "piezas", "periodo", "precio"].includes(k)));
    data.iva = $("#iva").checked;
    data.items = readItems().map(({ concepto, piezas, periodo, precio }) => ({ concepto, piezas, periodo, precio: precio || "" }));
    data.titleDirty = titleDirty;
    data.introDirty = introDirty;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch (e) { /* sin almacenamiento */ }
  }
  function loadDraft() {
    try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (e) { return null; }
  }

  function resetForm(keepClient) {
    const client = keepClient ? { empresa: form.empresa.value, telefono: form.telefono.value, correo: form.correo.value, ubicacion: form.ubicacion.value } : {};
    form.reset();
    form.folio.value = folioText(nextFolio());
    form.fecha.value = todayISO();
    form.ciudad.value = "Cancún, Q. Roo";
    form.vigencia.value = 10;
    form.condiciones.value = DEFAULT_CONDITIONS;
    form.requisitos.value = DEFAULT_REQUIREMENTS;
    form.cierre.value = DEFAULT_CLOSING;
    $("#iva").checked = true;
    Object.assign(form, {});
    Object.entries(client).forEach(([k, v]) => (form[k].value = v));
    titleDirty = false;
    introDirty = false;
    itemsWrap.innerHTML = "";
    addItem();
  }

  function init() {
    const params = new URLSearchParams(location.search);
    const draft = loadDraft();
    if (draft && !params.get("equipo")) {
      resetForm(false);
      ["folio", "fecha", "ciudad", "tipo", "empresa", "telefono", "correo", "ubicacion", "titulo", "intro", "vigencia", "condiciones", "requisitos", "cierre"].forEach((k) => {
        if (draft[k] == null) return;
        if (k === "tipo") { const r = form.querySelector(`input[name="tipo"][value="${draft.tipo}"]`); if (r) r.checked = true; }
        else form[k].value = draft[k];
      });
      $("#iva").checked = draft.iva !== false;
      titleDirty = !!draft.titleDirty;
      introDirty = !!draft.introDirty;
      itemsWrap.innerHTML = "";
      (draft.items && draft.items.length ? draft.items : [{}]).forEach(addItem);
    } else {
      resetForm(false);
      const equipo = params.get("equipo");
      if (equipo) {
        itemsWrap.querySelector('[name="concepto"]').value = equipo;
        const tipo = /^venta/i.test(equipo) ? "Venta" : /mantenimiento/i.test(equipo) ? "Mantenimiento" : "Renta";
        form.querySelector(`input[name="tipo"][value="${tipo}"]`).checked = true;
      }
    }
    update();
  }

  // ---------- PDF ----------
  function loadScript(src) {
    return new Promise((res, rej) => {
      if ([...document.scripts].some((s) => s.src === src)) return res();
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = () => rej(new Error("No se pudo cargar " + src));
      document.head.appendChild(s);
    });
  }
  function validate() {
    const q = collect();
    if (!q.empresa) { form.empresa.focus(); setStatus("Escribe el nombre de la empresa o del cliente.", "err"); return null; }
    if (!q.items.some((i) => i.concepto)) { itemsWrap.querySelector('[name="concepto"]').focus(); setStatus("Agrega al menos un concepto.", "err"); return null; }
    return q;
  }
  // ---------- PDF vectorial (coordenadas en pt del formato original A3) ----------
  const imgCache = {};
  function loadImage(src) {
    if (imgCache[src]) return imgCache[src];
    imgCache[src] = fetch(src).then((r) => r.blob()).then((b) => new Promise((res) => {
      const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b);
    }));
    return imgCache[src];
  }
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  async function buildPDF(q) {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: [842, 1191], compress: true });
    const [logo, tabs, tel, mail, brands] = await Promise.all([
      "assets/img/cotizacion/logo-lateral.png", "assets/img/cotizacion/pestanas.png", "assets/img/cotizacion/tel.png",
      "assets/img/cotizacion/correo.png", "assets/img/cotizacion/marcas.png"].map(loadImage));
    const dense = doc.classList.contains("dense"), denser = doc.classList.contains("denser");
    const fill = (c) => pdf.setFillColor(...hex(c));
    const color = (c) => pdf.setTextColor(...hex(c));
    const rect = (x, y, w, h, c) => { fill(c); pdf.rect(x, y, w, h, "F"); };
    const font = (f, st, sz) => { pdf.setFont(f, st); pdf.setFontSize(sz); };
    const fit = (t, w) => { t = String(t || ""); if (pdf.getTextWidth(t) <= w) return t; while (t && pdf.getTextWidth(t + "…") > w) t = t.slice(0, -1); return t + "…"; };

    // Franjas superiores y lateral
    rect(192, 52, 615, 32, "#b6a148");
    rect(192, 57, 650, 17, "#1c2120");
    rect(192, 84, 9, 256, "#e3e3e3");
    rect(0, 52, 192, 1062, "#000000");
    fill("#ffffff"); pdf.roundedRect(42, 81, 140, 38, 19, 19, "F");
    font("helvetica", "bold", 23); color("#111111"); pdf.text(q.folio, 112, 108, { align: "center" });
    pdf.addImage(logo, "PNG", 12, 127, 174, 182, undefined, "FAST");
    pdf.addImage(tabs, "PNG", 0, 312, 190.7, 114.3, undefined, "FAST");
    pdf.addImage(tel, "PNG", 0, 895.6, 181.5, 71.5, undefined, "FAST");
    pdf.addImage(mail, "PNG", 0, 990.9, 181.5, 71.5, undefined, "FAST");

    // Título con subrayado degradado
    font("times", "bold", 38); color("#000000"); pdf.text("COTIZACIÓN", 519, 124, { align: "center" });
    const stops = [[0, "#000000"], [0.45, "#5a4410"], [1, "#c9961e"]];
    for (let i = 0; i < 90; i++) {
      const t = i / 89; let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
      const [t0, c0] = stops[k], [t1, c1] = stops[k + 1]; const u = (t - t0) / (t1 - t0);
      const a = hex(c0), b = hex(c1); pdf.setFillColor(...a.map((v, j) => Math.round(v + (b[j] - v) * u)));
      pdf.rect(383 + i * 3, 134, 3.2, 4, "F");
    }

    // Fecha subrayada
    const fecha = longDate(q.fecha, q.ciudad);
    font("times", "normal", 18); color("#000000");
    pdf.text(fecha, 816, 172, { align: "right" });
    pdf.setDrawColor(0, 0, 0); pdf.setLineWidth(0.9);
    pdf.line(816 - pdf.getTextWidth(fecha), 175, 816, 175);

    // Píldoras de datos
    const pill = (x, y, w, txt, isLabel) => {
      fill("#e9d098"); pdf.roundedRect(x, y, w, 23, 11.5, 11.5, "F");
      let fs = isLabel ? 16.5 : 16;
      if (isLabel) font("times", "bold", fs);
      else { font("helvetica", "normal", fs); while (fs > 11 && pdf.getTextWidth(String(txt || "")) > w - 28) { fs -= 0.5; pdf.setFontSize(fs); } }
      color("#000000"); pdf.text(isLabel ? txt : fit(txt, w - 28), x + (isLabel ? 11 : 14), y + 11.5 + fs * 0.35);
    };
    pill(202, 180, 126, "EMPRESA:", true); pill(337, 180, 480, q.empresa);
    pill(206, 221, 122, "TELÉFONO", true); pill(337, 221, 113, q.telefono);
    pill(459, 221, 104, "CORREO:", true); pill(568, 221, 249, q.correo);
    pill(206, 254, 122, "UBICACIÓN:", true); pill(337, 254, 480, q.ubicacion);

    // Flujo principal
    let y = 284;
    font("helvetica", "normal", dense ? 15 : 16.5);
    const introLh = (dense ? 15 : 16.5) * 1.4;
    const intro = pdf.splitTextToSize(q.intro, 593);
    intro.forEach((ln, i) => {
      const last = i === intro.length - 1;
      pdf.text(ln, 220, y + (dense ? 15 : 16.5) + 8 + i * introLh, last ? {} : { align: "justify", maxWidth: 593 });
    });
    y += Math.max(45, intro.length * introLh) + 10;
    rect(187, y, 626, 3, "#b6a148"); y += 3;
    const mode = denser ? 2 : dense ? 1 : 0;
    const bandH = [52, 44, 36][mode];
    rect(187, y, 626, bandH, "#000000");
    font("helvetica", "bold", 15); color("#ffffff"); pdf.text(fit(q.titulo, 600), 500, y + bandH / 2 + 5, { align: "center" });
    y += bandH; rect(187, y, 626, 3, "#b6a148"); y += 3 + 4;

    const cols = [[187, 40], [231, 312], [547, 64], [615, 94], [713, 100]];
    const headH = [74, 54, 46][mode];
    cols.forEach(([x, w]) => rect(x, y, w, headH, "#000000"));
    font("helvetica", "normal", 15); color("#ffffff");
    const mid = y + headH / 2;
    pdf.text("#", 207, mid + 5, { align: "center" });
    pdf.text("Concepto", 387, mid + 5, { align: "center" });
    pdf.text("Cant.", 579, mid + 5, { align: "center" });
    pdf.text("Precio", 662, mid - 5.5, { align: "center" });
    pdf.text("Unitario", 662, mid + 15.5, { align: "center" });
    pdf.text("Total MXN", 763, mid + 5, { align: "center" });
    y += headH;

    // Conceptos
    const rowFs = [15.1, 15.1, 13][mode], conFs = [17.9, 15.5, 13][mode], pad = [9, 5, 2][mode];
    const rowsTop = y; y += [18, 10, 6][mode];
    const items = q.items.filter((i) => i.concepto || i.precio);
    items.forEach((it, idx) => {
      font("helvetica", "bold", conFs);
      const lns = pdf.splitTextToSize(it.concepto || "Concepto", 300);
      font("helvetica", "normal", rowFs);
      const qn = pdf.splitTextToSize(qtyLabel(it), 60).slice(0, 3).length;
      font("helvetica", "bold", conFs);
      const lh = conFs * 1.25, h = Math.max(lns.length * lh, qn * rowFs * 1.2, 21) + pad * 2;
      const cy = y + h / 2;
      color("#000000");
      lns.forEach((l, i) => pdf.text(l, 239, cy - (lns.length - 1) * lh / 2 + i * lh + conFs * 0.35));
      font("helvetica", "normal", rowFs);
      pdf.text(String(idx + 1), 207, cy + rowFs * 0.35, { align: "center" });
      const ql = pdf.splitTextToSize(qtyLabel(it), 60).slice(0, 3), qlh = rowFs * 1.2;
      ql.forEach((l, i) => pdf.text(l, 579, cy - (ql.length - 1) * qlh / 2 + i * qlh + rowFs * 0.35, { align: "center" }));
      pdf.text(it.precio ? money.format(it.precio) : "Por definir", 662, cy + rowFs * 0.35, { align: "center" });
      pdf.text(it.precio ? money.format(it.total) : "Por definir", 763, cy + rowFs * 0.35, { align: "center" });
      y += h;
    });
    y += [14, 8, 4][mode];
    y = Math.max(y, rowsTop + [96, 60, 40][mode]);
    rect(187, y, 626, 3, "#b6a148"); y += 3;

    // Totales
    const tH = [[37, 60, 66, 65], [37, 44, 50, 30], [30, 34, 40, 0]][mode];
    const tRows = [["Subtotal", money.format(q.subtotal), false], [q.iva ? "IVA(16%)" : "IVA", q.iva ? money.format(q.ivaAmt) : "No incluido", false], ["TOTAL", money.format(q.total), true], ["", "", false]];
    tRows.forEach(([l, v, b], i) => {
      const h = tH[i]; if (!h) return;
      font("helvetica", b ? "bold" : "normal", b ? 16 : 15); color("#000000");
      if (l) { pdf.text(l, 662, y + (h - 3) / 2 + 5, { align: "center" }); pdf.text(v, 763, y + (h - 3) / 2 + 5, { align: "center" }); }
      rect(611, y + h - 3, 202, 3, "#b6a148");
      y += h;
    });

    // Bloque inferior (condiciones, requisitos y cierre), alineado al final de la hoja
    const cLh = 12.5 * (denser ? 1.4 : 1.45), rLh = 12.5 * 1.4, clLh = 16.5 * 1.35;
    font("helvetica", "normal", 12.5);
    const cLines = q.condiciones.map((c) => pdf.splitTextToSize(c, 372));
    const rLines = q.requisitos.map((c) => pdf.splitTextToSize(c, 260));
    font("helvetica", "normal", 16.5);
    const close = q.cierre ? pdf.splitTextToSize(q.cierre, 600) : [];
    const condH = q.condiciones.length ? 18 + cLines.flat().length * cLh : 0;
    const reqH = q.requisitos.length ? 4 + 18 + rLines.flat().length * rLh : 0;
    const closeH = close.length ? (denser ? 10 : 8) + close.length * clLh : 0;
    let by = Math.max(y + 6, 1068 - (condH + reqH + closeH));

    const heading = (x, yy, a, b) => {
      font("helvetica", "bolditalic", 12.5); color("#000000"); pdf.text(a, x, yy);
      const w = pdf.getTextWidth(a + " "); color("#b68f2e"); pdf.text(b, x + w, yy);
    };
    const bullets = (groups, x, yy, lh) => {
      font("helvetica", "normal", 12.5); color("#000000");
      groups.forEach((g) => g.forEach((ln, i) => {
        if (i === 0) { fill("#000000"); pdf.circle(x - 8, yy - 4, 1.9, "F"); }
        pdf.text(ln, x, yy); yy += lh;
      }));
      return yy;
    };
    if (condH) {
      heading(268, by + 13, "CONDICIONES", "COMERCIALES:");
      by = bullets(cLines, 201, by + 18 + 12.5, cLh) - 12.5;
    }
    if (reqH) {
      by += 4;
      font("helvetica", "bold", 12.5); color("#000000"); pdf.text("REQUISITOS", 366, by + 13);
      const w = pdf.getTextWidth("REQUISITOS "); color("#b68f2e"); pdf.text("(COPIAS):", 366 + w, by + 13);
      by = bullets(rLines, 386, by + 18 + 12.5, rLh) - 12.5;
    }
    if (closeH) {
      by += denser ? 10 : 8;
      font("helvetica", "normal", 16.5); color("#000000");
      close.forEach((ln, i) => pdf.text(ln, 200, by + 16.5 + i * clLh));
    }

    // Pie
    pdf.addImage(brands, "PNG", 13, 1074, 663, 39.2, undefined, "FAST");
    rect(30, 1113, 650, 13, "#b6a148");
    rect(0, 1126, 707, 11, "#545454");
    fill("#1c201f"); pdf.rect(707, 1056, 135, 81, "F"); pdf.triangle(661, 1056, 707, 1056, 707, 1137, "F");

    pdf.setProperties({ title: `Cotización ${q.folio}`, author: "Proyectos BDC", subject: q.titulo, creator: "Proyectos BDC" });
    return pdf;
  }

  async function downloadPDF() {
    const q = validate();
    if (!q) return;
    const btns = document.querySelectorAll("[data-action=pdf]");
    btns.forEach((b) => (b.disabled = true));
    setStatus("Generando PDF…");
    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
      const pdf = await buildPDF(q);
      const safe = (q.empresa || "cliente").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 40);
      pdf.save(`Cotizacion-${q.folio}-${safe}.pdf`);
      markUsed(q.folio);
      setStatus(`Listo: se descargó la cotización ${q.folio}.`, "ok");
    } catch (e) {
      console.error(e);
      setStatus("No se pudo generar el PDF. Revisa tu conexión a internet o usa el botón Imprimir y elige “Guardar como PDF”.", "err");
    } finally {
      btns.forEach((b) => (b.disabled = false));
    }
  }
  function markUsed(folio) {
    const n = parseInt(String(folio).replace(/\D/g, ""), 10);
    const last = parseInt(localStorage.getItem(FOLIO_KEY) || "0", 10);
    if (n > last) localStorage.setItem(FOLIO_KEY, String(n));
  }
  function printDoc() {
    const q = validate();
    if (!q) return;
    markUsed(q.folio);
    const prev = doc.style.transform;
    doc.style.transform = "none";
    window.print();
    doc.style.transform = prev;
  }
  function sendWhatsApp() {
    const q = validate();
    if (!q) return;
    const items = q.items.filter((i) => i.concepto).map((i, k) => `${k + 1}. ${i.concepto} (${qtyLabel(i)})${i.precio ? " " + money.format(i.total) : ""}`).join("\n");
    const text = `Hola Proyectos BDC, les comparto la cotización ${q.folio}.\n` +
      `Empresa: ${q.empresa}\n` + (q.telefono ? `Teléfono: ${q.telefono}\n` : "") + (q.ubicacion ? `Ubicación: ${q.ubicacion}\n` : "") +
      `${q.titulo}\n${items}\n` + (q.subtotal ? `Total: ${money.format(q.total)}${q.iva ? " (IVA incluido)" : ""}\n` : "") +
      `Adjunto el PDF de la cotización.`;
    window.open(`https://wa.me/529983218897?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }

  // ---------- Eventos ----------
  form.addEventListener("input", (e) => {
    if (e.target.name === "titulo") titleDirty = !!e.target.value.trim();
    if (e.target.name === "intro") introDirty = !!e.target.value.trim();
    update();
  });
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => { e.preventDefault(); downloadPDF(); });
  $("#add-item").addEventListener("click", () => { addItem(); update(); itemsWrap.lastElementChild.querySelector("input").focus(); });
  document.querySelectorAll("[data-action=pdf]").forEach((b) => b.addEventListener("click", downloadPDF));
  document.querySelectorAll("[data-action=print]").forEach((b) => b.addEventListener("click", printDoc));
  document.querySelectorAll("[data-action=wa]").forEach((b) => b.addEventListener("click", sendWhatsApp));
  $("#new-quote").addEventListener("click", () => {
    markUsed(form.folio.value);
    resetForm(false);
    update();
    setStatus("Nueva cotización lista con el siguiente folio.", "ok");
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#reset-text").addEventListener("click", () => {
    titleDirty = false; introDirty = false;
    form.condiciones.value = DEFAULT_CONDITIONS;
    form.requisitos.value = DEFAULT_REQUIREMENTS;
    form.cierre.value = DEFAULT_CLOSING;
    update();
  });
  window.addEventListener("resize", fitPreview);
  if ("ResizeObserver" in window) new ResizeObserver(fitPreview).observe(scaleBox.parentElement);

  init();
})();
