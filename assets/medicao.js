// Medição de cliques e etiqueta de origem. Preencha os IDs para ativar; vazio = desligado.
// GA4: ID de medição (G-XXXX). Meta: ID do Pixel (número).
var GA4_ID = '';
var PIXEL_ID = '';
// Etiqueta da Amazon por origem (chave = canal_conta, dois primeiros pedaços do src). Preenchido pelo gerador.
var TAGS_AMAZON = {};
(function () {
  var params = new URLSearchParams(location.search);
  var bruto = params.get('src') || params.get('utm_source') || '';
  var origem = /^[a-z0-9_]{1,50}$/.test(bruto) ? bruto : 'sem_origem';
  var comOrigem = origem !== 'sem_origem';

  if (GA4_ID) {
    var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID; document.head.appendChild(g);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', GA4_ID, { origem: origem });
  }
  if (PIXEL_ID) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID); fbq('track', 'PageView');
  }

  function comParametro(href, nome, valor) {
    try {
      var u = new URL(href, location.href);
      u.searchParams.set(nome, valor);
      return u.toString();
    } catch (e) { return href; }
  }

  // Página do dia: cada cartão leva a origem junto para a página da oferta.
  if (comOrigem) {
    document.querySelectorAll('a[data-oferta-link]').forEach(function (a) {
      a.setAttribute('href', comParametro(a.getAttribute('href'), 'src', origem));
    });
  }

  // "Comprar agora": Shopee ganha sub_id, Amazon ganha a tag da origem (se houver); o resto fica como está.
  document.querySelectorAll('a[data-id="comprar"]').forEach(function (a) {
    var plataforma = a.getAttribute('data-plataforma');
    if (plataforma === 'Shopee') {
      a.setAttribute('href', comParametro(a.getAttribute('href'), 'sub_id', origem));
    } else if (plataforma === 'Amazon') {
      var chave = origem.split('_').slice(0, 2).join('_');
      var tag = Object.prototype.hasOwnProperty.call(TAGS_AMAZON, chave) ? TAGS_AMAZON[chave] : '';
      if (tag) a.setAttribute('href', comParametro(a.getAttribute('href'), 'tag', tag));
    }
  });

  document.querySelectorAll('a[data-id]').forEach(function (a) {
    a.addEventListener('click', function () {
      var botao = a.getAttribute('data-id');
      var oferta = a.getAttribute('data-oferta') || '';
      if (window.gtag) gtag('event', 'clique_botao', { botao: botao, origem: origem, oferta: oferta, transport_type: 'beacon' });
      if (window.fbq) {
        if (botao === 'grupo-vip') fbq('track', 'Lead', { content_name: 'Grupo VIP', origem: origem, oferta: oferta });
        else if (botao === 'comprar') fbq('trackCustom', 'CliqueLoja', { loja: a.getAttribute('data-plataforma') || '', origem: origem, oferta: oferta });
      }
    });
  });

  // `?ir=1`: quem já tocou em "Entrar no grupo" em outra página não precisa tocar de novo.
  var grupo = document.querySelector('a[data-id="grupo-vip"]');
  if (params.get('ir') === '1' && grupo) location.replace(grupo.href);
})();
