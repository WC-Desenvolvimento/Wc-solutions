/* Pixel da Meta (Facebook/Instagram). Preencha o número do pixel abaixo para ligar. */
(function () {
  var PIXEL_ID = '853187503995522';
  if (!PIXEL_ID) return;
  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', PIXEL_ID); fbq('track', 'PageView');
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="pay.kiwify"]'); if (a) fbq('track', 'InitiateCheckout');
  }, true);
})();
