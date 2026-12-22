/* shared.js - v11 - theme, menu, forms, filters, search, lightbox, copy, Krio, offline. */

/* Apply saved theme before first paint */
(function () {
  try {
    var saved = localStorage.getItem('theme');
    if (saved) document.documentElement.setAttribute('data-theme', saved);
  } catch (e) { /* storage blocked: follow system theme */ }
})();

function isDarkNow() {
  var t = document.documentElement.getAttribute('data-theme');
  if (t) return t === 'dark';
  return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
}

function syncThemeButton() {
  var btn = document.getElementById('themeBtn');
  if (!btn) return;
  var dark = isDarkNow();
  btn.textContent = dark ? '☀' : '☾';
  btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}

document.addEventListener('DOMContentLoaded', function () {
  syncThemeButton();

  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = isDarkNow() ? 'light' : 'dark';
      var apply = function () {
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
        syncThemeButton();
      };
      var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!document.startViewTransition || still) { apply(); return; }
      var r = themeBtn.getBoundingClientRect(), root = document.documentElement;
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      root.style.setProperty('--cx', x + 'px'); root.style.setProperty('--cy', y + 'px');
      root.style.setProperty('--cr', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
      root.classList.add('theme-anim');
      var vt = document.startViewTransition(apply);
      vt.finished.finally(function () { root.classList.remove('theme-anim'); });
    });
  }

  /* Mobile menu */
  var btn = document.getElementById('menuBtn');
  var nav = document.getElementById('mobileNav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (btn && nav) {
    btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && !btn.contains(e.target)) setMenu(false);
    });
  }

  /* Forms: without a Formspree ID, send the message through WhatsApp so no enquiry is lost. */
  document.querySelectorAll('form[data-fallback="wa"]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form), parts = [];
      f.forEach(function (v, k) { if (v && k.charAt(0) !== '_') parts.push(k + ': ' + v); });
      var text = 'Hello Alhaji, a message from your website.\n' + parts.join('\n');
      window.open('https://wa.me/23279301430?text=' + encodeURIComponent(text), '_blank', 'noopener');
      var status = document.getElementById('formStatus');
      if (status) status.textContent = 'Opening WhatsApp with your message. Press send there to deliver it.';
    });
  });
  /* Real Formspree forms: send in the background and show a status */
  document.querySelectorAll('form[action*="formspree.io"]:not([data-fallback])').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = document.getElementById('formStatus');
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw 0; form.reset(); if (status) status.textContent = 'Thank you. Your message was sent and I will reply soon.'; var ok = form.parentNode.querySelector('.sent'); if (ok) { form.hidden = true; ok.hidden = false; } })
        .catch(function () { if (status) status.textContent = 'Sorry, that did not send. Please use WhatsApp or email instead.'; });
    });
  });

  /* Preselect service from ?service= */
  var sel = document.getElementById('rq-service');
  if (sel) {
    var want = new URLSearchParams(location.search).get('service');
    if (want) Array.prototype.forEach.call(sel.options, function (o) { if (o.text.toLowerCase().indexOf(want.toLowerCase()) === 0) sel.value = o.value || o.text; });
  }

  /* Reading progress bar */
  var bar = document.getElementById('progress');
  if (bar) {
    var tick = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + '%';
    };
    window.addEventListener('scroll', tick, { passive: true }); tick();
  }

  /* Copy buttons, print buttons */
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-copy]');
    if (c) {
      var val = c.getAttribute('data-copy'), old = c.textContent;
      var done = function () { c.textContent = 'Copied'; setTimeout(function () { c.textContent = old; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(val).then(done, done); else done();
    }
    if (e.target.closest && e.target.closest('[data-print]')) window.print();
  });

  /* Project filter */
  var pf = document.querySelectorAll('.filter[data-filter]');
  if (pf.length) {
    var items = document.querySelectorAll('[data-filter-target] [data-type]');
    var count = document.getElementById('filterCount');
    pf.forEach(function (b) {
      b.addEventListener('click', function () {
        var t = b.getAttribute('data-filter'), n = 0;
        pf.forEach(function (x) { var on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', on); });
        items.forEach(function (it) {
          var show = t === 'all' || (' ' + it.getAttribute('data-type') + ' ').indexOf(' ' + t + ' ') > -1;
          it.hidden = !show; if (show) n++;
        });
        if (count) { var noun = count.getAttribute('data-noun') || 'project'; count.textContent = t === 'all' ? '' : n + ' ' + noun + (n === 1 ? '' : 's') + ' shown'; }
      });
    });
  }

  /* Notes search and category filter */
  var q = document.getElementById('noteSearch');
  if (q) {
    var rows = document.querySelectorAll('#noteList [data-cat]'), cat = 'all';
    var cb = document.querySelectorAll('.filter[data-cat]');
    var run = function () {
      var term = q.value.trim().toLowerCase(), n = 0;
      rows.forEach(function (r) {
        var ok = (cat === 'all' || r.getAttribute('data-cat') === cat) && (!term || r.getAttribute('data-search').indexOf(term) > -1);
        r.hidden = !ok; if (ok) n++;
      });
      document.getElementById('noteEmpty').hidden = n > 0;
      document.getElementById('noteCount').textContent = n + ' note' + (n === 1 ? '' : 's');
    };
    q.addEventListener('input', run);
    cb.forEach(function (b) { b.addEventListener('click', function () {
      cat = b.getAttribute('data-cat');
      cb.forEach(function (x) { var on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', on); });
      run();
    }); });
    run();
  }

  /* Screenshot lightbox */
  var shots = document.querySelectorAll('.shot-btn');
  if (shots.length && window.HTMLDialogElement) {
    var dlg = document.createElement('dialog'); dlg.className = 'lightbox';
    dlg.innerHTML = '<img alt=""><button class="btn" type="button">Close</button>';
    document.body.appendChild(dlg);
    var img = dlg.querySelector('img');
    shots.forEach(function (b) { b.addEventListener('click', function () {
      img.src = b.getAttribute('data-full'); img.alt = b.getAttribute('aria-label').replace('Enlarge: ', ''); dlg.showModal();
    }); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.tagName === 'BUTTON') dlg.close(); });
  }

  /* Krio toggle (only present when KRIO_ENABLED) */
  var lb = document.getElementById('langBtn');
  if (lb) {
    var orig = {};
    var apply = function (map) {
      document.querySelectorAll('[data-i18n]').forEach(function (el) {
        var k = el.getAttribute('data-i18n');
        if (!(k in orig)) orig[k] = el.innerHTML;
        if (map && map[k]) el.textContent = map[k]; else el.innerHTML = orig[k];
      });
      document.documentElement.lang = map ? 'kri' : 'en';
      lb.textContent = map ? 'EN' : 'KR';
      lb.setAttribute('aria-label', map ? 'Switch language to English' : 'Switch language to Krio');
    };
    var load = function (on) {
      if (!on) { apply(null); return; }
      fetch('lang/kri.json').then(function (r) { return r.json(); }).then(apply).catch(function () {});
    };
    var cur = false; try { cur = localStorage.getItem('lang') === 'kri'; } catch (e) {}
    if (cur) load(true);
    lb.addEventListener('click', function () {
      cur = !cur; try { localStorage.setItem('lang', cur ? 'kri' : 'en'); } catch (e) {}
      load(cur);
    });
  }
});

/* Offline support */
if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}

/* v13 motion: header state, WhatsApp button visibility, scroll reveals */
document.addEventListener('DOMContentLoaded', function () {
  var root = document.documentElement, body = document.body;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var hero = document.querySelector('.hero');
  var onScroll = function () {
    var y = window.scrollY;
    body.classList.toggle('is-scrolled', y > 8);
    body.classList.toggle('at-top', !!hero && y < 360);
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if (still || !('IntersectionObserver' in window)) return;
  var sel = '.section-head, .sv-head, .do-img, .show-media, .laptop, .case-cover, .nfig, .ps, .say figure, .steps-line li';
  var els = document.querySelectorAll(sel);
  if (!els.length) return;
  root.classList.add('reveal-on');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting || en.boundingClientRect.top < 0) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px 2% 0px', threshold: 0.04 });
  var sweep = function () {
    document.querySelectorAll('.rv:not(.is-in)').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) { el.classList.add('is-in'); io.unobserve(el); }
    });
  };
  window.addEventListener('scroll', function () { clearTimeout(sweep.t); sweep.t = setTimeout(sweep, 120); }, { passive: true });
  els.forEach(function (el) {
    if (el.closest('.hero')) return;
    var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.setProperty('--d', Math.min(sib, 5) * 70 + 'ms');
    el.classList.add('rv');
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92) el.classList.add('is-in');
    else io.observe(el);
  });
});


/* v14 interaction layer: clock, back to top, spotlight, tilt, magnetic buttons, step line, counters */
document.addEventListener('DOMContentLoaded', function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Live time in Bo (Sierra Leone uses GMT all year) */
  var clock = document.getElementById('boClock');
  if (clock) {
    var tickClock = function () {
      var d = new Date();
      var hh = String(d.getUTCHours()).padStart(2, '0'), mm = String(d.getUTCMinutes()).padStart(2, '0');
      clock.textContent = hh + ':' + mm + ' GMT';
      clock.setAttribute('datetime', d.toISOString());
    };
    tickClock(); setInterval(tickClock, 15000);
  }

  /* Back to top with progress ring */
  var top = document.getElementById('toTop'), ring = document.getElementById('toTopRing');
  if (top) {
    var upd = function () {
      var h = document.documentElement.scrollHeight - innerHeight, p = h > 0 ? scrollY / h : 0;
      top.classList.toggle('show', scrollY > 600);
      if (ring) ring.style.setProperty('--off', String(100 - p * 100));
    };
    addEventListener('scroll', upd, { passive: true }); upd();
    top.addEventListener('click', function () { scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); });
  }

  /* How I work: line fills and steps light up as you scroll */
  var line = document.querySelector('.steps-line');
  if (line) {
    var lis = line.querySelectorAll('li');
    var stepTick = function () {
      var r = line.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      if (still) p = 1;
      line.style.setProperty('--p', p.toFixed(3));
      lis.forEach(function (li, i) { li.classList.toggle('lit', p >= (i + 0.5) / lis.length - 0.12); });
    };
    addEventListener('scroll', stepTick, { passive: true }); stepTick();
  }

  /* Count up numbers in the sample dashboard when it appears */
  var nums = document.querySelectorAll('[data-count]');
  if (nums.length && !still && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target, end = +el.getAttribute('data-count'), t0 = performance.now(), dur = 1400;
        var step = function (t) {
          var k = Math.min(1, (t - t0) / dur); k = 1 - Math.pow(1 - k, 3);
          el.textContent = Math.round(end * k); if (k < 1) requestAnimationFrame(step);
        };
        el.textContent = '0'; requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { cio.observe(n); });
  }

});

/* v17: highlight the current section in the notes contents list */
document.addEventListener('DOMContentLoaded', function () {
  var links = document.querySelectorAll('.note-toc a');
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        links.forEach(function (a) { a.classList.remove('on'); });
        var a = map[e.target.id]; if (a) a.classList.add('on');
      }
    });
  }, { rootMargin: '-20% 0px -70% 0px' });
  document.querySelectorAll('.note-body h2[id], .case-body h2[id]').forEach(function (h) { io.observe(h); });
});

/* v21: 'Which service do I need?' finder */
document.addEventListener('DOMContentLoaded', function () {
  var opts = document.querySelectorAll('.fd-opt');
  if (!opts.length) return;
  var empty = document.querySelector('.fd-empty');
  opts.forEach(function (o) {
    o.setAttribute('aria-pressed', 'false');
    o.addEventListener('click', function () {
      var k = o.getAttribute('data-svc');
      opts.forEach(function (x) { x.setAttribute('aria-pressed', x === o ? 'true' : 'false'); });
      if (empty) empty.hidden = true;
      document.querySelectorAll('.fd-res').forEach(function (r) { r.hidden = r.getAttribute('data-res') !== k; });
      if (window.innerWidth < 960) { var out = document.querySelector('.fd-out'); if (out) out.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    });
  });
});

/* v25: word-by-word headings, count-up stats, card tilt, hero parallax */
(function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.addEventListener('DOMContentLoaded', function () {
    if (!still) {
      document.querySelectorAll('.section-head h2').forEach(function (h) {
        if (h.querySelector('*')) return;
        var words = h.textContent.split(/(\s+)/), out = '', n = 0;
        words.forEach(function (w) { if (/^\s+$/.test(w)) out += w; else out += '<span class="sh-word" style="--w:' + (n++) + '">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>'; });
        h.innerHTML = out;
      });
    }
    /* count up glance numbers */
    var gls = document.querySelectorAll('.gl b[data-count]');
    if (gls.length && !still && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return; io.unobserve(e.target);
          var el = e.target, end = +el.getAttribute('data-count'), t0 = performance.now();
          var step = function (t) { var k = Math.min(1, (t - t0) / 1100); k = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(end * k); if (k < 1) requestAnimationFrame(step); else el.parentNode.classList.add('counted'); };
          el.textContent = '0'; requestAnimationFrame(step);
        });
      }, { threshold: .5 });
      gls.forEach(function (g) { io.observe(g); });
    }
  });
})();

/* v26: laptops: tabs, number count, typing code */
document.addEventListener('DOMContentLoaded', function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabs = document.querySelectorAll('.lp-tabs button');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
      document.querySelectorAll('.laptop').forEach(function (l) {
        var on = l.getAttribute('data-lp') === t.getAttribute('data-lp');
        l.classList.toggle('is-active', on);
        if (on) { l.classList.remove('is-in'); void l.offsetWidth; requestAnimationFrame(function () { l.classList.add('is-in'); run(l); }); }
      });
    });
  });
  var hl = function (txt) {
    var e = txt.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    e = e.replace(/(&quot;|")([^"]*?)(&quot;|")/g, '<span class="str">"$2"</span>');
    e = e.replace(/\b(import|as|print)\b/g, '<span class="kw">$1</span>');
    e = e.replace(/\.(read_csv|drop_duplicates|groupby|sum|plot)\(/g, '.<span class="fn">$1</span>(');
    return e;
  };
  function run(l) {
    if (l.dataset.ran) return; l.dataset.ran = '1';
    l.querySelectorAll('[data-to]').forEach(function (b) {
      var end = +b.getAttribute('data-to'), suf = b.getAttribute('data-suf') || '', t0 = null;
      if (still) { b.textContent = end.toLocaleString() + suf; return; }
      setTimeout(function () {
        var step = function (t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1200); k = 1 - Math.pow(1 - k, 3); b.textContent = Math.round(end * k).toLocaleString() + suf; if (k < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }, 1300);
    });
    var ty = l.querySelector('.typer');
    if (ty) {
      var full = ty.getAttribute('data-text'), py = !!l.querySelector('.py');
      if (still) { ty.innerHTML = py ? hl(full) : full.replace(/</g, '&lt;'); l.classList.add('typed'); return; }
      ty.classList.add('caret'); var i = 0;
      setTimeout(function tick() {
        i += py ? 2 : 1; var part = full.slice(0, i);
        ty.innerHTML = py ? hl(part) : part.replace(/&/g, '&amp;').replace(/</g, '&lt;');
        if (i < full.length) setTimeout(tick, py ? 22 : 45); else { ty.classList.remove('caret'); l.classList.add('typed'); }
      }, 1400);
    }
  }
  if (!('IntersectionObserver' in window)) { document.querySelectorAll('.laptop').forEach(run); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.target.offsetParent) { run(e.target); } }); }, { threshold: .35 });
  document.querySelectorAll('.laptop').forEach(function (l) { io.observe(l); });
});

/* v28: intro, cursor, rotating words, ripple, wordmark letters, shapes, theme spin */
(function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { if (!still && !sessionStorage.getItem('introSeen')) { document.documentElement.classList.add('show-intro'); sessionStorage.setItem('introSeen', '1'); setTimeout(function () { document.documentElement.classList.remove('show-intro'); }, 2600); } } catch (e) {}
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.body;
    if (location.pathname.endsWith('/') || location.pathname.endsWith('index.html')) b.classList.add('page-index');
    /* wordmark letters */
    var wm = document.querySelector('.wordmark');
    if (wm && !wm.querySelector('.wm-l')) {
      var dot = wm.querySelector('span'); var txt = wm.firstChild && wm.firstChild.nodeType === 3 ? wm.firstChild.textContent : '';
      if (txt) { var h = ''; txt.split('').forEach(function (c, i) { h += '<span class="wm-l" style="--l:' + i + '">' + c + '</span>'; }); wm.firstChild.remove(); wm.insertAdjacentHTML('afterbegin', h); }
    }
    /* theme spin */
    var tb = document.getElementById('themeBtn');
    if (tb) tb.addEventListener('click', function () { tb.classList.remove('spin'); void tb.offsetWidth; tb.classList.add('spin'); setTimeout(function () { tb.classList.remove('spin'); }, 600); });
    /* rotating words */
    var rot = document.querySelector('.rot');
    if (rot && !still) {
      var words = rot.getAttribute('data-words').split('|'), i = 0;
      setInterval(function () {
        rot.classList.remove('in'); rot.classList.add('out');
        setTimeout(function () { i = (i + 1) % words.length; rot.textContent = words[i]; rot.classList.remove('out'); rot.classList.add('in'); }, 340);
      }, 2400);
    }
  });
})();

/* v30: contact page: open now, clock, character count */
document.addEventListener('DOMContentLoaded', function () {
  var d = new Date(), day = d.getUTCDay();
  var on = document.getElementById('openNow');
  if (on) on.textContent = day === 0 ? 'Closed on Sundays. Message me and I will reply on Monday' : 'Open today, Monday to Saturday';
  document.querySelectorAll('.hours li').forEach(function (li) { if (+li.getAttribute('data-day') === day) li.classList.add('today'); });
  var c2 = document.getElementById('boClock2');
  if (c2) { var t = function () { var n = new Date(); c2.textContent = 'Now ' + String(n.getUTCHours()).padStart(2, '0') + ':' + String(n.getUTCMinutes()).padStart(2, '0') + ' in Bo'; }; t(); setInterval(t, 15000); }
  var ta = document.getElementById('cf-message'), cnt = document.getElementById('cfCount');
  if (ta && cnt) ta.addEventListener('input', function () { cnt.textContent = ta.value.length; });
});

/* v32: footer logo replays its build each time it scrolls into view, or when tapped */
document.addEventListener('DOMContentLoaded', function () {
  var f = document.querySelector('.foot-logo');
  if (!f) return;
  function play() { f.classList.remove('lg-play'); void f.offsetWidth; f.classList.add('lg-play'); }
  f.addEventListener('click', play);
  if (!('IntersectionObserver' in window)) { play(); return; }
  new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) play(); }); }, { threshold: .9 }).observe(f);
});

/* v40: the records story. 240 dots go from scattered field records to a chart as you scroll. */
document.addEventListener('DOMContentLoaded', function () {
  var cv = document.getElementById('storyCanvas');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'), stage = cv.parentNode, cap = document.getElementById('storyCap');
  var caps = cv.getAttribute('data-caps').split('|');
  var steps = [].slice.call(document.querySelectorAll('.rec-step'));
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RAW = [150, 182, 212], OK = [94, 205, 214], FLAG = [255, 184, 77];
  var CLEAN = [34, 31, 29, 33, 12, 30, 28, 31], LOW = 4, TARGET = 26, GONE = 12, FIXED = 12;
  var seed = 11, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

  var dots = [];
  CLEAN.forEach(function (n, a) { for (var q = 0; q < n; q++) dots.push({ a: a, q: q }); });
  for (var g = 0; g < GONE; g++) dots.push({ a: g % 8, q: -1, gone: true });
  for (var m = dots.length - 1; m > 0; m--) { var r0 = Math.floor(rnd() * (m + 1)), t0 = dots[m]; dots[m] = dots[r0]; dots[r0] = t0; }
  var left = FIXED;
  dots.forEach(function (d, i) {
    d.i = i; d.x0 = rnd(); d.y0 = rnd(); d.rank = rnd(); d.ph = rnd() * 6.28; d.sp = .5 + rnd() * .7; d.sz = .7 + rnd() * .65;
    if (!d.gone && left && i % 11 === 4) { d.fix = true; left--; }
  });

  var W = 0, H = 0, L = null;
  function layout() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cols = W > H * .9 ? 20 : 15, rows = 240 / cols;
    var c1 = Math.min(W / (cols + .5), H / (rows + .5));
    var lab = 58, c2 = Math.min((W - lab) / 17.5, H / (8 * 2.75));
    var c3 = Math.min(W / (8 * 3.9), (H - 44) / 12.6);
    L = { cols: cols, c1: c1, x1: (W - c1 * cols) / 2, y1: (H - c1 * rows) / 2,
          c2: c2, x2: lab + (W - lab - c2 * 17) / 2, y2: (H - c2 * 8 * 2.75) / 2, lab: lab,
          c3: c3, g3: c3 * 3.9, x3: (W - c3 * 3.9 * 8 + c3 * .9) / 2, y3: H - 30 - (H - 44 - c3 * 12) / 2 };
    dots.forEach(function (d, i) {
      d.p = [
        [d.x0 * (W - 24) + 12, d.y0 * (H - 24) + 12, Math.min(c1 * .3, 7) * d.sz],
        [L.x1 + (i % cols + .5) * c1, L.y1 + (Math.floor(i / cols) + .5) * c1, c1 * .31],
        [0, 0, 0], [0, 0, 0]];
      if (d.gone) { d.p[2] = [d.p[1][0], d.p[1][1] + c1 * 2.5, 0]; d.p[3] = d.p[2]; return; }
      d.p[2] = [L.x2 + (d.q % 17 + .5) * c2, L.y2 + d.a * c2 * 2.75 + (Math.floor(d.q / 17) + .5) * c2, c2 * .33];
      d.p[3] = [L.x3 + d.a * L.g3 + (d.q % 3 + .5) * c3, L.y3 - (Math.floor(d.q / 3) + .5) * c3, c3 * .36];
    });
  }
  function colour(d, s) {
    if (s === 0) return RAW;
    if (s === 1) return d.gone || d.fix ? FLAG : OK;
    if (s === 3 && d.a === LOW) return FLAG;
    return OK;
  }
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  function draw(p, time) {
    ctx.clearRect(0, 0, W, H);
    var s = Math.min(2, Math.floor(p)), f = clamp((p - s - .18) / .64), drift = still ? 0 : clamp(1 - p * 1.6);
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i], t = ease(clamp(f * 1.6 - d.rank * .6)), a = d.p[s], b = d.p[s + 1];
      var x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, r = a[2] + (b[2] - a[2]) * t;
      if (drift) { x += Math.sin(time * .0004 * d.sp + d.ph) * 9 * drift; y += Math.cos(time * .0005 * d.sp + d.ph * 1.7) * 9 * drift; }
      if (r < .3) continue;
      var c = colour(d, s), e = colour(d, s + 1);
      ctx.fillStyle = 'rgb(' + Math.round(c[0] + (e[0] - c[0]) * t) + ',' + Math.round(c[1] + (e[1] - c[1]) * t) + ',' + Math.round(c[2] + (e[2] - c[2]) * t) + ')';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    }
    ctx.textBaseline = 'middle';
    var o2 = clamp((p - 1.7) * 4) * clamp((2.35 - p) * 4), o3 = clamp((p - 2.7) * 4);
    if (o2 > 0) {
      ctx.fillStyle = 'rgba(180,198,216,' + o2 + ')'; ctx.font = '500 13px "DM Sans", sans-serif'; ctx.textAlign = 'right';
      for (var k = 0; k < 8; k++) ctx.fillText('Area ' + (k + 1), L.x2 - 12, L.y2 + k * L.c2 * 2.75 + L.c2);
    }
    if (o3 > 0) {
      ctx.textAlign = 'center'; ctx.font = '500 13px "DM Sans", sans-serif';
      for (var n = 0; n < 8; n++) {
        ctx.fillStyle = n === LOW ? 'rgba(255,184,77,' + o3 + ')' : 'rgba(180,198,216,' + o3 + ')';
        ctx.fillText(W < 420 ? String(n + 1) : 'Area ' + (n + 1), L.x3 + n * L.g3 + L.c3 * 1.5, L.y3 + 18);
      }
      var ty = L.y3 - TARGET / 3 * L.c3, x1 = L.x3 - 6, x2 = L.x3 + L.g3 * 8 - L.c3 * .9 + 6;
      ctx.strokeStyle = 'rgba(244,248,251,' + o3 * .75 + ')'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(x1, ty); ctx.lineTo(x1 + (x2 - x1) * o3, ty); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,184,77,' + o3 + ')'; ctx.font = (W < 420 ? '600 12px' : '600 14px') + ' "DM Sans", sans-serif';
      ctx.fillText('Visit first', L.x3 + LOW * L.g3 + L.c3 * 1.5, L.y3 - 4.9 * L.c3);
    }
  }

  function goal() {
    var line = innerWidth < 896 ? innerHeight * .74 : innerHeight * .5, c = steps.map(function (s) { var r = s.firstChild.getBoundingClientRect(); return r.top + r.height / 2; });
    if (line <= c[0]) return 0;
    for (var i = 0; i < c.length - 1; i++) if (line < c[i + 1]) return i + (line - c[i]) / (c[i + 1] - c[i]);
    return c.length - 1;
  }
  var cur = 0, shown = -1, live = false, raf = 0;
  function frame(time) {
    raf = 0; var g = goal();
    cur = still ? Math.round(g) : Math.abs(g - cur) < .001 ? g : cur + (g - cur) * .14;
    var k = Math.round(cur);
    if (k !== shown) { shown = k; cap.textContent = caps[k]; steps.forEach(function (s, i) { s.classList.toggle('on', i === k); }); }
    draw(cur, time);
    if (live && !still) raf = requestAnimationFrame(frame);
  }
  var kick = function () { if (!raf) raf = requestAnimationFrame(frame); };
  layout(); kick();
  if ('ResizeObserver' in window) new ResizeObserver(function () { layout(); kick(); }).observe(stage);
  else addEventListener('resize', function () { layout(); kick(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(kick);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { live = es[0].isIntersecting; if (live) kick(); }).observe(stage.parentNode);
  else live = true;
  addEventListener('scroll', function () { if (still) kick(); }, { passive: true });
});

/* v40: services menu in the header */
document.addEventListener('DOMContentLoaded', function () {
  var box = document.querySelector('.has-menu'); if (!box) return;
  var btn = box.querySelector('.menu-tgl'), timer;
  var set = function (o) { box.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); };
  btn.addEventListener('click', function () { clearTimeout(timer); set(!box.classList.contains('open')); });
  if (window.matchMedia('(hover: hover)').matches) {
    box.addEventListener('mouseenter', function () { clearTimeout(timer); timer = setTimeout(function () { set(true); }, 90); });
    box.addEventListener('mouseleave', function () { clearTimeout(timer); timer = setTimeout(function () { set(false); }, 160); });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) { set(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) set(false); });
  var at = 0; addEventListener('scroll', function () { if (!box.classList.contains('open')) { at = scrollY; return; } if (Math.abs(scrollY - at) > 120) set(false); }, { passive: true });
  box.addEventListener('focusout', function (e) { if (e.relatedTarget && !box.contains(e.relatedTarget)) set(false); });
});

/* v40: a project picture grows into the case study cover when you open it */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href^="case-"]'); if (!a || e.metaKey || e.ctrlKey) return;
  var card = a.closest('.show, .proj-card'), img = card && card.querySelector('img');
  if (img) img.style.viewTransitionName = 'case-cover';
});
window.addEventListener('pageshow', function (e) {
  if (e.persisted) document.querySelectorAll('[style*="view-transition-name"]').forEach(function (n) { n.style.viewTransitionName = ''; });
});
