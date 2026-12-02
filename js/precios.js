// ============================================================
// PROYECTOS BDC — Catálogo y lista de precios del cotizador
// ------------------------------------------------------------
// IMPORTANTE: los precios de este archivo son DE EJEMPLO (ficticios).
// Reemplázalos por los precios reales de la empresa. Todos los montos
// son en pesos mexicanos (MXN), antes de IVA.
//
// Cada equipo tiene una o más modalidades de precio:
//   dia / semana / mes  -> renta (precio por equipo por cada día, semana o mes)
//   venta               -> compra (precio por pieza)
//   servicio            -> servicio (precio por servicio)
// ============================================================
window.BDC_PRECIOS = {
  vigenciaDias: 10,
  iva: 0.16,

  categorias: [
    {
      id: "plantas", nombre: "Plantas de luz", titulo: "GENERADORES", icono: "bolt",
      equipos: [
        { id: "planta-30", nombre: "Planta de luz 30 kVA en remolque", detalle: "Diésel, insonorizada. Ideal para eventos y obra.", img: "planta-traslado",
          precios: { dia: 1800, semana: 9000, mes: 28000 } },
        { id: "planta-80", nombre: "Planta de luz 80 kVA en remolque", detalle: "Diésel, insonorizada. Comercios y construcción.", img: "planta-industrial",
          precios: { dia: 3200, semana: 16000, mes: 48000, venta: 385000 } },
        { id: "planta-150", nombre: "Planta de luz 150 kVA en remolque", detalle: "Diésel, insonorizada. Industria y respaldo.", img: "planta-cummins",
          precios: { dia: 5500, semana: 27000, mes: 82000, venta: 620000 } },
        { id: "generador-portatil", nombre: "Generador portátil Dual Fuel 9,375 W", detalle: "Champion. Gasolina o gas propano, arranque eléctrico.", img: "champion-dualfuel",
          precios: { dia: 650, semana: 3200, mes: 9500, venta: 32000 } }
      ]
    },
    {
      id: "electrico", nombre: "Equipo eléctrico", titulo: "EQUIPO ELÉCTRICO", icono: "plug",
      equipos: [
        { id: "torre-iluminacion", nombre: "Torre de iluminación LED", detalle: "4 lámparas LED, mástil de 9 m.", img: null,
          precios: { dia: 900, semana: 4500, mes: 13500 } },
        { id: "tablero", nombre: "Tablero de distribución trifásico", detalle: "F1 / F2 / F3 / N, conexiones Camlock y multicontactos.", img: "tablero-electrico",
          precios: { dia: 600, semana: 3000, mes: 9000, venta: 45000 } },
        { id: "transformador", nombre: "Transformador 150 kVA", detalle: "Entrega y colocación con grúa.", img: "grua-elevacion",
          precios: { mes: 18000, venta: 165000 } }
      ]
    },
    {
      id: "plataformas", nombre: "Plataformas de elevación", titulo: "PLATAFORMAS DE ELEVACIÓN", icono: "updown",
      equipos: [
        { id: "tijera-3246", nombre: "Plataforma de tijera eléctrica Genie GS-3246", detalle: "Altura de trabajo 11.7 m. Interiores.", img: "plataforma-tijera",
          precios: { dia: 1500, semana: 6500, mes: 18500 } },
        { id: "tijera-4069", nombre: "Plataforma de tijera diésel Genie GS-4069DC", detalle: "Altura de trabajo 14 m. Exteriores.", img: "genie-gs4069",
          precios: { dia: 2300, semana: 9800, mes: 27500 } },
        { id: "articulada", nombre: "Plataforma de brazo articulado 13.7 m", detalle: "Alcance sobre obstáculos.", img: "brazo-articulado",
          precios: { dia: 2900, semana: 12500, mes: 36000 } },
        { id: "telescopica", nombre: "Plataforma telescópica Genie S-85", detalle: "Altura de trabajo 27.9 m.", img: "genie-traslado",
          precios: { dia: 5200, semana: 23000, mes: 65000 } },
        { id: "manipulador", nombre: "Manipulador telescópico 4 t", detalle: "Carga y colocación de material en altura.", img: "telehandler-noche",
          precios: { dia: 4200, semana: 18500, mes: 52000 } }
      ]
    },
    {
      id: "gruas", nombre: "Grúas", titulo: "GRÚAS", icono: "cube",
      equipos: [
        { id: "grua-articulada", nombre: "Servicio de grúa articulada (hasta 4 h)", detalle: "Izaje de equipos, plantas y materiales.", img: "grua-elevacion",
          precios: { servicio: 6500 } },
        { id: "grua-articulada-jornada", nombre: "Servicio de grúa articulada (jornada de 8 h)", detalle: "Maniobras prolongadas en obra.", img: "grua-elevacion",
          precios: { servicio: 11000 } },
        { id: "grua-plataforma", nombre: "Servicio de grúa de plataforma", detalle: "Carga, traslado y colocación local.", img: "grua-plataforma",
          precios: { servicio: 4800 } }
      ]
    },
    {
      id: "maquinaria", nombre: "Maquinaria y flete", titulo: "MAQUINARIA PESADA", icono: "truck",
      equipos: [
        { id: "excavadora", nombre: "Excavadora 20 t", detalle: "Movimiento de tierra y excavaciones. Incluye operador.", img: "excavadora-volquete",
          precios: { dia: 7500, semana: 36000, mes: 120000 } },
        { id: "volquete", nombre: "Volquete 14 m³", detalle: "Acarreo de material y escombro. Incluye operador.", img: "volquete",
          precios: { dia: 4200, semana: 21000, mes: 68000 } },
        { id: "flete", nombre: "Servicio de remolque y flete local", detalle: "Traslado de plantas, plataformas o maquinaria.", img: "remolque-flete",
          precios: { servicio: 3500 } }
      ]
    },
    {
      id: "mantenimiento", nombre: "Mantenimiento", titulo: "MANTENIMIENTO A PLANTAS", icono: "wrench",
      equipos: [
        { id: "mant-50", nombre: "Mantenimiento preventivo, planta hasta 50 kVA", detalle: "Cambio de aceite y filtros, revisión general y pruebas.", img: "mantenimiento-tecnico",
          precios: { servicio: 3800 } },
        { id: "mant-150", nombre: "Mantenimiento preventivo, planta de 51 a 150 kVA", detalle: "Cambio de aceite y filtros, revisión general y pruebas.", img: "mantenimiento-tecnico",
          precios: { servicio: 6500 } },
        { id: "mant-300", nombre: "Mantenimiento preventivo, planta de 151 a 300 kVA", detalle: "Cambio de aceite y filtros, revisión general y pruebas.", img: "planta-industrial",
          precios: { servicio: 9800 } },
        { id: "diagnostico", nombre: "Diagnóstico de falla (mantenimiento correctivo)", detalle: "Refacciones se cotizan por separado.", img: "generadores-portatiles",
          precios: { servicio: 2500 } }
      ]
    }
  ],

  // Flete de entrega y recolección según la zona (precio por viaje redondo)
  zonas: [
    { id: "cancun", nombre: "Cancún", flete: 1500, promo: true },
    { id: "puerto-morelos", nombre: "Puerto Morelos", flete: 2200, promo: false },
    { id: "playa", nombre: "Playa del Carmen", flete: 3200, promo: true },
    { id: "tulum", nombre: "Tulum", flete: 4800, promo: true },
    { id: "otra", nombre: "Otra zona del sureste", flete: null, promo: false }
  ],
  // Promoción: flete sin costo en la renta de plantas de luz en las zonas marcadas con promo
  promoFleteCategorias: ["plantas"]
};
