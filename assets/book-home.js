// 单册目录页（books/<id>/index.html）
(function(){
  var MB = window.MB;
  var BOOKS = window.BOOKS || [];
  var CH = window.CHAPTERS || [];
  var curBookId = window.__BOOK_ID__;
  function esc(s){ return MB.esc(s); }

  function renderPills(){
    var host = document.getElementById('book-pills');
    if (!host) return;
    host.innerHTML = BOOKS.map(function(b){
      var on = b.id === curBookId;
      return '<a class="book-pill' + (on ? ' on' : '') + '" style="--bk:' + b.color + ';--bk-soft:' + b.soft + '" href="../' + esc(b.id) + '/index.html">' +
             esc(b.short) + '</a>';
    }).join('');
  }

  function render(){
    renderPills();
    var host = document.getElementById('grid');
    var h = '';
    var allTotal = 0, allDone = 0, allOk = 0;
    CH.forEach(function(ch){
      var p = MB.progressOfCodes(ch.codes);
      allTotal += p.total; allDone += p.done; allOk += p.ok;
      var pct = p.total ? Math.round(p.done / p.total * 100) : 0;
      h += '<a class="card" href="' + esc(ch.ch) + '.html">' +
           '<div class="no">第 ' + parseInt(ch.no, 10) + ' 章 · ' + esc(ch.tag) + '</div>' +
           '<h3>' + esc(ch.cn) + '</h3>' +
           '<div class="sub">' + esc(ch.en) + '</div>' +
           '<div class="meter"><i style="width:' + pct + '%"></i></div>' +
           '<div class="foot"><span>共 ' + p.total + ' 题 · ' + esc(MB.LANGS[ch.lang].name) + '</span>' +
           '<span>' + (p.done ? p.done + ' 题已练' : '未开始') + '</span></div></a>';
    });
    host.innerHTML = h;
    document.getElementById('kpi-total').textContent = allTotal;
    document.getElementById('kpi-done').textContent = allDone;
    document.getElementById('kpi-ok').textContent = allOk;
    document.getElementById('kpi-wb').textContent = Object.keys(MB.store.wb || {}).length;
  }

  function bind(){
    var cur = MB.setting('lang');
    if (cur === undefined){ MB.setting('lang', 1); }
    MB.applyLang(MB.setting('lang'));
    var rb = document.getElementById('random');
    if (rb) rb.addEventListener('click', function(){
      if (!CH.length) return;
      var ch = CH[Math.floor(Math.random() * CH.length)];
      location.href = ch.ch + '.html?r=1';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ render(); bind(); });
  else { render(); bind(); }
})();
