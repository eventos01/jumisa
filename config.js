/**
 * CONFIGURACIÓN CENTRAL DE LA APP — JORNADA TÉCNICA JUMISA × MAPEI
 * =================================================================
 * Edita únicamente este archivo para:
 *  - Cambiar entre Lanzamiento 1 (Invitación) y Lanzamiento 2 (Recordatorio)
 *  - Sustituir logos, imagen de portada o foto del kit del sorteo
 *  - Actualizar el teléfono de WhatsApp o correo antes de publicar a clientes
 *  - Desactivar los parámetros de vista previa (?preview=1 / ?fase=2) en producción
 */
window.APP_CONFIG = {
  // 1 = Lanzamiento 1 (Invitación inicial)
  // 2 = Lanzamiento 2 (Recordatorio, cuenta atrás y confirmación)
  FASE_ACTIVA: 1,

  // Poner en false antes de publicar el enlace definitivo a clientes
  PERMITIR_PREVIEW: true,

  // Datos del evento
  EVENTO: {
    titulo: "Jornada Técnica Práctica para Instaladores",
    etiquetaFase1: "Próxima jornada técnica Jumisa - Mapei",
    etiquetaFase2: "¡Últimos días! Confirma tu plaza",
    lema: "¿Cuánto te cuesta un fallo en obra?",
    sublema: "Soluciones reales para los problemas de cada día.",
    descripcion:
      "¿Cuánto tiempo y dinero puede costar una mala elección de producto o un soporte mal preparado? Hemos preparado una formación práctica para instaladores, centrada precisamente en esos problemas que aparecen en el día a día de una obra.",
    // Fecha y hora en formato ISO con zona horaria de España peninsular (CET +01:00)
    fechaInicioISO: "2027-01-21T15:30:00+01:00",
    fechaFinISO: "2027-01-21T18:00:00+01:00",
    fechaTexto: "Jueves, 21 de enero de 2027",
    horarioTexto: "De 15:30 a 18:00 h",
    sedeNombre: "Jumisa · Oficinas y Almacén",
    direccionTexto: "C/ Rey Pastor, 40 · 28914 Leganés (Madrid)",
    mapsUrl: "https://maps.app.goo.gl/5e2CYY8kUiby8WZcA"
  },

  // Canales de recepción de registros
  // IMPORTANTE LOPD: antes del envío definitivo a clientes, sustituir por correo y WhatsApp corporativos
  CONTACTO: {
    whatsappNumero: "34611769813", // Sin '+' ni espacios (prefijo 34 + 611769813)
    emailDestino: "gemayrafa@gmail.com"
  },

  // Activos gráficos: coloca aquí tus PNG/JPG oficiales en /assets.
  // Si aún no se han copiado los PNG/JPG, la app usará automáticamente los SVG de respaldo.
  ASSETS: {
    logoJumisaRojo: "assets/logo-jumisa-rojo.png",
    logoJumisaRojoFallback: "assets/logo-jumisa-rojo.svg",
    logoJumisaBlanco: "assets/logo-jumisa-blanco.png",
    logoJumisaBlancoFallback: "assets/logo-jumisa-blanco.svg",
    logoMapei: "assets/logo_mapei_2.jpg", // Alternativa fondo azul disponible: "assets/logo_mapei_1.jpg"
    logoMapeiFallback: "assets/logo-mapei.svg",
    // Dejar vacío "" para usar el fondo degradado rojo corporativo, o poner ej. "assets/hero-portada.jpg"
    heroImagen: "",
    // Dejar vacío "" para mostrar el recuadro provisional, o poner ej. "assets/kit-sorteo.png"
    sorteoImagen: ""
  },

  // Bloque del sorteo (modular y editable cuando se defina el kit)
  SORTEO: {
    cabecera: "Sorteo entre asistentes",
    etiquetaPremio: "Premio por desvelar",
    tituloPlaceholder: "Kit Profesional (Promoción / Herramienta / Trabajo)",
    subtituloPlaceholder: "Espacio reservado para imagen y detalle del kit Jumisa + Mapei",
    descripcion:
      "Al apuntarte recibirás tu código personal de invitación, que podrás guardar como imagen en tu móvil. Al llegar a Jumisa registraremos tu código en papeleta física para el sorteo presencial al finalizar la jornada.",
    prefijoCodigo: "JUM"
  },

  // Datos legales oficiales (fuente: https://jumisa.com/politica-de-privacidad/)
  LEGAL: {
    razonSocial: "JUMISA DECOR, S.L.",
    cif: "B-80996572",
    domicilio: "C/ Rey Pastor, 40 – 28914, Leganés (Madrid)",
    emailDerechos: "jumisa@jumisa.com",
    telefono: "91 543 23 25 / 659 998 999",
    urlPolitica: "https://jumisa.com/politica-de-privacidad/"
  },

  // Analítica anónima sin cookies (GoatCounter — compatible LOPD/RGPD sin banner de cookies)
  ANALITICA: {
    goatcounterEndpoint: "https://jumisa.goatcounter.com/count",
    // Excluye visitas locales (file:///) y vistas de revisión MKT (?preview=1 / ?embed=1)
    excluirPreviewYLocal: true
  }
};
