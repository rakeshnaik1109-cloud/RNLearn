/* ==========================================================================
   RNLearn — exam pages: check an answer by tapping it, timed tests with
   negative marking, results by chapter, printing of formula sheets.
   Reads the questions from the page itself (.exq). Vanilla ES5 JavaScript.
   ========================================================================== */
(function () {
  'use strict';

  var all = [].slice.call(document.querySelectorAll('.exq'));
  var STORE = 'rnlearn-exam';
  var slug = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function load() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(STORE, JSON.stringify(d)); } catch (e) { /* storage blocked: results are simply not kept */ } }
  function info(q) { return { t: q.getAttribute('data-t'), k: q.getAttribute('data-k'), m: +q.getAttribute('data-m'), neg: +q.getAttribute('data-neg'), c: q.getAttribute('data-c') }; }
  function label(q, i) { return q.querySelector('.exq-decimal') ? String(i + 1) : 'ABCD'.charAt(i); }

  /* ans: {opts:[labels]} or {num:'text'}; returns null when nothing was answered */
  function right(d, ans) {
    var empty = !ans || (d.t === 'NAT' ? !ans.num || isNaN(parseFloat(ans.num)) : !ans.opts.length);
    if (d.k === '*') return true;            // marks to all
    if (empty) return null;
    if (d.t === 'NAT') {
      var v = parseFloat(ans.num);
      return d.k.split(';').some(function (r) { var x = r.split(':'); return v >= +x[0] - 1e-9 && v <= +x[1] + 1e-9; });
    }
    if (d.t === 'MSQ') return ans.opts.slice().sort().join('') === d.k;
    return d.k.split(',').indexOf(ans.opts[0]) !== -1;
  }
  function score(d, ans) { var r = right(d, ans); return r === null ? 0 : r ? d.m : -d.neg; }
  function fmt(x) { return String(Math.round(x * 100) / 100).replace('-', '\u2212'); }

  /* --- Tap an option on the page to check it --- */
  all.forEach(function (q) {
    var d = info(q);
    if (d.t !== 'MCQ') return;
    [].forEach.call(q.querySelectorAll('.exq-o > li'), function (li, i) {
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      function check() {
        if (d.k === '*') { li.className = 'is-right'; li.setAttribute('aria-label', 'Marks were given to all'); return; }
        var ok = right(d, { opts: [label(q, i)] });
        li.className = ok ? 'is-right' : 'is-wrong';
        say(ok ? 'Correct' : 'Not correct');
      }
      li.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('a,.gloss-term'))) check(); });
      li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); check(); } });
    });
  });
  var live = el('div', 'exam-live');
  live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);
  function say(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 30); }

  /* --- Timed tests --- */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clock(s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function num(q) { return +q.id.split('-').pop(); }
  function isC(q) { return /^q-C/.test(q.id); }
  /* seconds: GATE 180 min for 100 marks; NET 180 min for the 200 marks that can be reached */
  function seconds(list) { return list.reduce(function (s, q) { return s + info(q).m * (isC(q) ? 54 : 108); }, 0); }

  function setup(box) {
    var full = box.hasAttribute('data-full'), limits = [];
    (box.getAttribute('data-parts') || '').split(',').forEach(function (p) { var x = p.split('-'); if (x.length === 3) limits.push({ a: +x[0], b: +x[1], n: +x[2] }); });
    var usable = all;
    if (!usable.length) { box.textContent = ''; return; }

    function best() { var r = load()[slug]; return r ? 'Your best result here: ' + r.best + ' % of the marks (last: ' + r.last + ' %, ' + r.tries + (r.tries > 1 ? ' tests).' : ' test).') : ''; }

    function menu() {
      box.textContent = '';
      box.className = 'exam-test';
      var row = el('div', 'exam-menu');
      function start(text, list, secs) {
        var b = el('button', 'exam-btn', text + ' · ' + clock(secs));
        b.type = 'button';
        b.addEventListener('click', function () { run(typeof list === 'function' ? list() : list, secs); });
        row.appendChild(b);
      }
      if (full) {
        var C = isC(usable[0]);
        start('Full paper, ' + usable.length + ' questions', usable, 10800);
        if (C) {
          limits.forEach(function (L, i) {
            var part = usable.filter(function (q) { return num(q) >= L.a && num(q) <= L.b; });
            start('Part ' + 'ABC'.charAt(i) + ' only', part, seconds(part.slice(0, L.n)));
          });
        } else {
          var ph = usable.filter(function (q) { return num(q) > 10; });
          start('Physics only, ' + ph.length + ' questions', ph, seconds(ph));
          start('Aptitude only, 10 questions', usable.filter(function (q) { return num(q) <= 10; }), 27 * 60);
        }
      } else {
        [5, 10, 20].forEach(function (n) {
          if (usable.length < n) return;
          var mean = seconds(usable) / usable.length;
          start(n + ' random questions', function () { return shuffle(usable.slice()).slice(0, n); }, Math.round(mean * n / 30) * 30);
        });
        if (usable.length !== 5 && usable.length !== 10 && usable.length !== 20) start('All ' + usable.length, usable, Math.round(seconds(usable) / 30) * 30);
      }
      box.appendChild(row);
      var b = best();
      if (b) box.appendChild(el('p', 'exam-note', b));
    }

    function run(list, secs) {
      var ans = list.map(function (q) { return { opts: [], num: '', mark: false, seen: false }; });
      var at = 0, t0 = Date.now(), timer, done = false;
      document.body.classList.add('exam-on');
      box.textContent = '';
      box.className = 'exam-test is-running';
      var bar = el('div', 'exam-bar-top'), pos = el('span', 'exam-pos'), time = el('span', 'exam-time'), stage = el('div', 'exam-stage'), nav = el('div', 'exam-nav'), pal = el('div', 'exam-pal');
      time.setAttribute('role', 'timer');
      bar.appendChild(pos); bar.appendChild(time);
      function btn(text, fn, cls) { var b = el('button', 'exam-btn ' + (cls || ''), text); b.type = 'button'; b.addEventListener('click', fn); nav.appendChild(b); return b; }
      var prev = btn('Back', function () { go(at - 1); }, 'is-quiet');
      var mark = btn('Mark for review', function () { ans[at].mark = !ans[at].mark; paint(); }, 'is-quiet');
      btn('Clear', function () { ans[at].opts = []; ans[at].num = ''; go(at); }, 'is-quiet');
      var next = btn('Next', function () { go(at + 1); });
      var hand = btn('Hand in', function () {
        var open = ans.filter(function (a) { return !a.opts.length && !a.num; }).length;
        if (!hand.armed && open) { hand.armed = true; hand.textContent = open + ' open. Hand in anyway?'; return; }
        finish();
      }, 'is-strong');
      box.appendChild(bar); box.appendChild(stage); box.appendChild(nav); box.appendChild(pal);
      list.forEach(function (q, i) {
        var b = el('button', '', String(i + 1)); b.type = 'button';
        b.addEventListener('click', function () { go(i); });
        pal.appendChild(b);
      });
      function paint() {
        [].forEach.call(pal.children, function (b, i) {
          var a = ans[i], did = a.opts.length || a.num;
          b.className = (i === at ? 'is-at ' : '') + (a.mark ? 'is-marked ' : '') + (did ? 'is-done' : a.seen ? 'is-seen' : '');
          b.setAttribute('aria-label', 'Question ' + (i + 1) + (did ? ', answered' : ', open') + (a.mark ? ', marked' : ''));
        });
        mark.textContent = ans[at].mark ? 'Marked' : 'Mark for review';
      }
      function go(i) {
        if (i < 0 || i >= list.length) return;
        at = i; ans[i].seen = true;
        hand.armed = false; hand.textContent = 'Hand in';
        var q = list[i], d = info(q), c = q.cloneNode(true);
        c.removeAttribute('id');
        [].forEach.call(c.querySelectorAll('[id]'), function (x) { x.removeAttribute('id'); });
        var s = c.querySelector('.exq-s'); if (s) s.parentNode.removeChild(s);
        stage.textContent = '';
        stage.appendChild(c);
        pos.textContent = 'Question ' + (i + 1) + ' of ' + list.length + ' · +' + fmt(d.m) + (d.neg ? ' / \u2212' + fmt(d.neg) : ' / no negative marks');
        if (d.t === 'NAT') {
          var w = el('label', 'exam-num', 'Your answer: '), inp = el('input');
          inp.type = 'text'; inp.setAttribute('inputmode', 'decimal'); inp.value = ans[i].num;
          inp.addEventListener('input', function () { ans[i].num = inp.value.replace(',', '.').replace('\u2212', '-').trim(); paint(); });
          w.appendChild(inp); c.appendChild(w);
        } else {
          [].forEach.call(c.querySelectorAll('.exq-o > li'), function (li, j) {
            var L = label(c, j);
            function draw() { var on = ans[i].opts.indexOf(L) !== -1; li.className = on ? 'is-picked' : ''; li.setAttribute('aria-pressed', on ? 'true' : 'false'); }
            li.setAttribute('role', 'button'); li.setAttribute('tabindex', '0');
            function pick() {
              var k = ans[i].opts.indexOf(L);
              if (d.t === 'MSQ') { if (k === -1) ans[i].opts.push(L); else ans[i].opts.splice(k, 1); }
              else ans[i].opts = k === -1 ? [L] : [];
              [].forEach.call(c.querySelectorAll('.exq-o > li'), function (x) { x.redraw(); });
              paint();
            }
            li.redraw = draw; draw();
            li.addEventListener('click', pick);
            li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
          });
        }
        prev.disabled = i === 0; next.disabled = i === list.length - 1;
        paint();
      }
      function tick() {
        var left = secs - (Date.now() - t0) / 1000;
        time.textContent = clock(left);
        time.className = 'exam-time' + (left < 60 ? ' is-low' : '');
        if (left <= 0) finish();
      }
      function finish() {
        if (done) return;
        done = true; clearInterval(timer);
        document.body.classList.remove('exam-on');
        result(list, ans, Math.min(secs, (Date.now() - t0) / 1000), secs);
      }
      timer = setInterval(tick, 500); tick(); go(0);
      box.scrollIntoView({ block: 'start' });
    }

    function result(list, ans, used, secs) {
      var tot = 0, max = 0, good = 0, bad = 0, open = 0, lost = 0, by = {}, over = 0, count = {}, reach = {};
      var rows = list.map(function (q, i) {
        var d = info(q), r = right(d, ans[i]), did = ans[i].opts.length || ans[i].num, L = null, valid = true;
        limits.forEach(function (x) { if (isC(q) && num(q) >= x.a && num(q) <= x.b) L = x; });
        if (L) {
          count[L.a] = count[L.a] || 0; reach[L.a] = reach[L.a] || 0;
          if (did) { count[L.a]++; if (count[L.a] > L.n) { valid = false; over++; } }
          if (reach[L.a] < L.n) { reach[L.a]++; max += d.m; }
        } else max += d.m;
        var s = valid ? score(d, ans[i]) : 0;
        tot += s;
        if (valid) { if (r === true) good++; else if (r === false) { bad++; lost += d.neg; } else open++; }
        var g = by[d.c] = by[d.c] || { n: 0, ok: 0, bad: 0 };
        g.n++; if (r === true) g.ok++; if (r === false) g.bad++;
        return { q: q, d: d, r: valid ? r : 'over', a: ans[i], s: s };
      });
      tot = Math.min(tot, max);
      var pct = Math.max(0, Math.round(100 * tot / max)), st = load(), old = st[slug] || { best: 0, tries: 0 };
      if (good + bad > 0) { st[slug] = { best: Math.max(old.best, pct), last: pct, tries: old.tries + 1 }; save(st); }
      box.textContent = '';
      box.className = 'exam-test is-result';
      box.appendChild(el('h3', '', fmt(tot) + ' of ' + fmt(max) + ' marks (' + pct + ' %)'));
      var p = good + ' correct, ' + bad + ' wrong, ' + open + ' open. ';
      if (lost) p += 'Wrong answers cost ' + fmt(lost) + ' marks. ';
      if (good + bad) p += 'Accuracy ' + Math.round(100 * good / (good + bad)) + ' %. ';
      p += 'Time used: ' + clock(used) + ' of ' + clock(secs) + '.';
      if (over) p += ' ' + over + ' answer' + (over > 1 ? 's' : '') + ' above the limit of a part did not count.';
      box.appendChild(el('p', '', p));
      var names = window.EXAM_CHAPTERS || {}, weak = Object.keys(by).filter(function (c) { return by[c].ok < by[c].n; }).sort(function (a, b) { return by[a].ok / by[a].n - by[b].ok / by[b].n || by[b].n - by[a].n; });
      if (Object.keys(by).length > 1 && weak.length) {
        box.appendChild(el('h4', '', 'Topics to repeat'));
        var ul = el('ul', 'exam-weak');
        weak.slice(0, 8).forEach(function (c) {
          var li = el('li'), src = document.querySelector('.exq[data-c="' + c + '"] .exq-c a'), a;
          if (src) { a = el('a', '', src.textContent); a.href = src.getAttribute('href'); li.appendChild(a); } else li.appendChild(document.createTextNode(names[c] || c));
          li.appendChild(document.createTextNode(': ' + by[c].ok + ' of ' + by[c].n + ' correct'));
          ul.appendChild(li);
        });
        box.appendChild(ul);
      }
      var ol = el('ol', 'exam-list');
      rows.forEach(function (x) {
        var li = el('li', x.r === true ? 'is-right' : x.r === false ? 'is-wrong' : 'is-open'), a = el('a', '', x.q.querySelector('.exq-head').firstChild.textContent + (x.q.querySelector('.exq-head').childNodes[1].textContent || '').replace(/\s+$/, ''));
        a.href = '#' + x.q.id;
        a.addEventListener('click', function () { var s = x.q.querySelector('.exq-s'); if (s) s.open = true; });
        li.appendChild(a);
        var mine = x.d.t === 'NAT' ? x.a.num : x.a.opts.slice().sort().join(', ');
        li.appendChild(document.createTextNode(' ' + (x.r === 'over' ? 'above the limit' : x.r === true ? 'correct' : x.r === false ? 'wrong' : 'open') + (mine ? ' (you: ' + mine + ')' : '') + ', ' + (x.s > 0 ? '+' : '') + fmt(x.s)));
        ol.appendChild(li);
      });
      box.appendChild(ol);
      var again = el('button', 'exam-btn', 'New test'); again.type = 'button';
      again.addEventListener('click', menu);
      box.appendChild(again);
      box.scrollIntoView({ block: 'start' });
    }
    menu();
  }
  [].forEach.call(document.querySelectorAll('.exam-test'), setup);

  /* --- Progress marks on the guide page --- */
  var st = load();
  [].forEach.call(document.querySelectorAll('[data-exam]'), function (li) {
    var r = st[li.getAttribute('data-exam')];
    if (r) { li.className = r.best >= 60 ? 'is-good' : 'is-started'; li.appendChild(el('span', 'exam-note', ' best ' + r.best + ' %, ' + r.tries + (r.tries > 1 ? ' tests' : ' test'))); }
  });

  /* --- Print only the formula sheet --- */
  [].forEach.call(document.querySelectorAll('[data-print]'), function (b) {
    b.addEventListener('click', function () {
      var only = b.getAttribute('data-print') !== 'all' && b.closest('section');
      if (only) { document.body.classList.add('print-sheet'); only.classList.add('is-sheet'); }
      window.print();
      if (only) { document.body.classList.remove('print-sheet'); only.classList.remove('is-sheet'); }
    });
  });
})();
