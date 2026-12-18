/* Gestor de pedidos · Le Cantinho Doce */
(function () {
  var C = window.CAT, CFG = window.CONFIG, money = C.money;
  var app = document.getElementById('app'), printEl = document.getElementById('print');
  var STATUS = ['Aguardando pagamento', 'Sinal pago', 'Pago', 'Em produção', 'Pronto', 'Retirado', 'Cancelado'];
  var S = { senha: '', pedidos: [], clientes: [], faq: null, faqEd: null, v: null, papel: '80', cliSel: null, cliBusca: '', tab: 'pedidos', busca: '', filtro: 'todos', finalizados: false, sel: null, dia: C.hojeISO(), mes: C.hojeISO().slice(0, 7), carregando: false, atualizado: null };
  var cmd = novaComanda();
  function novaComanda() { return { avulsos: [], cart: {}, nome: '', tel: '', dia: '', hora: '', modo: 'retirada', end: '', taxaEnt: '', pag: 'pixint', ajuste: '', obs: '', pago: false, selTam: {}, selCombo: {} }; }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function stKey(s) { return String(s || '').split(' ')[0]; }
  function guardar(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var toastEl = null, toastT = 0;
  function toast(t) { if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); } toastEl.textContent = t; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 2600); }
  function dataLonga(iso) { return iso ? C.diaSemana(iso) + ', ' + C.br(iso) : 'sem data'; }
  function primeiroNome(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }
  function foneWa(t) { var d = String(t || '').replace(/\D/g, ''); if (!d) return ''; if (!(d.indexOf('55') === 0 && d.length >= 12)) d = '55' + d; return d; }
  function waCliente(p, txt) { var f = foneWa(p.telefone); return f ? 'https://wa.me/' + f + '?text=' + encodeURIComponent(txt) : ''; }
  function api(acao, dados) { return C.api(acao, Object.assign({ senha: S.senha }, dados || {})); }

  /* ================= LOGIN ================= */
  function telaLogin(msg) {
    app.innerHTML = '<div class="login"><img src="/fotos/logo.png" alt=""><h2 style="font:400 24px var(--fd);color:var(--accent);margin:0 0 4px">Gestor de pedidos</h2><p class="info" style="margin-bottom:14px">Le Cantinho Doce</p>' +
      (C.apiPronta() ? '' : '<p class="alerta">Falta colar o link do Apps Script no arquivo <b>config.js</b>.</p>') +
      '<form id="fl"><input type="password" id="senha" placeholder="Senha" autocomplete="current-password" style="margin-bottom:10px"><button class="btn full" type="submit">Entrar</button></form><p class="erro">' + esc(msg || '') + '</p></div>';
    document.getElementById('fl').addEventListener('submit', function (e) {
      e.preventDefault();
      S.senha = document.getElementById('senha').value;
      api('entrar').then(function () { guardar('cd_senha', S.senha); carregar(true); }).catch(function (err) { telaLogin(err.message === 'senha' ? 'Senha incorreta.' : 'Não consegui conectar. Confira o link no config.js.'); });
    });
  }

  function carregar(primeira) {
    S.carregando = true; if (!primeira) render();
    return api('listar').then(function (j) {
      var antes = {}; S.pedidos.forEach(function (p) { antes[p.codigo] = 1; });
      var novos = primeira || !S.pedidos.length ? [] : (j.pedidos || []).filter(function (p) { return !antes[p.codigo] && !/^CMD/.test(p.codigo); });
      S.pedidos = j.pedidos || []; S.clientes = j.clientes || []; S.faq = j.faq || null; S.v = j.v || S.v; C.disp = j.disp || {}; S.atualizado = new Date(); S.carregando = false;
      if (novos.length) avisarNovos(novos);
      render();
    }).catch(function (err) {
      S.carregando = false;
      if (err.message === 'senha') { guardar('cd_senha', null); return telaLogin('Entre novamente.'); }
      if (primeira) telaLogin('Não consegui carregar os pedidos.'); else { toast('Sem conexão. Tentando de novo…'); render(); }
    });
  }

  /* ================= LAYOUT ================= */
  var TABS = [['pedidos', '📋 Pedidos'], ['agenda', '📅 Agenda'], ['comanda', '➕ Comanda'], ['clientes', '👥 Clientes'], ['faq', '❓ Dúvidas do site'], ['disp', '✅ Disponibilidade'], ['fat', '💰 Faturamento']];
  function render() {
    var h = '<header class="gtop"><div class="wrap wide"><div class="brand"><img src="/fotos/logo.png" alt=""><div><h1>Gestor de pedidos</h1><small>' +
      (S.salvando ? 'Salvando na planilha…' : S.carregando ? 'Atualizando…' : S.atualizado ? 'Atualizado às ' + C.pad(S.atualizado.getHours()) + ':' + C.pad(S.atualizado.getMinutes()) : '') + '</small></div></div>' +
      '<div class="acts"><button class="pill" data-act="reload" title="Atualizar">🔄</button><a class="pill" href="/" target="_blank" rel="noopener" title="Ver site">🌐</a><button class="pill" data-act="sair">Sair</button></div></div></header>' +
      '<nav class="tabs"><div class="wrap wide">' + TABS.map(function (t) { return '<button class="chip" data-act="tab" data-v="' + t[0] + '" aria-pressed="' + (S.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div></nav><main class="gmain"><div class="wrap wide">';
    if (S.tab === 'pedidos') h += viewPedidos();
    else if (S.tab === 'agenda') h += viewAgenda();
    else if (S.tab === 'comanda') h += viewComanda();
    else if (S.tab === 'clientes') h += viewClientes();
    else if (S.tab === 'faq') h += viewFaq();
    else if (S.tab === 'disp') h += viewDisp();
    else if (S.tab === 'fat') h += viewFat();
    h += '</div></main>';
    var y = window.scrollY, foco = document.activeElement && document.activeElement.id;
    app.innerHTML = h + (S.ed ? viewEdicao() : S.sel ? viewDetalhe() : '');
    window.scrollTo(0, y);
    if (foco) { var f = document.getElementById(foco); if (f && f.setSelectionRange && f.type !== 'number') { f.focus(); var n = f.value.length; f.setSelectionRange(n, n); } else if (f) f.focus(); }
  }

  /* ================= PEDIDOS (quadro) ================= */
  function filtrados() {
    var q = S.busca.trim().toLowerCase(), hoje = C.hojeISO(), am = C.iso(new Date(Date.now() + 864e5)), sem = C.iso(new Date(Date.now() + 7 * 864e5));
    return S.pedidos.filter(function (p) {
      if (q && (p.cliente + ' ' + p.codigo + ' ' + p.telefone + ' ' + p.itensTxt).toLowerCase().indexOf(q) < 0) return false;
      if (S.filtro === 'hoje' && p.dia !== hoje) return false;
      if (S.filtro === 'amanha' && p.dia !== am) return false;
      if (S.filtro === 'semana' && (p.dia < hoje || p.dia > sem)) return false;
      return true;
    }).sort(function (a, b) { return (a.dia + a.hora).localeCompare(b.dia + b.hora); });
  }
  function cardPedido(p) {
    var novo = p.feito && (Date.now() - new Date(p.feito).getTime()) < 864e5 && p.status === STATUS[0];
    var its = p.itens.length ? p.itens.map(function (i) { return i.qtd + 'x ' + i.produto + (i.opcao ? ' · ' + i.opcao : ''); }).join('\n') : p.itensTxt;
    return '<button class="oc st-' + stKey(p.status) + '" data-act="abrir" data-v="' + esc(p.codigo) + '"><div class="l1"><span>' + esc(p.cliente || '—') + '</span><span>' + money(p.total) + '</span></div>' +
      '<div class="l2">' + esc(p.codigo) + ' · ' + (/entrega/i.test(p.modo) ? '🛵 ' : '📍 ') + esc(dataLonga(p.dia)) + (p.hora ? ' · ' + esc(p.hora) : '') + '</div>' +
      '<div class="its">' + esc(its) + '</div><div class="tg">' + (novo ? '<span class="badge">Novo</span>' : '') + (faltaDe(p) <= 0.009 && p.total > 0 ? '<span class="badge ok">Pago ✓</span>' : (p.jaPago > 0 ? '<span class="badge falta">Falta ' + money(faltaDe(p)) + '</span>' : '')) + (/^CMD/.test(p.codigo) ? '<span class="badge" style="background:var(--soft);color:var(--fg)">Comanda</span>' : '') + '</div></button>';
  }
  function viewPedidos() {
    var lista = filtrados(), cols = S.finalizados ? STATUS : STATUS.slice(0, 5);
    var h = '<div class="bar"><input type="search" id="busca" placeholder="Buscar cliente, código ou produto" value="' + esc(S.busca) + '">' +
      [['todos', 'Todos'], ['hoje', 'Hoje'], ['amanha', 'Amanhã'], ['semana', '7 dias']].map(function (f) { return '<button class="chip" data-act="filtro" data-v="' + f[0] + '" aria-pressed="' + (S.filtro === f[0]) + '">' + f[1] + '</button>'; }).join('') +
      '<button class="chip" data-act="finalizados" aria-pressed="' + S.finalizados + '">Mostrar retirados e cancelados</button></div>';
    h += '<div class="kanban">' + cols.map(function (st) {
      var ps = lista.filter(function (p) { return p.status === st; });
      return '<section class="col"><h3>' + esc(st) + '<span>' + ps.length + '</span></h3>' + (ps.length ? ps.map(cardPedido).join('') : '<p class="info">Nenhum pedido</p>') + '</section>';
    }).join('') + '</div>';
    return h;
  }

  function acharP(c) { for (var i = 0; i < S.pedidos.length; i++) if (S.pedidos[i].codigo === c) return S.pedidos[i]; return null; }
  function msgPagamento(p) {
    var t = 'Oi, ' + primeiroNome(p.cliente) + '! Recebi seu pedido ' + p.codigo + ' 🎄\n\nTotal: ' + money(p.total) + (/entrega/i.test(p.modo) ? ' + taxa de entrega' : '') + '\n';
    if (p.sinal) t += 'Para confirmar, o sinal (50%) é de ' + money(p.sinal) + '.\n';
    if (/pix/i.test(p.forma)) t += '\nMinha chave Pix: ' + (CFG.PIX_CHAVE || '_____') + '\n';
    else if (/cart/i.test(p.forma)) t += '\nJá te mando o link de pagamento.\n';
    return t + '\nAssim que você me enviar o comprovante, seu pedido fica confirmado 💛';
  }
  function msgConfirmado(p) { return 'Oi, ' + primeiroNome(p.cliente) + '! Pagamento recebido ✅\nSeu pedido ' + p.codigo + ' está confirmado para ' + dataLonga(p.dia) + (p.hora ? ' às ' + p.hora : '') + '.\nObrigada pela confiança! 💛'; }
  function msgPronto(p) { return 'Oi, ' + primeiroNome(p.cliente) + '! Seu pedido ' + p.codigo + ' está pronto 🎁\n' + (/entrega/i.test(p.modo) ? 'Já vai sair para entrega.' : 'Te espero ' + dataLonga(p.dia) + (p.hora ? ' às ' + p.hora : '') + ' no ' + CFG.LOCAL_RETIRADA + '.'); }

  function viewDetalhe() {
    var p = acharP(S.sel); if (!p) return '';
    var ent = /entrega/i.test(p.modo);
    var h = '<div class="overlay" data-act="fecharFundo"><div class="sheet" role="dialog" aria-label="Pedido ' + esc(p.codigo) + '"><div class="sheet-head"><strong>' + esc(p.codigo) + '</strong><button class="chip" data-act="fechar">Fechar</button></div>' +
      '<div class="btns" style="margin:0 0 8px"><button class="chip" data-act="editar">✏️ Editar pedido</button></div><p><span class="stb ' + stKey(p.status) + '">' + esc(p.status) + '</span> ' + (p.pago ? '<span class="badge ok">Pagamento confirmado</span>' : '<span class="badge">Pagamento não confirmado</span>') + (p.agenda ? ' <span class="badge ok">Na agenda 📅</span>' : '') + '</p>' +
      '<dl class="dl"><dt>Cliente</dt><dd><b>' + esc(p.cliente) + '</b></dd><dt>Telefone</dt><dd>' + esc(p.telefone || '—') + '</dd>' +
      '<dt>' + (ent ? 'Entrega' : 'Retirada') + '</dt><dd>' + esc(dataLonga(p.dia)) + (p.hora ? ' às ' + esc(p.hora) : '') + '</dd>' +
      (ent ? '<dt>Endereço</dt><dd>' + esc(p.endereco || '—') + '</dd><dt>Taxa entrega</dt><dd>' + (p.taxaEntrega ? money(p.taxaEntrega) : 'a combinar') + '</dd>' : '') +
      '<dt>Pagamento</dt><dd>' + esc(p.forma) + '</dd></dl>';
    h += '<h4>Itens</h4><ul class="lines">' + (p.itens.length ? p.itens.map(function (i) { return '<li><div class="lt"><b>' + i.qtd + 'x ' + esc(i.produto) + '</b>' + (i.opcao ? '<span>' + esc(i.opcao) + '</span>' : '') + '</div></li>'; }).join('') : '<li><div class="lt" style="white-space:pre-line">' + esc(p.itensTxt) + '</div></li>') + '</ul>';
    h += '<div class="sum"><div><span>Subtotal</span><span>' + money(p.sub) + '</span></div>' + (p.desc ? '<div class="disc"><span>Desconto</span><span>−' + money(p.desc) + '</span></div>' : '') +
      '<div class="big"><span>Total</span><span>' + money(p.total) + '</span></div>' +
      (p.sinal ? '<div class="sinal"><span>Sinal</span><span>' + money(p.sinal) + '</span></div><div><span>Restante</span><span>' + money(p.restante) + '</span></div>' : '') +
      '</div>';
    if (p.obs) h += '<p class="alerta">📝 ' + esc(p.obs) + '</p>';
    var falta = faltaDe(p), nada = !(p.jaPago > 0), ICO = { Pix: '💠', 'Cartão': '💳', Dinheiro: '💵' };
    h += '<h4>Pagamento</h4><div class="pgbox"><div><small>Total</small><b>' + money(p.total) + '</b></div><div><small>Recebido</small><b>' + money(p.jaPago || 0) + '</b></div><div class="' + (falta > 0.009 ? 'f' : 'ok') + '"><small>' + (falta > 0.009 ? 'Falta receber' : 'Situação') + '</small><b>' + (falta > 0.009 ? money(falta) : '✅ Quitado') + '</b></div></div>';
    if ((p.pagamentos || []).length) h += '<ul class="pglist">' + p.pagamentos.map(function (x) { return '<li>' + (ICO[x.forma] || '') + ' ' + esc(x.forma) + ' · <b>' + money(x.valor) + '</b>' + (x.quando && x.quando !== 'antes' ? ' <span>· ' + esc(x.quando) + '</span>' : '') + '</li>'; }).join('') +
      '</ul><div class="btns"><button class="chip" data-act="desfazerPag">↩️ Desfazer último recebimento</button></div>';
    if (falta > 0.009 && p.status !== 'Cancelado') {
      var ops = nada ? [['sinal', 'Sinal · ' + money(valSinal(p))], ['tudo', 'Tudo · ' + money(falta)], ['outro', 'Outro valor']] : [['tudo', 'O que falta · ' + money(falta)], ['outro', 'Outro valor']];
      var esc0 = S.pgEsc && S.pgEsc.c === p.codigo ? S.pgEsc.v : (nada && p.sinal > 0 ? 'sinal' : 'tudo');
      h += '<p class="info" style="margin:10px 0 6px"><b>1.</b> Quanto você recebeu agora?</p><div class="seg">' + ops.map(function (o) { return '<button class="opt" data-act="pgEsc" data-v="' + o[0] + '" aria-pressed="' + (esc0 === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
        (esc0 === 'outro' ? '<label class="fld">Valor recebido (R$)<input type="text" inputmode="decimal" id="pg_valor" placeholder="Ex.: 80,00"></label>' : '') +
        '<p class="info" style="margin:10px 0 6px"><b>2.</b> Toque em como recebeu:</p><div class="btns">' +
        ['Pix', 'Cartão', 'Dinheiro'].map(function (f) { return '<button class="btn" data-act="receber" data-f="' + f + '">' + ICO[f] + ' ' + f + '</button>'; }).join('') + '</div>';
    }
    if (S.cobrar && S.cobrar.c === p.codigo) h += '<h4>Andamento</h4><div class="alerta cobrar"><b>Ainda falta receber ' + money(falta) + ' deste pedido.</b><br>Recebeu agora?<div class="btns" style="margin-top:8px">' +
      ['Pix', 'Cartão', 'Dinheiro'].map(function (f) { return '<button class="btn" data-act="cobrar" data-f="' + f + '">' + ICO[f] + ' Recebi no ' + f + '</button>'; }).join('') +
      '</div><div class="btns"><button class="chip" data-act="semReceber">Marcar como ' + esc(S.cobrar.st) + ' sem receber</button><button class="chip" data-act="cobrarVoltar">Voltar</button></div></div>';
    h += (S.cobrar && S.cobrar.c === p.codigo ? '' : '<h4>Andamento</h4>') + '<div class="btns">' + ['Em produção', 'Pronto', 'Retirado'].map(function (s) {
      return '<button class="btn ' + (p.status === s ? '' : 'ghost') + '" data-act="st" data-v="' + s + '">' + (s === 'Retirado' && ent ? 'Entregue' : s) + '</button>';
    }).join('') + '<button class="btn ghost" data-act="st" data-v="Cancelado" style="color:#B0303F;border-color:#B0303F">Cancelar pedido</button></div>' +
      '<label class="fld" style="margin-top:10px">Ou escolha o status<select data-act="stsel">' + STATUS.map(function (s) { return '<option' + (s === p.status ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>';
    var w1 = waCliente(p, msgPagamento(p)), w2 = waCliente(p, msgConfirmado(p)), w3 = waCliente(p, msgPronto(p));
    h += '<h4>Mensagens prontas para a cliente</h4><div class="btns">' + (w1 ? '<a class="btn wa" href="' + esc(w1) + '" target="_blank" rel="noopener">💬 Enviar pagamento</a><a class="btn wa" href="' + esc(w2) + '" target="_blank" rel="noopener">💬 Pagamento recebido</a><a class="btn wa" href="' + esc(w3) + '" target="_blank" rel="noopener">💬 Pedido pronto</a>' : '<span class="info">Sem telefone cadastrado.</span>') + '</div>';
    h += '<h4>Comanda</h4><div class="btns"><button class="btn" data-act="imprimir">🖨️ Imprimir comanda</button><button class="btn ghost" data-act="editar">✏️ Editar pedido</button>' + papelSel() + '</div></div></div>';
    return h;
  }

  /* ================= PAGAMENTOS ================= */
  function faltaDe(p) { return C.r2(Math.max(0, (p.total || 0) - (p.jaPago || 0))); }
  function valSinal(p) { return p.sinal > 0 && !(p.jaPago > 0) ? p.sinal : C.r2(p.total / 2); }
  function mesclar(np) { if (!np) return; for (var i = 0; i < S.pedidos.length; i++) if (S.pedidos[i].codigo === np.codigo) { np.itens = S.pedidos[i].itens; S.pedidos[i] = np; } }
  S.salvando = 0;
  function enviar(nome, dados) {
    S.salvando++; render();
    return api(nome, dados).then(function (j) { S.salvando--; mesclar(j.pedido); render(); return j; })
      .catch(function (e) { S.salvando--; toast('Não salvou (' + e.message + '). Recarregando…'); carregar(); throw e; });
  }
  var STATUS_PAG = ['Aguardando pagamento', 'Sinal pago', 'Pago', ''];
  function receber(codigo, valor, forma, status) {
    var p = acharP(codigo); valor = C.r2(valor);
    p.pagamentos = (p.pagamentos || []).concat([{ forma: forma, valor: valor, quando: 'agora' }]);
    p.jaPago = C.r2((p.jaPago || 0) + valor); p.falta = faltaDe(p); p.pago = true;
    if (status) p.status = status; else if (STATUS_PAG.indexOf(p.status) >= 0) p.status = p.falta <= 0.009 ? 'Pago' : 'Sinal pago';
    S.pgEsc = null; S.cobrar = null;
    toast('✓ ' + money(valor) + ' no ' + forma + (p.falta > 0.009 ? ' · falta ' + money(p.falta) : ' · pedido quitado'));
    enviar('receber', { codigo: codigo, valor: valor, forma: forma, status: status || '' }).catch(function () { });
  }

  /* ================= EDITAR PEDIDO ================= */
  function num(v) { var s = String(v == null ? '' : v).trim(); if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); return Number(s) || 0; }
  function fmt(n) { return (Number(n) || 0).toFixed(2).replace('.', ','); }
  /* tabela de preços do catálogo, pelo nome que vai para a planilha */
  var CAT_ITENS = (function () {
    var L = [];
    C.PRODUTOS.forEach(function (p) {
      if (p.tipo === 'linha') p.tamanhos.forEach(function (t) { p.sabores.forEach(function (s) { L.push({ produto: p.planilha, opcao: s[1] + ' · ' + t[1], p1: t[2], p15: t[2] }); }); });
      else if (p.tipo === 'duo') { var a = C.byId(p.slots[0][0]).sabores, b = C.byId(p.slots[1][0]).sabores; a.forEach(function (x) { b.forEach(function (y) { L.push({ produto: p.planilha, opcao: x[1] + ' + ' + y[1], p1: p.preco, p15: p.preco }); }); }); }
      else if (p.tipo === 'simples') p.opcoes.forEach(function (o) { L.push({ produto: p.planilha, opcao: o[1] === 'Unidade' ? '' : o[1], p1: o[2], p15: o[2] }); });
      else if (p.tipo === 'lembr') p.opcoes.forEach(function (o) { L.push({ produto: p.planilha, opcao: o[1], p1: o[2], p15: o[3] }); });
      else if (p.tipo === 'tag') L.push({ produto: p.planilha, opcao: '', p1: 0.60, p15: 0.25, tag: true });
    });
    return L;
  })();
  function precoCat(produto, opcao, qtd) {
    for (var i = 0; i < CAT_ITENS.length; i++) { var c = CAT_ITENS[i]; if (c.produto === produto && (c.opcao || '') === (opcao || '')) return c.tag ? (qtd >= 20 ? 0.25 : 0.60) : (qtd >= 15 ? c.p15 : c.p1); }
    return null;
  }
  function unitDe(i) { return i.unit != null ? i.unit : precoCat(i.produto, i.opcao, i.qtd); }
  function abrirEdicao(p) {
    var itens = (p.itens.length ? p.itens : []).map(function (i) { return { produto: i.produto, opcao: i.opcao, qtd: i.qtd, unit: null }; });
    S.ed = { codigo: p.codigo, cliente: p.cliente, telefone: p.telefone, dia: p.dia, hora: p.hora, modo: /entrega/i.test(p.modo) ? 'entrega' : 'retirada', endereco: p.endereco, taxaEntrega: p.taxaEntrega || 0,
      forma: p.forma, sinal: p.sinal || 0, desc: p.desc || 0, obs: p.obs, itens: itens, original: itens.map(function (i) { return { produto: i.produto, opcao: i.opcao, qtd: i.qtd }; }),
      sub0: p.sub, total0: p.total, taxa0: p.taxaEntrega || 0, desc0: p.desc || 0, sub: p.sub, total: p.total, semPreco: false, itensMudaram: false };
  }
  function valorItens(lista) { var v = 0, sem = false; lista.forEach(function (i) { var u = unitDe(i); if (u == null) sem = true; else v += u * i.qtd; }); return { v: C.r2(v), sem: sem }; }
  function recalcEd() {
    var e = S.ed, a = valorItens(e.original), b = valorItens(e.itens);
    e.itensMudaram = JSON.stringify(e.itens.map(function (i) { return [i.produto, i.opcao, i.qtd]; })) !== JSON.stringify(e.original.map(function (i) { return [i.produto, i.opcao, i.qtd]; }));
    e.semPreco = e.itensMudaram && (a.sem || b.sem);
    e.sub = C.r2(e.sub0 + (b.v - a.v));
    e.total = C.r2(e.total0 + (b.v - a.v) - (num(e.desc) - e.desc0) + ((e.modo === 'entrega' ? num(e.taxaEntrega) : 0) - e.taxa0));
  }
  function viewEdicao() {
    var e = S.ed, h = '<div class="overlay"><div class="sheet" role="dialog" aria-label="Editar pedido"><div class="sheet-head"><strong>Editar ' + esc(e.codigo) + '</strong><button class="chip" data-act="edCancelar">Cancelar</button></div>';
    h += '<label class="fld">Cliente<input type="text" id="ed_cliente" data-e="cliente" value="' + esc(e.cliente) + '"></label><label class="fld">Telefone<input type="tel" id="ed_tel" data-e="telefone" value="' + esc(e.telefone) + '"></label>' +
      '<div class="row2"><label class="fld">Dia<input type="date" id="ed_dia" data-e="dia" value="' + esc(e.dia) + '"></label><label class="fld">Horário<input type="text" id="ed_hora" data-e="hora" value="' + esc(e.hora) + '" placeholder="15h ou A combinar"></label></div>' +
      '<div class="seg" style="margin-top:10px"><button class="opt" data-act="edModo" data-v="retirada" aria-pressed="' + (e.modo === 'retirada') + '">📍 Retirada</button><button class="opt" data-act="edModo" data-v="entrega" aria-pressed="' + (e.modo === 'entrega') + '">🛵 Entrega</button></div>' +
      (e.modo === 'entrega' ? '<label class="fld">Endereço<input type="text" id="ed_end" data-e="endereco" value="' + esc(e.endereco) + '"></label><label class="fld">Taxa de entrega (R$)<input type="text" inputmode="decimal" id="ed_taxa" data-e="taxaEntrega" data-num="1" value="' + fmt(e.taxaEntrega) + '"></label>' : '');
    h += '<h4>Itens</h4><ul class="lines">' + e.itens.map(function (i, k) {
      var u = unitDe(i);
      return '<li><div class="lt"><b>' + esc(i.produto) + '</b>' + (i.opcao ? '<span>' + esc(i.opcao) + '</span>' : '') + '<span>' + (u != null ? money(u) + ' cada' : 'preço fora do catálogo') + '</span></div><div class="lr"><span class="step"><input type="number" inputmode="numeric" min="1" value="' + i.qtd + '" data-edq="' + k + '" aria-label="Quantidade"></span><button class="chip" data-act="edRm" data-v="' + k + '">Remover</button></div></li>';
    }).join('') + '</ul>';
    h += '<details class="qa" style="margin-top:10px"><summary>➕ Adicionar item do catálogo</summary><div><label class="fld">Produto<select id="ed_cat"><option value="">Escolha</option>' + CAT_ITENS.map(function (c, i) { return '<option value="' + i + '">' + esc(c.produto + (c.opcao ? ' · ' + c.opcao : '') + ' · ' + money(c.p1)) + '</option>'; }).join('') + '</select></label>' +
      '<label class="fld">Quantidade<input type="number" inputmode="numeric" id="ed_catq" value="1" min="1"></label><div class="btns"><button class="btn ghost" data-act="edAddCat">Adicionar</button></div></div></details>' +
      '<details class="qa"><summary>✍️ Adicionar item avulso</summary><div><label class="fld">Descrição<input type="text" id="ed_avn"></label><div class="row2"><label class="fld">Quantidade<input type="number" id="ed_avq" value="1" min="1"></label><label class="fld">Valor unitário (R$)<input type="text" inputmode="decimal" id="ed_avv"></label></div><div class="btns"><button class="btn ghost" data-act="edAddAv">Adicionar</button></div></div></details>';
    h += '<h4>Valores</h4><label class="fld">Forma de pagamento<input type="text" id="ed_forma" data-e="forma" value="' + esc(e.forma) + '" list="dl_formas"></label><datalist id="dl_formas"><option>Pix à vista (valor integral)</option><option>Pix com sinal de 50%</option><option>Cartão de crédito ou débito</option><option>Dinheiro</option></datalist>' +
      '<div class="row2"><label class="fld">Subtotal (R$)<input type="text" inputmode="decimal" id="ed_sub" data-e="sub" data-num="1" value="' + fmt(e.sub) + '"></label><label class="fld">Desconto (R$)<input type="text" inputmode="decimal" id="ed_desc" data-e="desc" data-num="1" value="' + fmt(e.desc) + '"></label></div>' +
      '<div class="row2"><label class="fld">Total (R$)<input type="text" inputmode="decimal" id="ed_total" data-e="total" data-num="1" value="' + fmt(e.total) + '"></label><label class="fld">Sinal (R$)<input type="text" inputmode="decimal" id="ed_sinal" data-e="sinal" data-num="1" value="' + fmt(e.sinal) + '"></label></div>' +
      '<div class="btns"><button class="chip" data-act="edSinal50">Sinal = 50% do total</button></div>' +
      '<p class="info">Restante: <b>' + money(Math.max(0, num(e.total) - num(e.sinal))) + '</b>. ' + (num(e.sinal) ? '' : 'Sinal zerado = pagamento integral. ') + 'O total se ajusta sozinho quando você muda itens do catálogo, a entrega ou a taxa; confira antes de salvar.</p>' +
      (e.semPreco ? '<p class="alerta">⚠️ Algum item não tem preço no catálogo. Confira o subtotal e o total.</p>' : '') +
      '<label class="fld">Observação<textarea id="ed_obs" data-e="obs" rows="2">' + esc(e.obs) + '</textarea></label>' +
      '<p class="erro" id="ed_erro"></p><div class="btns"><button class="btn" data-act="edSalvar">💾 Salvar alterações</button><button class="btn ghost" data-act="edCancelar">Cancelar</button></div></div></div>';
    return h;
  }
  function salvarEdicao(b) {
    var e = S.ed, err = document.getElementById('ed_erro');
    if (!e.itens.length) { err.textContent = 'O pedido precisa ter pelo menos um item.'; return; }
    if (!e.cliente.trim()) { err.textContent = 'Informe o nome da cliente.'; return; }
    if (num(e.sinal) > num(e.total) + 0.009) { err.textContent = 'O sinal não pode ser maior que o total.'; return; }
    var campos = { cliente: e.cliente.trim(), telefone: e.telefone.trim(), dia: e.dia, hora: e.hora.trim(), modo: e.modo === 'entrega' ? 'Entrega' : 'Retirada', endereco: e.modo === 'entrega' ? e.endereco.trim() : '',
      taxaEntrega: e.modo === 'entrega' ? num(e.taxaEntrega) : 0, forma: e.forma.trim(), sub: num(e.sub), desc: num(e.desc), total: num(e.total), sinal: num(e.sinal) >= num(e.total) - 0.009 ? 0 : num(e.sinal), obs: e.obs };
    b.disabled = true; b.textContent = 'Salvando…';
    api('editar', { codigo: e.codigo, campos: campos, itens: e.itensMudaram ? e.itens.map(function (i) { return { produto: i.produto, opcao: i.opcao, qtd: i.qtd }; }) : null })
      .then(function () { S.ed = null; toast('Pedido atualizado ✓'); return carregar(); })
      .catch(function (x) { b.disabled = false; b.textContent = '💾 Salvar alterações'; err.textContent = 'Não consegui salvar: ' + x.message; });
  }

  /* ================= IMPRESSÃO ================= */
  function comandaHtml(p) {
    var ent = /entrega/i.test(p.modo), f = p.feito ? new Date(p.feito) : null;
    var its = p.itens.length ? p.itens : [{ qtd: '', produto: p.itensTxt, opcao: '' }];
    var taxaC = C.r2(p.total - p.sub + p.desc - (p.taxaEntrega || 0));
    var pagoTot = faltaDe(p) <= 0.009 && p.total > 0;
    var linha = function (a, b, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + a + '</td><td class="n">' + b + '</td></tr>'; };
    return '<div class="pb"><img class="plogo" src="/fotos/logo-comanda.png" alt=""><div class="c t1">LE CANTINHO DOCE</div>' +
      '<div class="c t2">PEDIDO #' + esc(p.codigo) + '</div>' + (f && !isNaN(f) ? '<div class="c">' + C.pad(f.getDate()) + '/' + C.pad(f.getMonth() + 1) + ' ' + C.pad(f.getHours()) + ':' + C.pad(f.getMinutes()) + '</div>' : '') + '<hr>' +
      '<div class="t2">' + esc(p.cliente) + '</div>' + (p.telefone ? '<div>' + esc(p.telefone) + '</div>' : '') +
      '<div class="t2">' + (ent ? 'ENTREGA' : 'RETIRADA') + '</div><div>' + esc(dataLonga(p.dia)) + (p.hora ? ' · ' + esc(p.hora) : '') + '</div>' + (ent && p.endereco ? '<div>' + esc(p.endereco) + '</div>' : '') + '<hr>' +
      its.map(function (i) { return '<div class="it">' + esc(i.qtd) + (i.qtd !== '' ? 'x ' : '') + esc(i.produto) + '</div>' + (i.opcao ? '<div class="op">' + esc(i.opcao) + '</div>' : ''); }).join('') + '<hr><table>' +
      linha('Itens', money(p.sub)) + (p.desc ? linha('Desconto', '-' + money(p.desc)) : '') + (taxaC > 0.009 ? linha('Taxa cartão', money(taxaC)) : '') + (p.taxaEntrega ? linha('Entrega', money(p.taxaEntrega)) : '') +
      linha('TOTAL', money(p.total), 'tot') + '</table><hr>' +
      '<div>' + esc(p.forma) + '</div>' + (p.forma2 ? '<div>2ª parte: ' + esc(p.forma2) + ' ' + money(p.valor2) + '</div>' : '') +
      '<div class="t2">' + (pagoTot ? 'PAGO' : p.jaPago > 0 ? 'PAGO ' + money(p.jaPago) + ' · FALTA ' + money(faltaDe(p)) : 'PAGAMENTO PENDENTE') + '</div>' +
      (p.obs ? '<hr><div>OBS: ' + esc(p.obs) + '</div>' : '') + '<hr>' +
      '<div class="c">Recibo não fiscal</div><div class="c">Obrigada pela preferência! ♡</div><div class="c">@' + esc(CFG.INSTAGRAM) + '</div></div>';
  }
  function imprimir(html) {
    printEl.className = 'w' + S.papel;
    printEl.innerHTML = html;
    var imgs = printEl.querySelectorAll('img'), n = imgs.length, feito = false;
    var ir = function () { if (feito) return; feito = true; setTimeout(function () { window.print(); }, 50); };
    if (!n) return ir();
    Array.prototype.forEach.call(imgs, function (im) { if (im.complete) { if (--n === 0) ir(); } else { im.onload = im.onerror = function () { if (--n === 0) ir(); }; } });
    setTimeout(ir, 1500);
  }

  function papelSel() { return '<label class="fld" style="margin:0">Papel<select data-act="papel"><option value="80"' + (S.papel === '80' ? ' selected' : '') + '>Bobina 80 mm</option><option value="58"' + (S.papel === '58' ? ' selected' : '') + '>Bobina 58 mm</option><option value="a4"' + (S.papel === 'a4' ? ' selected' : '') + '>Folha A4</option></select></label>'; }

  /* ================= AGENDA ================= */
  function ativos() { return S.pedidos.filter(function (p) { return p.status !== 'Cancelado'; }); }
  function producao(ps) {
    var m = {};
    ps.forEach(function (p) { p.itens.forEach(function (i) { var k = i.produto + (i.opcao ? ' · ' + i.opcao : ''); m[k] = (m[k] || 0) + i.qtd; }); });
    return Object.keys(m).sort().map(function (k) { return [k, m[k]]; });
  }
  function viewAgenda() {
    var ym = S.mes.split('-'), ano = +ym[0], mes = +ym[1] - 1, ini = new Date(ano, mes, 1), hoje = C.hojeISO();
    var porDia = {}; ativos().forEach(function (p) { if (p.dia) (porDia[p.dia] = porDia[p.dia] || []).push(p); });
    var nomes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    var h = '<div class="grid2"><div class="panel"><div class="bar" style="justify-content:space-between"><button class="chip" data-act="mes" data-v="-1">‹ Anterior</button><h3 style="margin:0">' + nomes[mes] + ' ' + ano + '</h3><button class="chip" data-act="mes" data-v="1">Próximo ›</button></div><div class="cal">' +
      ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map(function (d) { return '<div class="dh">' + d + '</div>'; }).join('');
    var d = new Date(ini); d.setDate(1 - ini.getDay());
    for (var i = 0; i < 42; i++) {
      var k = C.iso(d), n = (porDia[k] || []).length;
      h += '<button data-act="dia" data-v="' + k + '" class="' + (d.getMonth() !== mes ? 'out ' : '') + (k === hoje ? 'today' : '') + '" aria-pressed="' + (k === S.dia) + '">' + d.getDate() + (n ? '<span class="cnt">' + n + (n === 1 ? ' pedido' : ' pedidos') + '</span>' : '') + '</button>';
      d.setDate(d.getDate() + 1);
      if (i >= 34 && d.getMonth() !== mes) break;
    }
    h += '</div></div>';
    var ps = (porDia[S.dia] || []).sort(function (a, b) { return a.hora.localeCompare(b.hora); });
    h += '<div><div class="panel"><h3>' + esc(dataLonga(S.dia)) + '</h3>' + (ps.length ? ps.map(cardPedido).join('') : '<p class="info">Nenhum pedido neste dia.</p>') +
      (ps.length ? '<div class="btns"><button class="btn ghost" data-act="imprimirDia">🖨️ Imprimir comandas do dia</button>' + papelSel() + '</div>' : '') + '</div>';
    var pr = producao(ps);
    if (pr.length) h += '<div class="panel"><h3>🧁 Produção do dia</h3><table class="tbl"><tr><th>Produto</th><th class="n">Qtd</th></tr>' + pr.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="n"><b>' + r[1] + '</b></td></tr>'; }).join('') + '</table></div>';
    return h + '</div></div>';
  }

  /* ================= COMANDA ABERTA ================= */
  var PAGS_CMD = [['pixint', 'Pix à vista (valor integral)'], ['pixsinal', 'Pix com sinal de 50%'], ['cartao', 'Cartão de crédito ou débito'], ['dinheiro', 'Dinheiro']];
  function calcCmd() {
    var T = C.calcular(cmd.cart, cmd.pag === 'dinheiro' ? 'outro' : cmd.pag, C.hojeISO(), { ignorarDisp: true });
    var aj = Number(String(cmd.ajuste).replace(',', '.')) || 0;
    cmd.avulsos.forEach(function (a) { var sub = C.r2(a.q * a.v); T.linhas.push({ avulso: true, q: a.q, unit: a.v, sub: sub, curto: a.nome, produto: a.nome, opcao: '' }); T.sub = C.r2(T.sub + sub); T.total = C.r2(T.total + sub); });
    if (cmd.avulsos.length && T.sinal) { T.sinal = C.r2(T.total / 2); T.restante = C.r2(T.total - T.sinal); }
    if (cmd.pag === 'dinheiro') { T.sinal = 0; T.restante = 0; }
    if (aj) { T.desconto = C.r2(T.desconto + aj); T.total = C.r2(T.total - aj); if (T.sinal) { T.sinal = C.r2(T.total / 2); T.restante = C.r2(T.total - T.sinal); } }
    return T;
  }
  function stepper(key) {
    var q = cmd.cart[key] || 0;
    return '<span class="step"><button type="button" data-act="cdec" data-key="' + esc(key) + '">−</button><input type="number" inputmode="numeric" min="0" value="' + q + '" data-cqty="' + esc(key) + '"><button type="button" data-act="cinc" data-key="' + esc(key) + '">+</button></span>';
  }
  function pickRow(key, titulo, sub) { return '<div class="pick"><div><b>' + esc(titulo) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</div>' + stepper(key) + '</div>'; }
  function viewComanda() {
    var T = calcCmd(), h = '<div class="grid2"><div class="panel"><h3>➕ Nova comanda</h3><p class="info">Para pedidos que chegam pelo WhatsApp. Entra na planilha com código CMD.</p>';
    C.CATEGORIAS.forEach(function (c) {
      h += '<details class="qa"' + (c.id === 'cho' ? ' open' : '') + '><summary>' + c.icone + ' ' + esc(c.nome) + '</summary><div>';
      C.PRODUTOS.filter(function (p) { return p.cat === c.id; }).forEach(function (p) {
        if (p.tipo === 'linha') p.tamanhos.forEach(function (t) { p.sabores.forEach(function (s) { h += pickRow(C.chave(p.id, s[0], t[0]), p.planilha + ' · ' + s[1], t[1] + ' · ' + money(t[2])); }); });
        else if (p.tipo === 'duo') {
          var sel = cmd.selCombo[p.id] || (cmd.selCombo[p.id] = p.slots.map(function (sl) { return C.byId(sl[0]).sabores[0][0]; }));
          h += '<div class="pick" style="flex-wrap:wrap"><div style="flex:1 1 100%"><b>' + esc(p.nome) + '</b><span>' + money(p.preco) + '</span></div>' + p.slots.map(function (sl, j) {
            return '<select data-act="ccombo" data-pid="' + p.id + '" data-j="' + j + '" style="flex:1;min-width:130px">' + C.byId(sl[0]).sabores.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === sel[j] ? ' selected' : '') + '>' + esc(s[1]) + '</option>'; }).join('') + '</select>';
          }).join('') + stepper(C.chave(p.id, '', '', sel.join('~'))) + '</div>';
        } else if (p.tipo === 'simples') p.opcoes.forEach(function (o) { h += pickRow(C.chave(p.id, o[0]), p.nome + (o[1] !== 'Unidade' ? ' · ' + o[1] : ''), money(o[2])); });
        else if (p.tipo === 'lembr') p.opcoes.forEach(function (o) { h += pickRow(C.chave(p.id, o[0]), p.nome + (o[1] ? ' · ' + o[1] : ''), money(o[2]) + ' · 15+: ' + money(o[3])); });
        else if (p.tipo === 'tag') h += pickRow(C.chave('tag'), p.nome, 'até 19: R$ 0,60 · 20+: R$ 0,25');
      });
      h += '</div></details>';
    });
    h += '<details class="qa" open><summary>✍️ Item avulso (fora do catálogo)</summary><div><label class="fld">Descrição<input type="text" id="av_nome" placeholder="Ex.: Bolo de pote café com leite"></label>' +
      '<div class="row2"><label class="fld">Quantidade<input type="number" inputmode="numeric" id="av_q" value="1" min="1"></label><label class="fld">Valor unitário (R$)<input type="text" inputmode="decimal" id="av_v" placeholder="15,00"></label></div>' +
      '<div class="btns"><button class="btn ghost" data-act="addAvulso">➕ Adicionar item avulso</button></div><p class="erro" id="av_erro"></p></div></details>';
    h += '</div><div class="panel"><h3>🧾 Dados do pedido</h3>';
    if (T.linhas.length) h += '<ul class="lines">' + T.linhas.map(function (l, i) { return '<li><div class="lt"><b>' + l.q + 'x ' + esc(l.curto) + '</b><span>' + money(l.unit) + (l.atacado ? ' · atacado' : '') + (l.avulso ? ' · avulso' : '') + '</span></div><div class="lr"><span class="subt">' + money(l.sub) + '</span>' + (l.avulso ? '<button class="chip" data-act="rmAvulso" data-v="' + cmd.avulsos.indexOf(cmd.avulsos.filter(function (a) { return a.nome === l.produto && a.q === l.q && a.v === l.unit; })[0]) + '">Remover</button>' : '') + '</div></li>'; }).join('') + '</ul>';
    else h += '<p class="info">Adicione os produtos ao lado.</p>';
    h += '<datalist id="dl_cli">' + S.clientes.map(function (c) { return '<option value="' + esc(c.nome) + '">' + esc(c.telefone) + '</option>'; }).join('') + '</datalist>' +
      '<label class="fld">Cliente<input type="text" id="c_nome" data-c="nome" list="dl_cli" autocomplete="off" value="' + esc(cmd.nome) + '"></label>' +
      '<label class="fld">Telefone<input type="tel" id="c_tel" data-c="tel" value="' + esc(cmd.tel) + '"></label>' +
      '<div class="row2"><label class="fld">Dia<input type="date" id="c_dia" data-c="dia" value="' + esc(cmd.dia) + '"></label><label class="fld">Horário<input type="text" id="c_hora" data-c="hora" placeholder="15h" value="' + esc(cmd.hora) + '"></label></div>' +
      '<div class="seg" style="margin-top:10px"><button class="opt" data-act="cmodo" data-v="retirada" aria-pressed="' + (cmd.modo === 'retirada') + '">📍 Retirada</button><button class="opt" data-act="cmodo" data-v="entrega" aria-pressed="' + (cmd.modo === 'entrega') + '">🛵 Entrega</button></div>' +
      (cmd.modo === 'entrega' ? '<label class="fld">Endereço<input type="text" id="c_end" data-c="end" value="' + esc(cmd.end) + '"></label><label class="fld">Taxa de entrega (R$)<input type="text" inputmode="decimal" id="c_taxa" data-c="taxaEnt" value="' + esc(cmd.taxaEnt) + '"></label>' : '') +
      '<label class="fld">Forma de pagamento<select data-act="cpag">' + PAGS_CMD.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === cmd.pag ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="fld">Desconto ou ajuste manual (R$)<input type="text" inputmode="decimal" id="c_aj" data-c="ajuste" placeholder="0,00" value="' + esc(cmd.ajuste) + '"></label>' +
      '<label class="fld">Observação<textarea id="c_obs" data-c="obs" rows="2">' + esc(cmd.obs) + '</textarea></label>' +
      '<button class="sw" data-act="cpago" aria-pressed="' + cmd.pago + '"><span>Já recebi algum valor</span><i></i></button>' +
      (cmd.pago ? '<label class="fld">Quanto recebeu (R$) · vazio = ' + (T.sinal ? 'sinal de 50%' : 'valor total') + '<input type="text" inputmode="decimal" id="c_valrec" value="' + esc(cmd.valRec || '') + '"></label>' : '');
    var taxaEnt = Number(String(cmd.taxaEnt).replace(',', '.')) || 0;
    h += '<div class="sum"><div><span>Subtotal</span><span>' + money(T.sub) + '</span></div>' + (T.desconto ? '<div class="disc"><span>Desconto</span><span>−' + money(T.desconto) + '</span></div>' : '') +
      (T.taxa ? '<div><span>Taxa cartão (lembrancinhas)</span><span>+' + money(T.taxa) + '</span></div>' : '') +
      (taxaEnt ? '<div><span>Entrega</span><span>+' + money(taxaEnt) + '</span></div>' : '') + '<div class="big"><span>Total</span><span>' + money(T.total + taxaEnt) + '</span></div>' +
      (T.sinal ? '<div class="sinal"><span>Sinal</span><span>' + money(C.r2((T.total + taxaEnt) / 2)) + '</span></div>' : '') + '</div>' +
      '<p class="erro" id="c_erro"></p><button class="btn full" data-act="csalvar">Salvar comanda</button></div></div>';
    return h;
  }
  function salvarComanda() {
    var T = calcCmd(), e = document.getElementById('c_erro');
    if (!T.linhas.length) { e.textContent = 'Adicione pelo menos um produto.'; return; }
    if (!cmd.nome.trim()) { e.textContent = 'Informe o nome da cliente.'; return; }
    if (!cmd.dia) { e.textContent = 'Escolha o dia.'; return; }
    var pagNome = PAGS_CMD.filter(function (p) { return p[0] === cmd.pag; })[0][1];
    var taxaEnt = Number(String(cmd.taxaEnt).replace(',', '.')) || 0;
    var ped = {
      nome: cmd.nome.trim(), telefone: cmd.tel.trim(), dia: cmd.dia, hora: cmd.hora.trim(), pagamento: pagNome,
      sub: T.sub, desc: T.desconto, total: C.r2(T.total + taxaEnt), sinal: T.sinal ? C.r2((T.total + taxaEnt) / 2) : 0, restante: T.sinal ? C.r2(T.total + taxaEnt - C.r2((T.total + taxaEnt) / 2)) : 0, entrega: cmd.modo === 'entrega', endereco: cmd.end.trim(), taxaEntrega: taxaEnt,
      obs: [cmd.obs.trim(), T.taxa ? 'Inclui ' + money(T.taxa) + ' de taxa do cartão nas lembrancinhas' : ''].filter(Boolean).join(' · '), pago: cmd.pago, valorRecebido: num(cmd.valRec), forma1: cmd.pag === 'cartao' ? 'Cartão' : cmd.pag === 'dinheiro' ? 'Dinheiro' : 'Pix',
      itens: T.linhas.map(function (l) { return { produto: l.produto, opcao: l.opcao, qtd: l.q }; })
    };
    var b = document.querySelector('[data-act="csalvar"]'); b.disabled = true; b.textContent = 'Salvando…';
    api('comanda', { pedido: ped }).then(function (j) {
      toast('Comanda ' + j.codigo + ' salva ✓'); cmd = novaComanda();
      return carregar().then(function () { S.tab = 'pedidos'; S.sel = j.codigo; render(); });
    }).catch(function (err) { b.disabled = false; b.textContent = 'Salvar comanda'; e.textContent = 'Não consegui salvar: ' + err.message; });
  }

  /* ================= FAQ ================= */
  function faqLista() { if (!S.faqEd) S.faqEd = (S.faq && S.faq.length ? S.faq : C.FAQ_PADRAO).map(function (f) { return f.slice(); }); return S.faqEd; }
  function viewFaq() {
    var L = faqLista();
    var h = '<div class="panel"><h3>❓ Dúvidas frequentes do site</h3><p class="info">Edite as perguntas e respostas que as clientes veem no site. Para deixar algo em <b>negrito</b>, escreva entre dois asteriscos: <code>**assim**</code>. Depois toque em <b>Salvar</b>.' + (S.faq ? '' : ' (Ainda estão as perguntas padrão; ao salvar, elas passam a ser suas.)') + '</p></div>';
    h += L.map(function (f, i) {
      return '<div class="panel"><label class="fld">Pergunta ' + (i + 1) + '<input type="text" data-fq="' + i + '" value="' + esc(f[0]) + '"></label>' +
        '<label class="fld">Resposta<textarea rows="3" data-fa="' + i + '">' + esc(f[1]) + '</textarea></label>' +
        '<div class="btns"><button class="chip" data-act="faqUp" data-v="' + i + '"' + (i ? '' : ' disabled') + '>↑ Subir</button><button class="chip" data-act="faqDown" data-v="' + i + '"' + (i < L.length - 1 ? '' : ' disabled') + '>↓ Descer</button><button class="chip" data-act="faqDel" data-v="' + i + '" style="color:#B0303F">🗑 Apagar</button></div></div>';
    }).join('');
    return h + '<div class="btns" style="position:sticky;bottom:10px;background:#F6EDE3;padding:8px 0"><button class="btn ghost" data-act="faqAdd">➕ Nova pergunta</button><button class="btn" data-act="faqSalvar">💾 Salvar</button><button class="chip" data-act="faqPadrao">Voltar às perguntas padrão</button></div>';
  }

  /* ================= CLIENTES ================= */
  function chaveTel(t) { var d = String(t || '').replace(/\D/g, ''); if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2); return d; }
  function chaveCli(c) { return chaveTel(c.telefone) || String(c.nome).trim().toLowerCase(); }
  function acharCli(k) { for (var i = 0; i < S.clientes.length; i++) if (chaveCli(S.clientes[i]) === k) return S.clientes[i]; return null; }
  function pedidosDe(c) { var k = chaveCli(c); return S.pedidos.filter(function (p) { return (chaveTel(p.telefone) || p.cliente.trim().toLowerCase()) === k; }).sort(function (a, b) { return (b.dia || '').localeCompare(a.dia || ''); }); }
  function viewClientes() {
    var q = S.cliBusca.trim().toLowerCase();
    var lista = S.clientes.filter(function (c) { return !q || (c.nome + ' ' + c.telefone).toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return (b.ultimo || '').localeCompare(a.ultimo || ''); });
    var h = '<div class="bar"><input type="search" id="cli_busca" placeholder="Buscar cliente por nome ou telefone" value="' + esc(S.cliBusca) + '"><span class="info">' + S.clientes.length + ' clientes cadastradas</span></div><div class="grid2"><div>';
    h += '<table class="tbl"><tr><th>Cliente</th><th class="n">Pedidos</th><th class="n">Total</th><th>Último</th></tr>' + (lista.length ? lista.map(function (c) {
      return '<tr style="cursor:pointer" data-act="cli" data-v="' + esc(chaveCli(c)) + '"><td><b>' + esc(c.nome) + '</b><br><span class="info" style="margin:0">' + esc(c.telefone) + '</span></td><td class="n">' + c.pedidos + '</td><td class="n">' + money(c.total) + '</td><td>' + esc(c.ultimo ? C.br(c.ultimo) : '') + '</td></tr>';
    }).join('') : '<tr><td colspan="4">Nenhuma cliente encontrada.</td></tr>') + '</table></div><div>';
    var c = S.cliSel && acharCli(S.cliSel);
    if (c) {
      var ps = pedidosDe(c), w = foneWa(c.telefone);
      h += '<div class="panel"><div class="bar" style="justify-content:space-between;margin:0"><h3 style="margin:0">' + esc(c.nome) + '</h3><button class="chip" data-act="cliFechar">Fechar</button></div>' +
        '<dl class="dl"><dt>Telefone</dt><dd>' + esc(c.telefone || '—') + '</dd>' + (c.endereco ? '<dt>Endereço</dt><dd>' + esc(c.endereco) + '</dd>' : '') +
        '<dt>Pedidos</dt><dd>' + c.pedidos + '</dd><dt>Total gasto</dt><dd>' + money(c.total) + '</dd><dt>Cliente desde</dt><dd>' + esc(c.primeiro ? C.br(c.primeiro) : '—') + '</dd></dl>' +
        '<label class="fld">Anotações sobre a cliente<textarea id="cli_obs" rows="2" placeholder="Ex.: prefere laço vermelho, alérgica a nozes">' + esc(c.obs) + '</textarea></label>' +
        '<div class="btns"><button class="btn ghost" data-act="cliObs">Salvar anotação</button>' + (w ? '<a class="btn wa" href="https://wa.me/' + w + '" target="_blank" rel="noopener">💬 WhatsApp</a>' : '') + '<button class="btn" data-act="cliCmd">➕ Nova comanda</button></div>' +
        '<h4>Histórico</h4>' + (ps.length ? ps.map(function (p) { return '<button class="oc st-' + stKey(p.status) + '" data-act="cliPed" data-v="' + esc(p.codigo) + '"><div class="l1"><span>' + esc(p.codigo) + ' · ' + esc(dataLonga(p.dia)) + '</span><span>' + money(p.total) + '</span></div><div class="l2">' + esc(p.status) + '</div><div class="its">' + esc(p.itens.map(function (i) { return i.qtd + 'x ' + i.produto + (i.opcao ? ' · ' + i.opcao : ''); }).join('\n') || p.itensTxt) + '</div></button>'; }).join('') : '<p class="info">Sem pedidos.</p>') + '</div>';
    } else h += '<div class="panel"><p class="info">Toque em uma cliente para ver o histórico de pedidos, anotações e criar uma comanda para ela.</p></div>';
    return h + '</div></div>';
  }

  /* ================= DISPONIBILIDADE ================= */
  function sw(chave, titulo, main) { var on = C.disp[chave] !== false; return '<button class="sw' + (main ? ' main' : '') + '" data-act="disp" data-v="' + esc(chave) + '" aria-pressed="' + on + '"><span>' + esc(titulo) + '</span><i></i></button>'; }
  function viewDisp() {
    var h = '<p class="info" style="margin-bottom:12px">Desligue o que acabou: no site aparece como <b>Esgotado</b> na hora. Desligar o produto inteiro desliga todas as opções.</p>';
    C.CATEGORIAS.forEach(function (c) {
      h += '<h3 style="font:400 22px var(--fd);color:var(--accent);margin:18px 0 8px">' + c.icone + ' ' + esc(c.nome) + '</h3><div class="dispg">';
      C.PRODUTOS.filter(function (p) { return p.cat === c.id; }).forEach(function (p) {
        h += '<div class="panel" style="margin:0">' + sw(p.id, p.nome, true);
        if (p.tipo === 'linha') { p.tamanhos.forEach(function (t) { h += sw(p.id + ':tam-' + t[0], 'Tamanho ' + t[1]); }); p.sabores.forEach(function (s) { h += sw(p.id + ':' + s[0], s[1]); }); }
        else if (p.opcoes && p.opcoes.length > 1) p.opcoes.forEach(function (o) { h += sw(p.id + ':' + o[0], o[1]); });
        h += '</div>';
      });
      h += '</div>';
    });
    return h;
  }

  /* ================= FATURAMENTO ================= */
  function viewFat() {
    var ps = ativos(), tot = 0, recebido = 0, maq = 0, ent = 0, formas = { Pix: 0, 'Cartão': 0, Dinheiro: 0 }, dias = {}, prods = {};
    ps.forEach(function (p) {
      tot += p.total; maq += p.taxaMaq; ent += p.taxaEntrega; recebido += p.jaPago || 0;
      (p.pagamentos || []).forEach(function (x) { formas[x.forma] = (formas[x.forma] || 0) + x.valor; });
      var d = dias[p.dia || '—'] = dias[p.dia || '—'] || [0, 0]; d[0]++; d[1] += p.total;
      p.itens.forEach(function (i) { var k = i.produto.replace(/^Lembrancinha /, '🎀 '); prods[k] = (prods[k] || 0) + i.qtd; });
    });
    var devem = ps.filter(function (p) { return faltaDe(p) > 0.009; }).sort(function (a, b) { return (a.dia || '9').localeCompare(b.dia || '9'); });
    var aRec = devem.reduce(function (a, p) { return a + faltaDe(p); }, 0), liquido = tot - maq - ent;
    var h = '<div class="cards4"><div class="kpi"><small>Total vendido</small><b>' + money(tot) + '</b></div><div class="kpi"><small>Pedidos</small><b>' + ps.length + '</b></div>' +
      '<button class="kpi clic" data-act="fatVer" data-v="rec" aria-pressed="' + (S.fatVer === 'rec') + '"><small>Já recebido ›</small><b>' + money(recebido) + '</b></button>' +
      '<button class="kpi clic" data-act="fatVer" data-v="deve" aria-pressed="' + (S.fatVer === 'deve') + '"><small>A receber · ' + devem.length + ' pedidos ›</small><b>' + money(aRec) + '</b></button>' +
      '<div class="kpi"><small>Ticket médio</small><b>' + money(ps.length ? tot / ps.length : 0) + '</b></div><div class="kpi"><small>Líquido (− maquininha e entregas)</small><b>' + money(liquido) + '</b></div></div>';
    if (S.fatVer === 'deve') {
      h += '<div class="panel"><h3>Quem ainda falta pagar</h3><p class="info">Toque no pedido para registrar o que recebeu. Pedidos já retirados aparecem primeiro em vermelho.</p><table class="tbl"><tr><th>Cliente</th><th>Dia</th><th>Status</th><th class="n">Total</th><th class="n">Recebido</th><th class="n">Falta</th></tr>' +
        devem.slice().sort(function (a, b) { return (b.status === 'Retirado') - (a.status === 'Retirado') || (a.dia || '9').localeCompare(b.dia || '9'); }).map(function (p) {
          return '<tr class="lk' + (p.status === 'Retirado' ? ' ret' : '') + '" data-act="abrir" data-v="' + esc(p.codigo) + '"><td><b>' + esc(p.cliente) + '</b><br><small>' + esc(p.codigo) + '</small></td><td>' + esc(p.dia ? dataLonga(p.dia) : '—') + '</td><td>' + esc(p.status) + '</td><td class="n">' + money(p.total) + '</td><td class="n">' + money(p.jaPago || 0) + '</td><td class="n"><b>' + money(faltaDe(p)) + '</b></td></tr>';
        }).join('') + '</table></div>';
    }
    if (S.fatVer === 'rec') {
      h += '<div class="panel"><h3>Recebido por forma de pagamento</h3><table class="tbl">' + Object.keys(formas).filter(function (k) { return formas[k]; }).map(function (k) { return '<tr><td>' + k + '</td><td class="n">' + money(formas[k]) + '</td></tr>'; }).join('') +
        '<tr><td><b>Total recebido</b></td><td class="n"><b>' + money(recebido) + '</b></td></tr></table></div>';
    }
    h += '<div class="grid2"><div><table class="tbl"><tr><th>Recebido por forma</th><th class="n">Valor</th></tr>' +
      Object.keys(formas).filter(function (k) { return formas[k]; }).map(function (k) { return '<tr><td>' + k + '</td><td class="n">' + money(formas[k]) + '</td></tr>'; }).join('') +
      '<tr><td>Taxa da maquininha</td><td class="n">−' + money(maq) + '</td></tr><tr><td>Taxas de entrega (motoboy)</td><td class="n">−' + money(ent) + '</td></tr></table>';
    h += '<table class="tbl"><tr><th>Produto</th><th class="n">Qtd vendida</th></tr>' + Object.keys(prods).sort(function (a, b) { return prods[b] - prods[a]; }).map(function (k) { return '<tr><td>' + esc(k) + '</td><td class="n">' + prods[k] + '</td></tr>'; }).join('') + '</table></div>';
    h += '<div><table class="tbl"><tr><th>Dia de retirada</th><th class="n">Pedidos</th><th class="n">Vendido</th></tr>' + Object.keys(dias).sort().map(function (k) { return '<tr><td>' + esc(k === '—' ? 'Sem data' : dataLonga(k)) + '</td><td class="n">' + dias[k][0] + '</td><td class="n">' + money(dias[k][1]) + '</td></tr>'; }).join('') + '</table>' +
      '<p class="info">Pedidos cancelados não entram. A aba <b>Faturamento</b> da planilha continua valendo como controle oficial.</p></div></div>';
    return h;
  }

  /* ================= AÇÕES ================= */
  function acao(nome, dados, msg) {
    var p = acharP(dados.codigo);
    return api(nome, dados).then(function () { toast(msg); return carregar(); }).catch(function (e) { toast('Não deu certo: ' + e.message); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-act]') : null; if (!t) return;
    var a = t.getAttribute('data-act'), v = t.getAttribute('data-v');
    if (a === 'fecharFundo') { if (e.target === t) { S.sel = null; render(); } return; }
    if (a === 'tab') { S.tab = v; S.sel = null; render(); window.scrollTo(0, 0); }
    else if (a === 'reload') carregar();
    else if (a === 'sair') { guardar('cd_senha', null); S.senha = ''; telaLogin(); }
    else if (a === 'filtro') { S.filtro = v; render(); }
    else if (a === 'finalizados') { S.finalizados = !S.finalizados; render(); }
    else if (a === 'abrir') { S.sel = v; S.pgEsc = null; S.cobrar = null; render(); }
    else if (a === 'fechar') { S.sel = null; render(); }
    else if (a === 'pgEsc') { S.pgEsc = { c: S.sel, v: v }; render(); var iv = document.getElementById('pg_valor'); if (iv) iv.focus(); }
    else if (a === 'receber') {
      var pr = acharP(S.sel), fr = faltaDe(pr), nd = !(pr.jaPago > 0), ev = S.pgEsc && S.pgEsc.c === S.sel ? S.pgEsc.v : (nd && pr.sinal > 0 ? 'sinal' : 'tudo'), val;
      if (ev === 'sinal') val = valSinal(pr); else if (ev === 'tudo') val = fr;
      else { val = num((document.getElementById('pg_valor') || {}).value); if (!(val > 0)) { toast('Digite o valor que você recebeu.'); return; } if (val > fr + 0.009) { toast('Esse valor é maior do que falta (' + money(fr) + ').'); return; } }
      receber(S.sel, Math.min(val, fr), t.getAttribute('data-f'));
    }
    else if (a === 'desfazerPag') {
      if (!t.dataset.ok) { t.dataset.ok = '1'; t.textContent = 'Toque de novo para desfazer'; return; }
      var pd = acharP(S.sel), ult = (pd.pagamentos || []).pop();
      if (ult) { pd.jaPago = C.r2((pd.jaPago || 0) - ult.valor); pd.falta = faltaDe(pd); pd.pago = pd.jaPago > 0; if (STATUS_PAG.indexOf(pd.status) >= 0) pd.status = pd.jaPago <= 0 ? STATUS[0] : pd.falta <= 0.009 ? 'Pago' : 'Sinal pago'; }
      toast('Recebimento desfeito'); enviar('desfazerPag', { codigo: S.sel }).catch(function () { });
    }
    else if (a === 'cobrar') { var pc = acharP(S.sel); receber(S.sel, faltaDe(pc), t.getAttribute('data-f'), S.cobrar.st); }
    else if (a === 'semReceber') { var ps = acharP(S.sel), sst = S.cobrar.st; S.cobrar = null; ps.status = sst; toast('Status: ' + sst + ' (ainda falta receber)'); enviar('status', { codigo: S.sel, status: sst }).catch(function () { }); }
    else if (a === 'cobrarVoltar') { S.cobrar = null; render(); }
    else if (a === 'fatVer') { S.fatVer = S.fatVer === v ? null : v; render(); }
    else if (a === 'editar') { abrirEdicao(acharP(S.sel)); render(); }
    else if (a === 'edCancelar') { S.ed = null; render(); }
    else if (a === 'edModo') { S.ed.modo = v; recalcEd(); render(); }
    else if (a === 'edRm') { S.ed.itens.splice(Number(v), 1); recalcEd(); render(); }
    else if (a === 'edAddCat') {
      var sel = document.getElementById('ed_cat').value, q = Math.max(1, Math.floor(num(document.getElementById('ed_catq').value) || 1));
      if (!sel) { toast('Escolha um produto.'); return; }
      var it = CAT_ITENS[Number(sel)]; S.ed.itens.push({ produto: it.produto, opcao: it.opcao, qtd: q, unit: null }); recalcEd(); render();
    }
    else if (a === 'edAddAv') {
      var nm = document.getElementById('ed_avn').value.trim(), q2 = Math.max(1, Math.floor(num(document.getElementById('ed_avq').value) || 1)), vv = num(document.getElementById('ed_avv').value);
      if (!nm || !(vv > 0)) { toast('Preencha a descrição e o valor do item avulso.'); return; }
      S.ed.itens.push({ produto: nm, opcao: '', qtd: q2, unit: C.r2(vv) }); recalcEd(); render();
    }
    else if (a === 'edSinal50') { S.ed.sinal = C.r2(S.ed.total / 2); render(); }
    else if (a === 'edSalvar') salvarEdicao(t);
    else if (a === 'quitar') { var pq = acharP(S.sel); pq.jaPago = pq.total; pq.status = 'Pago'; render(); acao('quitar', { codigo: S.sel, forma2: t.getAttribute('data-f') || '' }, 'Restante recebido ✓ Pedido quitado'); }
    else if (a === 'cli') { S.cliSel = v; render(); }
    else if (a === 'cliFechar') { S.cliSel = null; render(); }
    else if (a === 'cliObs') { var c = acharCli(S.cliSel), ob = document.getElementById('cli_obs').value; c.obs = ob; api('cliente', { telefone: c.telefone, nome: c.nome, obs: ob }).then(function () { toast('Anotação salva ✓'); }).catch(function () { toast('Não consegui salvar.'); }); }
    else if (a === 'cliCmd') { var c2 = acharCli(S.cliSel); cmd.nome = c2.nome; cmd.tel = c2.telefone; if (c2.endereco) cmd.end = c2.endereco; S.tab = 'comanda'; S.cliSel = null; render(); window.scrollTo(0, 0); }
    else if (a === 'cliPed') { S.tab = 'pedidos'; S.sel = v; render(); }
    else if (a === 'st') {
      if (v === 'Cancelado' && !t.dataset.ok) { t.dataset.ok = '1'; t.textContent = 'Toque de novo para cancelar'; return; }
      var p2 = acharP(S.sel);
      if ((v === 'Retirado' || v === 'Pago') && faltaDe(p2) > 0.009) { S.cobrar = { c: S.sel, st: v }; render(); return; }
      p2.status = v; toast('Status: ' + v); enviar('status', { codigo: S.sel, status: v }).catch(function () { });
    }
    else if (a === 'imprimir') imprimir(comandaHtml(acharP(S.sel)));
    else if (a === 'imprimirDia') imprimir(ativos().filter(function (p) { return p.dia === S.dia; }).sort(function (x, y) { return x.hora.localeCompare(y.hora); }).map(comandaHtml).join(''));
    else if (a === 'mes') { var ym = S.mes.split('-'), d = new Date(+ym[0], +ym[1] - 1 + Number(v), 1); S.mes = C.iso(d).slice(0, 7); render(); }
    else if (a === 'dia') { S.dia = v; if (v.slice(0, 7) !== S.mes) S.mes = v.slice(0, 7); render(); }
    else if (a === 'disp') {
      var on = C.disp[v] !== false, m = {}; m[v] = !on;
      if (on) C.disp[v] = false; else delete C.disp[v];
      render();
      api('disp', { mapa: m }).then(function (j) { C.disp = j.disp || {}; toast(on ? 'Marcado como esgotado' : 'Disponível de novo ✓'); render(); }).catch(function () { toast('Não consegui salvar. Tente de novo.'); carregar(); });
    }
    else if (a === 'cinc' || a === 'cdec') { var k = t.getAttribute('data-key'), q = (cmd.cart[k] || 0) + (a === 'cinc' ? 1 : -1); if (q > 0) cmd.cart[k] = q; else delete cmd.cart[k]; render(); }
    else if (a === 'cmodo') { cmd.modo = v; render(); }
    else if (a === 'cpago') { cmd.pago = !cmd.pago; render(); }
    else if (a === 'csalvar') salvarComanda();
    else if (a === 'addAvulso') {
      var nm = document.getElementById('av_nome').value.trim(), qq = Math.max(1, Math.floor(Number(document.getElementById('av_q').value) || 1)), vv = Number(String(document.getElementById('av_v').value).replace(/\./g, '').replace(',', '.')) || 0;
      if (!nm || !vv) { document.getElementById('av_erro').textContent = 'Preencha a descrição e o valor.'; return; }
      cmd.avulsos.push({ nome: nm, q: qq, v: C.r2(vv) }); render();
    }
    else if (a === 'rmAvulso') { cmd.avulsos.splice(Number(v), 1); render(); }
    else if (a === 'faqAdd') { faqLista().push(['', '']); render(); var qs = document.querySelectorAll('[data-fq]'); if (qs.length) qs[qs.length - 1].focus(); }
    else if (a === 'faqDel') { if (!t.dataset.ok) { t.dataset.ok = '1'; t.textContent = 'Toque de novo para apagar'; return; } faqLista().splice(Number(v), 1); render(); }
    else if (a === 'faqUp' || a === 'faqDown') { var L = faqLista(), i2 = Number(v), j2 = i2 + (a === 'faqUp' ? -1 : 1); if (j2 >= 0 && j2 < L.length) { var tmp = L[i2]; L[i2] = L[j2]; L[j2] = tmp; render(); } }
    else if (a === 'faqPadrao') { S.faqEd = C.FAQ_PADRAO.map(function (f) { return f.slice(); }); render(); }
    else if (a === 'faqSalvar') {
      var lista = faqLista().filter(function (f) { return String(f[0]).trim(); });
      t.disabled = true; t.textContent = 'Salvando…';
      api('faq', { faq: lista }).then(function (j) { S.faq = j.faq; S.faqEd = null; toast('Dúvidas frequentes salvas ✓ Já aparecem no site'); render(); }).catch(function (e) { t.disabled = false; t.textContent = 'Salvar'; toast('Não consegui salvar: ' + e.message); });
    }
  });
  document.addEventListener('change', function (e) {
    var t = e.target, a = t.getAttribute('data-act');
    if (a === 'stsel') { var p = acharP(S.sel); if ((t.value === 'Retirado' || t.value === 'Pago') && faltaDe(p) > 0.009) { S.cobrar = { c: S.sel, st: t.value }; render(); return; } p.status = t.value; toast('Status: ' + t.value); enviar('status', { codigo: S.sel, status: t.value }).catch(function () { }); }
    else if (a === 'cpag') { cmd.pag = t.value; render(); }
    else if (a === 'papel') { S.papel = t.value; guardar('cd_papel', t.value); toast('Papel: ' + t.options[t.selectedIndex].text); }
    else if (a === 'ccombo') { cmd.selCombo[t.getAttribute('data-pid')][+t.getAttribute('data-j')] = t.value; render(); }
    else if (S.ed && t.hasAttribute('data-edq')) { S.ed.itens[+t.getAttribute('data-edq')].qtd = Math.max(1, Math.floor(Number(t.value) || 1)); recalcEd(); render(); }
    else if (S.ed && t.hasAttribute('data-e') && t.getAttribute('data-num')) { render(); }
    else if (t.hasAttribute('data-cqty')) { var k = t.getAttribute('data-cqty'), q = Math.max(0, Math.floor(Number(t.value) || 0)); if (q) cmd.cart[k] = q; else delete cmd.cart[k]; render(); }
    else if (t.getAttribute('data-c') === 'dia') { cmd.dia = t.value; }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'busca') { S.busca = t.value; render(); return; }
    var c = t.getAttribute('data-c');
    if (t.id === 'cli_busca') { S.cliBusca = t.value; render(); return; }
    if (t.id === 'c_valrec') { cmd.valRec = t.value; return; }
    if (S.ed && t.hasAttribute('data-e')) { var k = t.getAttribute('data-e'); S.ed[k] = t.value; if (k === 'taxaEntrega' || k === 'desc') { recalcEd(); var tt = document.getElementById('ed_total'); if (tt && document.activeElement !== tt) tt.value = fmt(S.ed.total); } return; }
    if (t.hasAttribute('data-fq')) { faqLista()[+t.getAttribute('data-fq')][0] = t.value; return; }
    if (t.hasAttribute('data-fa')) { faqLista()[+t.getAttribute('data-fa')][1] = t.value; return; }
    if (c && c !== 'dia') {
      cmd[c] = t.value;
      if (c === 'nome') { var cl = S.clientes.filter(function (x) { return x.nome === t.value; })[0]; if (cl) { cmd.tel = cl.telefone; if (cl.endereco && !cmd.end) cmd.end = cl.endereco; render(); return; } }
      if (c === 'ajuste' || c === 'taxaEnt') render();
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.ed) { S.ed = null; render(); return; } if (e.key === 'Escape' && S.sel) { S.sel = null; render(); } });

  var naoVistos = 0, audioCtx = null;
  function bip() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.18].forEach(function (t) { var o = audioCtx.createOscillator(), g2 = audioCtx.createGain(); o.frequency.value = 880; g2.gain.value = 0.15; o.connect(g2); g2.connect(audioCtx.destination); o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + 0.12); });
    } catch (e) { }
  }
  function avisarNovos(novos) {
    naoVistos += novos.length;
    document.title = '(' + naoVistos + ') Novo pedido! · Gestor';
    toast('🔔 Novo pedido de ' + (novos[0].cliente || 'cliente') + (novos.length > 1 ? ' e mais ' + (novos.length - 1) : '') + '!');
    bip();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { naoVistos = 0; document.title = 'Gestor de pedidos · Le Cantinho Doce'; if (S.senha) verificar(); } });
  document.addEventListener('pointerdown', function () { try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }, { once: true });
  var verificando = false;
  function verificar() {
    if (!S.senha || verificando || S.carregando) return;
    verificando = true;
    api('versao').then(function (j) {
      verificando = false;
      if (j.v && j.v !== S.v) { S.v = j.v; if (S.ed || S.tab === 'comanda' || S.tab === 'faq' || document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) carregarSilencioso(); else carregar(); }
    }).catch(function () { verificando = false; });
  }
  function carregarSilencioso() {
    api('listar').then(function (j) {
      var antes = {}; S.pedidos.forEach(function (p) { antes[p.codigo] = 1; });
      var novos = (j.pedidos || []).filter(function (p) { return !antes[p.codigo] && !/^CMD/.test(p.codigo); });
      S.pedidos = j.pedidos || []; S.clientes = j.clientes || []; S.v = j.v || S.v; C.disp = j.disp || {}; S.atualizado = new Date();
      if (novos.length) avisarNovos(novos);
    }).catch(function () { });
  }
  setInterval(function () { if (!document.hidden) verificar(); }, 8000);
  setInterval(function () { if (S.senha && !S.sel && S.tab === 'pedidos' && !document.hidden) carregar(); }, 120000);
  S.papel = ler('cd_papel') || '80';

  S.senha = ler('cd_senha') || '';
  if (S.senha) carregar(true); else telaLogin();
})();
