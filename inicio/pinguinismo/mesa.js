/* mesa.js — "Cartas Coloridas": jogo de cartas online (estilo Uno) dentro da aba Jogos.
   Sem cronômetro, sem placar competitivo. O servidor (salas.js) confere todas as jogadas. */
(() => {
  const BASE = location.port === '3000' ? '' : 'http://localhost:3000';
  const SIMBOLO = { azul: '●', verde: '▲', amarelo: '■', vermelho: '◆', curinga: '✦' };
  const GLIFO = { pular: '⊘', inverter: '⇄', curinga: '✦' };
  const COR_NOME = { azul: 'Azul', verde: 'Verde', amarelo: 'Amarelo', vermelho: 'Vermelho' };
  let fonte = null, estado = null, codigo = null, escolhendo = null, ocupado = false, avisoAnterior = '';

  const painel = () => document.getElementById('jogo-mesa');
  const login = () => { try { return JSON.parse(localStorage.getItem('usuarioLogado')); } catch { return null; } };
  const esc = t => (typeof escaparHTML === 'function' ? escaparHTML(t) : String(t));
  const nome = n => (typeof nomeVisivel === 'function' ? nomeVisivel(n) : n);

  async function api(rota, corpo) {
    const u = login();
    try {
      const r = await fetch(BASE + '/api/mesa/' + rota, {
        method: corpo ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (u && u.token) },
        body: corpo ? JSON.stringify(corpo) : undefined
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { if (r.status === 401) mensagemJogo('Faça login de novo para jogar com outras pessoas.'); return { erro: d.erro || 'Não foi possível concluir.', codigo: d.codigo }; }
      return d;
    } catch { return { erro: 'Servidor desligado. Rode "node server.js" no terminal.' }; }
  }

  function conectar() {
    desconectar();
    const u = login();
    fonte = new EventSource(BASE + '/api/mesa/eventos?codigo=' + codigo + '&t=' + encodeURIComponent(u.token));
    fonte.onmessage = e => { estado = JSON.parse(e.data); desenhar(); anunciar(); };
    fonte.onerror = async () => {
      if (fonte && fonte.readyState === 2) {
        const m = await api('minha');
        if (m.codigo) conectar(); else { sairLocal('A sala foi encerrada.'); }
      }
    };
  }
  function desconectar() { if (fonte) { fonte.close(); fonte = null; } }
  function sairLocal(msg) { desconectar(); estado = null; codigo = null; escolhendo = null; desenhar(); if (msg) mensagemJogo(msg); }

  function anunciar() {
    if (!estado) return;
    let t = estado.log[estado.log.length - 1] || '';
    if (estado.estado === 'jogando') t += estado.vez === estado.eu ? ' É a sua vez.' : ' Vez de ' + nome(estado.jogadores.find(j => j.id === estado.vez).nome) + '.';
    if (t !== avisoAnterior) { mensagemJogo(t.trim()); avisoAnterior = t; }
  }

  function cartaHTML(c, opc = {}) {
    const valor = GLIFO[c.valor] || c.valor;
    const rotulo = c.cor === 'curinga' ? (c.valor === '+4' ? 'Curinga +4' : 'Curinga') : `${c.valor} ${c.cor}`;
    const tag = opc.botao ? 'button' : 'div';
    return `<${tag} class="carta cor-${c.cor}${opc.fora ? ' fora' : ''}"${opc.botao ? ` data-carta="${c.id}" ${opc.ativa ? '' : 'disabled'}` : ''} aria-label="${rotulo}${opc.botao && opc.ativa ? ', pode jogar' : ''}"><span class="carta-simbolo" aria-hidden="true">${SIMBOLO[c.cor]}</span><span class="carta-valor" aria-hidden="true">${esc(c.cor === 'curinga' && c.valor === '+4' ? '+4' : valor)}</span></${tag}>`;
  }

  function desenhar() {
    const p = painel(); if (!p) return;
    const u = login();
    if (!u || !u.token) { p.innerHTML = '<div class="mesa-caixa"><p>Entre na sua conta para jogar com outras pessoas.</p><button class="primary-btn" onclick="window.location.href=\'login.html\'">Entrar</button></div>'; return; }
    if (!estado) { p.innerHTML = lobby(); return; }
    p.innerHTML = estado.estado === 'espera' ? espera() : partida();
  }

  function regras() {
    return '<details class="mesa-regras"><summary>Como jogar</summary><p>Jogue uma carta da mesma cor ou do mesmo número ou símbolo da carta da mesa. Sem carta que combine, toque em Comprar. Curingas deixam você escolher a cor. ⊘ pula a próxima pessoa, ⇄ inverte a ordem, +2 e +4 fazem a próxima pessoa comprar e passar a vez. Quem ficar sem cartas primeiro vence. Não há tempo limite: pense no seu ritmo.</p></details>';
  }
  function lobby() {
    return `<div class="mesa-caixa"><p>Crie uma sala e passe o código para quem vai jogar com você (de 2 a 6 pessoas), ou entre com um código que recebeu.</p>
      <div class="mesa-acoes"><button class="primary-btn" data-acao="criar">Criar sala</button></div>
      <div class="mesa-entrar"><label for="mesa-codigo">Código da sala</label><div class="mesa-linha"><input id="mesa-codigo" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD"><button class="secondary-btn" data-acao="entrar">Entrar na sala</button></div></div>${regras()}</div>`;
  }
  function listaJogadores() {
    return '<ul class="mesa-jogadores">' + estado.jogadores.map(j => `<li>${esc(nome(j.nome))}${j.id === estado.dono ? ' <small>(criou a sala)</small>' : ''}${j.id === estado.eu ? ' <small>(você)</small>' : ''}${j.conectado ? '' : ' <small>(desconectado)</small>'}</li>`).join('') + '</ul>';
  }
  function espera() {
    const dono = estado.dono === estado.eu;
    return `<div class="mesa-caixa"><p>Código da sala</p><p class="mesa-codigo" aria-label="Código ${estado.codigo.split('').join(' ')}">${estado.codigo}</p>
      <p class="mesa-dica">Passe esse código para quem vai jogar com você.</p>${listaJogadores()}
      <div class="mesa-acoes">${dono ? `<button class="primary-btn" data-acao="iniciar" ${estado.jogadores.length < 2 ? 'disabled' : ''}>Começar partida</button>` : '<span class="mesa-dica">Esperando quem criou a sala começar.</span>'}<button class="secondary-btn" data-acao="sair">Sair da sala</button></div>${regras()}</div>`;
  }
  function partida() {
    const e = estado, minhaVez = e.vez === e.eu, fim = e.estado === 'fim';
    const outros = e.jogadores.filter(j => j.id !== e.eu).map(j => `<li class="${j.id === e.vez ? 'da-vez' : ''}"><strong>${esc(nome(j.nome))}</strong><span>${j.cartas} ${j.cartas === 1 ? 'carta' : 'cartas'}</span>${j.id === e.vez ? '<small>jogando agora</small>' : ''}</li>`).join('');
    const venc = fim && e.jogadores.find(j => j.id === e.vencedor);
    const mao = e.mao.map(c => cartaHTML(c, { botao: true, ativa: minhaVez && e.jogaveis.includes(c.id), fora: minhaVez && !e.jogaveis.includes(c.id) })).join('');
    const escolha = escolhendo !== null ? `<div class="mesa-escolha" role="group" aria-label="Escolha a cor do curinga"><span>Escolha a cor:</span>${Object.keys(COR_NOME).map(c => `<button class="cor-opcao cor-${c}" data-cor="${c}">${SIMBOLO[c]} ${COR_NOME[c]}</button>`).join('')}<button class="text-button" data-acao="cancelar">Cancelar</button></div>` : '';
    return `<div class="mesa-jogo"><ul class="mesa-outros">${outros}</ul>
      <div class="mesa-centro"><div class="mesa-monte"><button class="carta verso" data-acao="comprar" ${minhaVez && !e.comprou && !fim ? '' : 'disabled'} aria-label="Comprar uma carta (restam ${e.baralho})"><span class="carta-valor" aria-hidden="true">Comprar</span></button><small>${e.baralho} no monte</small></div>
      <div class="mesa-pilha">${e.topo ? cartaHTML(e.topo) : ''}<small>Cor da vez: <b class="cor-texto cor-${e.cor}">${SIMBOLO[e.cor]} ${COR_NOME[e.cor]}</b></small></div></div>
      ${fim ? `<div class="mesa-fim" role="status"><strong>${venc ? (venc.id === e.eu ? 'Você venceu!' : esc(nome(venc.nome)) + ' venceu!') : 'Partida encerrada.'}</strong><div class="mesa-acoes">${e.dono === e.eu && e.jogadores.length > 1 ? '<button class="primary-btn" data-acao="iniciar">Jogar de novo</button>' : ''}<button class="secondary-btn" data-acao="sair">Sair da sala</button></div></div>` : `<p class="mesa-vez ${minhaVez ? 'minha' : ''}">${minhaVez ? 'É a sua vez' : 'Vez de ' + esc(nome(e.jogadores.find(j => j.id === e.vez).nome))}</p>`}
      ${escolha}<div class="mesa-mao" aria-label="Suas cartas">${mao}</div>
      <div class="mesa-acoes">${e.comprou ? '<button class="secondary-btn" data-acao="passar">Passar a vez</button>' : ''}${fim ? '' : '<button class="text-button" data-acao="sair">Sair da partida</button>'}</div></div>`;
  }

  async function executar(acao, extra) {
    if (ocupado) return; ocupado = true;
    try {
      if (acao === 'criar' || acao === 'entrar') {
        const cod = acao === 'entrar' ? document.getElementById('mesa-codigo').value.trim().toUpperCase() : '';
        if (acao === 'entrar' && cod.length !== 4) return mensagemJogo('O código tem 4 letras.');
        const d = await api(acao, { codigo: cod });
        if (d.erro) { if (d.codigo) { codigo = d.codigo; conectar(); } return mensagemJogo(d.erro); }
        codigo = d.codigo; conectar(); return;
      }
      if (acao === 'sair') { await api('sair', { codigo }); return sairLocal('Você saiu da sala.'); }
      if (acao === 'cancelar') { escolhendo = null; return desenhar(); }
      const d = await api(acao, { codigo, ...extra });
      if (d.erro) mensagemJogo(d.erro);
    } finally { ocupado = false; }
  }

  function aoClicar(ev) {
    const b = ev.target.closest('button'); if (!b || !painel().contains(b)) return;
    if (b.dataset.acao) return executar(b.dataset.acao);
    if (b.dataset.cor) { const id = escolhendo; escolhendo = null; return executar('jogar', { carta: id, cor: b.dataset.cor }); }
    if (b.dataset.carta) {
      const c = estado.mao.find(x => x.id === Number(b.dataset.carta));
      if (c.cor === 'curinga') { escolhendo = c.id; return desenhar(); }
      executar('jogar', { carta: c.id });
    }
  }

  window.prepararMesa = async function () {
    const p = painel(); if (!p.dataset.pronto) { p.addEventListener('click', aoClicar); p.dataset.pronto = '1'; }
    mensagemJogo('Crie uma sala ou entre com um código.');
    if (!estado && login() && login().token) { const m = await api('minha'); if (m.codigo) { codigo = m.codigo; conectar(); return; } }
    desenhar();
  };
  window.sairDaMesa = function () { if (estado && codigo) executar('sair'); else prepararMesa(); };
})();
