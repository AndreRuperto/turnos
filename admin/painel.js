!function(){
  var range = '24h';
  var fmtN = function(n) { return Number(n).toLocaleString('pt-BR'); };

  function api(path) {
    return fetch('/admin/api/' + path + '?range=' + range).then(function(r) {
      if (r.status === 401) { location.reload(); throw new Error('auth'); }
      return r.json();
    });
  }

  // Tudo que vem do banco pode ter sido escrito por um visitante: entra na página
  // só como texto, por aqui. Nunca use innerHTML neste arquivo.
  function el(tag, props, filhos) {
    var no = document.createElement(tag);
    if (props && props.className) no.className = props.className;
    if (props && props.style) no.style.cssText = props.style;
    [].concat(filhos == null ? [] : filhos).forEach(function(f) {
      no.append(f instanceof Node ? f : String(f));
    });
    return no;
  }

  function preencher(id, nos) {
    var alvo = document.getElementById(id);
    alvo.replaceChildren.apply(alvo, nos);
  }

  function linha(celulas) {
    return el('tr', null, celulas.map(function(c) { return el('td', null, c); }));
  }

  function makeBars(container, data, nameKey, valKey, color) {
    var max = Math.max.apply(null, data.map(function(d) { return Number(d[valKey]); })) || 1;
    preencher(container, data.slice(0, 8).map(function(d) {
      var pct = Math.max(2, (Number(d[valKey]) / max) * 100);
      return el('div', { className: 'bar-row' }, [
        el('span', { className: 'name' }, d[nameKey]),
        el('div', { className: 'bar', style: 'width:' + pct + '%;background:' + (color || 'var(--accent)') }, fmtN(d[valKey]))
      ]);
    }));
  }

  function load() {
    api('summary').then(function(d) {
      document.getElementById('vVisitors').textContent = fmtN(d.visitors);
      document.getElementById('vPageviews').textContent = fmtN(d.pageviews);
      document.getElementById('vTime').textContent = d.avg_time + 's';
      document.getElementById('vBounce').textContent = d.bounce_rate + '%';
    });

    api('referrers').then(function(rows) {
      preencher('refTable', rows.map(function(r) {
        return linha([r.source, fmtN(r.visits), fmtN(r.sessions)]);
      }));
    });

    api('utm').then(function(rows) { makeBars('utmBars', rows, 'source', 'sessions'); });
    api('devices').then(function(rows) { makeBars('deviceBars', rows, 'device', 'sessions', 'var(--flavio)'); });
    api('pages').then(function(rows) { makeBars('pageBars', rows, 'page', 'views', 'var(--lula)'); });

    api('scroll').then(function(rows) {
      var pages = Object.create(null);
      rows.forEach(function(r) { if (!pages[r.page]) pages[r.page] = {}; pages[r.page][r.depth] = Number(r.n); });
      preencher('scrollBars', Object.keys(pages).map(function(p) {
        var d = pages[p];
        return el('div', { style: 'margin-bottom:8px' }, [
          el('span', { style: 'font-size:13px;color:var(--muted)' }, p)
        ].concat([25,50,75,100].map(function(depth) {
          return el('span', { style: 'display:inline-block;margin-left:8px;font-size:12px;color:var(--fg)' }, depth + '%: ' + (d[depth] || 0));
        })));
      }));
    });

    api('clicks').then(function(rows) {
      preencher('clickTable', rows.map(function(r) {
        return linha([r.target, fmtN(r.clicks)]);
      }));
    });

    api('sections').then(function(rows) {
      var max = Math.max.apply(null, rows.map(function(r) { return Number(r.visitors); })) || 1;
      preencher('funnel', rows.map(function(r) {
        var pct = Math.max(5, (Number(r.visitors) / max) * 100);
        return el('div', { className: 'row' }, [
          el('span', { className: 'sect' }, r.section),
          el('div', { className: 'fbar', style: 'width:' + pct + '%' }, r.avg_time + 's · ' + fmtN(r.visitors) + ' vis')
        ]);
      }));
    });
  }

  function loadLive() {
    api('live').then(function(rows) {
      preencher('live', rows.map(function(r) {
        var d = new Date(r.created_at);
        var time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        return el('div', { className: 'ev' }, [
          el('span', { className: 'time' }, time),
          el('span', { className: 'type' }, r.type),
          el('span', null, r.target || r.page || '')
        ]);
      }));
    });
  }

  document.querySelectorAll('.range-btns button').forEach(function(btn) {
    btn.onclick = function() {
      document.querySelector('.range-btns .active').classList.remove('active');
      btn.classList.add('active');
      range = btn.dataset.range;
      load();
    };
  });

  load();
  loadLive();
  setInterval(loadLive, 10000);
}();
