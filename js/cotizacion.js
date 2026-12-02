// ============================================
// PROYECTOS BDC — Cotizador en línea para clientes
// El cliente elige servicio, equipos y datos de contacto; la cotización
// (folio, fecha, precios, textos y totales) se genera automáticamente
// con el formato oficial F-001507 (A3).
// Precios: js/precios.js
// ============================================
(function () {
  "use strict";

  const CAT = window.BDC_PRECIOS;
  const root = document.getElementById("cotizador");
  if (!CAT || !root) return;

  const STATE_KEY = "bdc_cotizador";
  const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MODOS = {
    dia: { label: "Renta por día", uno: "día", varios: "días", tipo: "renta" },
    semana: { label: "Renta por semana", uno: "semana", varios: "semanas", tipo: "renta" },
    mes: { label: "Renta por mes", uno: "mes", varios: "meses", tipo: "renta" },
    venta: { label: "Compra", uno: "pza", varios: "pzas", tipo: "venta" },
    servicio: { label: "Servicio", uno: "servicio", varios: "servicios", tipo: "servicio" }
  };
  const CONDICIONES_BASE = [
    "Pago anticipado de contado.",
    `Vigencia de esta cotización: ${CAT.vigenciaDias} días, dependiendo de las condiciones económicas del país o del tipo de cambio.`
  ];
  const CONDICION_DIESEL = "La renta no incluye el diésel, solo para pruebas de arranque.";
  const CONDICION_DISPONIBILIDAD = "Precios sujetos a disponibilidad del equipo al momento de confirmar.";
  const REQUISITOS = ["INE del representante legal", "INE del encargado del equipo", "Comprobante de domicilio", "Constancia de situación fiscal", "Ficha de pago al 100%"];
  const CIERRE = "Sin más por el momento, nos ponemos a su disposición para cualquier consulta o información adicional.";

  const money = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: 2 });
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const intIn = (v, min, max) => Math.min(max, Math.max(min, Math.round(parseFloat(v) || min)));

  const doc = $("#q-doc");
  const scaleBox = $("#preview-scale");
  const status = $("#q-status");
  const ICONS = JSON.parse(document.getElementById("cot-icons").textContent);

  // ---------- Estado ----------
  let state = load() || { cat: null, items: [], cliente: { empresa: "", telefono: "", correo: "", direccion: "", zona: "" }, flete: true, folio: null };
  if (!state.folio) state.folio = newFolio();

  function newFolio() {
    // Folio automático de 6 dígitos (basado en fecha y hora)
    return "F-" + String(Math.floor(Date.now() / 1000) % 1000000).padStart(6, "0");
  }
  function save() { try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) { /* sin almacenamiento */ } }
  function load() { try { return JSON.parse(localStorage.getItem(STATE_KEY) || "null"); } catch (e) { return null; } }

  function findEquipo(id) {
    for (const c of CAT.categorias) for (const e of c.equipos) if (e.id === id) return { cat: c, eq: e };
    return null;
  }
  const todayISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  function longDate(iso, city) {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return `${city} ${DAYS[dt.getDay()]}, ${d} de ${MONTHS[m - 1]} del ${y}`;
  }
  const plural = (n, modo) => `${n} ${n === 1 ? MODOS[modo].uno : MODOS[modo].varios}`;

  // ---------- Líneas de la cotización ----------
  function lineFromItem(it) {
    const f = findEquipo(it.id); if (!f) return null;
    const rate = f.eq.precios[it.modo]; if (rate == null) return null;
    const tipo = MODOS[it.modo].tipo;
    if (tipo === "renta") {
      const precio = rate * it.duracion;
      return { concepto: "Renta de " + f.eq.nombre.replace(/^\w/, (x) => x.toLowerCase()), cant: (it.equipos > 1 ? it.equipos + " × " : "") + plural(it.duracion, it.modo),
        precio, total: precio * it.equipos, cat: f.cat.id, tipo };
    }
    if (tipo === "venta") {
      return { concepto: "Venta de " + f.eq.nombre.replace(/^\w/, (x) => x.toLowerCase()), cant: plural(it.equipos, "venta"), precio: rate, total: rate * it.equipos, cat: f.cat.id, tipo };
    }
    return { concepto: f.eq.nombre, cant: plural(it.equipos, "servicio"), precio: rate, total: rate * it.equipos, cat: f.cat.id, tipo };
  }
  function fleteLine(lines) {
    const zona = CAT.zonas.find((z) => z.id === state.cliente.zona);
    const needs = lines.some((l) => l.tipo === "renta" || l.tipo === "venta");
    if (!state.flete || !needs || !zona) return null;
    const promo = zona.promo && lines.some((l) => l.tipo === "renta" && CAT.promoFleteCategorias.includes(l.cat));
    if (zona.flete == null) return { concepto: `Flete de entrega y recolección (${zona.nombre})`, cant: "1 viaje", precio: 0, total: 0, txt: "Por confirmar", cat: "flete", tipo: "flete" };
    if (promo) return { concepto: `Flete de entrega y recolección (${zona.nombre}), promoción`, cant: "1 viaje", precio: 0, total: 0, txt: "Sin costo", cat: "flete", tipo: "flete" };
    return { concepto: `Flete de entrega y recolección (${zona.nombre})`, cant: "1 viaje", precio: zona.flete, total: zona.flete, cat: "flete", tipo: "flete" };
  }
  const qtyLabel = (it) => it.cant || "";
  const priceTxt = (it) => it.txt || money.format(it.precio);
  const totalTxt = (it) => it.txt || money.format(it.total);

  function autoTitle(lines) {
    const cats = [...new Set(lines.filter((l) => l.tipo !== "flete").map((l) => l.cat))];
    const tipos = [...new Set(lines.filter((l) => l.tipo !== "flete").map((l) => l.tipo))];
    if (!cats.length) return "COTIZACIÓN DE EQUIPO";
    if (cats.length === 1) {
      const c = CAT.categorias.find((x) => x.id === cats[0]);
      if (c.id === "mantenimiento") return "SERVICIO DE MANTENIMIENTO A PLANTAS";
      if (c.id === "gruas") return "SERVICIO DE GRÚAS";
      if (tipos.length === 1 && tipos[0] === "venta") return "VENTA DE " + c.titulo;
      if (tipos.length === 1 && tipos[0] === "renta") return "RENTA DE " + c.titulo;
      return c.titulo;
    }
    if (tipos.length === 1 && tipos[0] === "renta") return "RENTA DE EQUIPO";
    return "EQUIPO Y SERVICIOS";
  }
  function autoIntro(lines) {
    const main = lines.filter((l) => l.tipo !== "flete");
    if (!main.length) return "Por medio de la presente ponemos a su consideración la propuesta económica de cotización de los equipos y servicios seleccionados.";
    if (main.length === 1) {
      const c = main[0].concepto.replace(/^\w/, (x) => x.toLowerCase());
      return `Por medio de la presente ponemos a su consideración la propuesta económica de cotización vinculada a la ${c}.`;
    }
    return "Por medio de la presente ponemos a su consideración la propuesta económica de cotización vinculada al equipo y los servicios que se detallan a continuación.";
  }

  function collect() {
    const lines = state.items.map(lineFromItem).filter(Boolean);
    const fl = fleteLine(lines);
    const all = fl ? lines.concat(fl) : lines;
    const subtotal = all.reduce((a, l) => a + l.total, 0);
    const ivaAmt = Math.round(subtotal * CAT.iva * 100) / 100;
    const zona = CAT.zonas.find((z) => z.id === state.cliente.zona);
    const ubic = [state.cliente.direccion.trim(), zona ? zona.nombre : ""].filter(Boolean).join(", ");
    const condiciones = CONDICIONES_BASE.slice();
    if (lines.some((l) => l.cat === "plantas" && l.tipo === "renta")) condiciones.push(CONDICION_DIESEL);
    condiciones.push(CONDICION_DISPONIBILIDAD);
    return {
      folio: state.folio, fecha: todayISO(), ciudad: "Cancún, Q. Roo",
      empresa: state.cliente.empresa.trim(), telefono: state.cliente.telefono.trim(), correo: state.cliente.correo.trim(), ubicacion: ubic,
      titulo: autoTitle(all), intro: autoIntro(all), condiciones, requisitos: REQUISITOS, cierre: CIERRE,
      items: all, iva: true, subtotal, ivaAmt, total: subtotal + ivaAmt
    };
  }

  // ---------- Vista previa del documento ----------
  function renderDoc(q) {
    const rows = q.items.map((it, idx) => `
      <div class="q-tr">
        <div class="c-num">${idx + 1}</div>
        <div class="c-concept">${esc(it.concepto || "Concepto")}</div>
        <div>${esc(qtyLabel(it))}</div>
        <div>${esc(priceTxt(it))}</div>
        <div>${esc(totalTxt(it))}</div>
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
    const items = q.items;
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
      pdf.text(priceTxt(it), 662, cy + rowFs * 0.35, { align: "center" });
      pdf.text(totalTxt(it), 763, cy + rowFs * 0.35, { align: "center" });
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


  // ---------- Interfaz del cotizador ----------
  const catsEl = $("#cot-cats"), catalogEl = $("#cot-catalog"), cartEl = $("#cot-cart");
  const fEmpresa = $("#c-empresa"), fTel = $("#c-telefono"), fCorreo = $("#c-correo"), fDir = $("#c-direccion"), fZona = $("#c-zona"), fFlete = $("#c-flete");

  function renderCats() {
    catsEl.innerHTML = CAT.categorias.map((c) => {
      const n = state.items.filter((i) => (findEquipo(i.id) || {}).cat === c).length;
      return `<button type="button" class="cat-pick${state.cat === c.id ? " on" : ""}" data-cat="${c.id}" aria-pressed="${state.cat === c.id}">
        <span class="ic">${ICONS[c.icono] || ""}</span><span class="nm">${esc(c.nombre)}</span>${n ? `<span class="badge">${n}</span>` : ""}</button>`;
    }).join("");
  }

  function modeOptions(eq, sel) {
    return Object.keys(eq.precios).map((m) => `<option value="${m}"${m === sel ? " selected" : ""}>${MODOS[m].label}</option>`).join("");
  }
  function cheapest(eq) {
    const order = ["dia", "semana", "mes", "servicio", "venta"];
    const m = order.find((k) => eq.precios[k] != null);
    return { modo: m, precio: eq.precios[m] };
  }

  function renderCatalog() {
    const c = CAT.categorias.find((x) => x.id === state.cat);
    if (!c) { catalogEl.innerHTML = `<p class="cot-empty">Selecciona un servicio para ver los equipos disponibles.</p>`; return; }
    catalogEl.innerHTML = c.equipos.map((eq) => {
      const inCart = state.items.find((i) => i.id === eq.id);
      const modo = inCart ? inCart.modo : cheapest(eq).modo;
      const ch = cheapest(eq);
      const img = eq.img ? `<img src="assets/img/fotos/4x3/${eq.img}.jpg" alt="${esc(eq.nombre)}" loading="lazy">` : `<span class="eq-ph">${ICONS[c.icono] || ""}</span>`;
      return `<article class="eq-card${inCart ? " added" : ""}" data-id="${eq.id}">
        <div class="eq-img">${img}</div>
        <div class="eq-body">
          <h4>${esc(eq.nombre)}</h4>
          <p>${esc(eq.detalle)}</p>
          <div class="eq-price">Desde <strong>${money.format(ch.precio)}</strong> / ${MODOS[ch.modo].uno}</div>
          <div class="eq-controls">
            <label class="f-modo"><span>Modalidad</span><select data-f="modo">${modeOptions(eq, modo)}</select></label>
            <label class="f-equipos"><span>Equipos</span><input type="number" data-f="equipos" min="1" max="50" value="${inCart ? inCart.equipos : 1}" inputmode="numeric"></label>
            <label class="f-duracion"><span>Días</span><input type="number" data-f="duracion" min="1" max="365" value="${inCart ? inCart.duracion : 1}" inputmode="numeric"></label>
          </div>
          <div class="eq-foot">
            <span class="eq-sub">Importe <strong></strong></span>
            <button type="button" class="btn btn-sm ${inCart ? "btn-outline" : "btn-primary"}" data-add>${inCart ? ICONS.check + "Actualizar" : ICONS.plus + "Agregar"}</button>
          </div>
        </div>
      </article>`;
    }).join("");
    catalogEl.querySelectorAll(".eq-card").forEach(syncCard);
  }

  function readCard(card) {
    return {
      id: card.dataset.id,
      modo: card.querySelector('[data-f="modo"]').value,
      equipos: intIn(card.querySelector('[data-f="equipos"]').value, 1, 50),
      duracion: intIn(card.querySelector('[data-f="duracion"]').value, 1, 365)
    };
  }
  function syncCard(card) {
    const it = readCard(card);
    const tipo = MODOS[it.modo].tipo;
    const dur = card.querySelector(".f-duracion"), eqs = card.querySelector(".f-equipos span");
    dur.hidden = tipo !== "renta";
    if (tipo === "renta") dur.querySelector("span").textContent = { dia: "Días", semana: "Semanas", mes: "Meses" }[it.modo];
    eqs.textContent = tipo === "venta" ? "Piezas" : tipo === "servicio" ? "Servicios" : "Equipos";
    const ln = lineFromItem(it);
    card.querySelector(".eq-sub strong").textContent = ln ? money.format(ln.total) : "";
  }

  function renderCart(q) {
    if (!q.items.length) {
      cartEl.innerHTML = `<p class="cot-empty">Aún no has agregado equipos. Elige un servicio y presiona “Agregar”.</p>`;
    } else {
      cartEl.innerHTML = q.items.map((l, i) => `
        <div class="cart-row${l.tipo === "flete" ? " auto" : ""}">
          <div class="cart-info"><strong>${esc(l.concepto)}</strong><span>${esc(l.cant)}${l.tipo === "flete" ? " · se agrega según tu zona" : " · " + esc(priceTxt(l)) + (l.tipo === "renta" ? " por equipo" : " c/u")}</span></div>
          <strong class="cart-total">${esc(totalTxt(l))}</strong>
          ${l.tipo === "flete" ? "" : `<button type="button" class="cart-remove" data-remove="${i}" aria-label="Quitar ${esc(l.concepto)}">${ICONS.x}</button>`}
        </div>`).join("");
    }
    $("#cot-sum-sub").textContent = money.format(q.subtotal);
    $("#cot-sum-iva").textContent = money.format(q.ivaAmt);
    $("#cot-sum-total").textContent = money.format(q.total);
    const zona = CAT.zonas.find((z) => z.id === state.cliente.zona);
    $("#c-flete-note").textContent = !zona ? "Selecciona tu zona para calcular el flete."
      : zona.flete == null ? "El flete para tu zona se confirma con un asesor."
      : zona.promo ? `Flete ${money.format(zona.flete)}. Sin costo en la renta de plantas de luz.` : `Flete ${money.format(zona.flete)} por viaje redondo.`;
  }

  function update() {
    const q = collect();
    renderCart(q);
    renderCats();
    $("#cot-folio").textContent = q.folio;
    $("#cot-fecha").textContent = longDate(q.fecha, q.ciudad);
    const fits = renderDoc(q);
    if (!fits) setStatus("La cotización tiene demasiados conceptos para una hoja. Quita alguno o divídela en dos cotizaciones.", "err");
    else if (status.classList.contains("err")) setStatus("");
    fitPreview();
    save();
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

  // ---------- Validación y salidas ----------
  function validate() {
    const q = collect();
    const err = (el, msg) => { setStatus(msg, "err"); if (el) { el.focus(); el.scrollIntoView({ behavior: "smooth", block: "center" }); } return null; };
    if (!state.items.length) return err(catsEl.querySelector("button"), "Agrega al menos un equipo o servicio a tu cotización.");
    if (!q.empresa) return err(fEmpresa, "Escribe tu nombre o el de tu empresa.");
    if ((q.telefono.match(/\d/g) || []).length < 10) return err(fTel, "Escribe un teléfono de 10 dígitos.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(q.correo)) return err(fCorreo, "Escribe un correo electrónico válido.");
    if (!state.cliente.zona) return err(fZona, "Selecciona la zona de tu proyecto.");
    return q;
  }
  function loadScript(src) {
    return new Promise((res, rej) => {
      if ([...document.scripts].some((s) => s.src === src)) return res();
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = () => rej(new Error("No se pudo cargar " + src));
      document.head.appendChild(s);
    });
  }
  async function downloadPDF() {
    const q = validate(); if (!q) return;
    const btns = document.querySelectorAll("[data-action=pdf]");
    btns.forEach((b) => (b.disabled = true));
    setStatus("Generando tu cotización en PDF…");
    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
      const pdf = await buildPDF(q);
      const safe = q.empresa.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 40);
      pdf.save(`Cotizacion-${q.folio}-${safe || "cliente"}.pdf`);
      setStatus(`Listo. Se descargó tu cotización ${q.folio}. Envíanosla por WhatsApp para confirmar disponibilidad.`, "ok");
    } catch (e) {
      setStatus("No se pudo generar el PDF. Revisa tu conexión a internet o usa el botón Imprimir y elige “Guardar como PDF”.", "err");
    } finally {
      btns.forEach((b) => (b.disabled = false));
    }
  }
  function printDoc() {
    if (!validate()) return;
    const prev = doc.style.transform; doc.style.transform = "none"; window.print(); doc.style.transform = prev;
  }
  function sendWhatsApp() {
    const q = validate(); if (!q) return;
    const items = q.items.map((l, k) => `${k + 1}. ${l.concepto} (${l.cant}): ${totalTxt(l)}`).join("\n");
    const text = `Hola Proyectos BDC, solicito la cotización ${q.folio}.\n` +
      `Nombre o empresa: ${q.empresa}\nTeléfono: ${q.telefono}\nCorreo: ${q.correo}\nUbicación: ${q.ubicacion}\n\n` +
      `${items}\n\nSubtotal: ${money.format(q.subtotal)}\nIVA (16%): ${money.format(q.ivaAmt)}\nTotal: ${money.format(q.total)}\n\n` +
      `Adjunto el PDF de la cotización.`;
    window.open(`https://wa.me/529983218897?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }

  // ---------- Eventos ----------
  catsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    state.cat = b.dataset.cat; renderCats(); renderCatalog(); save();
    if (window.matchMedia("(max-width: 1100px)").matches) catalogEl.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  catalogEl.addEventListener("input", (e) => { const c = e.target.closest(".eq-card"); if (c) syncCard(c); });
  catalogEl.addEventListener("change", (e) => { const c = e.target.closest(".eq-card"); if (c) syncCard(c); });
  catalogEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]"); if (!b) return;
    const card = b.closest(".eq-card"), it = readCard(card);
    const idx = state.items.findIndex((i) => i.id === it.id);
    if (idx >= 0) state.items[idx] = it; else state.items.push(it);
    update(); renderCatalog();
    setStatus(idx >= 0 ? "Se actualizó el equipo en tu cotización." : "Se agregó a tu cotización.", "ok");
  });
  cartEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-remove]"); if (!b) return;
    state.items.splice(+b.dataset.remove, 1);
    update(); renderCatalog();
  });
  [fEmpresa, fTel, fCorreo, fDir].forEach((el) => el.addEventListener("input", () => {
    state.cliente = { ...state.cliente, empresa: fEmpresa.value, telefono: fTel.value, correo: fCorreo.value, direccion: fDir.value };
    update();
  }));
  fZona.addEventListener("change", () => { state.cliente.zona = fZona.value; update(); });
  fFlete.addEventListener("change", () => { state.flete = fFlete.checked; update(); });
  document.querySelectorAll("[data-action=pdf]").forEach((b) => b.addEventListener("click", downloadPDF));
  document.querySelectorAll("[data-action=print]").forEach((b) => b.addEventListener("click", printDoc));
  document.querySelectorAll("[data-action=wa]").forEach((b) => b.addEventListener("click", sendWhatsApp));
  $("#cot-reset").addEventListener("click", () => {
    state = { cat: null, items: [], cliente: { empresa: "", telefono: "", correo: "", direccion: "", zona: "" }, flete: true, folio: newFolio() };
    fillClient(); renderCatalog(); update(); setStatus("Se inició una nueva cotización.", "ok");
    root.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  window.addEventListener("resize", fitPreview);
  if ("ResizeObserver" in window) new ResizeObserver(fitPreview).observe(scaleBox.parentElement);

  function fillClient() {
    fEmpresa.value = state.cliente.empresa; fTel.value = state.cliente.telefono; fCorreo.value = state.cliente.correo;
    fDir.value = state.cliente.direccion; fZona.value = state.cliente.zona; fFlete.checked = state.flete !== false;
  }

  // ---------- Inicio ----------
  fZona.innerHTML = `<option value="">Selecciona tu zona</option>` + CAT.zonas.map((z) => `<option value="${z.id}">${esc(z.nombre)}</option>`).join("");
  const params = new URLSearchParams(location.search);
  const pre = params.get("equipo") && findEquipo(params.get("equipo"));
  const preCat = params.get("servicio");
  if (pre) {
    state.cat = pre.cat.id;
    if (!state.items.some((i) => i.id === pre.eq.id)) {
      const ch = cheapest(pre.eq);
      state.items.push({ id: pre.eq.id, modo: ch.modo, equipos: 1, duracion: 1 });
    }
  } else if (preCat && CAT.categorias.some((c) => c.id === preCat)) {
    state.cat = preCat;
  }
  state.items = state.items.filter((i) => lineFromItem(i));
  fillClient();
  renderCatalog();
  update();
  if (pre || preCat) history.replaceState(null, "", location.pathname);
})();
