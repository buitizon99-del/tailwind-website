/* tw-motion-js:start */
function twMotion(comp){
  if (typeof window === 'undefined' || !document.querySelectorAll) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const SEL = 'section h2, section h2 + p, section h3, section ul > li, details, tbody tr, section > div[role="img"], section div[style*="aspect-ratio: 5 / 4"], section div[style*="aspect-ratio: 21 / 9"], .sp-b, .sp-mid, .ed-card, section div[style*="border-radius"][style*="box-shadow"], section div[style*="border-radius"][style*="border: 1px"], section img, section dc-import, section table, .gt-text, .gt-photo, .gt-dev, .gt-note, .pl-text, .pl-head, .pl-paper, .pl-photo, .pl-report, .pl-netcard, .pl-note';
  const skip = (el) => el.closest('header, nav, footer, .jr, .hx-a, [data-tw-norv]') || el.closest('main > section:first-of-type') || (el.closest('section') && el.closest('section').querySelector('h1'));
  const picked = [];
  document.querySelectorAll(SEL).forEach((el) => { if (!skip(el)) picked.push(el); });
  const set = new Set(picked);
  const items = picked.filter((el) => { let p = el.parentElement; while (p) { if (set.has(p)) return false; p = p.parentElement; } return true; });
  const big = (el) => el.matches('[role="img"], div[style*="aspect-ratio"], .sp-mid, dc-import, table, img, .gt-photo, .gt-dev, .pl-paper, .pl-photo, .pl-report, .pl-netcard');
  const data = items.map((el) => {
    const sib = Array.prototype.filter.call(el.parentElement ? el.parentElement.children : [], (c) => set.has(c));
    return { el, base: el.style.transform || '', dist: big(el) ? 110 : 46, lag: Math.min(Math.max(0, sib.indexOf(el)), 6) * 36 };
  });
  let raf = 0;
  const update = () => {
    raf = 0;
    const vh = window.innerHeight;
    if (vh > 1600) { data.forEach((d) => { d.el.style.opacity = ''; d.el.style.transform = d.base; }); return; }
    data.forEach((d) => {
      const r = d.el.getBoundingClientRect();
      if (r.top > vh + 160 || r.bottom < -160) return;
      const p = Math.min(1, Math.max(0, (vh - r.top - d.lag) / (vh * 0.5)));
      const e = 1 - Math.pow(1 - p, 3);
      d.el.style.opacity = e.toFixed(3);
      d.el.style.transform = (d.base ? d.base + ' ' : '') + 'translate3d(0,' + ((1 - e) * d.dist).toFixed(1) + 'px,0)';
    });
  };
  comp.__twScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  window.addEventListener('scroll', comp.__twScroll, { passive: true });
  window.addEventListener('resize', comp.__twScroll);
  update(); setTimeout(update, 120); setTimeout(update, 600);
}

/* site bootstrap */
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var comp = {};
  twMotion(comp);
  if (reduce) return;
  /* homepage journey cards drift */
  var speeds = [0.05, 0.11, 0.17, 0.23], raf = 0;
  var jr = function(){
    raf = 0; var cards = document.querySelectorAll('.jr-card'); if (!cards.length) return;
    var vh = window.innerHeight, grid = cards[0].parentElement.getBoundingClientRect(), narrow = window.innerWidth < 620;
    cards.forEach(function(el, i){
      if (vh > 1600 || narrow || grid.bottom < -300 || grid.top > vh + 300) { if (vh > 1600 || narrow) el.style.transform = ''; return; }
      var off = (grid.top + grid.height / 2) - vh / 2;
      el.style.transform = 'translate3d(0,' + (off * speeds[i % 4]).toFixed(1) + 'px,0)';
    });
  };
  window.addEventListener('scroll', function(){ if (!raf) raf = requestAnimationFrame(jr); }, {passive: true});
  setTimeout(jr, 60);
  /* "See it work" chapters */
  var chs = Array.prototype.slice.call(document.querySelectorAll('.gt-ch'));
  if (!chs.length) return;
  chs.forEach(function(ch){
    ch.querySelectorAll('.gt-stg, tbody').forEach(function(g){ Array.prototype.forEach.call(g.children, function(c, i){ c.style.setProperty('--k', i); }); });
    ch.querySelectorAll('.gt-chat > *').forEach(function(c, i){ c.style.animationDelay = (500 + i * 700) + 'ms'; });
    ch.querySelectorAll('.gt-tg').forEach(function(t, i){ var d = (1300 + i * 500) + 'ms'; t.style.animationDelay = d; var k = t.querySelector('i'); if (k) k.style.animationDelay = d; });
    ch.classList.add('armed');
  });
  var run = function(ch){
    if (ch.classList.contains('on')) return; ch.classList.add('on');
    ch.querySelectorAll('[data-gt-count]').forEach(function(n){
      var ab = n.getAttribute('data-gt-count').split(',').map(Number), a = ab[0], b = ab[1]; n.textContent = a;
      setTimeout(function(){ var t0 = performance.now(); var step = function(t){ var k = Math.min(1, (t - t0) / 900); n.textContent = Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }, 1500);
    });
  };
  if (!('IntersectionObserver' in window)) { chs.forEach(run); return; }
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }); }, {threshold: 0.25});
  chs.forEach(function(ch){ io.observe(ch); });
})();

/* pickable chips, live calculators, website forms */
(function(){
  function dark(el){ var c = getComputedStyle(el).backgroundColor.match(/\d+/g); if (!c) return false; return (+c[0] + +c[1] + +c[2]) < 240 && (c[3] === undefined || +c[3] > 0); }
  var groups = document.querySelectorAll('[data-tw-chips]');
  groups.forEach(function(g){
    var btns = Array.prototype.filter.call(g.children, function(b){ return b.tagName === 'BUTTON'; });
    if (!btns.length) return;
    var form = g.closest('form'), input = null, name = g.getAttribute('data-tw-chips');
    var sel = btns.filter(dark)[0] || null;
    if (form) { input = document.createElement('input'); input.type = 'hidden'; input.name = name; form.appendChild(input); }
    btns.forEach(function(b){
      b.setAttribute('aria-pressed', b === sel ? 'true' : 'false');
      if (input && b === sel) input.value = b.textContent.trim();
      b.addEventListener('click', function(){
        if (b === sel) return;
        if (sel) { var a = sel.getAttribute('style'); sel.setAttribute('style', b.getAttribute('style')); b.setAttribute('style', a); sel.setAttribute('aria-pressed', 'false'); }
        else { b.style.background = '#F7EFE6'; b.style.color = '#fff'; }
        sel = b; b.setAttribute('aria-pressed', 'true');
        if (input) input.value = b.textContent.trim();
        if (name === 'template') { var t = document.querySelector('[data-tw-title] .sc-interp'); var bt = b.querySelector('b'); if (t && bt) t.textContent = bt.textContent; }
        document.dispatchEvent(new CustomEvent('tw-chip', {detail: {name: name, value: b.textContent.trim()}}));
      });
    });
  });
  /* rental cost calculator (same formulas as the design) */
  if (document.querySelector('[data-tw-total]')) {
    var REV = {'$250k': 250000, '$500k': 500000, '$1M': 1000000, '$2M+': 2000000}, UNITS = {'5–10': 8, '11–20': 15, '21–40': 30, '40+': 60}, OTA = {'10%': .1, '25%': .25, '40%': .4, '60%': .6};
    var pick = function(n, map, d){ var g = document.querySelector('[data-tw-chips="' + n + '"]'); if (!g) return d; var b = g.querySelector('[aria-pressed="true"]'); return b && map[b.textContent.trim()] !== undefined ? map[b.textContent.trim()] : d; };
    var usd = function(n){ return '$' + Math.round(n).toLocaleString('en-US'); };
    var setT = function(sel, t){ var e = document.querySelector(sel); if (!e) return; var x = e.querySelector('.sc-interp') || e; x.textContent = t; };
    var calc = function(){
      var R = pick('rev', REV, 500000), U = pick('units', UNITS, 15), O = pick('ota', OTA, .25);
      var trips = Math.round(R / 400), dmg = U * 650, cb = R * .004, ads = R * .05 * .3, ota = R * O * .2 * .25, reviews = Math.round(trips * .1);
      setT('[data-tw-v="reviews"]', reviews.toLocaleString('en-US')); setT('[data-tw-v="dmg"]', usd(dmg)); setT('[data-tw-v="cb"]', usd(cb)); setT('[data-tw-v="ads"]', usd(ads)); setT('[data-tw-v="ota"]', usd(ota));
      setT('[data-tw-d="reviews"]', 'About ' + trips.toLocaleString('en-US') + ' trips a year; roughly 3% of guests review on their own and about 13% when asked the same day.');
      if (document.querySelector('[data-tw-chips="ota"]')) setT('[data-tw-d="ota"]', Math.round(O * 100) + '% of bookings from travel sites; 1 in 5 would rebook direct; 25% commission.');
      setT('[data-tw-total]', usd(dmg + cb + ads + ota)); var top = Math.max(dmg, cb, ads, ota); [['dmg', dmg], ['cb', cb], ['ads', ads], ['ota', ota]].forEach(function(x){ var e = document.querySelector('[data-tw-bar="' + x[0] + '"]'); if (e) e.style.width = Math.max(4, Math.round(x[1] / top * 100)) + '%'; }); setT('[data-tw-totalsub]', 'plus ' + reviews.toLocaleString('en-US') + ' lost reviews and 150+ of your hours');
    };
    document.addEventListener('tw-chip', calc);
  }
  /* forms → /api/demo (emails info@tailwindbooking.com) */
  document.querySelectorAll('form.tw-lead').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var btn = f.querySelector('button[type="submit"]'), msg = f.querySelector('.tw-lead-msg');
      var data = {kind: f.getAttribute('data-kind') || 'demo', page: location.pathname};
      f.querySelectorAll('[name]').forEach(function(el){ data[el.name] = el.value; });
      var t = document.querySelector('[data-tw-title]'); if (t && data.kind === 'download') data.template = t.textContent.replace(/^Get\s*/, '').replace(/[“”]/g, '');
      var rep = document.querySelector('[data-tw-total]'); if (rep && data.kind === 'report') data.estimate = rep.textContent.trim();
      var em = data.email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email), ph = (data.phone || data.mobile_number || '').replace(/\D/g, '').length >= 10;
      if (!em && !ph) { if (msg) { msg.style.color = '#FF5A1F'; msg.textContent = 'Please add your email so we can reach you.'; } return; }
      if (f.querySelector('[name="phone"][required]') && !ph) { if (msg) { msg.style.color = '#FF5A1F'; msg.textContent = 'Enter your 10-digit mobile number.'; } return; }
      if (f.querySelector('[name="website_url"]') && !/^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test((data.website_url || '').trim())) { if (msg) { msg.style.color = '#FF5A1F'; msg.textContent = 'Enter your business website, like yourbusiness.com.'; } return; }
      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Sending…'; }
      fetch('/api/demo', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)})
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if (!r.ok || !j.ok) throw new Error(j.error || 'failed'); }); })
        .then(function(){
          f.querySelectorAll('input,select,textarea').forEach(function(el){ if (el.name !== 'website') el.disabled = true; });
          if (btn) btn.textContent = 'Sent ✓';
          var TPL = {'Boat rental waiver template': '/templates/boat-rental-waiver-template', 'Pre-season fleet checklist': '/templates/pre-season-fleet-checklist', 'Damage photo checklist': '/templates/damage-photo-checklist'};
          if (msg && data.kind === 'download' && TPL[data.template]) { msg.style.color = '#1E6B45'; msg.innerHTML = 'Sent. <a href="' + TPL[data.template] + '" style="color:inherit;font-weight:700">Open it now →</a>'; return; }
          if (data.kind === 'demo' && document.querySelector('meta[name="tw-cal"]')) {
            var cal = document.getElementById('pick-a-time');
            if (msg) { msg.style.color = '#1E6B45'; msg.textContent = 'Got it. Now pick your time on the calendar.'; }
            setTimeout(function(){ if (cal) cal.scrollIntoView({behavior: 'smooth'}); else location.href = '/book-a-demo#pick-a-time'; }, 700);
            return;
          }
          if (msg) { msg.style.color = '#1E6B45'; msg.textContent = data.kind === 'download' ? 'Thanks. We’ll email it to you shortly.' : data.kind === 'report' ? 'Thanks. We’ll email your report with the fixes for each line.' : 'Thanks. We got it and will reply within one business day.'; }
        })
        .catch(function(){
          if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }
          var TPL2 = {'Boat rental waiver template': '/templates/boat-rental-waiver-template', 'Pre-season fleet checklist': '/templates/pre-season-fleet-checklist', 'Damage photo checklist': '/templates/damage-photo-checklist'};
          if (msg && data.kind === 'download' && TPL2[data.template]) { msg.style.color = '#B8A899'; msg.innerHTML = 'We couldn\u2019t email it right now. <a href="' + TPL2[data.template] + '" style="color:#fff;font-weight:700">Open it now →</a>'; return; }
          if (msg) { msg.style.color = '#FF5A1F'; msg.innerHTML = 'That didn\u2019t send. Please email us at <a href="mailto:info@tailwindbooking.com">info@tailwindbooking.com</a>.'; }
        });
    });
  });
})();

/* tw-mobile-menu: hamburger + white sheet on phones */
(function () {
  var header = document.querySelector('header');
  var nav = header && header.querySelector('nav[aria-label="Main"]');
  if (!nav || header.querySelector('.tw-burger')) return;
  var row = nav.parentElement;
  var cta = document.createElement('a'); cta.className = 'tw-mcta'; cta.href = '/book-a-demo'; cta.textContent = 'Book a demo';
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'tw-burger';
  btn.setAttribute('aria-label', 'Open menu'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span></span><span></span><span></span>';
  row.appendChild(cta); row.appendChild(btn);
  var sheet = document.createElement('div'); sheet.className = 'tw-sheet'; sheet.hidden = true;
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Menu');
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  var html = '<div class="tw-sheet-top"><b>Menu</b><button type="button" class="tw-sheet-x" aria-label="Close menu">&times;</button></div>';
  Array.prototype.forEach.call(nav.children, function (item) {
    var top = item.tagName === 'A' ? item : item.querySelector(':scope > a');
    if (!top) return;
    var label = (top.firstChild && top.firstChild.textContent || top.textContent).trim();
    if (/book a demo/i.test(label)) return;
    var menu = item.querySelector('.tw-dd-menu');
    if (menu) {
      html += '<details><summary>' + esc(label) + '</summary><div>';
      Array.prototype.forEach.call(menu.querySelectorAll('a'), function (a) {
        var head = a.classList.contains('tw-mm-head');
        var b = a.querySelector('b');
        var text = head && b ? b.textContent : a.textContent.replace(/\s+/g, ' ').trim();
        var dis = a.getAttribute('aria-disabled') === 'true';
        html += '<a' + (head ? ' class="tw-sh-head"' : '') + ' href="' + esc(dis ? '#' : a.getAttribute('href')) + '"' + (dis ? ' aria-disabled="true" onclick="return false"' : '') + '>' + (dis ? esc(text.replace(/Coming soon/i, '')) + ' <span class="tw-soon">Coming soon</span>' : esc(text)) + '</a>';
      });
      html += '</div></details>';
    } else {
      html += '<a href="' + esc(top.getAttribute('href')) + '">' + esc(label) + '</a>';
    }
  });
  html += '<a class="tw-sh-cta" href="/book-a-demo">Book a demo</a>';
  sheet.innerHTML = html;
  document.body.appendChild(sheet);
  var open = function () { sheet.hidden = false; btn.setAttribute('aria-expanded', 'true'); document.documentElement.style.overflow = 'hidden'; sheet.querySelector('.tw-sheet-x').focus(); };
  var close = function () { sheet.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.documentElement.style.overflow = ''; btn.focus(); };
  btn.addEventListener('click', open);
  sheet.querySelector('.tw-sheet-x').addEventListener('click', close);
  sheet.addEventListener('click', function (e) { if (e.target.tagName === 'A' && e.target.getAttribute('href') !== '#') close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) close(); });
})();
