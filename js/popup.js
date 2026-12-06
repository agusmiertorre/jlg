/* ==========================================================================
   JLG — Ventana emergente (popup)
   --------------------------------------------------------------------------
   CÓMO EDITARLO:
   - Los textos de cada cartel están en la lista MENSAJES, más abajo.
   - Para cambiar la novedad del mes, editá el cartel "novedades".
   - El saludo de fiestas se muestra solo entre INICIO_FIESTAS y FIN_FIESTAS.
     El resto del tiempo, el cartel va rotando entre los otros (uno distinto por visita).
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Ajustes ---------- */
  var INICIO_FIESTAS = new Date(2026, 11, 22); // 22 de diciembre de 2026 (mes 11 = diciembre)
  var FIN_FIESTAS = new Date(2027, 0, 7);      // 7 de enero de 2027 (mes 0 = enero)
  var SEGUNDOS_ESPERA = 1;                  // aparece apenas se abre la página (1 segundo)...
  var PORCENTAJE_SCROLL = 0.4;              // ...o al bajar el 40% de la página
  var DIAS_SIN_MOSTRAR = 0;                 // vuelve a salir en cada visita nueva (una vez por visita)
  var PAGINAS_SIN_POPUP = ['contacto.html'];

  var MENSAJES = [
    {
      id: 'fiestas',
      soloFiestas: true,
      equipo: 'assets/img/galeria/equipo-circulo.jpg',
      titulo: '¡Felices fiestas!',
      texto: 'Gracias por acompañarnos este año. Todo el equipo de JLG les desea una feliz Navidad y un próspero 2027.',
      boton: { texto: 'Escribinos →', link: 'contacto.html' }
    },
    {
      id: 'espacio',
      fotos: ['assets/img/galeria/deposito-pallets-01.jpg', 'assets/img/galeria/forklift-fachada-01.jpg', 'assets/img/galeria/contenedor-pallets-01.jpg'],
      titulo: '¿Necesitás espacio para tu mercadería?',
      texto: '13.800 m² de depósitos en Zona Franca La Plata, sin límite de tiempo y libres de gravámenes.',
      boton: { texto: 'Pedí tu cotización →', link: 'almacenamos.html' }
    },
    {
      id: 'ventajas',
      fotos: ['assets/img/galeria/zona-franca-contenedores-01.jpg', 'assets/img/galeria/neumaticos-stock-01.jpg', 'assets/img/galeria/deposito-camiones-01.jpg'],
      titulo: '¿Sabías que en Zona Franca no pagás impuestos mientras guardás?',
      texto: 'Sin IVA, sin Ganancias y sin derechos de importación hasta que la mercadería ingresa al país.',
      boton: { texto: 'Conocé las ventajas →', link: 'zona-franca.html' }
    },
    {
      id: 'novedades',
      fotos: ['assets/img/galeria/contenedor-carga-01.jpg', 'assets/img/galeria/cajas.jpg', 'assets/img/galeria/camion-cargado-01.jpg'],
      titulo: '¡Nuevo! Exportar por correo, sin límite de valor',
      texto: 'El Decreto 604/2026 eliminó el tope para exportaciones por vía postal. Mirá este y otros cambios del año.',
      boton: { texto: 'Ver novedades →', link: 'novedades.html' }
    }
  ];

  /* ---------- Utilidades de almacenamiento (seguras) ---------- */
  function leer(store, clave) {
    try { return window[store].getItem(clave); } catch (e) { return null; }
  }
  function guardar(store, clave, valor) {
    try { window[store].setItem(clave, valor); } catch (e) { /* sin almacenamiento */ }
  }

  /* ---------- ¿Corresponde mostrarlo? ---------- */
  var pagina = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (PAGINAS_SIN_POPUP.indexOf(pagina) !== -1) return;
  if (leer('sessionStorage', 'jlgPopupVisto')) return;          // una vez por visita
  var cerradoHasta = parseInt(leer('localStorage', 'jlgPopupCerradoHasta') || '0', 10);
  if (Date.now() < cerradoHasta) return;

  /* ---------- Elegir el mensaje ---------- */
  var hoy = new Date();
  var mensaje = null;

  if (hoy >= INICIO_FIESTAS && hoy < FIN_FIESTAS) {
    mensaje = MENSAJES.filter(function (m) { return m.soloFiestas; })[0];
  } else {
    var rotativos = MENSAJES.filter(function (m) {
      return !m.soloFiestas && m.boton.link.toLowerCase() !== pagina; // no promocionar la página en la que ya está
    });
    if (!rotativos.length) return;
    var indice = parseInt(leer('localStorage', 'jlgPopupIndice') || '0', 10) || 0;
    mensaje = rotativos[indice % rotativos.length];
    guardar('localStorage', 'jlgPopupIndice', String(indice + 1));
  }
  if (!mensaje) return;

  /* ---------- Armar el HTML ---------- */
  function escapar(t) {
    var d = document.createElement('div');
    d.textContent = t;
    return d.innerHTML;
  }

  var media;
  if (mensaje.equipo) {
    media = '<div class="jlg-popup-team">' +
      '<span style="left:22%;top:10%" aria-hidden="true">✦</span>' +
      '<span style="right:22%;top:20%;animation-delay:.8s" aria-hidden="true">✦</span>' +
      '<span style="left:28%;bottom:8%;animation-delay:1.6s" aria-hidden="true">✦</span>' +
      '<img src="' + mensaje.equipo + '" alt="Equipo JLG Logistic Group">' +
    '</div>';
  } else {
    media = '<div class="jlg-popup-photos" aria-hidden="true">' +
      mensaje.fotos.map(function (f) { return '<img src="' + f + '" alt="">'; }).join('') +
    '</div>';
  }

  var overlay = document.createElement('div');
  overlay.className = 'jlg-popup-overlay';
  overlay.innerHTML =
    '<div class="jlg-popup" role="dialog" aria-modal="true" aria-labelledby="jlgPopupTitulo">' +
      '<button type="button" class="jlg-popup-close" aria-label="Cerrar">&times;</button>' +
      media +
      '<h2 class="jlg-popup-title" id="jlgPopupTitulo">' + escapar(mensaje.titulo) + '</h2>' +
      '<p class="jlg-popup-text">' + escapar(mensaje.texto) + '</p>' +
      '<a class="jlg-popup-btn" href="' + mensaje.boton.link + '">' + escapar(mensaje.boton.texto) + '</a>' +
      '<button type="button" class="jlg-popup-later">Ahora no</button>' +
    '</div>';

  /* ---------- Abrir / cerrar ---------- */
  var abierto = false;

  function abrir() {
    if (abierto) return;
    abierto = true;
    window.removeEventListener('scroll', alScrollear);
    guardar('sessionStorage', 'jlgPopupVisto', '1');
    document.body.appendChild(overlay);
    requestAnimationFrame(function () { overlay.classList.add('is-open'); });
  }

  function cerrar() {
    guardar('localStorage', 'jlgPopupCerradoHasta', String(Date.now() + DIAS_SIN_MOSTRAR * 86400000));
    overlay.classList.remove('is-open');
    setTimeout(function () { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 400);
    document.removeEventListener('keydown', alTeclear);
  }

  function alTeclear(e) { if (e.key === 'Escape') cerrar(); }

  function alScrollear() {
    var total = document.documentElement.scrollHeight - window.innerHeight;
    if (total > 0 && window.scrollY / total >= PORCENTAJE_SCROLL) abrir();
  }

  overlay.addEventListener('click', function (e) {
    if (e.target === overlay || e.target.classList.contains('jlg-popup-close') || e.target.classList.contains('jlg-popup-later')) cerrar();
  });
  overlay.querySelectorAll('.jlg-popup-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      guardar('localStorage', 'jlgPopupCerradoHasta', String(Date.now() + DIAS_SIN_MOSTRAR * 86400000));
    });
  });
  document.addEventListener('keydown', alTeclear);

  setTimeout(abrir, SEGUNDOS_ESPERA * 1000);
  window.addEventListener('scroll', alScrollear, { passive: true });
})();
