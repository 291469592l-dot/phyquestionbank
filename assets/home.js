// 总首页（全 7 册统一入口）
(function(){
  var MB = window.MB;
  var BOOKS = window.BOOKS || [];
  function esc(s){ return MB.esc(s); }

  var expanded = {};

  function bookProgress(book){
    var total = 0, done = 0, ok = 0, fail = 0;
    (book.chapters || []).forEach(function(ch){
      var p = MB.progressOfCodes(ch.codes);
      total += p.total; done += p.done; ok += p.ok; fail += p.fail;
    });
    return {total: total, done: done, ok: ok, fail: fail};
  }

  function renderBookCard(book){
    var p = bookProgress(book);
    var pct = p.total ? Math.round(p.done / p.total * 100) : 0;
    var isOpen = !!expanded[book.id];
    var h = '';
    h += '<div class="book-card' + (isOpen ? ' open' : '') + '" style="--bk:' + book.color + ';--bk-soft:' + book.soft + '">';
    h += '<a class="book-main" href="books/' + esc(book.id) + '/index.html">';
    h += '<div class="book-top"><span class="book-tag">' + esc(book.badge) + '</span>' +
         '<span class="book-chcnt">' + book.chapters.length + ' 章 · ' + p.total + ' 题</span></div>';
    h += '<h3>' + esc(book.title) + '</h3>';
    h += '<div class="sub">' + esc(book.en) + '</div>';
    h += '<p class="book-desc">' + esc(book.desc) + '</p>';
    h += '<div class="meter"><i style="width:' + pct + '%;background:' + book.color + '"></i></div>';
    h += '<div class="foot"><span>' + (p.done ? ('已练 ' + p.done + ' 题 · 会做 ' + p.ok) : '尚未开始') + '</span>' +
         '<span>' + pct + '%</span></div>';
    h += '</a>';
    h += '<div class="book-actions">' +
         '<a class="btn sm primary" style="background:' + book.color + ';border-color:' + book.color + '" href="books/' + esc(book.id) + '/index.html">进入本册</a>' +
         '<button class="btn sm toggle-chs" type="button" data-book="' + esc(book.id) + '">' +
           (isOpen ? '收起章节 ▴' : '直达章节 (' + book.chapters.length + ') ▾') + '</button>' +
         '</div>';
    h += '<div class="ch-drawer">';
    (book.chapters || []).forEach(function(ch){
      var cp = MB.progressOfCodes(ch.codes);
      h += '<a class="ch-pill" href="books/' + esc(book.id) + '/' + esc(ch.ch) + '.html">' +
           '<span class="cno">Ch ' + parseInt(ch.no, 10) + '</span>' +
           '<span class="cname">' + esc(ch.cn) + '</span>' +
           '<span class="cmeta">' + (cp.done ? (cp.done + '/' + cp.total) : (cp.total + '题')) + '</span></a>';
    });
    h += '</div></div>';
    return h;
  }

  function render(){
    var allTotal = 0, allDone = 0, allOk = 0;
    var compHtml = '', elecHtml = '';
    BOOKS.forEach(function(book){
      var p = bookProgress(book);
      allTotal += p.total; allDone += p.done; allOk += p.ok;
      if (book.group === 'elective') elecHtml += renderBookCard(book);
      else compHtml += renderBookCard(book);
    });
    document.getElementById('grid-compulsory').innerHTML = compHtml;
    document.getElementById('grid-elective').innerHTML = elecHtml;

    document.getElementById('kpi-total').textContent = allTotal;
    document.getElementById('kpi-done').textContent = allDone;
    document.getElementById('kpi-ok').textContent = allOk;
    document.getElementById('kpi-wb').textContent = Object.keys(MB.store.wb || {}).length;

    document.querySelectorAll('.toggle-chs').forEach(function(btn){
      btn.addEventListener('click', function(){
        var id = btn.getAttribute('data-book');
        expanded[id] = !expanded[id];
        render();
      });
    });
  }

  function renderSearch(q){
    var box = document.getElementById('search-results');
    var v = (q || '').trim().toLowerCase();
    if (!v){ box.innerHTML = ''; box.classList.add('hidden'); return; }
    var hits = [];
    BOOKS.forEach(function(b){
      (b.chapters || []).forEach(function(ch){
        var hay = (b.title + ' ' + b.en + ' ' + b.badge + ' ' + ch.cn + ' ' + ch.en + ' ' + (ch.tag || '')).toLowerCase();
        if (hay.indexOf(v) >= 0) hits.push({book: b, ch: ch});
      });
    });
    box.classList.remove('hidden');
    if (!hits.length){
      box.innerHTML = '<div class="sr-empty">没有找到与「' + esc(q) + '」匹配的章节。</div>';
      return;
    }
    var h = '<div class="sr-head">找到 ' + hits.length + ' 个相关章节</div><div class="sr-list">';
    hits.forEach(function(it){
      var cp = MB.progressOfCodes(it.ch.codes);
      h += '<a class="sr-item" href="books/' + esc(it.book.id) + '/' + esc(it.ch.ch) + '.html">' +
           '<span class="sr-book" style="color:' + it.book.color + ';background:' + it.book.soft + '">' + esc(it.book.short) + '</span>' +
           '<span class="sr-title">第 ' + parseInt(it.ch.no, 10) + ' 章 · ' + esc(it.ch.cn) + '</span>' +
           '<span class="sr-en">' + esc(it.ch.en) + '</span>' +
           '<span class="sr-cnt">' + (cp.done ? (cp.done + '/' + cp.total + ' 已练') : (cp.total + ' 题')) + '</span></a>';
    });
    h += '</div>';
    box.innerHTML = h;
  }

  function bind(){
    var cur = MB.setting('lang');
    if (cur === undefined){ cur = 1; MB.setting('lang', 1); }
    MB.applyLang(parseInt(cur, 10));
    document.querySelectorAll('.seg button[data-lang]').forEach(function(b){
      b.classList.toggle('on', parseInt(cur, 10) === parseInt(b.getAttribute('data-lang'), 10));
      b.addEventListener('click', function(){
        var v = parseInt(b.getAttribute('data-lang'), 10);
        MB.setting('lang', v);
        document.querySelectorAll('.seg button[data-lang]').forEach(function(x){ x.classList.remove('on'); });
        b.classList.add('on');
        MB.applyLang(v);
      });
    });

    var rb = document.getElementById('random');
    if (rb) rb.addEventListener('click', function(){
      var all = [];
      BOOKS.forEach(function(b){
        (b.chapters || []).forEach(function(ch){ all.push({b: b, ch: ch}); });
      });
      if (!all.length) return;
      var pick = all[Math.floor(Math.random() * all.length)];
      location.href = 'books/' + pick.b.id + '/' + pick.ch.ch + '.html?r=1';
    });

    var toggleAll = document.getElementById('toggle-all-chs');
    if (toggleAll) toggleAll.addEventListener('click', function(){
      var anyClosed = BOOKS.some(function(b){ return !expanded[b.id]; });
      BOOKS.forEach(function(b){ expanded[b.id] = anyClosed; });
      this.textContent = anyClosed ? '收起全部章节' : '展开全部章节';
      render();
    });

    var hs = document.getElementById('homesearch');
    if (hs) hs.addEventListener('input', function(){ renderSearch(this.value); });

    var rs = document.getElementById('reset');
    if (rs) rs.addEventListener('click', function(){
      if (!confirm('清空全部 ' + BOOKS.length + ' 册的练习记录？（收藏和生词本也会清空）')) return;
      localStorage.removeItem(MB.KEY || 'mechbank.v2');
      location.reload();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ render(); bind(); });
  else { render(); bind(); }
})();
