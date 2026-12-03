/* Secure gate v2. The page contains NO questions. After a valid code the server sends them.
   Page usage:  <script src=".../quiz/gate2.js" data-lesson="LESSON_ID"></script>  (in <head>)
   and the engine script as <script type="text/plain" id="eng">...</script>
   The quiz calls  window.reportResult(name, score, total)  at the end. */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbxADPKp0itgb6eTCMzFDs0_ASESyKSXVhJJbEFwnCXlDpoWGDnIkXVwIIJVoNSCk-zW/exec';
  var KEY = 'quizAccessCode', RID = 'quizAccessRid';
  var LESSON = (document.currentScript && document.currentScript.getAttribute('data-lesson')) || '';
  var page = (document.title || location.pathname).trim();
  var style = document.createElement('style');
  style.textContent = 'html.gate-lock body>*:not(#gate-box){display:none!important}' +
    '#gate-box{position:fixed;inset:0;z-index:2147483647;background:#0f172a;display:flex;align-items:center;justify-content:center;font-family:Tahoma,Arial,sans-serif;direction:rtl}' +
    '#gate-box .c{background:#fff;border-radius:16px;padding:26px 22px;width:min(92vw,370px);text-align:center;color:#0f172a}' +
    '#gate-box h2{margin:0 0 8px;font-size:20px}#gate-box p{margin:0 0 12px;color:#475569;font-size:14px}' +
    '#gate-box input{width:100%;box-sizing:border-box;font-size:19px;text-align:center;padding:12px;border:2px solid #cbd5e1;border-radius:10px;margin-top:6px}' +
    '#gate-box input.code{direction:ltr;letter-spacing:2px;text-transform:uppercase}' +
    '#gate-box button{margin-top:12px;width:100%;padding:12px;font-size:17px;border:0;border-radius:10px;background:#2563eb;color:#fff;cursor:pointer}' +
    '#gate-box button.alt{background:#e2e8f0;color:#0f172a;font-size:15px}' +
    '#gate-err{color:#dc2626;font-size:14px;min-height:20px;margin-top:8px}#gate-ok{color:#15803d;font-size:15px;margin-top:8px}';
  document.head.appendChild(style);
  document.documentElement.classList.add('gate-lock');

  function call(params) {
    var q = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
    function once() { return fetch(API + '?' + q).then(function (r) { return r.json(); }); }
    return once().then(function (r) {
      if (r && r.error === 'server') return new Promise(function (ok) { setTimeout(ok, 1500); }).then(once);
      return r;
    });
  }
  function box(html) {
    var b = document.getElementById('gate-box');
    if (!b) { b = document.createElement('div'); b.id = 'gate-box'; document.body.appendChild(b); }
    b.innerHTML = '<div class="c">' + html + '</div>';
    return b;
  }
  function $(id) { return document.getElementById(id); }

  function runQuiz(r) {
    try { window.DATA = JSON.parse(r.data); } catch (e) { return screenCode('تعذر تحميل الأسئلة، جرب تاني'); }
    window.quizStudent = r.name; window.quizSid = r.sid;
    try { localStorage.setItem('quiz_name', r.name || ''); } catch (e) {}
    var b = $('gate-box'); if (b) b.remove();
    document.documentElement.classList.remove('gate-lock');
    var s = document.createElement('script');
    s.text = document.getElementById('eng').textContent;
    document.body.appendChild(s);
  }
  function enter(code, onFail) {
    return call({ action: 'enter', code: code, page: page, lesson: LESSON }).then(function (r) {
      if (r.ok) { localStorage.setItem(KEY, code); runQuiz(r); }
      else { if (r.error === 'invalid') localStorage.removeItem(KEY); onFail(r.error === 'nolesson' ? 'هذا الدرس غير متاح الآن' : 'الكود غير صحيح أو موقوف أو منتهي'); }
    }).catch(function () { onFail('مشكلة في الاتصال، جرب تاني'); });
  }
  function screenCode(msg) {
    box('<h2>أدخل كود الدخول</h2><p>الكود بيديهولك أ/ أحمد علي</p>' +
      '<input id="gc" class="code" autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX">' +
      '<button id="gg">دخول</button><button class="alt" id="gr">ليس معي كود؟ اطلب إذن</button><div id="gate-err"></div>');
    if (msg) $('gate-err').textContent = msg;
    function go() {
      var c = $('gc').value.trim(); if (!c) return;
      $('gate-err').textContent = 'جارٍ التحقق...';
      enter(c, function (m) { $('gate-err').textContent = m; });
    }
    $('gg').onclick = go;
    $('gc').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    $('gr').onclick = function () { screenRequest(); };
  }
  function screenRequest() {
    box('<h2>طلب إذن دخول</h2><p>اكتب اسمك الثلاثي وهيوصل لأ/ أحمد للموافقة</p>' +
      '<input id="gn" placeholder="الاسم">' +
      '<input id="gp" placeholder="رقم موبايل أو ملاحظة (اختياري)">' +
      '<button id="gs">إرسال الطلب</button><button class="alt" id="gb">رجوع</button><div id="gate-err"></div>');
    $('gb').onclick = function () { screenCode(); };
    $('gs').onclick = function () {
      var n = $('gn').value.trim(); if (n.length < 3) { $('gate-err').textContent = 'اكتب اسمك'; return; }
      $('gate-err').textContent = 'جارٍ الإرسال...';
      call({ action: 'request', name: n, note: $('gp').value.trim() }).then(function (r) {
        if (r.ok) { localStorage.setItem(RID, r.rid); waitReq(); }
        else $('gate-err').textContent = r.error === 'busy' ? 'الطلبات كثيرة الآن، جرب بعد شوية' : 'اكتب اسمك صح';
      }).catch(function () { $('gate-err').textContent = 'مشكلة في الاتصال، جرب تاني'; });
    };
  }
  var poll;
  function waitReq() {
    box('<h2>تم إرسال طلبك</h2><p>استنى موافقة أ/ أحمد. ممكن تقفل الصفحة وترجع بعدين، الطلب محفوظ.</p><div id="gate-ok">قيد المراجعة...</div><button class="alt" id="gb">أدخل كود</button><div id="gate-err"></div>');
    $('gb').onclick = function () { clearInterval(poll); screenCode(); };
    function check() {
      var rid = localStorage.getItem(RID); if (!rid) return;
      call({ action: 'reqstatus', rid: rid }).then(function (r) {
        if (!r.ok) { clearInterval(poll); localStorage.removeItem(RID); screenCode(); return; }
        if (r.state === 'accepted') { clearInterval(poll); localStorage.removeItem(RID); $('gate-ok').textContent = 'تمت الموافقة، جارٍ الدخول...'; enter(r.code, function (m) { screenCode(m); }); }
        else if (r.state === 'refused') { clearInterval(poll); localStorage.removeItem(RID); box('<h2>لم تتم الموافقة</h2><p>تواصل مع أ/ أحمد علي.</p><button class="alt" id="gb2">رجوع</button>'); $('gb2').onclick = function () { screenCode(); }; }
      }).catch(function () {});
    }
    check(); poll = setInterval(check, 6000);
  }
  function start() {
    var saved = localStorage.getItem(KEY);
    if (saved) { box('<h2>جارٍ التحميل...</h2>'); return enter(saved, function (m) { screenCode(m); }); }
    if (localStorage.getItem(RID)) return waitReq();
    screenCode();
  }
  var PEND = 'quiz_pending';
  function getP() { try { return JSON.parse(localStorage.getItem(PEND) || '[]'); } catch (e) { return []; } }
  function setP(a) { try { localStorage.setItem(PEND, JSON.stringify(a)); } catch (e) {} }
  function send(o) { return call({ action: 'submit', code: o.code, sx: o.sx, page: o.page, score: o.score, total: o.total }).then(function (r) { return !!r.ok; }).catch(function () { return false; }); }
  function flush() {
    var a = getP(); if (!a.length) return;
    setP([]);
    a.reduce(function (p, o) { return p.then(function () { return send(o).then(function (ok) { if (!ok) setP(getP().concat([o])); }); }); }, Promise.resolve());
  }
  window.addEventListener('online', flush);
  setTimeout(flush, 4000);
  window.reportResult = function (pageName, score, total) {
    var code = localStorage.getItem(KEY);
    if (!code) return Promise.resolve(false);
    var o = { code: code, sx: window.quizSid || '', page: pageName || page, score: score, total: total };
    return send(o).then(function (ok) { if (!ok) setP(getP().concat([o])); return ok; });
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
