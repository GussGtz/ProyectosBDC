# Protocolo Gorrito de Rana — Proyectos BDC

Bitácora de control del desarrollo del sitio web de Proyectos BDC. Cada entrada registra qué se hizo, en qué archivos y qué queda pendiente.

---

## 2026-12-02 — Creación del sitio a partir de la base de Grupo Bracon

**Hecho:**
- Se creó el proyecto en `~/Documents/GitHub/proyectos-bdc` copiando la base estática de Bracon (HTML/CSS/JS) y eliminando las páginas de carpintería, herrería y construcción.
- Se analizaron las 73 fotos públicas de la página de Facebook (`facebook.com/siape.cun`, "Renta de generadores de luz" / PROYECTOS BDC). Servicios detectados además de generadores: mantenimiento a plantas, plataformas de elevación Genie (tijera, articulada, telescópica), manipulador telescópico, grúa articulada, grúa de elevación, grúa de plataforma, remolque y flete, volquetes, excavadoras, transformadores (renta y venta), tableros de distribución eléctrica, torres de iluminación y generadores portátiles Champion Dual Fuel.
- Se descargó el logo en alta resolución y se generaron `logo-bdc.png`, `logo-gear.png` (transparentes) y `favicon.png`.
- Se recortaron 22 fotos limpias (sin texto) de los flyers para heroes y tarjetas (`assets/img/fotos/`) y se guardaron 50 flyers completos para la galería (`assets/img/promos/`). Se excluyeron flyers de temporada (Halloween, Fiestas Patrias), duplicados y los que mostraban números de teléfono distintos.
- Se cambió la paleta a negro + dorado (`--ink-*`, `--gold-*`) y la tipografía de títulos a Barlow Condensed.
- Páginas: Inicio, Plantas de Luz, Elevación y Grúas, Maquinaria y Flete, Mantenimiento, Galería (con filtros y visor), Contacto (formulario a WhatsApp con ubicación y tiempo de renta).
- Se quitaron los testimonios inventados de la base; se reemplazaron por la sección "Cómo trabajamos".

**Pendiente:**
- [ ] Confirmar vigencia de la promoción de flete gratis.
- [ ] Conseguir fotos originales sin texto para mejorar la calidad.
- [ ] Definir dominio / hosting y crear el repositorio remoto.

---

## 2026-12-02 — Ajustes de header, fotos y marcas

**Hecho:**
- Header: el texto "PROYECTOS BDC" se encimaba con "Inicio" entre 1366 y 1920 px. La marca ya no se encoge (`flex-shrink: 0`), el header es más ancho (1360 px) y el menú se compacta entre 1181 y 1360 px. Se verificó que no se enciman entre 1200 y 1920 px.
- Quiénes somos: se cambió la franja panorámica recortada por `planta-industrial.jpg`, mostrada completa (sin recorte, con `aspect-ratio`).
- Barra de cifras: ahora usa `excavadora-volquete.jpg` con overlay más ligero y más altura, para que la foto tenga presencia.
- Se quitó la sección "Trabajamos con marcas líderes" del inicio.
- Hero del inicio inicia con la foto del traslado Genie; tarjetas de Plantas y Maquinaria usan `planta-traslado` y `volquete` para no repetir fotos.
- Se agregó `?v=2` a CSS/JS para que el navegador no muestre versiones viejas.

---

## 2026-12-02 — Auditoría de fotos, textos y responsividad (v3)

**Hecho:**
- Auditoría automática de cada espacio con foto (7 páginas, 1440 y 375 px): los heroes estiraban las fotos 3–6x y en celular mostraban solo 13–25% de la imagen; varias tarjetas y splits recortaban hasta la mitad (ej. la plataforma de tijera en "En renta para").
- Fotos mejoradas: se re-recortaron para quitar restos de los flyers (textos "GEN", "Genie", "TU CAR", franjas amarillas), se escalaron a 1600 px con Lanczos, enfoque suave y el mismo ajuste de color para que todas se vean coherentes. Se eliminaron `transformador-grua` (cielo de Halloween) y `mantenimiento-motor`.
- Versiones 4:3 sin recortes (`assets/img/fotos/4x3/`): si la foto no tiene proporción 4:3 se muestra completa sobre un fondo difuminado de la misma foto.
- Hero rediseñado en todas las páginas: texto a la izquierda y foto completa enmarcada a la derecha (marco dorado), con el fondo de la misma foto difuminado; controles (puntos y flechas) bajo la foto. En celular la foto va debajo del texto.
- Tarjetas, splits y heroes usan las versiones 4:3. Bandas de cifras y de llamada a la acción usan fotos panorámicas sin parallax; en celular la foto se muestra completa arriba del texto.
- Textos: cifra "R·V·S" cambiada por "6 líneas de servicio", flecha de texto cambiada por ícono, "sureste" en minúscula, concordancia en Maquinaria ("Equipo listo…"), alt de galería sin duplicar, campo "Modalidad" en el formulario de contacto.
- Responsividad: verificado sin desbordes horizontales, sin textos encimados ni texto sobre la foto del hero en 320, 375, 414, 768, 1024, 1280, 1440 y 1920 px. Botones largos ahora pueden ocupar dos líneas en celular. Galería de promociones a 2 columnas en celular.
- Sin emojis: solo íconos SVG.
- WhatsApp: todos los botones (`data-wa-link`) usan el número de las imágenes de cotización, 998 321 8897 (`BDC.whatsappNumber = "529983218897"`). Se revisó el teléfono de las 50 publicaciones de la galería: se retiraron la 49 (decía 998 331 8897) y la 19 (decía "Servicio a todo el Perú"). Quedan 48.
- Instagram: se agregó @proyectos_.bdc (https://www.instagram.com/proyectos_.bdc/) junto a Facebook en el footer de todas las páginas (ícono y texto) y en la tarjeta de contacto.

---

## 2026-12-02 — Rediseño corporativo (v4) inspirado en hercrentals.com

**Motivo:** el cliente pidió una estética más tradicional y empresarial, enfocada a la industria de renta de equipo, tomando como inspiración completa el sitio de Herc Rentals (logo, menú, elementos, páginas y experiencia).

**Hecho:**
- Se estudió el sistema de diseño de hercrentals.com: tipografía Gotham Narrow en altas y bajas, negro/blanco con grises neutros (#f6f6f6, #666, #d7d7d7), amarillo solo como acento, botones tipo píldora (amarillo sólido o contorno de 1 px), tarjetas sobrias con 6 px de radio, header de dos barras con logo centrado.
- CSS reescrito desde cero (`css/styles.css`): tipografía Barlow / Barlow Semi Condensed, paleta negro, blanco, grises y amarillo #f5b80d como acento. Sin degradados llamativos, franjas de seguridad, marcos dorados ni brillos.
- Header: barra negra con logo centrado, selector tipo píldora "Cotizar | teléfono" a la izquierda y enlaces de utilidad (Zonas de servicio, Contacto, Facebook, Instagram) a la derecha; segunda barra con el menú alineado a la izquierda, subrayado amarillo en la página activa y botón píldora "Solicitar cotización". En celular: hamburguesa a la izquierda, logo al centro y WhatsApp a la derecha, con menú desplegable.
- Hero: carrusel panorámico 3:1 (la proporción real de las fotos, sin recortes), texto por diapositiva sobre degradado oscuro a la izquierda; en celular el texto va debajo de la foto.
- Inicio reorganizado: Equipos más solicitados (tarjetas de producto), Explora nuestros equipos y servicios (mosaico de categorías), Quiénes somos con cifras, Zonas de servicio, Industrias que atendemos, banner de Mantenimiento, Cómo rentar con nosotros, Preguntas frecuentes (acordeón), franja negra de cotización y footer negro.
- Páginas interiores con la misma estructura: hero con migas de pan, tarjetas de equipo con especificaciones y botón "Cotizar", tipos de equipo en mosaico, bloque con foto, modalidades de renta, "También te puede interesar" y franja de cotización. Contacto con tarjeta de información, formulario y preguntas frecuentes.
- Se retiraron del inicio los flyers promocionales (siguen en Galería).
- JS reescrito: menú móvil, carrusel con pausa al pasar el mouse, visor de galería, filtros y formulario.
- Verificado sin desbordes ni textos encimados en 320–1920 px en las 7 páginas; todos los botones de WhatsApp van al 998 321 8897.

---

## 2026-12-02 — Generador de cotizaciones en PDF (formato F-001507)

**Hecho:**
- Nueva página `cotizar.html` con formulario por pasos (datos de la cotización, cliente, conceptos, textos), vista previa en vivo y botones Descargar PDF, Imprimir y Enviar por WhatsApp.
- El PDF replica el formato de la cotización de referencia F-001507 (A3, 842 × 1191 pt): lateral negro con folio, logo, pestañas Venta/Renta/Mantenimiento y datos de contacto; franjas doradas; título COTIZACIÓN en Times con subrayado degradado; fecha "Cancún, Q. Roo Martes, 1 de diciembre del 2026"; píldoras de datos; tabla con banda negra; Subtotal, IVA(16%) y TOTAL con líneas doradas; condiciones comerciales, requisitos, cierre y franja de marcas.
- Se genera en vectores con jsPDF (Helvetica y Times, igual que el original): texto nítido y seleccionable. Logo, pestañas, barras de contacto y franja de marcas se tomaron del PDF original (`assets/img/cotizacion/`).
- Cálculo automático: importe = equipos × precio unitario; subtotal, IVA 16% opcional y total en MXN. Columna "Cant." muestra el periodo (ej. "28 días") o "2 × 1 mes".
- Folio consecutivo automático (inicia en F-001508, se guarda por navegador), fecha del día, título de tabla y texto de presentación automáticos (editables), borrador guardado.
- Con muchos conceptos el documento se compacta para caber en una hoja; si aun así no cabe, avisa.
- Los botones "Cotizar" del header, "Generar cotización" del menú, las tarjetas de equipo (llegan con el equipo precargado) y la franja de cierre de cada página llevan a la nueva sección. Los botones "por WhatsApp" siguen enviando a WhatsApp.
- Verificado: PDF comparado contra el original lado a lado; prueba con 7 conceptos; sin desbordes en 320–1920 px.

---

## 2026-12-02 — Cotizador en línea para clientes (v6)

**Motivo:** el cotizador no debe dejar que el cliente edite el documento; la cotización se arma sola con lo que el cliente selecciona.

**Hecho:**
- `cotizar.html` ahora es un asistente de 4 pasos: 1) servicio (Plantas de luz, Equipo eléctrico, Plataformas de elevación, Grúas, Maquinaria y flete, Mantenimiento), 2) equipos del catálogo con modalidad (renta por día, semana o mes, compra o servicio), cantidad y duración, 3) resumen con subtotal, IVA y total, 4) datos del cliente (nombre o empresa, teléfono, correo, zona y dirección).
- El cliente no edita precios, textos, folio ni fecha: folio automático, fecha del día, título de la tabla, texto de presentación, condiciones (la del diésel solo si renta plantas) y requisitos se generan solos. La vista previa del formato F-001507 se llena en vivo.
- Flete de entrega y recolección automático según la zona; sin costo en la renta de plantas de luz en Cancún, Playa del Carmen y Tulum (promoción).
- Lista de precios en `js/precios.js` con valores DE EJEMPLO (ficticios), lista para reemplazarse por los precios reales.
- Las tarjetas "Cotizar" del sitio abren el cotizador con ese equipo ya agregado; las franjas de cierre abren el servicio correspondiente.
- Validación antes de descargar (equipo, nombre, teléfono de 10 dígitos, correo, zona). Botones: Descargar PDF, Enviar por WhatsApp (con resumen) e Imprimir.
- Verificado: PDF generado por un cliente simulado (3 equipos + flete en promoción) revisado contra el formato; sin desbordes de 320 a 1920 px.

**Pendiente:**
- [ ] Reemplazar los precios de ejemplo de `js/precios.js` por los precios reales.
- [ ] Folio consecutivo real requiere un servidor (hoy se genera con fecha y hora).

---

## 2026-12-02 — Cotizador sin flete

- Se quitó del cotizador la casilla "Incluir flete", el cálculo por zona y la promoción de flete. La zona queda solo como dato de ubicación del cliente (`js/precios.js` ya no tiene precios de flete).
- En las condiciones comerciales se agrega "No incluye servicio de traslado." (no aparece si el cliente agrega a propósito el servicio de remolque y flete del catálogo de Maquinaria).
- Nota en la página: "No incluyen servicio de traslado."
- Botones de WhatsApp: se reemplazó el ícono de globo de chat por el logotipo oficial de WhatsApp en todo el sitio (header, botones, footer, contacto, cotizador y botón flotante).
- Header: el ícono de WhatsApp ahora mide 20 px, igual que Facebook e Instagram (en celular queda en 22 px con área de toque de 40 px).

---

## 2026-12-02 — "Cotizar en línea" más visible en celular

- Barra fija inferior en celular (≤960 px) en todas las páginas: botón amarillo "Cotizar en línea" + botón de WhatsApp. Reemplaza al botón flotante en celular; en el cotizador no aparece porque ya tiene su propia barra.
- Portadas: el botón principal ahora es "Cotizar en línea" (abre el cotizador con el servicio de la página) y WhatsApp queda como segunda opción.
- Menú desplegable en celular: "Cotizar en línea" en amarillo y al principio.
- Verificado sin desbordes en 320–1920 px; en escritorio el botón sigue a la derecha del menú.
