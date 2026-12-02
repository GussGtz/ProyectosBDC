# Sitio Web — Proyectos BDC

Sitio estático (HTML/CSS/JS puro, sin frameworks) para **Proyectos BDC — Equipos y maquinarias para tus proyectos**: renta, venta y servicio de plantas de luz, plataformas de elevación, grúas, maquinaria pesada, remolque y flete, y mantenimiento a plantas generadoras en Cancún, Riviera Maya y el sureste de México.

Basado en la estructura del sitio de Grupo Bracon, rediseñado con la identidad de BDC (negro + dorado, logo del engrane).

## Estructura

```
proyectos-bdc/
├── index.html          Inicio
├── generadores.html    Plantas de luz, generadores, tableros, transformadores
├── elevacion.html      Plataformas de elevación (Genie) y grúas
├── maquinaria.html     Maquinaria pesada, volquetes, remolque y flete
├── mantenimiento.html  Mantenimiento a plantas generadoras
├── galeria.html        Galería de equipos y promociones (con filtros)
├── contacto.html       Formulario -> WhatsApp
├── cotizar.html        Cotizador en línea para clientes, genera PDF (formato F-001507)
├── css/styles.css
├── js/main.js          Número de WhatsApp en la constante BDC
├── js/cotizacion.js    Lógica del cotizador y PDF vectorial (jsPDF)
├── js/precios.js       Catálogo y lista de precios (HOY CON PRECIOS DE EJEMPLO)
├── css/cotizacion.css  Estilos del cotizador y del documento
└── assets/img/
    ├── logo-bdc.png    Logo completo (fondo transparente)
    ├── logo-gear.png   Engrane (header)
    ├── favicon.png
    ├── fotos/          Fotos recortadas de las publicaciones de Facebook
    └── promos/         Publicaciones completas de Facebook (galería)
```

## Cómo verlo

```
python3 -m http.server 5190
```

Luego visita `http://localhost:5190`.

## Datos de contacto usados

- WhatsApp / teléfono: 998 321 8897 (`js/main.js` → `BDC.whatsappNumber`)
- Correo: proyectoss.bdc@gmail.com
- Facebook: https://www.facebook.com/siape.cun
- Instagram: https://www.instagram.com/proyectos_.bdc/

## Pendiente por confirmar con el cliente

- Dominio y hosting donde se publicará.
- Vigencia de la promoción "Si nos rentas, te regalamos el flete".
- Marcas de equipo que se muestran en la sección "Trabajamos con marcas líderes" (tomadas de las fotos).
- Fotos originales en alta calidad sin textos (las actuales son recortes de los flyers de Facebook).

## Precios del cotizador

Los precios del cotizador están en `js/precios.js` y hoy son **de ejemplo (ficticios)**. Para usar los reales, edita los montos de cada equipo (`dia`, `semana`, `mes`, `venta`, `servicio`) y el flete por zona. Todos los montos son en MXN antes de IVA.
