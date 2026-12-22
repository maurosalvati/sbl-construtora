/* SBL Construtora · site.js (sem bibliotecas) */
(function () {
  var d = document, root = d.documentElement;
  var WHATS = root.getAttribute('data-whats') || '';

  /* cabeçalho com histerese: encolhe acima de 60px, volta abaixo de 10px */
  var topo = d.querySelector('.topo');
  if (topo) {
    var mini = false;
    var onScroll = function () {
      var y = window.scrollY;
      if (!mini && y > 60) { mini = true; topo.classList.add('mini'); }
      else if (mini && y < 10) { mini = false; topo.classList.remove('mini'); }
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* menu móvel */
  var btn = d.getElementById('menu-btn'), nav = d.getElementById('nav');
  if (btn && nav) {
    var fechar = function () { nav.classList.remove('aberto'); btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'Menu'; };
    btn.addEventListener('click', function () {
      var aberto = nav.classList.toggle('aberto');
      btn.setAttribute('aria-expanded', String(aberto)); btn.textContent = aberto ? 'Fechar' : 'Menu';
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) fechar(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });
  }

  /* entrada suave com IntersectionObserver (fallback: mostra tudo) */
  var rv = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* carrossel: rolagem nativa com snap (o toque funciona sem listeners extras) */
  d.querySelectorAll('[data-carrossel]').forEach(function (c) {
    var trilho = c.querySelector('.trilho'), itens = trilho.children;
    var ant = c.querySelector('[data-ant]'), prox = c.querySelector('[data-prox]'), cont = c.querySelector('.contador');
    var passo = function () { return itens[0].getBoundingClientRect().width + parseFloat(getComputedStyle(trilho).columnGap || 0); };
    var atual = function () { return Math.round(trilho.scrollLeft / passo()); };
    var visiveis = function () { return Math.max(1, Math.round(trilho.clientWidth / passo())); };
    var atualizar = function () {
      var i = atual(), v = visiveis(), n = itens.length;
      cont.textContent = String(Math.min(i + v, n)).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      ant.disabled = i <= 0; prox.disabled = i + v >= n;
    };
    ant.addEventListener('click', function () { trilho.scrollBy({ left: -passo(), behavior: 'smooth' }); });
    prox.addEventListener('click', function () { trilho.scrollBy({ left: passo(), behavior: 'smooth' }); });
    var t; trilho.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(atualizar, 80); }, { passive: true });
    window.addEventListener('resize', atualizar, { passive: true });
    atualizar();
  });

  /* briefing rápido: 5 passos que terminam em WhatsApp com mensagem pronta */
  d.querySelectorAll('[data-briefing]').forEach(function (f) {
    var passos = f.querySelectorAll('.br-passo'), barra = f.querySelector('.br-barra i');
    var rotulo = f.querySelector('[data-br-n]'), voltar = f.querySelector('.br-voltar');
    var resp = {}, idx = 0, total = passos.length;
    var pre = f.getAttribute('data-servico');
    var mostrar = function (i) {
      idx = i;
      passos.forEach(function (p, k) { p.hidden = k !== i; });
      barra.style.width = ((i + 1) / total * 100) + '%';
      rotulo.textContent = 'Passo ' + (i + 1) + ' de ' + total;
      voltar.hidden = i === 0;
      var foco = passos[i].querySelector('button, input, textarea');
      if (foco && f.dataset.iniciado) foco.focus({ preventScroll: true });
    };
    f.querySelectorAll('.br-opcoes').forEach(function (g) {
      g.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        resp[g.getAttribute('data-chave')] = b.getAttribute('data-valor');
        f.dataset.iniciado = '1';
        mostrar(idx + 1);
      });
    });
    voltar.addEventListener('click', function () { if (idx > 0) mostrar(idx - 1); });
    if (pre) {
      var b0 = f.querySelector('.br-opcoes[data-chave="servico"] button[data-valor="' + pre + '"]');
      if (b0) b0.setAttribute('aria-pressed', 'true');
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = f.querySelector('[name=nome]'), local = f.querySelector('[name=local]');
      if (!nome.value.trim()) { nome.focus(); nome.setAttribute('aria-invalid', 'true'); return; }
      var servico = resp.servico || pre || 'uma obra';
      var linhas = [
        'Olá, SBL! Meu nome é ' + nome.value.trim() + '.',
        'Quero: ' + servico + '.',
        resp.situacao ? 'Situação hoje: ' + resp.situacao + '.' : '',
        resp.prazo ? 'Quero começar: ' + resp.prazo + '.' : '',
        local.value.trim() ? 'Local: ' + local.value.trim() + '.' : '',
        'Gostaria de entender o próximo passo.'
      ].filter(Boolean);
      var texto = linhas.join('\n');
      var res = f.querySelector('.br-resumo');
      res.querySelector('pre').textContent = texto;
      res.querySelector('a').href = 'https://wa.me/' + WHATS + '?text=' + encodeURIComponent(texto);
      passos.forEach(function (p) { p.hidden = true; });
      f.querySelector('.br-nav').hidden = true;
      barra.style.width = '100%'; rotulo.textContent = 'Mensagem pronta';
      res.hidden = false; res.querySelector('a').focus({ preventScroll: true });
    });
    mostrar(pre ? 1 : 0);
  });

  var ano = d.getElementById('ano'); if (ano) ano.textContent = new Date().getFullYear();
})();
