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

/* demo and contact forms → /api/demo (emails info@tailwindbooking.com) */
(function(){
  document.querySelectorAll('form.tw-lead').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var btn = f.querySelector('button[type="submit"]'), msg = f.querySelector('.tw-lead-msg');
      var data = {kind: f.getAttribute('data-kind') || 'demo', page: location.pathname};
      f.querySelectorAll('[name]').forEach(function(el){ data[el.name] = el.value; });
      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Sending…'; }
      fetch('/api/demo', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)})
        .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if (!r.ok || !j.ok) throw new Error(j.error || 'failed'); }); })
        .then(function(){
          f.querySelectorAll('input,select,textarea').forEach(function(el){ if (el.name !== 'website') el.disabled = true; });
          if (btn) btn.textContent = 'Sent ✓';
          if (msg) { msg.style.color = '#1E6B45'; msg.textContent = 'Thanks. We got it and will reply within one business day.'; }
        })
        .catch(function(){
          if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label; }
          if (msg) { msg.style.color = '#C1121F'; msg.innerHTML = 'That didn\u2019t send. Please email us at <a href="mailto:info@tailwindbooking.com">info@tailwindbooking.com</a>.'; }
        });
    });
  });
})();
