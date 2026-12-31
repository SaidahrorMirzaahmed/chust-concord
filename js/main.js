(function () {
  'use strict';
  var TG = 'https://t.me/chustconcord';
  var KG = 55; // 1 m² og'irligi, narx kartalaridan
  // [oddiy kubik, xitoy granit kubik]; ikki sonli massiv = narx oralig'i
  var M = [
    { id: 'hitech', n: 'Hitech 15×30', p: [47000] },
    { id: 'makro', n: 'Makro', p: [47000] },
    { id: 'dubay', n: 'Dubay', p: [52000] },
    { id: 'dojdik', n: 'Dojdik', p: [67000, 86000] },
    { id: 'vegas', n: 'Vegas 30×30', p: [67000, 84000] },
    { id: 'nikolay', n: 'Nikolay kvadrat, silliqlangan', s: 'Nikolay', p: [100000, 115000] },
    { id: 'hitech-pol', n: 'Hitech 15×30, silliqlangan', s: 'Hitech silliq', p: [100000, [115000, 120000]] },
    { id: 's25x50', img: '25x50', n: '25×50, silliqlangan', s: '25×50 silliq', p: [105000, 120000] }
  ];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NB = '\u00a0';
  var num = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, NB); };
  var dec = function (n, d) { return String(+n.toFixed(d)).replace('.', ',').replace(/^\d{4,}/, function (x) { return num(+x); }); };
  var som = function (v, k) {
    return Array.isArray(v) ? num(v[0] * k) + ' – ' + num(v[1] * k) + NB + 'so‘m' : num(v * k) + NB + 'so‘m';
  };
  var link = function (t) { return TG + '?text=' + encodeURIComponent(t.replace(/\u00a0/g, ' ')); };

  /* Menyu */
  var burger = $('.burger'), nav = $('#menu');
  var menu = function (open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    $('.burger-label').textContent = open ? 'Yopish' : 'Menyu';
  };
  burger.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); }
  });

  /* Kalkulyator */
  var img = function (m) { return 'assets/img/m-' + (m.img || m.id) + '.jpg'; };
  $('#chips').innerHTML = M.map(function (m) {
    return '<label class="chip"><input type="radio" name="model" value="' + m.id + '"' + (m.id === 'dojdik' ? ' checked' : '') +
      '><img src="' + img(m) + '" alt="" width="560" height="560" loading="lazy"><span>' + (m.s || m.n) + '</span></label>';
  }).join('');

  var calc = $('#calc'), errEl = $('#calc-err'), send = $('#o-send');
  var LIM = 'Maydon 10 000 m² dan katta. Bunday buyurtma narxini menejer alohida hisoblaydi.';
  var read = function (el, name) {
    var raw = el.value.trim().replace(/\s/g, '').replace(',', '.');
    var e = '';
    if (!raw) e = name + ' kiritilmagan.';
    else if (!/^\d*\.?\d+$|^\d+\.$/.test(raw)) e = name + ' faqat son bo‘lsin, masalan 8,5.';
    else if (+raw <= 0) e = name + ' noldan katta bo‘lsin.';
    el.setAttribute('aria-invalid', !!e);
    return { v: +raw, e: e };
  };
  var update = function () {
    var m = M.filter(function (x) { return x.id === calc.elements.model.value; })[0];
    var dims = calc.elements.mode.value === 'dims';
    $('#f-dims').hidden = !dims;
    $('#f-area').hidden = dims;
    $('#cube').hidden = m.p.length < 2;
    var cube = m.p.length < 2 ? 0 : +calc.elements.cube.value;
    var unit = m.p[cube], a, err, size = '';
    if (dims) {
      var l = read($('#len'), 'Bo‘yi'), w = read($('#wid'), 'Eni');
      a = l.v * w.v; err = [l.e, w.e].filter(Boolean).join(' ');
      size = ' (' + dec(l.v, 2) + ' × ' + dec(w.v, 2) + ' m)';
    } else {
      var r = read($('#area'), 'Maydon'); a = r.v; err = r.e;
    }
    if (!err && a > 10000) err = LIM;
    if (!err && a < 0.01) err = 'Maydon juda kichik.';
    a = Math.round(a * 100) / 100;
    errEl.textContent = err;
    if ($('#o-img').getAttribute('src') !== img(m)) $('#o-img').src = img(m);
    $('#o-name').textContent = m.n + (m.p.length > 1 ? (cube ? ', xitoy granit kubik' : ', oddiy kubik') : '');
    $('#o-unit').textContent = som(unit, 1);
    $('#o-area').textContent = err ? '—' : dec(a, 2) + NB + 'm²';
    var kg = a * KG;
    var wt = kg < 1000 ? num(kg) + NB + 'kg' : dec(kg / 1000, 1) + NB + 'tonna';
    $('#o-w').textContent = err ? '—' : wt;
    $('#o-sum').textContent = err ? '—' : som(unit, a);
    send.classList.toggle('off', !!err);
    if (err) { send.removeAttribute('href'); send.setAttribute('aria-disabled', 'true'); return; }
    send.removeAttribute('aria-disabled');
    send.href = link('Assalomu alaykum! Saytdagi hisob bo‘yicha yozyapman.\nModel: ' + $('#o-name').textContent +
      '\nMaydon: ' + dec(a, 2) + ' m²' + size + '\n1 m² narxi: ' + som(unit, 1) +
      '\nMaterial narxi: ' + som(unit, a) + '\nYetkazib berish va usta haqini ham aytib bera olasizmi?');
  };
  calc.addEventListener('input', update);
  calc.addEventListener('submit', function (e) { e.preventDefault(); });
  $$('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      calc.elements.model.value = b.dataset.pick;
      update();
      $('#hisoblash').scrollIntoView();
      $('input[name=model]:checked').focus({ preventScroll: true });
    });
  });
  update();

  $('#fas-send').href = link('Assalomu alaykum! Uyim fasadiga termopanel dizayni kerak. Hozir uyimning rasmini yuboraman.');

  /* Xabar formasi */
  var form = $('#form');
  var F = [
    ['#f-name', '#e-name', function (v) { return v.length < 2 ? 'Ismingizni yozing.' : ''; }],
    ['#f-tel', '#e-tel', function (v) {
      var d = v.replace(/\D/g, '');
      if (!d) return 'Telefon raqamingizni yozing.';
      return /^[\d\s()+-]+$/.test(v) && (/^998\d{9}$/.test(d) || /^\d{9}$/.test(d)) ? '' : 'Raqam to‘liq emas. Masalan: +998 90 123 45 67.';
    }],
    ['#f-msg', '#e-msg', function (v) { return v.length < 5 ? 'Qaysi mahsulot va qancha kerakligini yozing.' : ''; }]
  ];
  var check = function (f) {
    var el = $(f[0]), e = f[2](el.value.trim());
    $(f[1]).textContent = e;
    el.setAttribute('aria-invalid', !!e);
    return !e;
  };
  F.forEach(function (f) {
    $(f[0]).addEventListener('input', function () { if (this.getAttribute('aria-invalid') === 'true') check(f); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = F.filter(function (f) { return !check(f); });
    if (bad.length) { $('#f-done').textContent = ''; $(bad[0][0]).focus(); return; }
    var d = $('#f-tel').value.replace(/\D/g, '').slice(-9);
    var tel = '+998 ' + d.replace(/(\d\d)(\d{3})(\d\d)(\d\d)/, '$1 $2 $3 $4');
    var url = link('Assalomu alaykum! Ismim ' + $('#f-name').value.trim() + '.\nTelefon: ' + tel + '\n' + $('#f-msg').value.trim());
    $('#f-done').innerHTML = 'Telegram ochilmadimi? <a target="_blank" rel="noopener">Shu havolani bosing</a>.';
    $('#f-done a').href = url;
    window.open(url, '_blank', 'noopener');
  });

  /* Rasmlar */
  var box = $('#box'), pics = $$('#gal img'), at = 0;
  var show = function (i) {
    at = (i + pics.length) % pics.length;
    var b = $('img', box);
    b.src = pics[at].getAttribute('src'); b.alt = pics[at].alt;
    $('p', box).textContent = pics[at].alt;
  };
  $('#gal').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) { show(pics.indexOf($('img', b))); box.showModal(); }
  });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (e.target === box || (b && b.hasAttribute('data-x'))) box.close();
    else if (b) show(at + +b.dataset.d);
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
})();
