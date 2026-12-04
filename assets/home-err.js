/* Ошибки ребёнка в тесте «Урок дома» → учителю (04.12.2026, Оксана: «где ребёнок напортачил»).
   Подключается к странице теста одной строкой и ничего на ней не меняет. Когда тест уходит учителю
   (запрос /home-done?…), к нему дописывается &e=<неверные ответы>.
   Откуда берём ошибки: страницу открываем ещё раз в невидимой рамке — тест поднимается из сохранённых
   ответов уже «проверенным» (в части шаблонов подсветка появляется только так), и читаем пометки:
   wrong / bad / no — неверно, good / right / ok — верно, .fix — правильный ответ. */
(function () {
  'use strict';
  if (window.name === 'homeErrScan') return; // мы сами внутри рамки-сканера
  var T = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var SKIP = /speak|^sp$|intro|cover|start|result|^res$|total|finish|done|^end|send|name/i;
  var BAD = '.wrong,.bad,.no';
  var ROW = '.tk-row,.q-text,.row:not(.opts):not(.q-opts):not(.seg),.fr,.mb,.q,.item,.qrow,li,tr';
  var OPT = 'button,.opt,.chip,.tile,label,[data-oi]';
  var KIDS = ':scope > button, :scope > .opt, :scope > .chip, :scope > .tile, :scope > label, :scope > [data-oi]';
  // класс или встроенный стиль (часть шаблонов красит выбранное/верное прямо в style)
  var ST = { bad: /line-through|#fde8e8/i, good: /solid var\(--good\)|background:\s*var\(--good\)/i, sel: /var\(--honey\)/i };
  var cls = function (x, re) {
    if (re.test(' ' + (typeof x.className === 'string' ? x.className : '') + ' ')) return true;
    var st = x.getAttribute && (x.getAttribute('style') || '');
    return !!st && ((re === RBAD && ST.bad.test(st)) || (re === RGOOD && ST.good.test(st)) || (re === RSEL && ST.sel.test(st)));
  };
  var RBAD = /\s(wrong|bad|no)\s/, RGOOD = /\s(good|right|ok|correct)\s/, RSEL = /\s(sel|on|picked|chosen|active)\s/;

  function rowOf(el, sec) {
    var r = el.closest(ROW);
    if (r && sec.contains(r) && r !== sec) return r;
    r = el;
    while (r.parentElement && r.parentElement !== sec && T(r.parentElement.textContent).length < 220 &&
           !r.parentElement.matches('.rows,.opts,.wchips,.grid,[id^="g"],[id^="bank"]')) r = r.parentElement;
    return r;
  }
  function rowText(r) {
    var c = r.cloneNode(true);
    var ins = r.querySelectorAll('input,textarea,select'), cins = c.querySelectorAll('input,textarea,select');
    Array.prototype.forEach.call(cins, function (x, i) { var o = ins[i]; if (!o || o.type === 'checkbox' || o.type === 'radio' || o.type === 'hidden') return;
      var sp = document.createElement('span'); sp.className = x.className; sp.textContent = ' ' + (T(o.value) || '—') + ' '; x.replaceWith(sp); });
    c.querySelectorAll('button[data-a],audio,svg,script,style,[hidden],img').forEach(function (x) { x.remove(); });
    c.querySelectorAll('br,small').forEach(function (x) { x.before(' '); });
    // группы вариантов: оставляем выбранный (неверный) и верный, остальные варианты убираем
    var groups = [];
    c.querySelectorAll(OPT).forEach(function (o) { var p = o.parentElement; if (p && groups.indexOf(p) < 0 && p.querySelectorAll(KIDS).length >= 2) groups.push(p); });
    if (c.querySelectorAll(KIDS).length >= 2 && groups.indexOf(c) < 0) groups.push(c);
    groups.forEach(function (p) {
      if (p !== c && !c.contains(p)) return;
      var opts = Array.prototype.filter.call(p.children, function (o) { return o.matches(OPT); });
      var bad = opts.filter(function (o) { return cls(o, RBAD); }), good = opts.filter(function (o) { return cls(o, RGOOD); });
      var sel = bad.length ? bad : opts.filter(function (o) { return cls(o, RSEL) && !cls(o, RGOOD); });
      var s = sel.map(function (o) { return T(o.textContent); }).join('/');
      var g = good.filter(function (o) { return sel.indexOf(o) < 0; }).map(function (o) { return T(o.textContent); }).join('/');
      var fix = p.nextElementSibling && (p.nextElementSibling.classList.contains('fix') || p.nextElementSibling.classList.contains('tkey'));
      var t = (s ? ' ✗' + s : ' ✗(не выбрано)') + (g && !fix ? ' (верно: ' + g + ')' : '') + ' ';
      var span = document.createElement('span'); span.textContent = t;
      if (p === c) { opts.forEach(function (o, i) { if (i === 0) o.replaceWith(span); else o.remove(); }); } else p.replaceWith(span);
    });
    c.querySelectorAll('.fix,.tkey').forEach(function (x) { x.textContent = ' (верно: ' + T(x.textContent) + ') '; });
    c.querySelectorAll('.wrong,.bad,.no').forEach(function (x) { if (x !== c && !x.querySelector('.wrong,.bad,.no') && T(x.textContent).indexOf('✗') < 0) x.textContent = ' ✗' + T(x.textContent) + ' '; });
    c.querySelectorAll('.num').forEach(function (x) { x.textContent = T(x.textContent) + ') '; });
    var s = T(c.textContent);
    if (s.indexOf('✗') < 0) s = '✗ ' + s;
    return s.slice(0, 170);
  }
  function collect(doc) {
    doc = doc || document;
    var out = [];
    doc.querySelectorAll('.slide[data-key]').forEach(function (sec, i) {
      if (SKIP.test(sec.dataset.key || '')) return;
      var bad = Array.prototype.filter.call(sec.querySelectorAll(BAD), function (e) {
        return !e.closest('.wchips,[id^="bank"],.bank,.dots,nav') && !e.matches('button[data-w]');
      });
      if (!bad.length) return;
      var rows = [];
      bad.forEach(function (e) { var r = rowOf(e, sec); if (rows.indexOf(r) < 0) rows.push(r); });
      rows = rows.filter(function (r) { return !rows.some(function (o) { return o !== r && o.contains(r); }); });
      var h = sec.querySelector('h2,h3'), num = h && h.querySelector('.n');
      var title = T(h && h.textContent), n = T(num && num.textContent) || String(i);
      if (num) title = T(title.replace(T(num.textContent), ''));
      out.push(n + '. ' + title + ': ' + rows.map(rowText).filter(Boolean).join(' | '));
    });
    var s = out.join('\n');
    return s.length > 1400 ? s.slice(0, 1390) + ' …' : s;
  }
  // та же страница в невидимой рамке → «проверенный» вид из сохранённых ответов
  var pending = null;
  function scan(src) {
    if (pending) return pending;
    pending = new Promise(function (ok) {
      var done = false, f = document.createElement('iframe');
      var fin = function (s) { if (done) return; done = true; try { f.remove(); } catch (x) {} ok(s); };
      setTimeout(function () { var s = ''; try { s = collect(document); } catch (x) {} fin(s); }, 6000);
      f.name = 'homeErrScan'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
      f.style.cssText = 'position:fixed;left:-9999px;top:0;width:420px;height:800px;opacity:0;pointer-events:none;border:0';
      f.onload = function () {
        setTimeout(function () {
          var s = '';
          try { s = collect(f.contentDocument); } catch (x) {}
          if (!s) { try { s = collect(document); } catch (x) {} }
          fin(s);
        }, 900);
      };
      document.body.appendChild(f);
      if (src) f.srcdoc = src; else f.src = location.href.split('#')[0];
    });
    setTimeout(function () { pending = null; }, 20000);
    return pending;
  }
  // ── режим теста (04.12.2026, Оксана): до отправки — без «верно/неверно» и без «пройти заново»; после — «Твои ошибки» ──
  var KEY = 'he-sent:' + location.pathname;
  var lsGet = function () { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (x) { return null; } };
  var lsSet = function (v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (x) {} };
  var NEU = 'outline-color:transparent!important;box-shadow:none!important;text-decoration:none!important;animation:none!important;';
  var SELB = 'background:#FFF4CC!important;color:#18203A!important;border-color:#F5C842!important;text-decoration:none!important;animation:none!important;';
  var css = [
    'body:not(.he-sent) .slide[data-key] :is(.fix,.tkey){display:none!important}',
    'body:not(.he-sent) .slide[data-key] :is(.tk-row,.row,.fr,.card,.mb,.pic,.photo,.pc,.numb).ok,body:not(.he-sent) .slide[data-key] :is(.tk-row,.row,.fr,.card,.mb,.pic,.photo,.pc).bad,body:not(.he-sent) .slide[data-key] :is(.card,.mb,.pic,.photo,.pc,.fr).wrong,body:not(.he-sent) .slide[data-key] :is(.card,.mb,.pic,.photo,.pc,.fr).right,body:not(.he-sent) .slide[data-key] :is(.card,.mb,.pic,.photo,.pc,.fr).good{' + NEU + '}',
    // выбранный ребёнком ответ — нейтрально-жёлтым (и неверный, и верный выглядят одинаково)
    'body:not(.he-sent) .slide[data-key] :is(.btn,.chip,.tile,.gap,.w,.o,.opt,.numb,label,span,button,input,.tin):is(.wrong,.bad,.no,.good,.right,.ok):not(.tk-row){' + SELB + '}',
    // «верный» вариант рядом с неверно выбранным — это подсказка, показываем как невыбранный
    'body:not(.he-sent) .slide[data-key] :is(.wrong,.bad,.no) ~ :is(.right,.good,.ok),body:not(.he-sent) .slide[data-key] :is(.right,.good,.ok):has(~ :is(.wrong,.bad,.no)){background:revert-layer!important;background:#fff!important;color:inherit!important;border-color:#D8DFF5!important;outline-color:transparent!important}',
    // шаблоны, где отметка стоит прямо в style
    'body:not(.he-sent) .slide[data-key] [style*="line-through"]{' + SELB + '}',
    'body:not(.he-sent) .slide[data-key] [style*="solid var(--good)"]:not([style*="line-through"]){outline-color:transparent!important}',
    'body:not(.he-sent) .slide[data-key] [style*="solid var(--good)"][style*="var(--honey)"]{outline:3px solid #F5C842!important}',
    '#resetBtn{display:none!important}',
    '#he-errs{margin-top:14px;text-align:left;background:#fff;color:#18203A;border-radius:16px;padding:14px 16px;box-shadow:0 8px 18px rgba(10,25,70,.18);font-size:15px;line-height:1.45}',
    '#he-errs h3{margin:0 0 6px;font-size:17px}#he-errs .t{font-weight:800;margin-top:10px}#he-errs ul{margin:4px 0 0;padding-left:18px}#he-errs li{margin:3px 0}#he-errs .bad{color:#C0392B;text-decoration:line-through}#he-errs .ok{color:#17803D;font-weight:700}'
  ].join('\n');
  function addCss() { if (document.getElementById('he-css')) return; var st = document.createElement('style'); st.id = 'he-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st); }
  addCss();
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function showErrs(e) {
    document.body.classList.add('he-sent');
    var host = document.getElementById('doneMsg') || document.getElementById('doneBtn');
    if (!host) return;
    var box = document.getElementById('he-errs') || document.createElement('div'); box.id = 'he-errs';
    var lines = String(e || '').split('\n').filter(Boolean);
    if (!lines.length) { box.innerHTML = '<h3>🌟 Ошибок нет — всё верно!</h3>'; }
    else box.innerHTML = '<h3>Твои ошибки</h3><div style="font-size:13px;color:#6B6280">Красным — твой ответ, зелёным — правильный. Разбери их с учителем на уроке.</div>' +
      lines.map(function (l) { var i = l.indexOf(': '), head = i < 0 ? '' : l.slice(0, i), body = i < 0 ? l : l.slice(i + 2);
        return (head ? '<div class="t">' + esc(head) + '</div>' : '') + '<ul>' + body.split(' | ').map(function (x) {
          var h = esc(x).replace(/✗([^(|]*?)(?=\s*\(верно:|$)/, '<span class="bad">$1</span>').replace(/\(верно: ([^)]*)\)/, '→ <span class="ok">$1</span>');
          return '<li>' + h + '</li>'; }).join('') + '</ul>'; }).join('');
    if (!box.parentNode) host.parentNode.insertBefore(box, host.nextSibling);
  }
  function onSent(e) { lsSet({ at: Date.now(), e: e || '' }); try { showErrs(e); } catch (x) {} }
  function boot() { var v = lsGet(); if (v) showErrs(v.e); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.HomeErr = { collect: collect, scan: scan, _sent: onSent };
  var of = window.fetch;
  if (!of || of.__homeErr) return;
  var nf = function (u, o) {
    if (typeof u === 'string' && u.indexOf('a=home-done&') >= 0 && u.indexOf('&e=') < 0) {
      return scan().then(function (e) {
        return of.call(window, u + '&e=' + encodeURIComponent(e || '-'), o).then(function (r) { if (r && r.ok) onSent(e); return r; });
      }, function () { return of.call(window, u, o); });
    }
    return o === undefined ? of.call(window, u) : of.call(window, u, o);
  };
  nf.__homeErr = 1;
  window.fetch = nf;
})();
