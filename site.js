/* Site dos clientes · Le Cantinho Doce · Natal 2026 */
(function () {
  var C = window.CAT, CFG = window.CONFIG, R = C.REGRAS;
  var root = document.getElementById('root');
  var cart = {}, selTam = {}, selCombo = {};
  var VAZIO = function () { return { modo: 'retirada', pag: '', dia: '', hora: '', nome: '', tel: '', end: '', obs: '', codigo: '', href: '' }; };
  var order = VAZIO();
  function lembrar() { try { var d = JSON.parse(localStorage.getItem('cd_cliente') || '{}'); ['nome', 'tel', 'end'].forEach(function (k) { if (d[k] && !order[k]) order[k] = d[k]; }); } catch (e) { } }
  lembrar();
  var money = C.money;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function waLink(txt) { return 'https://wa.me/' + CFG.WHATSAPP + (txt ? '?text=' + encodeURIComponent(txt) : ''); }
  function hoje() { return C.hojeISO(); }

  /* ================= TEXTOS: informações e FAQ ================= */
  var INFO = [
    ['🗓️ Encomendas', [
      'Chocotones, presentes e sobremesas de Natal: encomendas até <b>23/12</b> ou enquanto durar o estoque.',
      'Lembrancinhas: encomendas até <b>19/12</b> ou enquanto durar o estoque.',
      '<b>Ano Novo:</b> sobremesas com retirada em <b>31/12, das 11h às 13h</b>.',
      'Os chocotones não são artesanais; eu trabalho com chocotones de <b>recheios artesanais</b>, feitos com ingredientes de extrema qualidade e marcas originais.',
      'Você monta o pedido aqui no site e ele chega no meu WhatsApp. Eu respondo com a chave Pix ou o link de pagamento.']],
    ['💳 Pagamento', [
      'Aceito Pix, dinheiro, cartão de débito, crédito e link de pagamento.',
      'Para confirmar o pedido, cobro <b>50% do valor</b>. A encomenda só fica reservada após a confirmação. Em caso de cancelamento por parte do cliente, o sinal não é devolvido.',
      '<b>5% de desconto</b> pagando o <b>valor total no Pix</b>, em reservas até <b>20/12</b>: vale para chocotones recheados, duos, Sagrada Família e sobremesas (inclusive as de Ano Novo).',
      'Lembrancinhas não têm desconto no Pix; elas têm <b>preço de atacado a partir de 15 unidades</b> do mesmo produto.',
      'Cartão: <b>sem taxa</b> para chocotones, duos, Sagrada Família e sobremesas. Nas <b>lembrancinhas</b> é somada a taxa da maquininha (<b>5,9%</b>). Parcelo em até 12x, com juros da operadora a partir da 2ª parcela.']],
    ['📍 Retirada', [
      'Retirada no <b>' + esc(CFG.LOCAL_RETIRADA) + '</b>.',
      '<b>Segunda a sábado:</b> das 11h às 19h · <b>Domingo:</b> das 16h às 19h.',
      '<b>24/12:</b> das 11h às 13h · <b>31/12 (Ano Novo):</b> das 11h às 13h. De 25 a 30/12 não há retiradas.',
      'Prazo mínimo de <b>24h</b> entre o pedido e a retirada. Escolha o dia e o horário no site, para que não haja atrasos ou confusão.',
      'A retirada e o transporte do pedido são sempre de responsabilidade do cliente.',
      'Não recomendo motoboy de aplicativo para chocotones e sobremesas: os produtos são delicados e, na moto, podem mexer demais na embalagem. Se não puder retirar pessoalmente, prefira um carro de aplicativo e me avise com antecedência.']],
    ['🛵 Entrega (só lembrancinhas)', [
      'Faço entregas de <b>lembrancinhas</b> com motoboys terceirizados da <b>Realiza</b>.',
      'A taxa depende da região e é <b>combinada pelo WhatsApp</b> depois que você envia o pedido.',
      'Não há entregas aos <b>domingos</b>.',
      'Pedidos com chocotones, sobremesas, duos ou Sagrada Família são <b>somente para retirada</b>.']],
    ['🎀 Lembrancinhas e tags', [
      'Pedidos <b>sem personalização</b>: mínimo de <b>5 dias</b> de antecedência. Pedidos <b>com tag</b>: mínimo de <b>7 dias</b>.',
      'Antecipe seu pedido: a agenda de Natal é sempre cheia e as lembrancinhas demandam tempo de produção.',
      '<b>Tags personalizadas</b> (4,5 x 4,5 cm): pedido mínimo de 10 unidades. Até 19 unidades: R$ 0,60 cada; a partir de 20: R$ 0,25 cada.',
      'A arte da tag pode ser enviada após a confirmação do pedido, ou eu monto uma tag simples com as suas informações. As tags levam de 4 a 5 dias para produção.',
      'Vai trabalhar com lembrancinhas o mês todo? Marque a retirada toda semana, dividindo a quantidade total, e retire os produtos fresquinhos.']],
    ['❄️ Validade e conservação', [
      '<b>Chocotones:</b> na geladeira por até 3 dias. Para uma melhor experiência, aqueça a fatia de 10 em 10 segundos no micro-ondas até o chocotone voltar a desfiar.',
      '<b>Sobremesas:</b> cada uma tem a validade indicada no próprio produto (24h ou 72h, na geladeira).',
      '<b>Lembrancinhas:</b> guarde na geladeira; no dia da entrega elas podem ficar fora. A validade de cada uma está no produto.',
      'Os produtos são artesanais e a validade é curta: siga o armazenamento e o prazo à risca.']],
    ['📏 Tamanhos das sobremesas', [
      '<b>P:</b> serve de 5 a 6 pessoas · 19 x 14,5 x 8,2 cm',
      '<b>G:</b> serve de 10 a 12 pessoas · 27,5 x 18,9 x 10,3 cm',
      'Medidas em comprimento x largura x altura. Porções calculadas de 100 g a 150 g por pessoa.']]
  ];
  var FAQ = [
    ['Como faço meu pedido?', 'Escolha os produtos aqui no site, toque em <b>Ver pedido</b>, escolha a forma de pagamento, o dia e o horário, e toque em <b>Enviar pedido pelo WhatsApp</b>. A mensagem já vai pronta para mim; é só enviar.'],
    ['Quando meu pedido fica confirmado?', 'Depois do pagamento. Assim que o pedido chega no meu WhatsApp, eu te envio a chave Pix ou o link de pagamento. Para reservar, é preciso pagar pelo menos 50% (o sinal).'],
    ['Quem ganha o desconto de 5%?', 'Quem paga o <b>valor total no Pix</b> em reservas até <b>20/12</b>. Vale para chocotones recheados, duos, Sagrada Família e sobremesas. O site já calcula o desconto quando você escolhe "Pix à vista".'],
    ['Tem taxa no cartão?', 'Não para chocotones, duos, Sagrada Família e sobremesas. Nas lembrancinhas é somada a taxa da maquininha (5,9%), e o site já mostra o valor.'],
    ['As lembrancinhas têm preço de atacado?', 'Sim! A partir de <b>15 unidades do mesmo produto</b> (pode misturar sabores), o preço cai automaticamente no carrinho. No pão de mel, no mini pão de mel e na Sagrada Família (lembrancinha), o atacado conta por embalagem/produto.'],
    ['Vocês entregam?', 'Entrego <b>somente lembrancinhas</b>, com motoboy da Realiza, de segunda a sábado. A taxa depende da região e é combinada pelo WhatsApp. Chocotones, sobremesas, duos e Sagrada Família são só para retirada.'],
    ['Onde e quando retiro?', 'No ' + esc(CFG.LOCAL_RETIRADA) + '. Segunda a sábado das 11h às 19h, domingo das 16h às 19h. Dia 24/12 e 31/12, das 11h às 13h. Pedidos com pelo menos 24h de antecedência.'],
    ['Posso encomendar sobremesas para o Ano Novo?', 'Pode! As sobremesas têm retirada em <b>31/12, das 11h às 13h</b>. Para essa data, o pedido precisa ter só sobremesas. O desconto de 5% no Pix à vista vale para reservas até 20/12.'],
    ['Como funcionam as tags personalizadas?', 'São cartõezinhos de 4,5 x 4,5 cm. Mínimo de 10 unidades; até 19 saem R$ 0,60 cada e a partir de 20, R$ 0,25. Você me manda a arte depois da confirmação, ou eu monto uma tag simples. Pedidos com tag precisam de 7 dias de antecedência.'],
    ['Como conservo os produtos?', 'Tudo na geladeira. Chocotones duram até 3 dias; cada sobremesa e lembrancinha tem a validade indicada no produto.'],
    ['Posso alterar ou cancelar meu pedido?', 'Fale comigo pelo WhatsApp o quanto antes. Em caso de cancelamento por parte do cliente, o sinal não é devolvido.']
  ];

  /* ================= CATÁLOGO ================= */
  function ctl(key, min) {
    var q = cart[key] || 0;
    if (!q) return '<button type="button" class="add" data-act="inc" data-key="' + esc(key) + '"' + (min ? ' data-min="' + min + '"' : '') + '>Adicionar</button>';
    return '<span class="step"><button type="button" data-act="dec" data-key="' + esc(key) + '"' + (min ? ' data-min="' + min + '"' : '') + ' aria-label="Diminuir">−</button>' +
      '<input type="number" inputmode="numeric" min="0" value="' + q + '" data-qty="' + esc(key) + '"' + (min ? ' data-min="' + min + '"' : '') + ' aria-label="Quantidade">' +
      '<button type="button" data-act="inc" data-key="' + esc(key) + '" aria-label="Aumentar">+</button></span>';
  }
  function foto(src, alt) { return src ? '<img class="ph" src="/fotos/' + src + '" alt="' + esc(alt) + '" loading="lazy">' : '<div class="ph-empty" role="img" aria-label="' + esc(alt) + '">🏷️ ' + esc(alt) + '</div>'; }
  function qtdProduto(pid, opc) {
    var n = 0; Object.keys(cart).forEach(function (k) { var x = C.ler(k); if (x.pid === pid && (!opc || x.opc === opc)) n += cart[k]; }); return n;
  }
  function atacadoHint(p, opc) {
    var n = qtdProduto(p.id, opc); if (!n) return '';
    if (n >= R.atacado) return '<span class="hint">✓ Preço de atacado aplicado</span>';
    return '<span class="hint" style="color:var(--muted)">Faltam ' + (R.atacado - n) + ' para o preço de atacado</span>';
  }

  function cardHtml(p) {
    var on = C.ativo(p.id), h = '';
    var fotoSrc = p.foto;
    h += '<article class="card' + (on ? '' : ' off') + '" id="p-' + p.id + '">' + foto(fotoSrc, p.nome) + '<div class="body"><h3>' + esc(p.nome) + '</h3>';
    var badges = [];
    if (!on) badges.push('<span class="badge">Esgotado</span>');
    if (p.cat === 'sob') badges.push('<span class="badge ano">Natal e Ano Novo</span>');
    if (p.cat !== 'lem' && hoje() <= R.descontoAte) badges.push('<span class="badge ok">5% no Pix à vista</span>');
    if (badges.length) h += '<div class="tags">' + badges.join('') + '</div>';
    if (p.desc) h += '<p class="desc">' + esc(p.desc) + '</p>';
    if (p.validade) h += '<p class="keep">' + esc(p.validade) + '</p>';

    if (p.tipo === 'linha') {
      var si = selTam[p.id] || p.tamanhos[0][0];
      h += '<div class="sizes" role="group" aria-label="Tamanho">' + p.tamanhos.map(function (t) {
        var ok = C.ativo(p.id, 'tam-' + t[0]);
        return '<button type="button" class="chip" data-act="tam" data-pid="' + p.id + '" data-v="' + t[0] + '" aria-pressed="' + (t[0] === si) + '"' + (ok ? '' : ' disabled') + '>' + esc(t[1]) + ' · ' + money(t[2]) + (ok ? '' : ' (esgotado)') + '</button>';
      }).join('') + '</div><ul class="rows">';
      p.sabores.forEach(function (s) {
        var ok = on && C.ativo(p.id, s[0]) && C.ativo(p.id, 'tam-' + si);
        h += '<li><div class="rl"><b>' + esc(s[1]) + '</b><span>' + esc(s[2]) + '</span></div>' + (ok ? ctl(C.chave(p.id, s[0], si)) : '<span class="soldout">Esgotado</span>') + '</li>';
      });
      h += '</ul>';
    } else if (p.tipo === 'duo') {
      var sel = selCombo[p.id] || (selCombo[p.id] = p.slots.map(function (sl) { var ref = C.byId(sl[0]); var a = ref.sabores.filter(function (s) { return C.ativo(ref.id, s[0]); })[0]; return a ? a[0] : ''; }));
      var ok2 = on;
      h += '<div class="combo">' + p.slots.map(function (sl, j) {
        var ref = C.byId(sl[0]), ops = ref.sabores.filter(function (s) { return C.ativo(ref.id) && C.ativo(ref.id, s[0]); });
        if (!ops.length) ok2 = false;
        return '<label>' + esc(sl[1]) + '<select data-act="combo" data-pid="' + p.id + '" data-j="' + j + '">' + ops.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === sel[j] ? ' selected' : '') + '>' + esc(s[1]) + '</option>'; }).join('') + '</select></label>';
      }).join('') + '<div class="foot"><span class="price-big">' + money(p.preco) + '</span>' + (ok2 ? ctl(C.chave(p.id, '', '', sel.join('~'))) : '<span class="soldout">Indisponível</span>') + '</div></div>';
    } else if (p.tipo === 'simples') {
      h += '<ul class="rows">' + p.opcoes.map(function (o) {
        var ok = on && C.ativo(p.id, o[0]);
        return '<li><div class="rl"><b>' + esc(o[1]) + '</b></div><span class="pr">' + money(o[2]) + '</span>' + (ok ? ctl(C.chave(p.id, o[0])) : '<span class="soldout">Esgotado</span>') + '</li>';
      }).join('') + '</ul>';
    } else if (p.tipo === 'lembr') {
      if (!p.porOpcao) {
        var o0 = p.opcoes[0];
        h += '<div class="tiers">' + (p.minimo ? 'A partir de ' + p.minimo + ' un.: <b>' + money(o0[3]) + '</b> cada' : '1 un.: <b>' + money(o0[2]) + '</b> · a partir de 15: <b>' + money(o0[3]) + '</b>') + '</div>';
        h += '<ul class="rows">' + p.opcoes.map(function (o) {
          var ok = on && C.ativo(p.id, o[0]);
          return '<li><div class="rl"><b>' + esc(o[1] || 'Unidade') + '</b></div>' + (ok ? ctl(C.chave(p.id, o[0]), p.minimo) : '<span class="soldout">Esgotado</span>') + '</li>';
        }).join('') + '</ul>' + atacadoHint(p);
      } else {
        h += '<ul class="rows">' + p.opcoes.map(function (o) {
          var ok = on && C.ativo(p.id, o[0]);
          return '<li><div class="rl"><b>' + esc(o[1]) + '</b><span>' + esc(o[5] || '') + '</span><span>1 un.: <b>' + money(o[2]) + '</b> · a partir de 15: <b>' + money(o[3]) + '</b></span>' + atacadoHint(p, o[0]) + '</div>' + (ok ? ctl(C.chave(p.id, o[0])) : '<span class="soldout">Esgotado</span>') + '</li>';
        }).join('') + '</ul>';
      }
    } else if (p.tipo === 'tag') {
      h += '<div class="foot"><span class="tiers">Até 19: <b>R$ 0,60</b> · 20 ou mais: <b>R$ 0,25</b></span>' + ctl(C.chave('tag')) + '</div>';
    }
    return h + '</div></article>';
  }

  function render() {
    var y = window.scrollY, h = '';
    h += '<header class="band"><div class="wrap"><div class="brand"><img src="/fotos/logo.png" alt=""><div><h1>Le Cantinho Doce</h1><p>Catálogo de Natal 2026</p></div></div>' +
      '<p class="lead">Chocotones recheados, presentes, sobremesas e lembrancinhas. Monte seu pedido aqui e envie pelo WhatsApp em poucos toques.</p>' +
      '<div class="top-btns"><button type="button" class="pill" data-act="info">ℹ️ Informações importantes</button><button type="button" class="pill" data-act="faq">❓ Dúvidas frequentes</button></div></div></header>';
    if (hoje() <= R.descontoAte) h += '<div class="promo"><div class="wrap">🎁 <b>5% de desconto</b> pagando o valor total no <b>Pix</b> em chocotones, presentes e sobremesas: reservas até <b>20/12</b>.</div></div>';
    h += '<nav class="nav" aria-label="Categorias"><div class="wrap">' + C.CATEGORIAS.map(function (c) { return '<button type="button" class="chip" data-act="go" data-v="' + c.id + '">' + c.icone + ' ' + esc(c.nome) + '</button>'; }).join('') + '<button type="button" class="chip" data-act="go" data-v="faq">❓ Dúvidas</button></div></nav>';
    h += '<main><div class="wrap">';
    C.CATEGORIAS.forEach(function (c) {
      h += '<section class="cat" id="cat-' + c.id + '"><h2>' + c.icone + ' ' + esc(c.nome) + '</h2><p class="sub">' + esc(c.sub) + '</p><div class="grid">' +
        C.PRODUTOS.filter(function (p) { return p.cat === c.id; }).map(cardHtml).join('') + '</div></section>';
    });
    h += '<section class="cat faq" id="cat-faq"><h2>❓ Dúvidas frequentes</h2>' + FAQ.map(function (f) { return '<details class="qa"><summary>' + esc(f[0]) + '</summary><div>' + f[1] + '</div></details>'; }).join('') +
      '<p style="margin-top:14px"><a class="btn wa" href="' + waLink('Olá! Tenho uma dúvida sobre as encomendas de Natal.') + '" target="_blank" rel="noopener">💬 Ainda com dúvida? Fale comigo no WhatsApp</a></p></section>';
    h += '</div></main><footer><div class="wrap"><p>Le Cantinho Doce · Foz do Iguaçu, PR</p><p>Instagram: <a href="https://www.instagram.com/' + esc(CFG.INSTAGRAM) + '" target="_blank" rel="noopener">@' + esc(CFG.INSTAGRAM) + '</a> · WhatsApp (45) 99841-6150</p></div></footer>';
    root.innerHTML = h;
    window.scrollTo(0, y);
    renderBar();
  }

  /* ================= CARRINHO ================= */
  var bar = el('div', 'cartbar'), fab = document.createElement('a'), modal = el('div', 'modal');
  fab.className = 'fab'; fab.target = '_blank'; fab.rel = 'noopener'; fab.innerHTML = '💬 Dúvidas';
  fab.href = waLink('Olá! Tenho uma dúvida sobre as encomendas de Natal.');
  document.body.appendChild(fab);
  function el(tag, id) { var d = document.createElement(tag); d.id = id; d.hidden = true; document.body.appendChild(d); return d; }

  function T() { return C.calcular(cart, order.pag, hoje()); }
  function renderBar() {
    var t = T(); bar.hidden = !t.n;
    fab.classList.toggle('low', !t.n);
    if (t.n) bar.innerHTML = '<button type="button" class="btn" data-act="abrir">🛒 Ver pedido · ' + t.n + (t.n === 1 ? ' item' : ' itens') + ' · ' + money(t.total) + '</button>';
  }
  function setQty(key, q, min) {
    q = Math.max(0, Math.floor(Number(q) || 0));
    if (min && q > 0 && q < min) q = min;
    if (q) cart[key] = q; else delete cart[key];
    if (order.codigo) { order = VAZIO(); lembrar(); }
    render();
    if (!modal.hidden && modal.dataset.v === 'cart') renderCart();
  }

  function entrega() { return order.modo === 'entrega'; }
  function missing(t) {
    if (!t.n) return 'Seu pedido está vazio.';
    if (!order.pag) return 'Escolha a forma de pagamento.';
    if (!order.dia) return 'Escolha o dia ' + (entrega() ? 'da entrega.' : 'da retirada.');
    if (!order.hora || C.horarios(order.dia, t, entrega()).indexOf(order.hora) < 0) return 'Escolha o horário.';
    if (order.nome.trim().split(/\s+/).filter(function (w) { return w.length > 1; }).length < 2) return 'Informe seu nome e sobrenome.';
    var dg = order.tel.replace(/\D/g, ''); if (dg.length < 10 || dg.length > 13) return 'Informe seu WhatsApp com DDD.';
    if (entrega() && order.end.trim().length < 8) return 'Informe o endereço completo da entrega.';
    return '';
  }
  function codigo() {
    if (!order.codigo) {
      var cs = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = '', d = new Date();
      for (var i = 0; i < 3; i++) r += cs.charAt(Math.floor(Math.random() * cs.length));
      order.codigo = C.pad(d.getDate()) + C.pad(d.getMonth() + 1) + '-' + r;
    }
    return order.codigo;
  }
  function mensagem(t) {
    var m = 'Olá! Fiz uma encomenda pelo site 🎄\nCódigo do pedido: ' + codigo() + '\n\n';
    t.linhas.forEach(function (l) { m += l.q + 'x ' + l.curto + (l.atacado ? ' (atacado)' : '') + ' — ' + money(l.sub) + '\n'; });
    m += '\nSubtotal: ' + money(t.sub) + '\n';
    if (t.desconto) m += 'Desconto de 5% no Pix à vista: −' + money(t.desconto) + '\n';
    if (t.taxa) m += 'Taxa do cartão nas lembrancinhas (5,9%): +' + money(t.taxa) + '\n';
    m += 'Total: ' + money(t.total) + (entrega() ? ' + taxa de entrega a combinar' : '') + '\n\n';
    m += 'Pagamento: ' + C.nomePag(order.pag) + '\n';
    if (t.sinal) m += 'Sinal de 50%: ' + money(t.sinal) + ' · Restante: ' + money(t.restante) + '\n';
    m += (entrega() ? 'Entrega' : 'Retirada') + ': ' + C.diaSemana(order.dia) + ', ' + C.br(order.dia) + ' às ' + order.hora + '\n';
    if (entrega()) m += 'Endereço: ' + order.end.trim() + '\n';
    m += 'Nome: ' + order.nome.trim() + '\nWhatsApp: ' + order.tel.trim() + '\n';
    if (order.obs.trim()) m += 'Observação: ' + order.obs.trim() + '\n';
    return m.trim();
  }
  function payload(t) {
    return {
      codigo: codigo(), nome: order.nome.trim(), telefone: order.tel.trim(), dia: order.dia, hora: order.hora,
      pagamento: C.nomePag(order.pag), sub: t.sub, desc: t.desconto, total: t.total, sinal: t.sinal, restante: t.restante,
      entrega: entrega(), endereco: order.end.trim(), taxaEntrega: 0,
      obs: [order.obs.trim(), t.taxa ? 'Inclui ' + money(t.taxa) + ' de taxa do cartão nas lembrancinhas' : '', entrega() ? 'Taxa de entrega a combinar' : ''].filter(Boolean).join(' · '),
      itens: t.linhas.map(function (l) { return { produto: l.produto, opcao: l.opcao, qtd: l.q }; })
    };
  }
  function salvar(p, tent) {
    if (!C.apiPronta()) return;
    try {
      fetch(CFG.API_URL, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ acao: 'pedido', pedido: p }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw 0; })
        .catch(function () { if (tent < 3) setTimeout(function () { salvar(p, tent + 1); }, 2500 * tent); });
    } catch (e) { }
  }

  function renderCart() {
    var t = T(), h;
    if (order.codigo && order.href) {
      h = '<div class="sheet" role="dialog" aria-label="Pedido enviado"><div class="sheet-head"><strong>Pedido ' + esc(order.codigo) + '</strong><button type="button" class="chip" data-act="fechar">Fechar</button></div>' +
        '<p class="done-ok">✓ Pedido pronto no seu WhatsApp!</p><p><b>Confira se a mensagem foi enviada.</b> O pedido só vale depois que ele chega para mim pelo WhatsApp. Por lá eu te mando a chave Pix ou o link de pagamento.</p>' +
        '<div class="sum"><div><span>Total</span><b>' + money(t.total) + '</b></div><div><span>' + (entrega() ? 'Entrega' : 'Retirada') + '</span><span>' + esc(C.br(order.dia)) + ' às ' + esc(order.hora) + '</span></div></div>' +
        '<p style="margin-top:14px"><a class="btn wa full" href="' + esc(order.href) + '" target="_blank" rel="noopener">O WhatsApp não abriu? Toque aqui</a></p>' +
        '<p style="margin-top:10px"><button type="button" class="btn ghost full" data-act="novo">Fazer outro pedido</button></p></div>';
      modal.innerHTML = h; return;
    }
    if (!t.n) { fechar(); return; }
    if (entrega() && !t.soLembr) order.modo = 'retirada';
    h = '<div class="sheet" role="dialog" aria-label="Seu pedido"><div class="sheet-head"><strong>Seu pedido</strong><button type="button" class="chip" data-act="fechar">Fechar</button></div><ul class="lines">';
    t.linhas.forEach(function (l) {
      h += '<li><div class="lt"><b>' + esc(l.curto) + '</b><span>' + money(l.unit) + ' cada' + (l.atacado ? ' · atacado ✓' : '') + '</span></div><div class="lr">' + ctl(l.chave, l.p.minimo || (l.p.tipo === 'tag' ? 0 : 0)) + '<span class="subt">' + money(l.sub) + '</span></div></li>';
    });
    h += '</ul>';

    h += '<h4>Como vai receber</h4>';
    if (t.soLembr) h += '<div class="seg"><button type="button" class="opt" data-act="modo" data-v="retirada" aria-pressed="' + !entrega() + '">📍 Retirada</button><button type="button" class="opt" data-act="modo" data-v="entrega" aria-pressed="' + entrega() + '">🛵 Entrega</button></div>' +
      (entrega() ? '<p class="info">Entrega com motoboy da Realiza (segunda a sábado). A taxa depende da região e eu combino com você pelo WhatsApp.</p>' : '');
    else h += '<p class="info">📍 Somente retirada, no ' + esc(CFG.LOCAL_RETIRADA) + '. Pedidos com chocotones, sobremesas, duos ou Sagrada Família não têm entrega.</p>';

    h += '<h4>Forma de pagamento</h4><div class="opts">' + C.PAGAMENTOS.map(function (p) {
      var tag = '';
      if (p[0] === 'pixint' && t.podeDesconto) tag = '<span class="tag">5% OFF</span>';
      if (p[0] === 'cartao' && t.temLembr) tag = '<span class="tag" style="background:var(--warn-bg);color:var(--warn-fg)">+5,9% lembr.</span>';
      return '<button type="button" class="opt" data-act="pag" data-v="' + p[0] + '" aria-pressed="' + (order.pag === p[0]) + '"><span>' + esc(p[1]) + '<small>' + esc(p[2]) + '</small></span>' + tag + '</button>';
    }).join('') + '</div>';
    if (order.pag === 'cartao') h += '<p class="info">À vista sem juros, ou parcelado em até 12x com juros da operadora a partir da 2ª parcela.' + (t.temLembr ? ' Nas lembrancinhas é somada a taxa da maquininha (5,9%).' : '') + '</p>';
    if (order.pag === 'pixint' && !t.podeDesconto && t.elegivel) h += '<p class="info">O desconto de 5% valeu para reservas até 20/12.</p>';

    h += '<div class="sum"><div><span>Subtotal</span><span>' + money(t.sub) + '</span></div>' +
      (t.desconto ? '<div class="disc"><span>Desconto de 5% no Pix à vista</span><span>−' + money(t.desconto) + '</span></div>' : '') +
      (t.taxa ? '<div><span>Taxa do cartão nas lembrancinhas (5,9%)</span><span>+' + money(t.taxa) + '</span></div>' : '') +
      '<div class="big"><span>Total</span><span>' + money(t.total) + '</span></div>' +
      (entrega() ? '<div><span>Taxa de entrega</span><span>a combinar</span></div>' : '') +
      (t.sinal ? '<div class="sinal"><span>Sinal de 50% para confirmar</span><span>' + money(t.sinal) + '</span></div><div><span>Restante na ' + (entrega() ? 'entrega' : 'retirada') + '</span><span>' + money(t.restante) + '</span></div>' : '') + '</div>';

    var dias = C.dias(t, entrega());
    if (order.dia && !dias.some(function (d) { return d[0] === order.dia; })) { order.dia = ''; order.hora = ''; }
    h += '<h4><label for="dia">Dia da ' + (entrega() ? 'entrega' : 'retirada') + '</label></h4>';
    if (!dias.length) h += '<p class="alerta">Não há mais datas disponíveis para este pedido. Fale comigo pelo WhatsApp.</p>';
    else h += '<select id="dia" data-f="dia"><option value="">Escolha o dia</option>' + dias.map(function (d) { return '<option value="' + d[0] + '"' + (d[0] === order.dia ? ' selected' : '') + '>' + esc(d[1]) + '</option>'; }).join('') + '</select>';
    if (order.dia) {
      var hs = C.horarios(order.dia, t, entrega());
      if (order.hora && hs.indexOf(order.hora) < 0) order.hora = '';
      h += '<h4><label for="hora">Horário</label></h4><select id="hora" data-f="hora"><option value="">Escolha o horário</option>' + hs.map(function (x) { return '<option' + (x === order.hora ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>';
    }
    h += '<p class="info">Seg a sáb, 11h às 19h · dom, 16h às 19h · 24/12 e 31/12, 11h às 13h · mínimo de 24h de antecedência.' + (t.soSob ? ' Sobremesas também podem ser retiradas em <b>31/12</b> para o Ano Novo.' : '') + '</p>';

    h += '<h4><label for="nome">Nome e sobrenome</label></h4><input id="nome" type="text" data-f="nome" value="' + esc(order.nome) + '" autocomplete="name">';
    h += '<h4><label for="tel">Seu WhatsApp (com DDD)</label></h4><input id="tel" type="tel" inputmode="tel" data-f="tel" value="' + esc(order.tel) + '" placeholder="(45) 99999-9999" autocomplete="tel">';
    if (entrega()) h += '<h4><label for="end">Endereço da entrega</label></h4><textarea id="end" rows="2" data-f="end" placeholder="Rua, número, bairro e ponto de referência">' + esc(order.end) + '</textarea>';
    h += '<h4><label for="obs">Observação (opcional)</label></h4><textarea id="obs" rows="2" data-f="obs" placeholder="Ex.: cor do laço, texto da tag, quem vai retirar">' + esc(order.obs) + '</textarea>';
    var av = C.avisos(t, order.dia);
    if (av.length) h += '<div class="alerta">' + av.map(function (a) { return '<p>⚠️ ' + esc(a) + '</p>'; }).join('') + '</div>';
    h += '<p class="erro" id="erro"></p><a class="btn wa full dis" data-act="enviar" target="_blank" rel="noopener" aria-disabled="true">Enviar pedido pelo WhatsApp</a>' +
      '<p class="info">Depois que você enviar, eu te mando pelo WhatsApp a chave Pix ou o link de pagamento. O pedido só fica confirmado após o pagamento.</p></div>';
    var sc = modal.firstChild ? modal.firstChild.scrollTop : 0;
    modal.innerHTML = h; updateSend();
    if (modal.firstChild) modal.firstChild.scrollTop = sc;
  }
  function updateSend() {
    var a = modal.querySelector('[data-act="enviar"]'); if (!a) return;
    var t = T(), m = missing(t);
    if (!m) { a.href = waLink(mensagem(t)); a.classList.remove('dis'); a.removeAttribute('aria-disabled'); }
    else { a.removeAttribute('href'); a.classList.add('dis'); a.setAttribute('aria-disabled', 'true'); }
    var e = modal.querySelector('#erro'); if (e) e.textContent = m;
  }
  function enviar(ev, a) {
    var t = T(), m = missing(t);
    if (m) { ev.preventDefault(); updateSend(); var e = modal.querySelector('#erro'); if (e) e.scrollIntoView({ block: 'center' }); return; }
    a.href = waLink(mensagem(t));
    order.href = a.href;
    try { localStorage.setItem('cd_cliente', JSON.stringify({ nome: order.nome.trim(), tel: order.tel.trim(), end: order.end.trim() })); } catch (x) { }
    salvar(payload(t), 1);
    setTimeout(renderCart, 60);
  }

  function renderInfo() {
    modal.innerHTML = '<div class="sheet" role="dialog" aria-label="Informações importantes"><div class="sheet-head"><strong>Informações importantes</strong><button type="button" class="chip" data-act="fechar">Fechar</button></div>' +
      INFO.map(function (s) { return '<div class="info-sec"><h3>' + s[0] + '</h3><ul>' + s[1].map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul></div>'; }).join('') +
      '<p style="margin-top:8px"><a class="btn wa full" href="' + waLink('Olá! Tenho uma dúvida sobre as encomendas de Natal.') + '" target="_blank" rel="noopener">💬 Tirar dúvida no WhatsApp</a></p></div>';
  }
  function abrir(v) {
    modal.dataset.v = v; modal.className = 'overlay'; modal.hidden = false; document.body.style.overflow = 'hidden';
    if (v === 'cart') renderCart(); else renderInfo();
    if (modal.firstChild) modal.firstChild.scrollTop = 0;
  }
  function fechar() { modal.hidden = true; document.body.style.overflow = ''; }

  /* ================= EVENTOS ================= */
  function onClick(e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) { if (e.target === modal) fechar(); return; }
    var a = t.getAttribute('data-act'), min = Number(t.getAttribute('data-min')) || 0, key = t.getAttribute('data-key');
    if (a === 'inc') return setQty(key, (cart[key] || 0) ? cart[key] + 1 : Math.max(1, min), min);
    if (a === 'dec') { var q = (cart[key] || 0) - 1; return setQty(key, min && q < min ? 0 : q, min); }
    if (a === 'tam') { selTam[t.getAttribute('data-pid')] = t.getAttribute('data-v'); return render(); }
    if (a === 'go') { var s = document.getElementById('cat-' + t.getAttribute('data-v')); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (a === 'abrir') return abrir('cart');
    if (a === 'info') return abrir('info');
    if (a === 'faq') { var f = document.getElementById('cat-faq'); if (f) f.scrollIntoView({ behavior: 'smooth' }); return; }
    if (a === 'fechar') return fechar();
    if (a === 'pag') { order.pag = t.getAttribute('data-v'); renderCart(); renderBar(); return; }
    if (a === 'modo') { order.modo = t.getAttribute('data-v'); renderCart(); return; }
    if (a === 'enviar') return enviar(e, t);
    if (a === 'novo') { cart = {}; order = VAZIO(); lembrar(); fechar(); render(); window.scrollTo(0, 0); return; }
  }
  document.addEventListener('click', onClick);
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.getAttribute('data-act') === 'combo') { var pid = t.getAttribute('data-pid'); selCombo[pid][+t.getAttribute('data-j')] = t.value; render(); return; }
    if (t.hasAttribute('data-qty')) { setQty(t.getAttribute('data-qty'), t.value, Number(t.getAttribute('data-min')) || 0); return; }
    var f = t.getAttribute('data-f');
    if (f === 'dia') { order.dia = t.value; order.hora = ''; renderCart(); }
    else if (f === 'hora') { order.hora = t.value; updateSend(); }
  });
  modal.addEventListener('input', function (e) {
    var f = e.target.getAttribute('data-f');
    if (f && f !== 'dia' && f !== 'hora') { order[f] = e.target.value; updateSend(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) fechar(); });

  render();
  if (C.apiPronta()) {
    fetch(CFG.API_URL + '?acao=catalogo').then(function (r) { return r.json(); }).then(function (j) { if (j && j.disp) { C.disp = j.disp; render(); } }).catch(function () { });
  }
  window.__site = { cart: cart, order: function () { return order; } };
})();
