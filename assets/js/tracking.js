/*
 * Camada de rastreamento preparada para GTM, GA4 e Meta Pixel.
 * Nada é carregado enquanto os IDs em VP_CONFIG.tracking estiverem vazios.
 * Os eventos do site são enviados para window.dataLayer via VP_track().
 */
(function () {
  var cfg = (window.VP_CONFIG && window.VP_CONFIG.tracking) || {};
  window.dataLayer = window.dataLayer || [];

  function load(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }

  if (cfg.gtmId) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    load('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(cfg.gtmId));
  }
  if (cfg.ga4Id && !cfg.gtmId) {
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date()); window.gtag('config', cfg.ga4Id);
    load('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4Id));
  }
  if (cfg.metaPixelId && !cfg.gtmId) {
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', cfg.metaPixelId); window.fbq('track', 'PageView');
  }

  /* Eventos: cta_click, quote_step, quote_submit (Lead), whatsapp_click */
  window.VP_track = function (event, params) {
    var data = Object.assign({ event: event }, params || {});
    window.dataLayer.push(data);
    if (window.fbq && event === 'quote_submit') window.fbq('track', 'Lead', params || {});
    if (window.gtag && !cfg.gtmId) window.gtag('event', event, params || {});
  };
})();
