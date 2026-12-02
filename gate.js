/* Access gate. Add one line to a page:  <script src="/quiz/gate.js"></script>
   Quiz calls at the end:  window.reportResult("lesson name", score, total)  */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbxADPKp0itgb6eTCMzFDs0_ASESyKSXVhJJbEFwnCXlDpoWGDnIkXVwIIJVoNSCk-zW/exec';
  var KEY = 'quizAccessCode';
  var page = (document.title || location.pathname).trim();
  var style = document.createElement('style');
  style.textContent = 'html.gate-lock body>*:not(#gate-box){visibility:hidden!important}' +
    '#gate-box{position:fixed;inset:0;z-index:2147483647;background:#0f172a;display:flex;align-items:center;justify-content:center;font-family:Tahoma,Arial,sans-serif;direction:rtl}' +
    '#gate-box div{background:#fff;border-radius:16px;padding:28px 24px;width:min(92vw,360px);text-align:center}' +
    '#gate-box h2{margin:0 0 8px;font-size:20px;color:#0f172a}#gate-box p{margin:0 0 14px;color:#475569;font-size:14px}' +
    '#gate-box input{width:100%;box-sizing:border-box;font-size:20px;text-align:center;letter-spacing:2px;padding:12px;border:2px solid #cbd5e1;border-radius:10px;direction:ltr;text-transform:uppercase}' +
    '#gate-box button{margin-top:12px;width:100%;padding:12px;font-size:17px;border:0;border-radius:10px;background:#2563eb;color:#fff;cursor:pointer}' +
    '#gate-err{color:#dc2626;font-size:14px;min-height:20px;margin-top:8px}';
  document.head.appendChild(style);
  document.documentElement.classList.add('gate-lock');

  function call(params) {
    var q = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
    return fetch(API + '?' + q).then(function (r) { return r.json(); });
  }
  function unlock(name) {
    var b = document.getElementById('gate-box');
    if (b) b.remove();
    document.documentElement.classList.remove('gate-lock');
    window.quizStudent = name;
  }
  function ask(msg) {
    var box = document.createElement('div');
    box.id = 'gate-box';
    box.innerHTML = '<div><h2>أدخل كود الدخول</h2><p>الكود بيديهولك أ/ أحمد علي</p>' +
      '<input id="gate-in" autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX">' +
      '<button id="gate-go">دخول</button><div id="gate-err"></div></div>';
    document.body.appendChild(box);
    var err = document.getElementById('gate-err');
    if (msg) err.textContent = msg;
    function go() {
      var code = document.getElementById('gate-in').value.trim();
      if (!code) return;
      err.textContent = 'جارٍ التحقق...';
      call({ action: 'login', code: code, page: page }).then(function (r) {
        if (r.ok) { localStorage.setItem(KEY, code); unlock(r.name); }
        else err.textContent = 'الكود غير صحيح أو موقوف';
      }).catch(function () { err.textContent = 'مشكلة في الاتصال، جرب تاني'; });
    }
    document.getElementById('gate-go').onclick = go;
    document.getElementById('gate-in').onkeydown = function (e) { if (e.key === 'Enter') go(); };
  }
  function start() {
    var saved = localStorage.getItem(KEY);
    if (!saved) return ask();
    call({ action: 'check', code: saved, page: page }).then(function (r) {
      if (r.ok) unlock(r.name);
      else { localStorage.removeItem(KEY); ask('الكود موقوف أو غير صحيح'); }
    }).catch(function () { ask('مشكلة في الاتصال، جرب تاني'); });
  }
  window.reportResult = function (pageName, score, total) {
    var code = localStorage.getItem(KEY);
    if (!code) return Promise.resolve(false);
    return call({ action: 'submit', code: code, page: pageName || page, score: score, total: total })
      .then(function (r) { return !!r.ok; }).catch(function () { return false; });
  };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
