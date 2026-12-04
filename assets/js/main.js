/* Visão Proteção Patrimonial — interações e animações */
(function () {
  'use strict';

  var CFG = window.VP_CONFIG || {};
  var doc = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var animate = hasGsap && !reduce;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var track = function (e, p) { if (window.VP_track) window.VP_track(e, p); };

  if (!animate) doc.classList.remove('anim');
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Lenis (somente desktop com mouse) ---------- */
  var lenis = null;
  if (animate && finePointer && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  var header = $('[data-header]');
  var headerH = function () { return header ? header.offsetHeight : 0; };

  function scrollToEl(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -headerH() + 1, duration: 1.2 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - headerH() + 1, behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- Âncoras ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id === '#' || a.hasAttribute('data-wa')) return;
      var el = $(id);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      scrollToEl(el);
      if (a.dataset.track) track('cta_click', { cta: a.dataset.track });
      history.replaceState(null, '', id);
    });
  });

  /* ---------- Menu mobile ---------- */
  var burger = $('[data-burger]'), menu = $('[data-menu]');
  function openMenu() {
    menu.hidden = false; doc.classList.add('menu-open'); burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Fechar menu');
    document.body.style.overflow = 'hidden'; if (lenis) lenis.stop();
    if (animate) gsap.fromTo($$('.menu__nav a, .menu__foot > *', menu), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .045, ease: 'power3.out' });
  }
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true; doc.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menu');
    document.body.style.overflow = ''; if (lenis) lenis.start();
  }
  if (burger) burger.addEventListener('click', function () { menu.hidden ? openMenu() : closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { closeMenu(); burger.focus(); } });
  matchMedia('(min-width: 1181px)').addEventListener('change', function (m) { if (m.matches) closeMenu(); });

  /* ---------- Header sólido / oculto ---------- */
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-solid', y > 40);
    header.classList.toggle('is-hidden', y > 600 && y > lastY + 4 && !doc.classList.contains('menu-open'));
    if (y < lastY - 4) header.classList.remove('is-hidden');
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Link atual na navegação ---------- */
  var navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (l) { l.classList.toggle('is-current', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['beneficios', 'como-funciona', 'sobre', 'duvidas', 'contato'].forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });

    /* Ações flutuantes aparecem depois do hero */
    var floats = $$('[data-float], [data-mbar]');
    var hero = $('.hero');
    new IntersectionObserver(function (en) {
      floats.forEach(function (f) { f.classList.toggle('is-on', !en[0].isIntersecting); });
    }, { threshold: 0.15 }).observe(hero);

    /* Barra mobile some enquanto o simulador está na tela */
    var mbar = $('[data-mbar]'), q = $('#cotacao');
    if (mbar && q) new IntersectionObserver(function (en) { mbar.classList.toggle('is-away', en[0].isIntersecting); }, { rootMargin: '-20% 0px -20% 0px' }).observe(q);
  }

  /* ---------- WhatsApp ---------- */
  function waUrl(text, opts) {
    opts = opts || {};
    var num = opts.demo ? '' : (opts.comercial ? CFG.whatsappComercial : CFG.whatsapp);
    return 'https://wa.me/' + (num || '') + '?text=' + encodeURIComponent(text);
  }
  $$('[data-wa]').forEach(function (a) {
    a.href = waUrl(a.getAttribute('data-wa'), { comercial: a.dataset.waNum === 'comercial' });
    a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', function () { track('whatsapp_click', { origem: a.closest('section, footer') ? (a.closest('section, footer').id || 'rodape') : 'flutuante' }); });
  });

  /* ---------- Ano ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- FAQ: um aberto por vez, com animação ---------- */
  var qas = $$('[data-faq] details');
  qas.forEach(function (d) {
    var sum = $('summary', d), body = $('.qa__a', d);
    sum.addEventListener('click', function (e) {
      if (!animate) {
        if (!d.open) qas.forEach(function (o) { if (o !== d) o.open = false; });
        return;
      }
      e.preventDefault();
      if (d.open) {
        gsap.to(body, { height: 0, duration: .4, ease: 'power2.inOut', onComplete: function () { d.open = false; gsap.set(body, { clearProps: 'height' }); } });
      } else {
        qas.forEach(function (o) { if (o !== d && o.open) { var b = $('.qa__a', o); gsap.to(b, { height: 0, duration: .35, ease: 'power2.inOut', onComplete: function () { o.open = false; gsap.set(b, { clearProps: 'height' }); } }); } });
        d.open = true;
        gsap.fromTo(body, { height: 0 }, { height: body.scrollHeight, duration: .5, ease: 'power3.out', onComplete: function () { gsap.set(body, { clearProps: 'height' }); } });
      }
    });
  });

  /* ======================================================================
     SIMULADOR DE COTAÇÃO
     ====================================================================== */
  var quote = $('[data-quote]');
  if (quote) initQuote(quote);

  function initQuote(root) {
    var form = $('[data-quote-form]', root);
    var steps = $$('.qstep', root);
    var labels = $$('.qform__steps li', root);
    var bar = $('[data-bar]', root);
    var status = $('[data-step-status]', root);
    var btnPrev = $('[data-prev]', root), btnNext = $('[data-next]', root), btnSubmit = $('[data-submit]', root);
    var done = $('[data-done]', root);
    var names = ['tipo de veículo', 'informações do veículo', 'localização', 'contato', 'revisão'];
    var current = 1, total = steps.length;

    if (CFG.demoMode) $('[data-demo-note]', root).hidden = false;

    /* Opções */
    var ano = $('#f-ano'), y = new Date().getFullYear() + 1;
    for (var i = y; i >= 1990; i--) ano.add(new Option(String(i), String(i)));
    var marcas = ['Chevrolet', 'Fiat', 'Volkswagen', 'Toyota', 'Hyundai', 'Renault', 'Honda', 'Jeep', 'Nissan', 'Ford', 'Peugeot', 'Citroën', 'Mitsubishi', 'Caoa Chery', 'BYD', 'Kia', 'Yamaha', 'Suzuki', 'Shineray', 'Haojue', 'Dafra', 'Royal Enfield', 'BMW', 'Mercedes-Benz', 'Audi'];
    $('#marcas').innerHTML = marcas.map(function (m) { return '<option value="' + m + '">'; }).join('');
    var cidades = ['Salvador', 'Lauro de Freitas', 'Camaçari', 'Simões Filho', 'Candeias', 'Dias d\'Ávila', 'Feira de Santana', 'Vitória da Conquista', 'Itabuna', 'Ilhéus', 'Juazeiro', 'Alagoinhas', 'Santo Antônio de Jesus', 'Jequié', 'Barreiras', 'Porto Seguro', 'Teixeira de Freitas', 'Paulo Afonso'];
    $('#cidades').innerHTML = cidades.map(function (c) { return '<option value="' + c + '">'; }).join('');
    var ufs = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
    var uf = $('#f-uf'); uf.add(new Option('Selecione', ''));
    ufs.forEach(function (u) { uf.add(new Option(u, u, false, u === 'BA')); });

    /* Máscara de telefone */
    var phone = $('[data-mask="phone"]', root);
    phone.addEventListener('input', function () {
      var d = phone.value.replace(/\D/g, '').slice(0, 11), out = d;
      if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 7) out = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length === 11 ? 7 : 6) + '-' + d.slice(d.length === 11 ? 7 : 6);
      phone.value = out;
    });

    /* Pré-seleção a partir dos cards de veículo / seções */
    $$('[data-vehicle]').forEach(function (a) {
      a.addEventListener('click', function () {
        var r = form.querySelector('input[name="tipo"][value="' + a.dataset.vehicle + '"]');
        if (r) { r.checked = true; clearErr(r); }
        track('cta_click', { cta: 'veiculo_' + a.dataset.vehicle });
      });
    });
    var interest = '';
    $$('[data-interest]').forEach(function (a) { a.addEventListener('click', function () { interest = a.dataset.interest; }); });

    /* Validação */
    function fieldOf(el) { return el.closest('.field'); }
    function setErr(el, on) {
      var f = fieldOf(el), msg;
      if (f) { f.classList.toggle('is-invalid', on); msg = $('.field__error', f); el.setAttribute('aria-invalid', on ? 'true' : 'false'); }
      else msg = $('[data-error-for="' + el.name + '"]', root);
      if (msg) { msg.hidden = !on; if (on) { msg.id = msg.id || ('err-' + el.name); el.setAttribute('aria-describedby', msg.id); } }
    }
    function clearErr(el) { setErr(el, false); }
    function valid(el) {
      if (el.type === 'radio') return !!form.querySelector('input[name="' + el.name + '"]:checked');
      if (el.type === 'checkbox') return el.checked;
      if (el.dataset.mask === 'phone') return el.value.replace(/\D/g, '').length >= 10;
      if (el.name === 'nome') return el.value.trim().length >= 3;
      return el.value.trim() !== '';
    }
    function validateStep(n) {
      var ok = true, first = null, seen = {};
      $$('[required]', steps[n - 1]).forEach(function (el) {
        if (el.type === 'radio') { if (seen[el.name]) return; seen[el.name] = 1; }
        var v = valid(el); setErr(el, !v);
        if (!v) { ok = false; if (!first) first = el; }
      });
      if (first) first.focus();
      return ok;
    }
    form.addEventListener('input', function (e) { if (e.target.matches('[required]') && valid(e.target)) clearErr(e.target); });
    form.addEventListener('change', function (e) { if (e.target.matches('[required], input[type=radio]') && valid(e.target)) clearErr(e.target); if (e.target.name === 'tipo' && current === 1) { setTimeout(function () { go(2); }, 220); } });

    function data() {
      var fd = new FormData(form);
      return {
        tipo: fd.get('tipo') || '', marca: (fd.get('marca') || '').trim(), modelo: (fd.get('modelo') || '').trim(), ano: fd.get('ano') || '',
        cidade: (fd.get('cidade') || '').trim(), uf: fd.get('uf') || '', nome: (fd.get('nome') || '').trim(), whatsapp: (fd.get('whatsapp') || '').trim()
      };
    }
    function message(d) {
      return 'Olá! Conheci a Visão Proteção através do site e gostaria de solicitar uma cotação.\n\n' +
        'Nome: ' + d.nome + '\n' + 'WhatsApp: ' + d.whatsapp + '\n' + 'Tipo de veículo: ' + d.tipo + '\n' + 'Marca: ' + d.marca + '\n' +
        'Modelo: ' + d.modelo + '\n' + 'Ano: ' + d.ano + '\n' + 'Cidade: ' + d.cidade + '\n' + 'Estado: ' + d.uf + '\n' +
        (interest ? 'Interesse: ' + interest + '\n' : '') + '\nGostaria de conhecer as opções disponíveis.';
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function fillSummary() {
      var d = data();
      var rows = [['Veículo', d.tipo], ['Marca', d.marca], ['Modelo', d.modelo], ['Ano', d.ano], ['Cidade', d.cidade], ['Estado', d.uf], ['Nome', d.nome], ['WhatsApp', d.whatsapp]];
      $('[data-summary]', root).innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
      $('[data-preview]', root).textContent = message(d);
    }

    function go(n) {
      if (n === current) return;
      var from = steps[current - 1], to = steps[n - 1], dir = n > current ? 1 : -1;
      if (n === total) fillSummary();
      var swap = function () {
        from.hidden = true; from.classList.remove('is-active');
        to.hidden = false; to.classList.add('is-active');
        if (animate) gsap.fromTo(to, { opacity: 0, x: 28 * dir }, { opacity: 1, x: 0, duration: .45, ease: 'power3.out', clearProps: 'transform,opacity' });
        var focusEl = to.querySelector('input:not([type=hidden]), select');
        if (focusEl && n !== 1 && finePointer) focusEl.focus({ preventScroll: true });
      };
      if (animate) gsap.to(from, { opacity: 0, x: -20 * dir, duration: .22, ease: 'power2.in', onComplete: function () { gsap.set(from, { clearProps: 'all' }); swap(); } });
      else swap();
      current = n;
      bar.style.width = (n / total * 100) + '%';
      labels.forEach(function (l, i) { l.classList.toggle('is-active', i === n - 1); l.classList.toggle('is-done', i < n - 1); });
      status.textContent = 'Etapa ' + n + ' de ' + total + ': ' + names[n - 1];
      btnPrev.hidden = n === 1;
      btnNext.hidden = n === total;
      btnSubmit.hidden = n !== total;
      track('quote_step', { step: n });
      var top = root.getBoundingClientRect().top;
      if (top < headerH() || top > window.innerHeight * .6) scrollToEl(root);
    }

    btnNext.addEventListener('click', function () { if (validateStep(current)) go(current + 1); });
    btnPrev.addEventListener('click', function () { go(current - 1); });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && current < total) { e.preventDefault(); btnNext.click(); }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      for (var s = 1; s < total; s++) { if (!validateStep(s)) { go(s); return; } }
      var d = data(), msg = message(d);
      var url = waUrl(msg, { demo: CFG.demoMode });
      window.open(url, '_blank', 'noopener');
      track('quote_submit', { tipo: d.tipo, uf: d.uf, demo: !!CFG.demoMode });
      if (CFG.leadWebhook && !CFG.demoMode) {
        try { fetch(CFG.leadWebhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ origem: 'site', interesse: interest }, d)) }); } catch (err) { /* sem bloqueio */ }
      }
      $('[data-done-text]', root).textContent = CFG.demoMode
        ? 'Modo demonstração: o WhatsApp foi aberto com a mensagem pronta e sem destinatário. Na versão oficial, a conversa abre direto com a equipe da Visão Proteção.'
        : 'Abrimos o WhatsApp com a sua mensagem. Basta tocar em enviar para falar com a equipe da Visão Proteção.';
      form.hidden = true; $('.qform__progress', root).hidden = true; done.hidden = false; done.focus();
      if (animate) gsap.from(done.children, { y: 18, opacity: 0, duration: .5, stagger: .06, ease: 'power3.out' });
    });

    $('[data-restart]', root).addEventListener('click', function () {
      form.reset(); uf.value = 'BA'; interest = '';
      steps.forEach(function (s, i) { s.hidden = i !== 0; s.classList.toggle('is-active', i === 0); });
      current = 1; bar.style.width = (100 / total) + '%';
      labels.forEach(function (l, i) { l.classList.toggle('is-active', i === 0); l.classList.remove('is-done'); });
      btnPrev.hidden = true; btnNext.hidden = false; btnSubmit.hidden = true;
      form.hidden = false; $('.qform__progress', root).hidden = false; done.hidden = true;
      status.textContent = 'Etapa 1 de ' + total + ': ' + names[0];
    });
  }

  /* ======================================================================
     ANIMAÇÕES
     ====================================================================== */
  if (!animate) { $$('.step').forEach(function (s) { s.classList.add('is-on'); }); return; }

  /* Divide títulos em palavras, preservando <em> e <br> */
  function split(el) {
    var frag = document.createDocumentFragment();
    Array.prototype.slice.call(el.childNodes).forEach(function walk(node) {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'w';
          var wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = part;
          w.appendChild(wi); frag.appendChild(w);
        });
      } else if (node.nodeName === 'BR') { frag.appendChild(node.cloneNode()); }
      else {
        var clone = node.cloneNode(false), inner = document.createDocumentFragment(), saved = frag;
        frag = inner; Array.prototype.slice.call(node.childNodes).forEach(walk); frag = saved;
        clone.appendChild(inner); frag.appendChild(clone);
      }
    });
    el.innerHTML = ''; el.appendChild(frag);
    return $$('.wi', el);
  }

  /* Hero: a entrada do texto é CSS (pinta no primeiro quadro); aqui só a imagem */
  var heroTitle = $('.hero__title');
  gsap.fromTo('[data-hero-img]', { scale: 1.12 }, { scale: 1, duration: 2.2, ease: 'power3.out' });

  /* Barra de progresso de leitura */
  var prog = $('[data-progress]');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { prog.style.setProperty('--p', s.progress.toFixed(4)); } });

  /* Saída do hero: a imagem aproxima, o texto sobe e se dissolve */
  gsap.set('[data-hero-media]', { transformOrigin: '60% 60%' });
  var heroOut = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .4 } });
  heroOut.to('[data-hero-media]', { scale: 1.14, yPercent: 10, ease: 'none' }, 0)
    .to('.hero__body', { yPercent: -18, autoAlpha: 0, ease: 'none' }, 0)
    .to('.hero__assist, .hero__scroll', { y: -40, opacity: 0, ease: 'none' }, 0)
    .to('.hero__shade', { opacity: .55, ease: 'none' }, 0);

  /* Títulos de seção */
  $$('[data-split]').forEach(function (el) {
    if (el === heroTitle) return;
    var words = split(el);
    gsap.fromTo(words, { yPercent: 115 }, { yPercent: 0, duration: 1, ease: 'power4.out', stagger: .045, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
  });

  /* Reveals */
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%', once: true,
    onEnter: function (els) {
      gsap.to(els, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .07, onComplete: function () { els.forEach(function (e) { e.classList.add('is-in'); }); gsap.set(els, { clearProps: 'transform,opacity' }); } });
    }
  });

  /* Fotos: máscara que se abre ao entrar + parallax interno contínuo */
  $$('.img-frame[data-mask]').forEach(function (fr) {
    gsap.fromTo(fr, { clipPath: 'inset(18% 10% 18% 10% round 28px)' }, {
      clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: fr, start: 'top 85%', once: true },
      onComplete: function () { gsap.set(fr, { clearProps: 'clipPath' }); }
    });
  });
  $$('.img-grow').forEach(function (img) {
    var box = img.parentElement;
    gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Faixa tipográfica: linhas em sentidos opostos conforme o scroll */
  $$('[data-band]').forEach(function (row) {
    var dir = +row.dataset.band, tr = $('.band__track', row);
    gsap.fromTo(tr, { xPercent: dir > 0 ? -30 : -12 }, { xPercent: dir > 0 ? -12 : -30, ease: 'none', scrollTrigger: { trigger: row.parentElement, start: 'top bottom', end: 'bottom top', scrub: .5 } });
  });

  /* Escudo do logotipo desenhado em linha */
  $$('[data-draw]').forEach(function (svg) {
    var host = svg.parentElement;
    var use = svg.querySelector('use'), ref = document.getElementById('shield-art');
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    Array.prototype.slice.call(ref.children).forEach(function (n) { g.appendChild(n.cloneNode(true)); });
    svg.setAttribute('viewBox', ref.getAttribute('viewBox')); svg.replaceChild(g, use);
    var shapes = Array.prototype.slice.call(g.children);
    shapes.forEach(function (s) { var L = s.getTotalLength(); s.style.strokeDasharray = L; s.style.strokeDashoffset = L; });
    gsap.to(shapes, { strokeDashoffset: 0, ease: 'none', stagger: .12, scrollTrigger: { trigger: host, start: 'top 80%', end: 'center 40%', scrub: .8 } });
    gsap.fromTo(svg, { yPercent: 6, rotate: -4 }, { yPercent: -10, rotate: 3, ease: 'none', scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Wordmark do rodapé sobe */
  var mark = $('[data-mark]');
  if (mark) gsap.fromTo(mark, { yPercent: 45, opacity: .2 }, { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: mark, start: 'top bottom', end: 'bottom bottom', scrub: .6 } });

  var fx = gsap.matchMedia();
  fx.add('(min-width: 1024px)', function () {
    /* Lâminas: cada seção abre como cortina ao chegar */
    $$('.sheet').forEach(function (sh) {
      gsap.fromTo(sh, { clipPath: 'inset(0% 3.2% 0% 3.2% round 64px 64px 0px 0px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 48px 48px 0px 0px)', ease: 'none',
        scrollTrigger: { trigger: sh, start: 'top bottom', end: 'top 35%', scrub: .5 }
      });
    });
    /* Cards de veículo chegam em alturas escalonadas e se alinham no centro */
    $$('[data-lift]').forEach(function (c, i) {
      gsap.fromTo(c, { y: 70 + i * 60 }, { y: 0, ease: 'none', scrollTrigger: { trigger: c.parentElement, start: 'top bottom', end: 'center 62%', scrub: .6 } });
    });
    /* CTA final: foto aproxima conforme a seção passa */
    gsap.fromTo('.final__media img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    return function () { gsap.set('.sheet, [data-lift], .final__media img', { clearProps: 'clipPath,transform' }); };
  });
  fx.add('(max-width: 1023px)', function () {
    $$('[data-lift]').forEach(function (c) {
      gsap.from(c, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } });
    });
  });

  /* Momento 1: linha do "Como funciona" percorre as etapas */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', function () {
    var list = $('[data-steps]'), stepsEls = $$('.step', list);
    var st = ScrollTrigger.create({
      trigger: list, start: 'top 75%', end: 'bottom 55%', scrub: .5,
      onUpdate: function (s) {
        list.style.setProperty('--progress', s.progress.toFixed(3));
        stepsEls.forEach(function (el, i) { el.classList.toggle('is-on', s.progress >= i / (stepsEls.length - 1) - .02); });
      }
    });
    list.style.setProperty('--progress', 0);
    return function () { st.kill(); list.style.removeProperty('--progress'); stepsEls.forEach(function (e) { e.classList.add('is-on'); }); };
  });
  mm.add('(max-width: 1023px)', function () { $$('.step').forEach(function (s) { s.classList.add('is-on'); }); });

  /* Momento 2: frase do "Sobre" acende palavra por palavra */
  var stmt = $('[data-words]');
  if (stmt) {
    var sw = split(stmt).map(function (wi) { return wi.parentElement; });
    sw.forEach(function (w) { w.style.setProperty('--wo', .62); });
    ScrollTrigger.create({
      trigger: stmt, start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: function (s) { var n = s.progress * sw.length; sw.forEach(function (w, i) { w.style.setProperty('--wo', Math.min(1, Math.max(.62, n - i + .62))); }); },
      onLeave: function () { sw.forEach(function (w) { w.style.setProperty('--wo', 1); }); }
    });
  }

  /* Botões magnéticos (somente mouse) */
  if (finePointer) {
    $$('.btn--gold').forEach(function (b) {
      var xTo = gsap.quickTo(b, 'x', { duration: .4, ease: 'power3' }), yTo = gsap.quickTo(b, 'y', { duration: .4, ease: 'power3' });
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * .18); yTo((e.clientY - r.top - r.height / 2) * .25 - 2); });
      b.addEventListener('mouseleave', function () { xTo(0); yTo(0); });
    });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
