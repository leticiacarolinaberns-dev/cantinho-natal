/* ==========================================================
   CATÁLOGO E REGRAS — Le Cantinho Doce · Natal 2026
   Preços = valor do catálogo (cartão sem taxa nos itens de Natal).
   ========================================================== */
(function () {
  var C = {};

  C.CATEGORIAS = [
    { id: 'cho', nome: 'Chocotones recheados', icone: '🎄', sub: 'Escolha a linha, o tamanho e o sabor. Os chocotones não são artesanais; os recheios são artesanais, com ingredientes de marcas originais.' },
    { id: 'pre', nome: 'Presentes', icone: '🎁', sub: 'Duos na casinha do Papai Noel e a escultura da Sagrada Família.' },
    { id: 'sob', nome: 'Sobremesas', icone: '🍮', sub: 'Para o Natal e também para o Ano Novo (retirada em 31/12, das 11h às 13h). P serve de 5 a 6 pessoas; G, de 10 a 12.' },
    { id: 'lem', nome: 'Lembrancinhas', icone: '🎀', sub: 'Preço de atacado a partir de 15 unidades do mesmo produto (pode misturar sabores). Encomendas até 19/12.' }
  ];

  /*  tipo:
      'linha'  → tamanhos + sabores (chocotones)
      'duo'    → escolhe 2 sabores de outras linhas
      'simples'→ uma ou mais opções de tamanho/embalagem com preço fixo
      'lembr'  → opções (sabor/embalagem) com preço 1 un. e preço +15 un.
      'tag'    → tag personalizada (preço por faixa)                       */
  C.PRODUTOS = [
    { id: 'trad', cat: 'cho', tipo: 'linha', nome: 'Linha Tradicional', planilha: 'Chocotone Tradicional', foto: 'trad.jpg',
      tamanhos: [['220', '220 g', 30.99], ['1200', '1,2 kg', 90.99]],
      sabores: [
        ['brig', 'Brigadeiro 50% cacau', 'Recheado com brigadeiro de cacau 50%. Finalizado com cobertura de brigadeiro, granulé e docinhos enrolados.'],
        ['ninho', 'Leite Ninho', 'Recheado com brigadeiro de leite Ninho. Finalizado com cobertura de brigadeiro de Ninho e docinhos enrolados, decorados e temáticos.']
      ] },
    { id: 'esp', cat: 'cho', tipo: 'linha', nome: 'Linha Especial', planilha: 'Chocotone Especial', foto: 'esp.jpg',
      tamanhos: [['220', '220 g', 34.99], ['1200', '1,2 kg', 105.99]],
      sabores: [
        ['doisamores', 'Dois Amores', 'Recheado metade com brigadeiro de cacau 50% e metade com brigadeiro de Ninho. Finalizado com cobertura dos dois brigadeiros e docinhos enrolados e temáticos.'],
        ['nutella', 'Ninho com Nutella', 'Recheado com brigadeiro de leite Ninho e Nutella. Finalizado com cobertura de brigadeiro de Ninho, decorações de Nutella e docinhos enrolados.']
      ] },
    { id: 'prem', cat: 'cho', tipo: 'linha', nome: 'Linha Premium', planilha: 'Chocotone Premium', foto: 'prem.jpg',
      tamanhos: [['220', '220 g', 39.99], ['1200', '1,2 kg', 116.99]],
      sabores: [
        ['nozes', 'Nozes com Doce de Leite', 'Recheado com brigadeiro de nozes, nozes tostadas e doce de leite. Finalizado com cobertura de brigadeiro de nozes, rosetas de doce de leite e pedaços de nozes douradas.'],
        ['morango', 'Morango Cravejado', 'Recheado com mousse de leite Ninho, geleia de morango artesanal e brigadeiro de leite Ninho. Finalizado com crocantes de caramelo e cobertura de chocolate branco.'],
        ['kinder', 'Kinder Bueno', 'Recheado com brigadeiro de chocolate branco, recheio sabor Bueno e Kinder Bueno. Finalizado com cobertura de brigadeiro de chocolate branco, recheio de Bueno e Kinder Bueno.'],
        ['ferrero', 'Ferrero Rocher', 'Recheado com brigadeiro de cacau 50%, Nutella pura e amendoins triturados. Finalizado com cobertura de brigadeiro de cacau 50%, Nutella e Ferrero Rocher.']
      ] },

    { id: 'duot', cat: 'pre', tipo: 'duo', nome: 'Duo Tradicional', planilha: 'Duo Tradicional', foto: 'duot.jpg', preco: 56.99,
      desc: 'Embalagem de casinha do Papai Noel com 2 mini chocotones de 220 g: 1 sabor tradicional e 1 sabor especial.',
      slots: [['trad', 'Sabor tradicional'], ['esp', 'Sabor especial']] },
    { id: 'duop', cat: 'pre', tipo: 'duo', nome: 'Duo Gourmet', planilha: 'Duo Premium', foto: 'duop.jpg', preco: 68.99,
      desc: 'Embalagem de casinha do Papai Noel com 2 mini chocotones de 220 g: 1 sabor premium e 1 sabor especial.',
      slots: [['prem', 'Sabor premium'], ['esp', 'Sabor especial']] },
    { id: 'sagr', cat: 'pre', tipo: 'simples', nome: 'Sagrada Família', planilha: 'Sagrada Família', foto: 'sagr.jpg',
      desc: 'Escultura de chocolate blend no formato da Sagrada Família, recheada com chocotone e brigadeiro cremoso de cacau 50%. Vai em embalagem com visor transparente e uma linda mensagem sobre o verdadeiro significado do Natal.',
      opcoes: [['un', 'Unidade', 45.99]] },

    { id: 'buva', cat: 'sob', tipo: 'simples', nome: 'Bombom de Uva Verde', planilha: 'Bombom de Uva Verde', foto: 'buva.jpg', validade: 'Na geladeira por até 24h',
      desc: 'Camadas de mousse de leite Ninho, brownie bem chocolatudo, uvas verdes e ganache de chocolate meio amargo.',
      opcoes: [['p', 'P · 800 g', 76.99], ['g', 'G · 1,8 kg', 137.99]] },
    { id: 'bmor', cat: 'sob', tipo: 'simples', nome: 'Bombom de Morango', planilha: 'Bombom de Morango', foto: 'bmor.jpg', validade: 'Na geladeira por até 24h',
      desc: 'Camadas de mousse de leite Ninho, brownie bem chocolatudo, morangos frescos e ganache de chocolate meio amargo.',
      opcoes: [['p', 'P · 800 g', 78.99], ['g', 'G · 1,8 kg', 142.99]] },
    { id: 'bmar', cat: 'sob', tipo: 'simples', nome: 'Bolo de Maracujá', planilha: 'Bolo de Maracujá', foto: 'bmar.jpg', validade: 'Na geladeira por até 72h',
      desc: 'Camadas de bolo de cacau 50%, brigadeiro de maracujá feito com a fruta e brigadeiro de cacau 50%.',
      opcoes: [['p', 'P · 900 g', 75.99], ['g', 'G · 2 kg', 122.99]] },
    { id: 'thol', cat: 'sob', tipo: 'simples', nome: 'Torta Holandesa', planilha: 'Torta Holandesa', foto: 'thol.jpg', validade: 'Na geladeira por até 72h',
      desc: 'Camadas de farofa de biscoito Passatempo, creme branco típico da torta holandesa, ganache de chocolate meio amargo e bolachas Calipso.',
      opcoes: [['p', 'P · 580 g', 75.99], ['g', 'G · 1,5 kg', 122.99]] },
    { id: 'pave', cat: 'sob', tipo: 'simples', nome: 'Pavê Ninho e Morango', planilha: 'Pavê Ninho e Morango', foto: 'pave.jpg', validade: 'Na geladeira por até 24h',
      desc: 'Camadas de mousse de leite Ninho, bolacha champanhe, morangos frescos e brigadeiro de leite Ninho.',
      opcoes: [['p', 'P · 700 g', 77.99], ['g', 'G · 1,6 kg', 133.99]] },
    { id: 'bano', cat: 'sob', tipo: 'simples', nome: 'Torta Banoffee', planilha: 'Torta Banoffee', foto: 'bano.jpg', validade: 'Na geladeira por até 24h',
      desc: 'Camadas de farofa de biscoito Passatempo, doce de leite, bananas frescas, chantilly e canela polvilhada.',
      opcoes: [['p', 'P · 650 g', 54.99], ['g', 'G · 1,6 kg', 106.99]] },
    { id: 'pudi', cat: 'sob', tipo: 'simples', nome: 'Pudim de Leite Condensado', planilha: 'Pudim de Leite Condensado', foto: 'pudi.jpg', validade: 'Na geladeira por até 72h',
      desc: 'Pudim gourmet de leite condensado, lisinho e cremoso, que derrete na boca. Vai na forma em que foi assado: desenforme em casa passando as costas da faca de leve na borda, só em cima, e vire na travessa dando leves apertadas nas laterais.',
      opcoes: [['p', 'P · 600 g', 31.99], ['g', 'G · 1,1 kg', 59.99]] },

    { id: 'l_arvore', cat: 'lem', tipo: 'lembr', nome: 'Árvore de Natal', planilha: 'Lembrancinha Árvore de Natal', foto: 'l_arvore.jpg', validade: 'Validade 7 dias na geladeira',
      desc: 'Mini cone trufado de chocolate branco, temático, recheado com leite Ninho ou brigadeiro.',
      opcoes: [['ninho', 'Ninho', 8.00, 6.55], ['brig', 'Brigadeiro', 8.00, 6.55]] },
    { id: 'l_minichoc', cat: 'lem', tipo: 'lembr', nome: 'Mini Chocotone Recheado', planilha: 'Lembrancinha Mini Chocotone Recheado', foto: 'l_minichoc.jpg', validade: 'Validade 5 dias na geladeira',
      desc: 'Mini chocotone recheado com Ninho ou brigadeiro, finalizado com cobertura blend e arabescos para decorar.',
      opcoes: [['ninho', 'Ninho', 19.50, 15.00], ['brig', 'Brigadeiro', 19.50, 15.00]] },
    { id: 'l_trufa', cat: 'lem', tipo: 'lembr', nome: 'Mini Trufa', planilha: 'Lembrancinha Mini Trufa', foto: 'l_trufa.jpg', validade: 'Validade 7 dias na geladeira',
      desc: 'Mini trufa recheada de leite Ninho ou brigadeiro. Acompanha embalagem temática.',
      opcoes: [['ninho', 'Ninho', 8.00, 7.00], ['brig', 'Brigadeiro', 8.00, 7.00]] },
    { id: 'l_brignat', cat: 'lem', tipo: 'lembr', nome: 'Brigadeiro Natalino', planilha: 'Lembrancinha Brigadeiro Natalino', foto: 'l_brignat.jpg', validade: 'Validade 5 dias na geladeira',
      desc: 'Brigadeiro de cacau 50% com confeitos de miçangas verdes e vermelhas. Acompanha embalagem temática.',
      opcoes: [['un', '', 7.00, 6.00]] },
    { id: 'l_minibrownie', cat: 'lem', tipo: 'lembr', nome: 'Mini Brownie', planilha: 'Lembrancinha Mini Brownie', foto: 'l_minibrownie.jpg', validade: 'Validade 7 dias na geladeira',
      desc: 'Brownie de 4,5 x 4,5 cm recheado de Ninho ou brigadeiro, finalizado com fita de cetim.',
      opcoes: [['ninho', 'Ninho', 6.50, 5.60], ['brig', 'Brigadeiro', 6.50, 5.60]] },
    { id: 'l_brownierec', cat: 'lem', tipo: 'lembr', nome: 'Brownie Recheado', planilha: 'Lembrancinha Brownie Recheado', foto: 'l_brownierec.jpg', validade: 'Validade 5 dias na geladeira',
      desc: 'Brownie de 6 x 6 cm recheado de Ninho, doce de leite ou brigadeiro, em caixinha personalizada e temática.',
      opcoes: [['ninho', 'Ninho', 11.00, 9.20], ['ddl', 'Doce de leite', 11.00, 9.20], ['brig', 'Brigadeiro', 11.00, 9.20]] },
    { id: 'l_paomelpote', cat: 'lem', tipo: 'lembr', nome: 'Pão de Mel no Pote', planilha: 'Lembrancinha Pão de Mel no Pote', foto: 'l_paomelpote.jpg', validade: 'Validade 7 dias na geladeira',
      desc: 'Mini copo bolha com camadas de doce de leite e bolo de especiarias, finalizado com laço. Somente a partir de 15 unidades.',
      minimo: 15, opcoes: [['un', '', 5.40, 5.40]] },
    { id: 'l_chocpote', cat: 'lem', tipo: 'lembr', nome: 'Chocotone no Pote', planilha: 'Lembrancinha Chocotone no Pote', foto: 'l_chocpote.jpg', validade: 'Validade 5 dias na geladeira',
      desc: 'Pote acrílico quadrado com camadas de chocotone e recheio de Ninho ou brigadeiro, finalizado com laço de cetim.',
      opcoes: [['ninho', 'Ninho', 8.40, 7.00], ['brig', 'Brigadeiro', 8.40, 7.00]] },
    { id: 'l_paomel', cat: 'lem', tipo: 'lembr', nome: 'Pão de Mel', planilha: 'Lembrancinha Pão de Mel', foto: 'l_paomel_celofane.jpg', validade: 'Validade 7 dias na geladeira',
      desc: 'Casquinha de cobertura blend, doce de leite e pão de especiarias. Mesmo produto, embalagens diferentes (o preço de atacado conta por embalagem).',
      porOpcao: true,
      opcoes: [['celofane', 'Celofane', 9.70, 6.60, 'l_paomel_celofane.jpg', 'Embalagem de celofane com laço de cetim da sua preferência.'],
        ['caixa', 'Caixa temática', 11.00, 9.50, 'l_paomel_caixa.jpg', 'Caixa toda temática e personalizada, pão de mel decorado com miçangas de Natal.']] },
    { id: 'l_minipao', cat: 'lem', tipo: 'lembr', nome: 'Mini Pão de Mel', planilha: 'Lembrancinha Mini Pão de Mel', foto: 'l_minipao_esfera.jpg', validade: 'Validade 7 dias na geladeira',
      desc: 'Casquinha de cobertura blend, doce de leite e pão de especiarias. Mesmo produto, embalagens diferentes (o preço de atacado conta por embalagem).',
      porOpcao: true,
      opcoes: [['esfera', 'Meia esfera', 7.50, 6.00, 'l_minipao_esfera.jpg', 'Embalagem de meia esfera com laço de cetim da sua preferência.'],
        ['acetato', 'Caixa de acetato', 8.75, 7.20, 'l_minipao_acetato.jpg', 'Caixa de acetato com laço de cetim, pão de mel decorado com miçangas de Natal.'],
        ['celofane', 'Celofane', 6.00, 5.00, 'l_minipao_celofane.jpg', 'Embalagem de celofane com laço de cetim da sua preferência.']] },
    { id: 'l_sagr', cat: 'lem', tipo: 'lembr', nome: 'Sagrada Família (lembrancinha)', planilha: 'Lembrancinha Sagrada Família (lembrancinha)', foto: 'l_sagr_paomel.jpg',
      desc: 'Embalagem 7 x 7 cm com o tema da Sagrada Família. Mesma embalagem, produtos diferentes (o preço de atacado conta por produto).',
      porOpcao: true,
      opcoes: [['brownie', 'Brownie', 19.50, 16.00, 'l_sagr_brownie.jpg', '4 mini brownies redondos, recheados com leite Ninho e miçangas verdes e vermelhas.'],
        ['paomel', 'Pão de mel 65 g', 11.50, 9.60, 'l_sagr_paomel.jpg', 'Pão de mel de 65 g com cobertura blend, doce de leite e bolo de especiarias, finalizado com moeda de chocolate da Sagrada Família.']] },
    { id: 'tag', cat: 'lem', tipo: 'tag', nome: 'Tag personalizada', planilha: 'Tag personalizada', foto: '',
      desc: 'Cartãozinho personalizado de 4,5 x 4,5 cm para deixar a lembrancinha com a sua cara. Mínimo de 10 unidades. Até 19 unidades: R$ 0,60 cada; a partir de 20: R$ 0,25 cada. A arte pode ser enviada após a confirmação, ou eu monto uma tag simples com as suas informações.' }
  ];

  C.REGRAS = {
    descontoPix: 0.05, descontoAte: '2026-12-20',          // 5% no Pix à vista (valor integral), reservas até 20/12
    taxaCartao: 0.059,                                      // só nas lembrancinhas e tags
    natalAte: '2026-12-24', anoNovo: '2026-12-31',
    prazoHoras: 24,
    soCombinar: ['2026-12-23', '2026-12-24'], /* dias em que o horário é só combinado pelo WhatsApp, sem prazo de 24h */
    lembrPedidosAte: '2026-12-19', lembrDias: 5, lembrDiasTag: 7, tagMinimo: 10, atacado: 15
  };

  /* ---------------- utilidades ---------------- */
  C.byId = function (id) { for (var i = 0; i < C.PRODUTOS.length; i++) if (C.PRODUTOS[i].id === id) return C.PRODUTOS[i]; return null; };
  C.money = function (n) { return 'R$ ' + (Math.round(n * 100) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  C.r2 = function (n) { return Math.round(n * 100 + 1e-6) / 100; };
  C.pad = function (n) { return (n < 10 ? '0' : '') + n; };
  C.iso = function (d) { return d.getFullYear() + '-' + C.pad(d.getMonth() + 1) + '-' + C.pad(d.getDate()); };
  C.br = function (iso) { if (!iso) return ''; var p = iso.split('-'); return p[2] + '/' + p[1]; };
  C.DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  C.diaSemana = function (iso) { var p = iso.split('-'); return C.DIAS[new Date(+p[0], +p[1] - 1, +p[2]).getDay()]; };
  C.hm = function (m) { var h = Math.floor(m / 60), mi = m % 60; return h + 'h' + (mi ? C.pad(mi) : ''); };
  C.hojeISO = function () { return C.iso(new Date()); };

  /* Chave do item no carrinho: produto|opção|tamanho|duo */
  C.chave = function (pid, opc, tam, duo) { return [pid, opc || '', tam || '', duo || ''].join('|'); };
  C.ler = function (k) { var p = k.split('|'); return { pid: p[0], opc: p[1], tam: p[2], duo: p[3] }; };
  function achar(lista, id) { for (var i = 0; i < (lista || []).length; i++) if (lista[i][0] === id) return lista[i]; return null; }
  C.achar = achar;

  /* Nome do item como vai para a planilha (casa com a aba Estoque) */
  C.nomeItem = function (k) {
    var x = C.ler(k), p = C.byId(x.pid); if (!p) return null;
    if (p.tipo === 'linha') { var s = achar(p.sabores, x.opc), t = achar(p.tamanhos, x.tam); return { produto: p.planilha, opcao: (s ? s[1] : '') + ' · ' + (t ? t[1] : ''), curto: p.planilha + ' · ' + (s ? s[1] : '') + ' · ' + (t ? t[1] : '') }; }
    if (p.tipo === 'duo') {
      var nomes = x.duo.split('~').map(function (v, j) { var ref = C.byId(p.slots[j][0]); var s2 = ref && achar(ref.sabores, v); return s2 ? s2[1] : '?'; });
      return { produto: p.planilha, opcao: nomes.join(' + '), curto: p.nome + ' · ' + nomes.join(' + ') };
    }
    if (p.tipo === 'tag') return { produto: p.planilha, opcao: '', curto: p.nome };
    var o = achar(p.opcoes, x.opc);
    var lab = o ? o[1] : '';
    if (p.tipo === 'simples' && lab === 'Unidade') lab = '';
    return { produto: p.planilha, opcao: lab, curto: p.nome + (lab ? ' · ' + lab : '') };
  };

  /* Disponibilidade: mapa { chave: false } vindo da planilha */
  C.disp = {};
  C.ativo = function (pid, opc) {
    if (C.disp[pid] === false) return false;
    if (opc && C.disp[pid + ':' + opc] === false) return false;
    return true;
  };
  C.chaveValida = function (k) {
    var x = C.ler(k), p = C.byId(x.pid); if (!p || !C.ativo(p.id)) return false;
    if (p.tipo === 'linha') return C.ativo(p.id, x.opc) && C.ativo(p.id, 'tam-' + x.tam);
    if (p.tipo === 'duo') return x.duo.split('~').every(function (v, j) { var ref = p.slots[j][0]; return C.ativo(ref) && C.ativo(ref, v); });
    if (p.tipo === 'tag') return true;
    return C.ativo(p.id, x.opc);
  };

  /* ---------------- cálculo do pedido ----------------
     carrinho: { chave: qtd }   pag: 'pixint' | 'pixsinal' | 'cartao' | ''
     hoje: 'yyyy-mm-dd' (data do pedido)                                  */
  C.calcular = function (carrinho, pag, hoje, opts) {
    opts = opts || {};
    hoje = hoje || C.hojeISO();
    var R = C.REGRAS, linhas = [], grupos = {}, n = 0;
    Object.keys(carrinho).forEach(function (k) {
      var q = carrinho[k]; if (!q) return;
      if (!opts.ignorarDisp && !C.chaveValida(k)) return;
      var x = C.ler(k), p = C.byId(x.pid); if (!p) return;
      var g = p.tipo === 'lembr' ? (p.porOpcao ? p.id + ':' + x.opc : p.id) : null;
      if (g) grupos[g] = (grupos[g] || 0) + q;
      linhas.push({ chave: k, p: p, x: x, q: q, g: g });
      n += q;
    });
    var tagQ = 0, sub = 0, elegivel = 0, lembr = 0, temNatal = false, temSob = false, temLembr = false;
    linhas.forEach(function (l) {
      var p = l.p, unit = 0;
      if (p.tipo === 'linha') unit = achar(p.tamanhos, l.x.tam)[2];
      else if (p.tipo === 'duo') unit = p.preco;
      else if (p.tipo === 'simples') unit = achar(p.opcoes, l.x.opc)[2];
      else if (p.tipo === 'lembr') { var o = achar(p.opcoes, l.x.opc); unit = grupos[l.g] >= R.atacado ? o[3] : o[2]; l.atacado = grupos[l.g] >= R.atacado && o[3] < o[2]; }
      else if (p.tipo === 'tag') { tagQ += l.q; }
      l.unit = unit;
    });
    linhas.forEach(function (l) {
      if (l.p.tipo === 'tag') l.unit = tagQ >= 20 ? 0.25 : 0.60;
      l.sub = C.r2(l.unit * l.q);
      sub = C.r2(sub + l.sub);
      if (l.p.cat === 'lem') { lembr = C.r2(lembr + l.sub); temLembr = true; }
      else { elegivel = C.r2(elegivel + l.sub); if (l.p.cat === 'sob') temSob = true; else temNatal = true; }
      var nm = C.nomeItem(l.chave); l.produto = nm.produto; l.opcao = nm.opcao; l.curto = nm.curto;
    });
    var temDesconto = pag === 'pixint' && hoje <= R.descontoAte;
    var desconto = temDesconto ? C.r2(elegivel * R.descontoPix) : 0;
    var taxa = pag === 'cartao' ? C.r2(lembr * R.taxaCartao) : 0;
    var total = C.r2(sub - desconto + taxa);
    var sinal = pag && pag !== 'pixint' ? C.r2(total / 2) : 0;
    return {
      linhas: linhas, n: n, sub: sub, elegivel: elegivel, lembr: lembr, desconto: desconto, taxa: taxa, total: total,
      sinal: sinal, restante: sinal ? C.r2(total - sinal) : 0, tagQ: tagQ,
      temNatal: temNatal, temSob: temSob, temLembr: temLembr,
      soLembr: temLembr && !temNatal && !temSob, soSob: temSob && !temNatal && !temLembr,
      podeDesconto: hoje <= R.descontoAte && elegivel > 0
    };
  };

  /* Avisos das lembrancinhas (não bloqueiam) */
  C.avisos = function (T, dia, hoje) {
    var R = C.REGRAS, a = [];
    hoje = hoje || C.hojeISO();
    if (T.temLembr && hoje > R.lembrPedidosAte) a.push('As encomendas de lembrancinhas iam até 19/12. Envie mesmo assim, e eu confirmo pelo WhatsApp se ainda consigo produzir.');
    if (T.tagQ && T.tagQ < R.tagMinimo) a.push('O pedido mínimo com tag é de 10 unidades.');
    if (T.temLembr && dia) {
      var d = (new Date(dia + 'T12:00:00') - new Date(hoje + 'T12:00:00')) / 864e5;
      var min = T.tagQ ? R.lembrDiasTag : R.lembrDias;
      if (d < min) a.push('Lembrancinhas ' + (T.tagQ ? 'com tag' : 'sem personalização') + ' precisam de no mínimo ' + min + ' dias de antecedência. Envie mesmo assim, e eu confirmo pelo WhatsApp se a data é possível.');
    }
    T.linhas.forEach(function (l) { if (l.p.minimo && l.q < l.p.minimo) a.push(l.p.nome + ': somente a partir de ' + l.p.minimo + ' unidades.'); });
    return a;
  };

  /* ---------------- dias e horários ----------------
     Seg–sáb 11h–19h · domingo 16h–19h · 24/12 11h–13h · 25 a 30/12 fechado
     31/12 11h–13h só para sobremesas (Ano Novo) · prazo mínimo de 24h
     Entrega (só lembrancinhas): sem domingo                              */
  C.janela = function (iso, T, entrega) {
    var R = C.REGRAS, p = iso.split('-'), dow = new Date(+p[0], +p[1] - 1, +p[2]).getDay();
    if (iso > R.anoNovo) return null;
    if (iso === R.anoNovo) return T.soSob && !entrega ? [660, 780] : null;
    if (iso > R.natalAte) return null;
    if (iso === R.natalAte) return [540, 780];
    if (dow === 0) return entrega ? null : [960, 1140];
    return [660, 1140];
  };
  C.combinar = function (iso) { return (C.REGRAS.soCombinar || []).indexOf(iso) >= 0; };
  C.horarios = function (iso, T, entrega, agora) {
    var j = C.janela(iso, T, entrega); if (!j) return [];
    if (C.combinar(iso)) { var q = iso.split('-'), fim = new Date(+q[0], +q[1] - 1, +q[2], Math.floor(j[1] / 60), j[1] % 60); return new Date(agora || Date.now()) < fim ? ['A combinar'] : []; }
    var lim = new Date((agora || Date.now()) + C.REGRAS.prazoHoras * 36e5), p = iso.split('-'), out = [];
    for (var m = j[0]; m <= j[1]; m += 30) {
      var d = new Date(+p[0], +p[1] - 1, +p[2], Math.floor(m / 60), m % 60);
      if (d >= lim) out.push(C.hm(m));
    }
    return out;
  };
  C.dias = function (T, entrega, agora) {
    var out = [], d = new Date(agora || Date.now()); d.setHours(0, 0, 0, 0);
    for (var i = 0; i < 90; i++) {
      var k = C.iso(d); if (k > C.REGRAS.anoNovo) break;
      if (C.horarios(k, T, entrega, agora).length) out.push([k, C.diaSemana(k) + ', ' + C.br(k) + (k === C.REGRAS.anoNovo ? ' · Ano Novo' : k === C.REGRAS.natalAte ? ' · Véspera de Natal' : '') + (C.combinar(k) ? ' · horário a combinar' : '')]);
      d.setDate(d.getDate() + 1);
    }
    return out;
  };

  C.PAGAMENTOS = [
    ['pixint', 'Pix à vista (valor integral)', 'Pago todo na confirmação do pedido'],
    ['pixsinal', 'Pix com sinal de 50%', 'Metade na confirmação, o restante na retirada'],
    ['cartao', 'Cartão de crédito ou débito', 'Por link de pagamento']
  ];
  C.nomePag = function (v) { var o = achar(C.PAGAMENTOS, v); return o ? o[1] : v; };

  /* ---------------- Dúvidas frequentes (padrão; editáveis no gestor) ---------------- */
  var CFG0 = window.CONFIG || {};
  C.FAQ_PADRAO = [
    ['Como faço meu pedido?', 'Escolha os produtos aqui no site, toque em **Ver pedido**, escolha a forma de pagamento, o dia e o horário, e toque em **Enviar pedido pelo WhatsApp**. A mensagem já vai pronta para mim; é só enviar.'],
    ['Quando meu pedido fica confirmado?', 'Depois do pagamento. Assim que o pedido chega no meu WhatsApp, eu te envio a chave Pix ou o link de pagamento. Para reservar, é preciso pagar pelo menos 50% (o sinal).'],
    ['Quem ganha o desconto de 5%?', 'Quem paga o **valor total no Pix** em reservas até **20/12**. Vale para chocotones recheados, duos, Sagrada Família e sobremesas. O site já calcula o desconto quando você escolhe "Pix à vista".'],
    ['Tem taxa no cartão?', 'Não para chocotones, duos, Sagrada Família e sobremesas. Nas lembrancinhas é somada a taxa da maquininha (5,9%), e o site já mostra o valor.'],
    ['As lembrancinhas têm preço de atacado?', 'Sim! A partir de **15 unidades do mesmo produto** (pode misturar sabores), o preço cai automaticamente no carrinho. No pão de mel, no mini pão de mel e na Sagrada Família (lembrancinha), o atacado conta por embalagem/produto.'],
    ['Vocês entregam?', 'Entrego **somente lembrancinhas**, com motoboy da Realiza, de segunda a sábado. A taxa depende da região e é combinada pelo WhatsApp. Chocotones, sobremesas, duos e Sagrada Família são só para retirada.'],
    ['Onde e quando retiro?', 'No ' + (CFG0.LOCAL_RETIRADA || 'Jardim Ipê 3') + '. Segunda a sábado das 11h às 19h, domingo das 16h às 19h. Dia 24/12 e 31/12, das 11h às 13h. Pedidos com pelo menos 24h de antecedência.'],
    ['Posso encomendar sobremesas para o Ano Novo?', 'Pode! As sobremesas têm retirada em **31/12, das 11h às 13h**. Para essa data, o pedido precisa ter só sobremesas. O desconto de 5% no Pix à vista vale para reservas até 20/12.'],
    ['Como funcionam as tags personalizadas?', 'São cartõezinhos de 4,5 x 4,5 cm. Mínimo de 10 unidades; até 19 saem R$ 0,60 cada e a partir de 20, R$ 0,25. Você me manda a arte depois da confirmação, ou eu monto uma tag simples. Pedidos com tag precisam de 7 dias de antecedência.'],
    ['Como conservo os produtos?', 'Tudo na geladeira. Chocotones duram até 3 dias; cada sobremesa e lembrancinha tem a validade indicada no produto.'],
    ['Posso alterar ou cancelar meu pedido?', 'Fale comigo pelo WhatsApp o quanto antes. Em caso de cancelamento por parte do cliente, o sinal não é devolvido.']
  ];

  /* Texto simples → HTML seguro (**negrito** e quebras de linha) */
  C.texto = function (t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; })
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  };
  C.faq = null;

  /* ---------------- API (Apps Script) ---------------- */
  C.api = function (acao, dados) {
    var body = JSON.stringify(Object.assign({ acao: acao }, dados || {}));
    return fetch(window.CONFIG.API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || j.ok === false) throw new Error((j && j.erro) || 'Erro'); return j; });
  };
  C.apiPronta = function () { return window.CONFIG && /^https:\/\//.test(window.CONFIG.API_URL || ''); };

  window.CAT = C;
})();
