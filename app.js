/* ==========================================================================
   LÓGICA PRINCIPAL — PWA JORNADA TÉCNICA JUMISA × MAPEI
   Compatible tanto con apertura directa (file:///) como en servidor HTTPS
   ========================================================================== */
(function () {
  'use strict';

  const CFG = window.APP_CONFIG;
  if (!CFG) return;

  const STORAGE_KEY = 'jumisa_mapei_2027_ticket_v1';

  // Estado de la aplicación
  let activePhase = CFG.FASE_ACTIVA === 2 ? 2 : 1;
  let guidesVisible = false;
  let regExpanded = false;
  let lopdExpanded = false;
  let currentTicket = loadSavedTicket();
  let countdownTimer = null;
  let toastTimer = null;
  let isPreviewOrEmbed = false;
  let analyticsEnabled = false;
  let analyticsReady = false;
  let analyticsQueue = [];
  let regOpenTracked = false;

  // Referencias DOM
  const els = {
    previewBar: document.getElementById('previewBar'),
    prevBtnFase1: document.getElementById('prevBtnFase1'),
    prevBtnFase2: document.getElementById('prevBtnFase2'),
    prevBtnGuias: document.getElementById('prevBtnGuias'),

    logoHeaderJumisa: document.getElementById('logoHeaderJumisa'),
    logoHeaderMapei: document.getElementById('logoHeaderMapei'),
    logoFooterJumisa: document.getElementById('logoFooterJumisa'),

    heroSection: document.getElementById('heroSection'),
    heroBadgeText: document.getElementById('heroBadgeText'),
    heroTitle: document.getElementById('heroTitle'),
    heroSubtitle: document.getElementById('heroSubtitle'),
    heroDesc: document.getElementById('heroDesc'),
    countdownBox: document.getElementById('countdownBox'),
    countdownTitle: document.getElementById('countdownTitle'),
    cdDays: document.getElementById('cdDays'),
    cdHours: document.getElementById('cdHours'),
    cdMins: document.getElementById('cdMins'),
    cdSecs: document.getElementById('cdSecs'),
    heroCtaBtn: document.getElementById('heroCtaBtn'),
    heroCtaNote: document.getElementById('heroCtaNote'),

    raffleHeader: document.getElementById('raffleHeader'),
    rafflePill: document.getElementById('rafflePill'),
    rafflePlaceholder: document.getElementById('rafflePlaceholder'),
    rafflePlaceholderTitle: document.getElementById('rafflePlaceholderTitle'),
    rafflePlaceholderSub: document.getElementById('rafflePlaceholderSub'),
    raffleImg: document.getElementById('raffleImg'),
    raffleDesc: document.getElementById('raffleDesc'),

    eventDateText: document.getElementById('eventDateText'),
    eventTimeText: document.getElementById('eventTimeText'),
    eventVenueName: document.getElementById('eventVenueName'),
    eventAddressText: document.getElementById('eventAddressText'),
    eventMapsLink: document.getElementById('eventMapsLink'),
    calendarActionWrap: document.getElementById('calendarActionWrap'),
    btnDownloadIcs: document.getElementById('btnDownloadIcs'),

    registroSection: document.getElementById('registroSection'),
    savedTicketBar: document.getElementById('savedTicketBar'),
    savedTicketCode: document.getElementById('savedTicketCode'),
    btnRecoverTicket: document.getElementById('btnRecoverTicket'),

    regTreeBtn: document.getElementById('regTreeBtn'),
    regTreeArrow: document.getElementById('regTreeArrow'),
    regTreeTitle: document.getElementById('regTreeTitle'),
    regTreeHint: document.getElementById('regTreeHint'),
    regTreeBadge: document.getElementById('regTreeBadge'),
    regTreeBody: document.getElementById('regTreeBody'),
    formIntroText: document.getElementById('formIntroText'),

    inpName: document.getElementById('inpName'),
    inpCompany: document.getElementById('inpCompany'),
    inpSeats: document.getElementById('inpSeats'),
    inpStatus: document.getElementById('inpStatus'),
    formError: document.getElementById('formError'),
    chkLopd: document.getElementById('chkLopd'),
    consentCompany: document.getElementById('consentCompany'),
    btnWhatsApp: document.getElementById('btnWhatsApp'),
    btnEmail: document.getElementById('btnEmail'),
    waBtnText: document.getElementById('waBtnText'),
    emailBtnText: document.getElementById('emailBtnText'),

    ticketPanel: document.getElementById('ticketPanel'),
    ticketChannelTag: document.getElementById('ticketChannelTag'),
    ticketCodeDisplay: document.getElementById('ticketCodeDisplay'),
    ticketMetaDisplay: document.getElementById('ticketMetaDisplay'),
    btnDownloadPng: document.getElementById('btnDownloadPng'),
    btnCopyCode: document.getElementById('btnCopyCode'),

    lopdTreeBtn: document.getElementById('lopdTreeBtn'),
    lopdTreeArrow: document.getElementById('lopdTreeArrow'),
    lopdTreeBody: document.getElementById('lopdTreeBody'),
    lopdResp: document.getElementById('lopdResp'),
    lopdEmail: document.getElementById('lopdEmail'),
    footerLegalLine: document.getElementById('footerLegalLine'),

    legalModal: document.getElementById('legalModal'),
    modalTitle: document.getElementById('modalTitle'),
    modalBody: document.getElementById('modalBody'),
    btnCloseModal: document.getElementById('btnCloseModal'),
    toast: document.getElementById('toast')
  };

  /* ------------------------------------------------------------------------
     1. INICIALIZACIÓN DESDE CONFIG Y PARÁMETROS URL
     ------------------------------------------------------------------------ */
  function init() {
    applyStaticConfig();
    readUrlParams();
    renderPhase(activePhase);
    renderGuides(guidesVisible);
    renderSavedTicketState();
    bindEvents();
    initAnalytics();
    registerServiceWorker();
  }

  function setImageWithFallback(imgEl, primarySrc, fallbackSrc) {
    if (!imgEl) return;
    imgEl.onerror = function () {
      if (fallbackSrc && imgEl.getAttribute('data-fallback-used') !== '1') {
        imgEl.setAttribute('data-fallback-used', '1');
        imgEl.src = fallbackSrc;
      }
    };
    imgEl.removeAttribute('data-fallback-used');
    imgEl.src = primarySrc;
  }

  function applyStaticConfig() {
    const { EVENTO, ASSETS, SORTEO, LEGAL } = CFG;

    // Logos (usan automáticamente los PNG/JPG oficiales si están en assets/, con respaldo SVG)
    setImageWithFallback(els.logoHeaderJumisa, ASSETS.logoJumisaRojo, ASSETS.logoJumisaRojoFallback);
    setImageWithFallback(els.logoHeaderMapei, ASSETS.logoMapei, ASSETS.logoMapeiFallback);
    setImageWithFallback(els.logoFooterJumisa, ASSETS.logoJumisaBlanco, ASSETS.logoJumisaBlancoFallback);

    // Fondo Hero opcional
    if (ASSETS.heroImagen) {
      els.heroSection.style.backgroundImage = 'url("' + ASSETS.heroImagen + '")';
      els.heroSection.classList.add('has-bg-image');
    }

    // Textos principales
    els.heroTitle.textContent = EVENTO.lema;
    els.heroSubtitle.textContent = EVENTO.sublema;
    els.heroDesc.textContent = EVENTO.descripcion;
    els.countdownTitle.textContent = 'Cuenta atrás · ' + EVENTO.fechaTexto;

    // Sorteo
    els.raffleHeader.textContent = '🎁 ' + SORTEO.cabecera;
    els.rafflePill.textContent = SORTEO.etiquetaPremio;
    els.rafflePlaceholderTitle.textContent = SORTEO.tituloPlaceholder;
    els.rafflePlaceholderSub.textContent = SORTEO.subtituloPlaceholder;

    if (ASSETS.sorteoImagen) {
      els.raffleImg.src = ASSETS.sorteoImagen;
      els.raffleImg.classList.remove('is-hidden');
      els.rafflePlaceholder.classList.add('is-hidden');
    }

    // Fecha y lugar
    els.eventDateText.textContent = EVENTO.fechaTexto;
    els.eventTimeText.textContent = 'Horario: ' + EVENTO.horarioTexto.toLowerCase();
    els.eventVenueName.textContent = EVENTO.sedeNombre;
    els.eventAddressText.textContent = EVENTO.direccionTexto;
    els.eventMapsLink.href = EVENTO.mapsUrl;

    // Legal
    els.consentCompany.textContent = LEGAL.razonSocial;
    els.lopdResp.textContent = LEGAL.razonSocial + ' (CIF ' + LEGAL.cif + ' · ' + LEGAL.domicilio + ')';
    els.lopdEmail.textContent = LEGAL.emailDerechos;
    els.footerLegalLine.textContent = LEGAL.razonSocial + ' · CIF ' + LEGAL.cif;
  }

  function readUrlParams() {
    const params = new URLSearchParams(window.location.search);

    if (params.get('embed') === '1') {
      isPreviewOrEmbed = true;
      document.body.classList.add('is-embedded');
    }

    if (params.get('preview') === '1') {
      isPreviewOrEmbed = true;
    }

    if (!CFG.PERMITIR_PREVIEW) return;

    const faseParam = params.get('fase');
    if (faseParam === '1' || faseParam === '2') {
      activePhase = Number(faseParam);
    }

    if (params.get('guias') === '1') {
      guidesVisible = true;
    }

    if (params.get('preview') === '1') {
      els.previewBar.classList.add('is-visible');
    }
  }

  /* ------------------------------------------------------------------------
     2. GESTIÓN DE FASES (LANZAMIENTO 1 VS LANZAMIENTO 2)
     ------------------------------------------------------------------------ */
  function renderPhase(phase) {
    activePhase = phase;
    const { EVENTO } = CFG;

    els.prevBtnFase1.classList.toggle('is-active', phase === 1);
    els.prevBtnFase2.classList.toggle('is-active', phase === 2);

    if (phase === 1) {
      els.heroBadgeText.textContent = EVENTO.etiquetaFase1;
      els.heroCtaBtn.textContent = 'Me interesa asistir';
      els.heroCtaNote.textContent = 'Te llevará menos de 30 segundos · Plazas limitadas';
      els.countdownBox.classList.add('is-hidden');
      els.calendarActionWrap.classList.add('is-hidden');
      stopCountdown();

      els.regTreeTitle.textContent = 'Reserva tu plaza y consigue tu código';
      els.formIntroText.textContent = 'Te invitamos a esta jornada práctica en Jumisa. Indícanos tus datos para reservar tu invitación.';
      els.inpStatus.innerHTML =
        '<option value="Sí, asistiré">Sí, asistiré</option>' +
        '<option value="Por confirmar">Por confirmar</option>';
      els.waBtnText.textContent = 'Reservar por WhatsApp';
      els.emailBtnText.textContent = 'Reservar por Email';
    } else {
      els.heroBadgeText.textContent = EVENTO.etiquetaFase2;
      els.heroCtaBtn.textContent = 'Confirmar mi asistencia ahora';
      els.heroCtaNote.textContent = 'Confirmación rápida · Presenta tu código el 21 de enero';
      els.countdownBox.classList.remove('is-hidden');
      els.calendarActionWrap.classList.remove('is-hidden');
      startCountdown();

      els.regTreeTitle.textContent = 'Confirma tu plaza para el evento';
      els.formIntroText.textContent = 'Confirma tu asistencia definitiva y presenta tu código en recepción al llegar a Jumisa.';
      els.inpStatus.innerHTML =
        '<option value="Confirmo asistencia">Confirmo asistencia</option>' +
        '<option value="No podré asistir">No podré asistir</option>';
      els.waBtnText.textContent = 'Confirmar por WhatsApp';
      els.emailBtnText.textContent = 'Confirmar por Email';
    }

    updateTreeHint();
  }

  function renderGuides(show) {
    guidesVisible = show;
    document.body.classList.toggle('show-guides', show);
    els.prevBtnGuias.classList.toggle('is-active', show);
  }

  /* ------------------------------------------------------------------------
     3. CUENTA ATRÁS EN TIEMPO REAL (LANZAMIENTO 2)
     ------------------------------------------------------------------------ */
  function startCountdown() {
    stopCountdown();
    updateCountdownDigits();
    countdownTimer = window.setInterval(updateCountdownDigits, 1000);
  }

  function stopCountdown() {
    if (countdownTimer) {
      window.clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  function updateCountdownDigits() {
    const target = new Date(CFG.EVENTO.fechaInicioISO).getTime();
    const diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    els.cdDays.textContent = String(d).padStart(2, '0');
    els.cdHours.textContent = String(h).padStart(2, '0');
    els.cdMins.textContent = String(m).padStart(2, '0');
    els.cdSecs.textContent = String(s).padStart(2, '0');
  }

  /* ------------------------------------------------------------------------
     4. ÁRBOLES PLEGABLES (REGISTRO Y LOPD)
     ------------------------------------------------------------------------ */
  function setRegExpanded(open, shouldScroll) {
    regExpanded = open;
    els.regTreeBtn.setAttribute('aria-expanded', String(open));
    els.regTreeBody.classList.toggle('is-hidden', !open);
    els.regTreeArrow.textContent = open ? '▼' : '▶';
    els.regTreeBadge.textContent = open ? 'Ocultar' : 'Abrir';
    updateTreeHint();

    if (open && !regOpenTracked) {
      regOpenTracked = true;
      trackEvent('abrir-registro', 'Abrir formulario de registro');
    }

    if (open && shouldScroll) {
      els.registroSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(function () {
        if (els.inpName && !els.inpName.value) {
          els.inpName.focus({ preventScroll: true });
        }
      }, 360);
    }
  }

  function updateTreeHint() {
    if (regExpanded) {
      els.regTreeHint.textContent = 'Completa tus datos para obtener tu código de sorteo';
    } else {
      els.regTreeHint.textContent =
        activePhase === 1
          ? 'Pulsa aquí o en «Me interesa asistir» para desplegar'
          : 'Pulsa aquí o en «Confirmar mi asistencia ahora» para desplegar';
    }
  }

  function setLopdExpanded(open) {
    lopdExpanded = open;
    els.lopdTreeBtn.setAttribute('aria-expanded', String(open));
    els.lopdTreeBody.classList.toggle('is-hidden', !open);
    els.lopdTreeArrow.textContent = open ? '▼' : '▶';
  }

  /* ------------------------------------------------------------------------
     5. GESTIÓN DE CÓDIGO PERSONAL, ENVÍO WHATSAPP / EMAIL Y PNG DESCARGABLE
     ------------------------------------------------------------------------ */
  function loadSavedTicket() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveTicket(ticket) {
    currentTicket = ticket;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ticket));
    } catch (e) {
      // Si el navegador bloquea almacenamiento local, el boleto sigue funcionando y descargándose en PNG
    }
    renderSavedTicketState();
  }

  function renderSavedTicketState() {
    if (currentTicket && currentTicket.code) {
      els.savedTicketCode.textContent = currentTicket.code;
      els.savedTicketBar.classList.remove('is-hidden');
      if (currentTicket.name && !els.inpName.value) {
        els.inpName.value = currentTicket.name;
      }
      if (currentTicket.company && !els.inpCompany.value) {
        els.inpCompany.value = currentTicket.company;
      }
    } else {
      els.savedTicketBar.classList.add('is-hidden');
    }
  }

  function generateCode() {
    // Reutilizar código si el mismo dispositivo ya obtuvo uno, evitando duplicados entre Fase 1 y Fase 2
    if (currentTicket && currentTicket.code) {
      return currentTicket.code;
    }
    const prefix = (CFG.SORTEO && CFG.SORTEO.prefijoCodigo) || 'JUM';
    const num = Math.floor(1000 + Math.random() * 9000);
    return prefix + '-' + num;
  }

  function hideFormError() {
    els.formError.classList.add('is-hidden');
    els.formError.textContent = '';
  }

  function showFormError(msg) {
    els.formError.textContent = msg;
    els.formError.classList.remove('is-hidden');
  }

  function handleSend(channel) {
    hideFormError();

    if (!els.chkLopd.checked) {
      showFormError('Debes aceptar la Política de Privacidad y las Bases del Sorteo antes de continuar.');
      return;
    }

    const name = els.inpName.value.trim();
    if (name.length < 2) {
      showFormError('Por favor, indica tu nombre y apellidos.');
      els.inpName.focus();
      return;
    }

    const company = els.inpCompany.value.trim();
    const seats = els.inpSeats.value;
    const status = els.inpStatus.value;
    const code = generateCode();

    const ticket = {
      code: code,
      name: name,
      company: company,
      seats: seats,
      status: status,
      phase: activePhase,
      channel: channel === 'whatsapp' ? 'WhatsApp' : 'Email',
      createdAt: new Date().toISOString()
    };

    saveTicket(ticket);
    showTicketPanel(ticket);

    // Construir mensaje limpio
    const faseTxt = activePhase === 1 ? 'Invitación (Lanzamiento 1)' : 'Confirmación (Lanzamiento 2)';
    const lines = [
      'Hola, envío mi solicitud para la ' + CFG.EVENTO.titulo + ' (Jumisa × Mapei):',
      '',
      '• Fecha: ' + CFG.EVENTO.fechaTexto + ' (' + CFG.EVENTO.horarioTexto + ')',
      '• Tipo: ' + faseTxt,
      '• Nombre: ' + name,
      '• Empresa: ' + (company || 'No indicada'),
      '• Asistentes: ' + seats,
      '• Respuesta: ' + status,
      '• Código personal sorteo: ' + code,
      '• Consentimiento LOPD (' + CFG.LEGAL.razonSocial + '): Aceptado expresamente'
    ];
    const bodyText = lines.join('\n');

    if (channel === 'whatsapp') {
      trackEvent('enviar-whatsapp', 'Solicitud enviada por WhatsApp');
      const waUrl = 'https://wa.me/' + CFG.CONTACTO.whatsappNumero + '?text=' + encodeURIComponent(bodyText);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast('Se ha abierto WhatsApp. Recuerda guardar también tu boleto como imagen PNG.');
    } else {
      trackEvent('enviar-email', 'Solicitud enviada por Email');
      const subject = 'Invitación Jornada Jumisa × Mapei (' + code + ') — ' + name;
      const mailUrl =
        'mailto:' +
        encodeURIComponent(CFG.CONTACTO.emailDestino) +
        '?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(bodyText);
      window.location.href = mailUrl;
      showToast('Se ha abierto tu correo. Recuerda guardar tu boleto como imagen PNG.');
    }
  }

  function showTicketPanel(ticket) {
    els.ticketChannelTag.textContent = ticket.channel || 'Código activo';
    els.ticketCodeDisplay.textContent = ticket.code;
    els.ticketMetaDisplay.textContent =
      CFG.EVENTO.fechaTexto + ' · ' + CFG.EVENTO.horarioTexto + ' · Presentar en recepción';
    els.ticketPanel.classList.remove('is-hidden');
    els.ticketPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ------------------------------------------------------------------------
     6. DESCARGA DEL BOLETO COMO IMAGEN PNG (CANVAS 100% LOCAL SIN TAINT)
     ------------------------------------------------------------------------ */
  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = typeof r === 'number' ? { tl: r, tr: r, br: r, bl: r } : r;
    ctx.beginPath();
    ctx.moveTo(x + radius.tl, y);
    ctx.lineTo(x + w - radius.tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius.tr);
    ctx.lineTo(x + w, y + h - radius.br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius.br, y + h);
    ctx.lineTo(x + radius.bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius.bl);
    ctx.lineTo(x, y + radius.tl);
    ctx.quadraticCurveTo(x, y, x + radius.tl, y);
    ctx.closePath();
  }

  function downloadTicketPng() {
    if (!currentTicket) return;

    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 580;
    const ctx = canvas.getContext('2d');

    // Fondo degradado corporativo Jumisa
    const grad = ctx.createLinearGradient(0, 0, 960, 580);
    grad.addColorStop(0, '#c61616');
    grad.addColorStop(1, '#171717');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 580);

    // Tarjeta blanca interior
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 36, 36, 888, 508, 24);
    ctx.fill();

    // Cabecera roja corporativa
    ctx.fillStyle = '#c61616';
    drawRoundedRect(ctx, 36, 36, 888, 96, { tl: 24, tr: 24, br: 0, bl: 0 });
    ctx.fill();

    // Texto marcas
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 30px Poppins, Arial, sans-serif';
    ctx.fillText('JUMISA   ×   MAPEI', 72, 95);

    ctx.fillStyle = '#fee2e2';
    ctx.font = '700 18px Poppins, Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('INVITACIÓN Y SORTEO', 888, 92);
    ctx.textAlign = 'left';

    // Título y fecha del evento
    ctx.fillStyle = '#171717';
    ctx.font = '800 28px Poppins, Arial, sans-serif';
    ctx.fillText(CFG.EVENTO.titulo, 72, 184);

    ctx.fillStyle = '#525252';
    ctx.font = '500 20px Poppins, Arial, sans-serif';
    ctx.fillText(CFG.EVENTO.fechaTexto + '  ·  ' + CFG.EVENTO.horarioTexto, 72, 220);

    ctx.fillStyle = '#737373';
    ctx.font = '400 18px Poppins, Arial, sans-serif';
    ctx.fillText(CFG.EVENTO.sedeNombre + ' — ' + CFG.EVENTO.direccionTexto, 72, 250);

    // Recuadro destacado del código
    ctx.fillStyle = '#fef2f2';
    ctx.strokeStyle = '#c61616';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 72, 276, 816, 134, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#404040';
    ctx.font = '700 17px Poppins, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TU CÓDIGO PERSONAL PARA EL SORTEO PRESENCIAL', 480, 314);

    ctx.fillStyle = '#c61616';
    ctx.font = '900 62px monospace';
    ctx.fillText(currentTicket.code, 480, 384);

    // Datos del participante
    ctx.textAlign = 'left';
    ctx.fillStyle = '#171717';
    ctx.font = '700 20px Poppins, Arial, sans-serif';
    const attendeeLine =
      'Asistente: ' +
      currentTicket.name +
      (currentTicket.company ? ' (' + currentTicket.company + ')' : '');
    ctx.fillText(attendeeLine.slice(0, 62), 72, 460);

    ctx.fillStyle = '#525252';
    ctx.font = '500 18px Poppins, Arial, sans-serif';
    ctx.fillText(
      'Plazas: ' + currentTicket.seats + '   ·   Presenta esta imagen en recepción al llegar a Jumisa.',
      72,
      496
    );

    const fileName = 'Invitacion_Jumisa_Mapei_' + currentTicket.code + '.png';
    const link = document.createElement('a');
    link.download = fileName;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    trackEvent('descargar-boleto-png', 'Boleto descargado como imagen PNG');
    showToast('Imagen guardada: ' + fileName);
  }

  function copyTicketCode() {
    if (!currentTicket) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(currentTicket.code).then(
        function () {
          showToast('Código ' + currentTicket.code + ' copiado.');
        },
        function () {
          showToast('Tu código es: ' + currentTicket.code);
        }
      );
    } else {
      showToast('Tu código es: ' + currentTicket.code);
    }
  }

  /* ------------------------------------------------------------------------
     7. DESCARGA DE EVENTO DE CALENDARIO (.ICS) — LANZAMIENTO 2
     ------------------------------------------------------------------------ */
  function formatIcsUtc(isoString) {
    const d = new Date(isoString);
    return (
      d.getUTCFullYear() +
      String(d.getUTCMonth() + 1).padStart(2, '0') +
      String(d.getUTCDate()).padStart(2, '0') +
      'T' +
      String(d.getUTCHours()).padStart(2, '0') +
      String(d.getUTCMinutes()).padStart(2, '0') +
      String(d.getUTCSeconds()).padStart(2, '0') +
      'Z'
    );
  }

  function downloadIcsCalendar() {
    const { EVENTO } = CFG;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Jumisa Mapei//Jornada Tecnica 2027//ES',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:jumisa-mapei-20270121@jumisa.com',
      'DTSTAMP:' + formatIcsUtc(new Date().toISOString()),
      'DTSTART:' + formatIcsUtc(EVENTO.fechaInicioISO),
      'DTEND:' + formatIcsUtc(EVENTO.fechaFinISO),
      'SUMMARY:' + EVENTO.titulo + ' (Jumisa × Mapei)',
      'DESCRIPTION:' + EVENTO.lema + ' ' + EVENTO.sublema + ' Ubicación: ' + EVENTO.mapsUrl,
      'LOCATION:' + EVENTO.sedeNombre + ', ' + EVENTO.direccionTexto,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Jornada_Jumisa_Mapei_21Ene2027.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);

    trackEvent('guardar-calendario', 'Evento guardado en calendario (.ics)');
    showToast('Archivo de calendario descargado (.ics).');
  }

  /* ------------------------------------------------------------------------
     8. MODALES LEGALES (LOPD / BASES DEL SORTEO / AVISO LEGAL)
     ------------------------------------------------------------------------ */
  function openLegalModal(type) {
    const { LEGAL, EVENTO } = CFG;

    if (type === 'privacidad') {
      els.modalTitle.textContent = 'Política de Privacidad';
      els.modalBody.innerHTML =
        '<p><strong>Responsable del tratamiento:</strong> ' + LEGAL.razonSocial + ', CIF ' + LEGAL.cif + ', con domicilio en ' + LEGAL.domicilio + '. Correo electrónico: <strong>' + LEGAL.emailDerechos + '</strong>. Tel.: ' + LEGAL.telefono + '. Mapei actúa exclusivamente como colaborador técnico de la jornada formativa.</p>' +
        '<p><strong>Finalidad:</strong> Gestionar la invitación y confirmación de asistencia a la jornada técnica práctica del ' + EVENTO.fechaTexto + ', así como administrar la participación en el sorteo presencial del kit promocional.</p>' +
        '<p><strong>Legitimación:</strong> Consentimiento expreso del interesado mediante la casilla habilitada antes del envío voluntario de sus datos por WhatsApp o correo electrónico (Art. 6.1.a RGPD).</p>' +
        '<p><strong>Almacenamiento y cookies:</strong> Esta aplicación no almacena datos personales en servidores externos de terceros ni utiliza cookies analíticas o publicitarias. Emplea únicamente medición agregada y anónima sin cookies (GoatCounter) para conocer el alcance de la convocatoria, sin recopilar datos personales ni realizar seguimiento entre sitios web. Los datos remitidos voluntariamente se conservarán solo durante la organización, celebración de la jornada y gestión del sorteo.</p>' +
        '<p><strong>Derechos:</strong> Puede ejercer sus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <strong>' + LEGAL.emailDerechos + '</strong>. Puede consultar la política completa en <a href="' + LEGAL.urlPolitica + '" target="_blank" rel="noopener noreferrer">' + LEGAL.urlPolitica + '</a>.</p>';
    } else if (type === 'sorteo') {
      els.modalTitle.textContent = 'Bases del Sorteo';
      els.modalBody.innerHTML =
        '<p><strong>Organizador:</strong> ' + LEGAL.razonSocial + ' (CIF ' + LEGAL.cif + '), en el marco de la jornada técnica práctica celebrada junto a Mapei el ' + EVENTO.fechaTexto + ' (' + EVENTO.horarioTexto + ').</p>' +
        '<p><strong>Premio:</strong> 1 Kit profesional (promoción/herramienta/trabajo) cuyo contenido exacto se comunicará antes o durante el evento.</p>' +
        '<p><strong>Mecánica de participación:</strong> Al reservar plaza se asigna un código personal único que el asistente puede descargar como imagen en su móvil. El día de la jornada, al llegar a Jumisa, se registrará dicho código en papeleta física y se introducirá en la urna del sorteo.</p>' +
        '<p><strong>Selección del ganador:</strong> Se extraerá una papeleta al azar de la urna al finalizar la jornada entre los asistentes presentes en sala.</p>';
    } else {
      els.modalTitle.textContent = 'Aviso Legal';
      els.modalBody.innerHTML =
        '<p><strong>Titular:</strong> ' + LEGAL.razonSocial + '</p>' +
        '<p><strong>CIF:</strong> ' + LEGAL.cif + '</p>' +
        '<p><strong>Domicilio social:</strong> ' + LEGAL.domicilio + '</p>' +
        '<p><strong>Contacto:</strong> ' + LEGAL.emailDerechos + ' · Tel. ' + LEGAL.telefono + '</p>' +
        '<p>Página web de invitación e información para la jornada técnica práctica para instaladores organizada por ' + LEGAL.razonSocial + ' con la colaboración técnica de Mapei.</p>';
    }

    els.legalModal.classList.remove('is-hidden');
  }

  function closeLegalModal() {
    els.legalModal.classList.add('is-hidden');
  }

  /* ------------------------------------------------------------------------
     9. EVENTOS Y SERVICE WORKER SILENCIOSO
     ------------------------------------------------------------------------ */
  function bindEvents() {
    // Barra preview MKT (?preview=1)
    els.prevBtnFase1.addEventListener('click', function () {
      renderPhase(1);
    });
    els.prevBtnFase2.addEventListener('click', function () {
      renderPhase(2);
    });
    els.prevBtnGuias.addEventListener('click', function () {
      renderGuides(!guidesVisible);
    });

    // Hero CTA abre y desplaza al formulario plegado
    els.heroCtaBtn.addEventListener('click', function () {
      setRegExpanded(true, true);
    });

    // Árbol de registro
    els.regTreeBtn.addEventListener('click', function () {
      setRegExpanded(!regExpanded, false);
    });

    // Recuperar boleto ya guardado
    els.btnRecoverTicket.addEventListener('click', function () {
      setRegExpanded(true, false);
      if (currentTicket) {
        showTicketPanel(currentTicket);
      }
    });

    // Árbol LOPD bajo demanda
    els.lopdTreeBtn.addEventListener('click', function () {
      setLopdExpanded(!lopdExpanded);
    });

    // Consentimiento desbloquea botones
    els.chkLopd.addEventListener('change', function () {
      const enabled = els.chkLopd.checked;
      els.btnWhatsApp.disabled = !enabled;
      els.btnEmail.disabled = !enabled;
      if (enabled) hideFormError();
    });

    els.inpName.addEventListener('input', hideFormError);

    // Envío WhatsApp / Email
    els.btnWhatsApp.addEventListener('click', function () {
      handleSend('whatsapp');
    });
    els.btnEmail.addEventListener('click', function () {
      handleSend('email');
    });

    // Descargar PNG / Copiar código / Calendario ICS / Maps
    els.btnDownloadPng.addEventListener('click', downloadTicketPng);
    els.btnCopyCode.addEventListener('click', copyTicketCode);
    els.btnDownloadIcs.addEventListener('click', downloadIcsCalendar);
    els.eventMapsLink.addEventListener('click', function () {
      trackEvent('abrir-maps', 'Abrir ubicación en Google Maps');
    });

    // Modales legales
    document.querySelectorAll('[data-modal]').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        openLegalModal(btn.getAttribute('data-modal'));
      });
    });

    els.btnCloseModal.addEventListener('click', closeLegalModal);
    els.legalModal.addEventListener('click', function (ev) {
      if (ev.target === els.legalModal) closeLegalModal();
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeLegalModal();
    });
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.remove('is-hidden');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.add('is-hidden');
    }, 3400);
  }

  /* ------------------------------------------------------------------------
     10. ANALÍTICA ANÓNIMA SIN COOKIES (GOATCOUNTER)
     ------------------------------------------------------------------------ */
  function shouldTrackAnalytics() {
    const cfgA = CFG.ANALITICA;
    if (!cfgA || !cfgA.goatcounterEndpoint) return false;
    if (cfgA.excluirPreviewYLocal) {
      if (isPreviewOrEmbed) return false;
      if (window.location.protocol === 'file:') return false;
    }
    return true;
  }

  function initAnalytics() {
    if (!shouldTrackAnalytics()) return;
    analyticsEnabled = true;

    // Evita conteo duplicado automático para registrar la ruta exacta por lanzamiento
    window.goatcounter = window.goatcounter || {};
    window.goatcounter.no_onload = true;

    // Encola la vista inicial diferenciada por lanzamiento
    enqueueAnalytics({
      path: '/lanzamiento-' + activePhase,
      title: 'Lanzamiento ' + activePhase + ' — ' + CFG.EVENTO.titulo,
      event: false
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://gc.zgo.at/count.js';
    script.setAttribute('data-goatcounter', CFG.ANALITICA.goatcounterEndpoint);
    script.onload = function () {
      analyticsReady = true;
      flushAnalyticsQueue();
    };
    document.head.appendChild(script);
  }

  function enqueueAnalytics(payload) {
    if (!analyticsEnabled) return;
    if (analyticsReady && window.goatcounter && typeof window.goatcounter.count === 'function') {
      try {
        window.goatcounter.count(payload);
      } catch (e) {}
    } else {
      analyticsQueue.push(payload);
    }
  }

  function flushAnalyticsQueue() {
    if (!window.goatcounter || typeof window.goatcounter.count !== 'function') return;
    while (analyticsQueue.length > 0) {
      const item = analyticsQueue.shift();
      try {
        window.goatcounter.count(item);
      } catch (e) {}
    }
  }

  function trackEvent(actionSlug, title) {
    if (!analyticsEnabled) return;
    enqueueAnalytics({
      path: 'lanzamiento-' + activePhase + '/' + actionSlug,
      title: title + ' (Lanzamiento ' + activePhase + ')',
      event: true
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('./service-worker.js').catch(function () {});
      });
    }
  }

  init();
})();
