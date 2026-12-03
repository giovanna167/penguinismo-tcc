/* demo/api-demo.js — Modo apresentação do Pinguinismo.
   Imita o server.js DENTRO do navegador, para o site funcionar sem Node e sem MySQL
   (Live Server, pendrive, notebook da banca sem internet).

   Como funciona:
   1. Antes de qualquer chamada para /api/..., pergunta ao server.js real (/api/saude).
   2. Se o servidor real e o banco responderem, tudo vai para eles normalmente.
   3. Se não responderem, as mesmas rotas são atendidas aqui, com as mesmas regras de
      validação do server.js, usando o "banco imaginário" de demo/dados.js salvo no localStorage.

   Forçar um modo pela barra de endereço:  ?demo=1 (sempre demonstração)  ?demo=0 (sempre real)
   Apagar o que foi feito na apresentação:  ?demo=reset  (ou o botão "Restaurar dados") */
(() => {
  'use strict';
  const CHAVE_BANCO = 'pinguinismo:banco-demo:v2';
  const CHAVE_MODO = 'pinguinismo:modo';
  const fetchOriginal = window.fetch.bind(window);
  const EventSourceOriginal = window.EventSource;
  const BASE_REAL = window.PINGUINISMO_API || (location.port === '3000' ? '' : 'http://localhost:3000');

  // ---------- parâmetros da URL ----------
  const params = new URLSearchParams(location.search);
  if (params.has('demo')) {
    const v = params.get('demo');
    try {
      if (v === 'reset') { localStorage.removeItem(CHAVE_BANCO); localStorage.removeItem('usuarioLogado'); }
      else localStorage.setItem(CHAVE_MODO, v === '0' ? 'real' : 'demo');
    } catch (e) { /* navegador sem armazenamento */ }
  }
  const modoForcado = (() => { try { return localStorage.getItem(CHAVE_MODO); } catch (e) { return null; } })();

  // ---------- decide o modo uma única vez por página ----------
  let modo = null; // 'real' | 'demo'
  const decisao = (async () => {
    if (modoForcado === 'demo') return (modo = 'demo');
    try {
      const r = await fetchOriginal(BASE_REAL + '/api/saude', { signal: AbortSignal.timeout(1500) });
      const d = await r.json();
      modo = d && d.banco ? 'real' : (modoForcado === 'real' ? 'real' : 'demo');
    } catch (e) {
      modo = modoForcado === 'real' ? 'real' : 'demo';
    }
    if (modo === 'demo') document.documentElement.classList.add('modo-demo');
    return modo;
  })();
  window.pinguinismoModo = () => decisao;

  // ================= BANCO IMAGINÁRIO =================
  const HORA = 3600 * 1000;
  const rnd = n => Math.floor(Math.random() * n);

  // Hash simples só para a demonstração não guardar senha em texto puro.
  // (No server.js real a senha usa bcrypt.)
  function hashDemo(texto) {
    let h1 = 0x811c9dc5, h2 = 0x01000193;
    for (let i = 0; i < texto.length; i++) {
      const c = texto.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2246822519);
    }
    return 'demo$' + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
  }

  function criarBanco() {
    const D = window.PINGUINISMO_DADOS_DEMO;
    const agora = Date.now();
    const bd = { Usuarios: [], Especialistas: [], Postagens: [], Comentarios: [], Votos: [], seq: { u: 0, e: 0, p: 0, c: 0 } };
    const idPorNick = {};
    D.PESSOAS.forEach(([nick, avatar, bio], i) => {
      const id = ++bd.seq.u;
      idPorNick[nick] = id;
      const conta = 'usua_' + nick === D.CONTA_DEMO.usuario;
      bd.Usuarios.push({
        id_usuario: id, nome_completo: nick, nickname: 'usua_' + nick, numero_ciptea: 'DEMO' + String(id).padStart(4, '0'),
        senha_acesso: conta ? hashDemo(D.CONTA_DEMO.senha) : 'CONTA_BLOQUEADA', // contas de exemplo não entram
        avatar: avatar || null, bio: bio || null, data_cadastro: new Date(agora - (200 - i) * 24 * HORA).toISOString()
      });
    });
    D.ESPECIALISTAS.forEach(([nick, nome, registro, esp]) => {
      bd.Especialistas.push({ id_especialista: ++bd.seq.e, nome_social: nome, nickname: 'espec_' + nick, registro_profissional: registro, especialidade: esp, senha_acesso: hashDemo(D.CONTA_DEMO.senha) });
    });
    D.POSTS.forEach(([categoria, autor, horas, votos, titulo, texto, comentarios]) => {
      const id_post = ++bd.seq.p;
      const quando = agora - horas * HORA - rnd(40) * 60000;
      bd.Postagens.push({ id_post, id_usuario: idPorNick[autor], titulo_post: titulo, conteudo_post: texto, categoria, data_postagem: new Date(quando).toISOString(), votos });
      let t = quando;
      const addComentario = (pai, [nick, conteudo, v, respostas]) => {
        t += (20 + rnd(90)) * 60000;
        const id_comentario = ++bd.seq.c;
        bd.Comentarios.push({ id_comentario, id_post, id_usuario: idPorNick[nick], id_comentario_pai: pai, conteudo, votos: v || 0, data_comentario: new Date(Math.min(t, agora - 60000)).toISOString() });
        (respostas || []).forEach(r => addComentario(id_comentario, r));
      };
      (comentarios || []).forEach(c => addComentario(null, c));
    });
    // A conta de demonstração já votou em alguns posts, para o perfil não começar vazio
    const eu = idPorNick[D.CONTA_DEMO.usuario.replace('usua_', '')];
    [13, 3, 33, 47].forEach(id => { const p = bd.Postagens.find(x => x.id_post === id); if (p) { bd.Votos.push({ id_usuario: eu, tipo: 'post', id_alvo: id, valor: 1 }); } });
    return bd;
  }

  let banco = null;
  function bd() {
    if (banco) return banco;
    try { banco = JSON.parse(localStorage.getItem(CHAVE_BANCO)); } catch (e) { banco = null; }
    if (!banco || !banco.Usuarios) { banco = criarBanco(); salvar(); }
    return banco;
  }
  function salvar() { try { localStorage.setItem(CHAVE_BANCO, JSON.stringify(banco)); } catch (e) { /* cheio ou bloqueado */ } }
  window.restaurarDadosDemo = () => {
    try { localStorage.removeItem(CHAVE_BANCO); } catch (e) {}
    banco = null; location.reload();
  };

  // ================= TOKEN (imita o JWT, só que sem assinatura) =================
  const gerarToken = c => 'demo.' + btoa(unescape(encodeURIComponent(JSON.stringify({ id: c.id, tipo: c.tipo, nickname: c.nickname, exp: Date.now() + 7 * 24 * HORA }))));
  function lerToken(auth) {
    if (!auth || !auth.startsWith('Bearer demo.')) return null;
    try {
      const d = JSON.parse(decodeURIComponent(escape(atob(auth.slice(12)))));
      if (d.exp < Date.now()) return null;
      if (d.tipo === 'autista' && !bd().Usuarios.some(u => u.id_usuario === d.id)) return null;
      return d;
    } catch (e) { return null; }
  }

  // ================= RESPOSTAS =================
  const atraso = () => new Promise(r => setTimeout(r, 120 + rnd(160))); // parece rede de verdade
  const json = (status, dados) => new Response(JSON.stringify(dados), { status, headers: { 'Content-Type': 'application/json' } });
  const erro = (status, msg) => ({ status, dados: { erro: msg } });
  const ok = dados => ({ status: 200, dados });

  function texto(valor, { min = 1, max }) {
    if (typeof valor !== 'string') return null;
    const limpo = valor.trim();
    return limpo.length < min || limpo.length > max ? null : limpo;
  }
  const idValido = v => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };
  const senhaValida = s => typeof s === 'string' && s.length >= 8 && s.length <= 72;

  // ---------- consultas (equivalentes aos SELECT do server.js) ----------
  const usuario = id => bd().Usuarios.find(u => u.id_usuario === id);
  const meuVoto = (uid, tipo, alvo) => { const v = bd().Votos.find(x => x.id_usuario === uid && x.tipo === tipo && x.id_alvo === alvo); return v ? v.valor : 0; };
  const totalComentarios = idPost => bd().Comentarios.filter(c => c.id_post === idPost).length;
  function linhaPost(p, uid) {
    const u = usuario(p.id_usuario) || {};
    return { id_post: p.id_post, titulo_post: p.titulo_post, conteudo_post: p.conteudo_post, categoria: p.categoria, data_postagem: p.data_postagem, votos: p.votos,
      nickname: u.nickname || null, avatar: u.avatar || null, total_comentarios: totalComentarios(p.id_post), meu_voto: meuVoto(uid, 'post', p.id_post) };
  }
  const recentes = (a, b) => new Date(b.data_postagem) - new Date(a.data_postagem);
  function estatisticasComunidades() {
    const mapa = {};
    bd().Postagens.forEach(p => { (mapa[p.categoria] = mapa[p.categoria] || { categoria: p.categoria, posts: 0, comentarios: 0 }).posts++; });
    bd().Comentarios.forEach(c => { const p = bd().Postagens.find(x => x.id_post === c.id_post); if (p) mapa[p.categoria].comentarios++; });
    return Object.values(mapa);
  }

  // ================= ROTAS =================
  async function rotear(metodo, caminho, query, corpo, auth) {
    const eu = lerToken(auth);
    const uid = eu && eu.tipo === 'autista' ? eu.id : 0;
    const exigirLogin = () => (eu ? null : erro(401, 'Faça login novamente.'));
    const somenteUsuarios = () => exigirLogin() || (eu.tipo !== 'autista' ? erro(403, 'Por enquanto, só contas de usuário podem publicar e votar.') : null);
    let m;

    if (metodo === 'GET' && caminho === '/api/saude') return ok({ servidor: true, banco: true, demo: true });

    // ----- cadastro -----
    if (metodo === 'POST' && caminho === '/api/cadastro/autista') {
      const nome = texto(corpo.nome, { min: 3, max: 100 }), ciptea = texto(corpo.ciptea, { min: 3, max: 20 });
      const username = texto(corpo.username, { min: 8, max: 50 }), idade = Number(corpo.idade);
      if (!nome || !ciptea) return erro(400, 'Preencha nome e CIPTEA corretamente.');
      if (!username || !/^usua_[a-z0-9]{3,40}$/.test(username)) return erro(400, 'Nome de usuário inválido: use de 3 a 40 letras minúsculas ou números.');
      if (!Number.isInteger(idade) || idade < 1 || idade > 120) return erro(400, 'Idade inválida.');
      if (!senhaValida(corpo.senha)) return erro(400, 'A senha precisa ter pelo menos 8 caracteres.');
      if (bd().Usuarios.some(u => u.nickname === username || u.numero_ciptea === ciptea)) return erro(409, 'Esse nome de usuário ou CIPTEA já está cadastrado.');
      bd().Usuarios.push({ id_usuario: ++bd().seq.u, nome_completo: nome, nickname: username, numero_ciptea: ciptea, senha_acesso: hashDemo(corpo.senha), avatar: null, bio: null, data_cadastro: new Date().toISOString() });
      salvar(); return ok({ sucesso: true, usuario: username });
    }
    if (metodo === 'POST' && caminho === '/api/cadastro/especialista') {
      const nome = texto(corpo.nome, { min: 3, max: 100 }), registro = texto(corpo.registro, { min: 3, max: 30 });
      const especialidade = texto(corpo.especialidade || 'Não informada', { min: 2, max: 50 }), username = texto(corpo.username, { min: 9, max: 50 });
      if (!nome || !registro || !especialidade) return erro(400, 'Preencha nome e registro corretamente.');
      if (!username || !/^espec_[a-z0-9]{3,40}$/.test(username)) return erro(400, 'Nome de usuário inválido: use de 3 a 40 letras minúsculas ou números.');
      if (!senhaValida(corpo.senha)) return erro(400, 'A senha precisa ter pelo menos 8 caracteres.');
      if (bd().Especialistas.some(e => e.nickname === username || e.registro_profissional === registro)) return erro(409, 'Esse nome de usuário ou registro já está cadastrado.');
      bd().Especialistas.push({ id_especialista: ++bd().seq.e, nome_social: nome, nickname: username, registro_profissional: registro, especialidade, senha_acesso: hashDemo(corpo.senha) });
      salvar(); return ok({ sucesso: true, usuario: username });
    }

    // ----- login -----
    if (metodo === 'POST' && caminho === '/api/login') {
      const username = texto(corpo.username, { max: 50 });
      if (!username || typeof corpo.senha !== 'string' || !corpo.senha) return erro(400, 'Preencha usuário e senha.');
      const nick = username.toLowerCase();
      const u = bd().Usuarios.find(x => x.nickname === nick), e = !u && bd().Especialistas.find(x => x.nickname === nick);
      const conta = u ? { id: u.id_usuario, nickname: u.nickname, senha: u.senha_acesso, avatar: u.avatar, tipo: 'autista' }
        : e ? { id: e.id_especialista, nickname: e.nickname, senha: e.senha_acesso, tipo: 'especialista' } : null;
      if (!conta || conta.senha !== hashDemo(corpo.senha)) return erro(401, 'Usuário ou senha incorretos.');
      return ok({ sucesso: true, tipo: conta.tipo, id: conta.id, nickname: conta.nickname, avatar: conta.avatar || 0, token: gerarToken(conta) });
    }

    // ----- postagens -----
    if (metodo === 'GET' && caminho === '/api/postagens') {
      const categoria = texto(query.get('categoria'), { max: 60 });
      if (!categoria) return erro(400, 'Fórum inválido.');
      return ok(bd().Postagens.filter(p => p.categoria === categoria).sort(recentes).slice(0, 100).map(p => linhaPost(p, uid)));
    }
    if (metodo === 'POST' && caminho === '/api/postagens') {
      const bloqueio = somenteUsuarios(); if (bloqueio) return bloqueio;
      const titulo = texto(corpo.titulo, { max: 100 }), conteudo = texto(corpo.conteudo, { max: 5000 }), categoria = texto(corpo.categoria, { max: 60 });
      if (!titulo || !conteudo || !categoria) return erro(400, 'Preencha título (até 100 caracteres) e conteúdo.');
      const id_post = ++bd().seq.p;
      bd().Postagens.push({ id_post, id_usuario: eu.id, titulo_post: titulo, conteudo_post: conteudo, categoria, data_postagem: new Date().toISOString(), votos: 0 });
      salvar(); return ok({ sucesso: true, id_post });
    }
    if ((m = caminho.match(/^\/api\/postagens\/([^/]+)$/)) && metodo === 'GET') {
      const id = idValido(m[1]); if (!id) return erro(400, 'Post inválido.');
      const p = bd().Postagens.find(x => x.id_post === id);
      return p ? ok(linhaPost(p, uid)) : erro(404, 'Esse post não existe mais.');
    }

    // ----- comentários -----
    if ((m = caminho.match(/^\/api\/postagens\/([^/]+)\/comentarios$/))) {
      const idPost = idValido(m[1]); if (!idPost) return erro(400, 'Post inválido.');
      if (metodo === 'GET') {
        return ok(bd().Comentarios.filter(c => c.id_post === idPost)
          .sort((a, b) => new Date(a.data_comentario) - new Date(b.data_comentario))
          .map(c => { const u = usuario(c.id_usuario) || {}; return { id_comentario: c.id_comentario, id_comentario_pai: c.id_comentario_pai, conteudo: c.conteudo, votos: c.votos, data_comentario: c.data_comentario, nickname: u.nickname || null, avatar: u.avatar || null, meu_voto: meuVoto(uid, 'comentario', c.id_comentario) }; }));
      }
      if (metodo === 'POST') {
        const bloqueio = somenteUsuarios(); if (bloqueio) return bloqueio;
        const conteudo = texto(corpo.conteudo, { max: 5000 });
        const temPai = corpo.id_comentario_pai !== null && corpo.id_comentario_pai !== undefined;
        const idPai = temPai ? idValido(corpo.id_comentario_pai) : null;
        if (!conteudo) return erro(400, 'Escreva um comentário (até 5000 caracteres).');
        if (temPai && !idPai) return erro(400, 'Comentário respondido inválido.');
        if (!bd().Postagens.some(p => p.id_post === idPost)) return erro(404, 'Esse post não existe mais.');
        if (idPai) { const pai = bd().Comentarios.find(c => c.id_comentario === idPai); if (!pai || pai.id_post !== idPost) return erro(400, 'Comentário respondido inválido.'); }
        const id_comentario = ++bd().seq.c;
        bd().Comentarios.push({ id_comentario, id_post: idPost, id_usuario: eu.id, id_comentario_pai: idPai, conteudo, votos: 0, data_comentario: new Date().toISOString() });
        salvar(); return ok({ sucesso: true, id_comentario });
      }
    }

    // ----- votos -----
    if (metodo === 'POST' && caminho === '/api/votar') {
      const bloqueio = somenteUsuarios(); if (bloqueio) return bloqueio;
      const tipo = corpo.tipo, id = idValido(corpo.id), valor = Number(corpo.valor);
      if (!['post', 'comentario'].includes(tipo) || !id || ![-1, 0, 1].includes(valor)) return erro(400, 'Voto inválido.');
      const alvo = tipo === 'post' ? bd().Postagens.find(p => p.id_post === id) : bd().Comentarios.find(c => c.id_comentario === id);
      if (!alvo) return erro(404, 'Item não encontrado.');
      const i = bd().Votos.findIndex(v => v.id_usuario === eu.id && v.tipo === tipo && v.id_alvo === id);
      const anterior = i >= 0 ? bd().Votos[i].valor : 0;
      if (valor === 0) { if (i >= 0) bd().Votos.splice(i, 1); }
      else if (i >= 0) bd().Votos[i].valor = valor;
      else bd().Votos.push({ id_usuario: eu.id, tipo, id_alvo: id, valor });
      alvo.votos += valor - anterior;
      salvar(); return ok({ sucesso: true, votos: alvo.votos, meu_voto: valor });
    }

    // ----- perfil -----
    if (caminho === '/api/eu' || caminho.startsWith('/api/eu/')) {
      const bloqueio = somenteUsuarios(); if (bloqueio) return bloqueio;
      const u = usuario(eu.id); if (!u) return erro(404, 'Conta não encontrada.');
      if (metodo === 'GET' && caminho === '/api/eu') {
        const meusPosts = bd().Postagens.filter(p => p.id_usuario === u.id_usuario), meusComs = bd().Comentarios.filter(c => c.id_usuario === u.id_usuario);
        return ok({ nickname: u.nickname, avatar: u.avatar, bio: u.bio, data_cadastro: u.data_cadastro, total_posts: meusPosts.length, total_comentarios: meusComs.length,
          votos_recebidos: meusPosts.reduce((s, p) => s + p.votos, 0) + meusComs.reduce((s, c) => s + c.votos, 0) });
      }
      if (metodo === 'PUT' && caminho === '/api/eu') {
        if (corpo.avatar === undefined && corpo.bio === undefined) return erro(400, 'Nada para atualizar.');
        if (corpo.avatar !== undefined) { const a = Number(corpo.avatar); if (!Number.isInteger(a) || a < 0 || a > 40) return erro(400, 'Ícone inválido.'); u.avatar = a || null; }
        if (corpo.bio !== undefined) { if (typeof corpo.bio !== 'string' || corpo.bio.trim().length > 280) return erro(400, 'A bio pode ter até 280 caracteres.'); u.bio = corpo.bio.trim() || null; }
        salvar(); return ok({ sucesso: true });
      }
      if (metodo === 'GET' && caminho === '/api/eu/postagens') return ok(bd().Postagens.filter(p => p.id_usuario === u.id_usuario).sort(recentes).map(p => linhaPost(p, uid)));
      if (metodo === 'GET' && caminho === '/api/eu/comentarios') {
        return ok(bd().Comentarios.filter(c => c.id_usuario === u.id_usuario).sort((a, b) => new Date(b.data_comentario) - new Date(a.data_comentario)).map(c => {
          const p = bd().Postagens.find(x => x.id_post === c.id_post) || {};
          return { id_comentario: c.id_comentario, conteudo: c.conteudo, votos: c.votos, data_comentario: c.data_comentario, id_post: p.id_post, titulo_post: p.titulo_post, categoria: p.categoria, meu_voto: meuVoto(uid, 'comentario', c.id_comentario) };
        }));
      }
    }

    // ----- explorar -----
    if (metodo === 'GET' && caminho === '/api/feed') {
      const lista = bd().Postagens.slice();
      if (query.get('ordem') === 'em-alta') lista.sort((a, b) => (b.votos + 2 * totalComentarios(b.id_post)) - (a.votos + 2 * totalComentarios(a.id_post)) || recentes(a, b));
      else lista.sort(recentes);
      return ok(lista.slice(0, 40).map(p => linhaPost(p, uid)));
    }
    if (metodo === 'GET' && caminho === '/api/em-alta') return ok(estatisticasComunidades().sort((a, b) => (b.posts + b.comentarios) - (a.posts + a.comentarios)).slice(0, 6));
    if (metodo === 'GET' && caminho === '/api/comunidades') return ok(estatisticasComunidades().sort((a, b) => b.posts - a.posts || b.comentarios - a.comentarios));
    if (metodo === 'GET' && caminho === '/api/pessoas') {
      const busca = (query.get('busca') || '').trim().slice(0, 40).toLowerCase();
      return ok(bd().Usuarios.filter(u => u.nickname.includes(busca))
        .map(u => ({ nickname: u.nickname, avatar: u.avatar, bio: u.bio, total_posts: bd().Postagens.filter(p => p.id_usuario === u.id_usuario).length }))
        .sort((a, b) => b.total_posts - a.total_posts || a.nickname.localeCompare(b.nickname)).slice(0, 30));
    }

    // ----- jogo de cartas -----
    if (caminho.startsWith('/api/mesa/')) return mesaRota(metodo, caminho.slice(10), query, corpo, eu);

    return erro(404, 'Rota não encontrada.');
  }

  // ================= JOGO DE CARTAS (mesma lógica do salas.js, com pinguins-robô) =================
  const CORES = ['azul', 'verde', 'amarelo', 'vermelho'];
  const BOTS = [{ id: 'bot:1', nome: 'usua_pinguimcalmo' }, { id: 'bot:2', nome: 'usua_gatopreto' }];
  function criarBaralho() {
    let id = 0; const b = [];
    for (const cor of CORES) {
      b.push({ id: id++, cor, valor: '0' });
      for (let n = 1; n <= 9; n++) { b.push({ id: id++, cor, valor: String(n) }); b.push({ id: id++, cor, valor: String(n) }); }
      for (const v of ['pular', 'inverter', '+2']) { b.push({ id: id++, cor, valor: v }); b.push({ id: id++, cor, valor: v }); }
    }
    for (let i = 0; i < 4; i++) { b.push({ id: id++, cor: 'curinga', valor: 'curinga' }); b.push({ id: id++, cor: 'curinga', valor: '+4' }); }
    return b;
  }
  const embaralhar = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const aviso = (s, t) => { s.log = (s.log || []).concat(t).slice(-6); };
  const nomeCarta = c => c.cor === 'curinga' ? (c.valor === '+4' ? 'um curinga +4' : 'um curinga') : c.valor + ' ' + c.cor;
  const nomeCurto = n => String(n).replace(/^(usua_|espec_)/, '');
  const topo = s => s.descarte[s.descarte.length - 1];
  const jogavel = (s, c) => c.cor === 'curinga' || c.cor === s.cor || c.valor === topo(s).valor;
  const avancar = (s, n) => { const t = s.jogadores.length; s.vez = (((s.vez + s.sentido * n) % t) + t) % t; };
  function tirar(s) { if (!s.baralho.length && s.descarte.length > 1) { const t = s.descarte.pop(); s.baralho = embaralhar(s.descarte); s.descarte = [t]; } return s.baralho.pop() || null; }
  function novaPartida(s) {
    s.baralho = embaralhar(criarBaralho()); s.descarte = []; s.sentido = 1; s.vencedor = null; s.comprou = false; s.log = [];
    s.jogadores.forEach(j => { j.mao = []; });
    for (let i = 0; i < 7; i++) s.jogadores.forEach(j => j.mao.push(s.baralho.pop()));
    const k = s.baralho.findIndex(c => /^\d$/.test(c.valor));
    s.descarte.push(s.baralho.splice(k, 1)[0]);
    s.cor = topo(s).cor; s.vez = 0; s.estado = 'jogando';
    aviso(s, 'A partida começou. Não há tempo limite.');
  }
  function daVez(s, uid) { if (s.estado !== 'jogando') return { erro: 'A partida não está em andamento.' }; const j = s.jogadores[s.vez]; return j.id !== uid ? { erro: 'Ainda não é a sua vez.' } : { j }; }
  function jogar(s, uid, cartaId, corEsc) {
    const v = daVez(s, uid); if (v.erro) return v; const j = v.j;
    const k = j.mao.findIndex(c => c.id === cartaId);
    if (k < 0) return { erro: 'Essa carta não está na sua mão.' };
    const c = j.mao[k];
    if (!jogavel(s, c)) return { erro: 'Essa carta não combina com a da mesa.' };
    if (c.cor === 'curinga' && !CORES.includes(corEsc)) return { erro: 'Escolha uma cor para o curinga.' };
    j.mao.splice(k, 1); s.descarte.push(c); s.cor = c.cor === 'curinga' ? corEsc : c.cor; s.comprou = false;
    let msg = `${nomeCurto(j.nome)} jogou ${nomeCarta(c)}` + (c.cor === 'curinga' ? ` e escolheu ${corEsc}` : '') + '.';
    if (!j.mao.length) { s.estado = 'fim'; s.vencedor = j.id; aviso(s, msg); aviso(s, `${nomeCurto(j.nome)} ficou sem cartas e venceu!`); return { ok: true }; }
    const n = s.jogadores.length, prox = s.jogadores[(((s.vez + s.sentido) % n) + n) % n];
    let passos = 1;
    if (c.valor === 'pular') passos = 2;
    else if (c.valor === 'inverter') { s.sentido *= -1; passos = n === 2 ? 2 : 1; }
    else if (c.valor === '+2' || c.valor === '+4') { const q = c.valor === '+2' ? 2 : 4; for (let i = 0; i < q; i++) { const t = tirar(s); if (t) prox.mao.push(t); } msg += ` ${nomeCurto(prox.nome)} comprou ${q} e passou a vez.`; passos = 2; }
    aviso(s, msg); avancar(s, passos); return { ok: true };
  }
  function comprar(s, uid) {
    const v = daVez(s, uid); if (v.erro) return v; const j = v.j;
    if (s.comprou) return { erro: 'Você já comprou nesta vez. Jogue a carta ou toque em Passar.' };
    const t = tirar(s);
    if (!t) { aviso(s, 'Acabaram as cartas para comprar. A vez passou.'); avancar(s, 1); return { ok: true }; }
    j.mao.push(t);
    if (jogavel(s, t)) { s.comprou = true; aviso(s, `${nomeCurto(j.nome)} comprou uma carta.`); } else { s.comprou = false; aviso(s, `${nomeCurto(j.nome)} comprou uma carta e passou a vez.`); avancar(s, 1); }
    return { ok: true };
  }
  function passar(s, uid) { const v = daVez(s, uid); if (v.erro) return v; if (!s.comprou) return { erro: 'Compre uma carta antes de passar.' }; s.comprou = false; aviso(s, `${nomeCurto(v.j.nome)} passou a vez.`); avancar(s, 1); return { ok: true }; }
  function visao(s, uid) {
    const eu = s.jogadores.find(j => j.id === uid), vezJ = s.estado === 'jogando' ? s.jogadores[s.vez] : null, minhaVez = !!vezJ && vezJ.id === uid;
    return { codigo: s.codigo, estado: s.estado, dono: s.dono, eu: uid, vez: vezJ && vezJ.id, cor: s.cor, sentido: s.sentido,
      topo: s.descarte && s.descarte.length ? topo(s) : null, baralho: s.baralho ? s.baralho.length : 0, vencedor: s.vencedor, comprou: minhaVez && !!s.comprou,
      log: (s.log || []).slice(-4), jogadores: s.jogadores.map(j => ({ id: j.id, nome: j.nome, cartas: j.mao ? j.mao.length : 0, conectado: true })),
      mao: eu && eu.mao ? eu.mao : [], jogaveis: minhaVez ? eu.mao.filter(c => jogavel(s, c)).map(c => c.id) : [] };
  }

  let sala = null; const ouvintes = new Set();
  function emitir() { if (!sala) return; ouvintes.forEach(o => o(visao(sala, sala.euId))); agendarRobo(); }
  let roboTimer = null;
  function agendarRobo() {
    clearTimeout(roboTimer);
    if (!sala || sala.estado !== 'jogando') return;
    const j = sala.jogadores[sala.vez]; if (!j.id.startsWith('bot:')) return;
    roboTimer = setTimeout(() => {
      if (!sala || sala.estado !== 'jogando' || sala.jogadores[sala.vez] !== j) return;
      const opcoes = j.mao.filter(c => jogavel(sala, c));
      if (opcoes.length) {
        const c = opcoes.find(x => x.cor !== 'curinga') || opcoes[0];
        const contagem = {}; j.mao.forEach(x => { if (x.cor !== 'curinga') contagem[x.cor] = (contagem[x.cor] || 0) + 1; });
        jogar(sala, j.id, c.id, Object.keys(contagem).sort((a, b) => contagem[b] - contagem[a])[0] || 'azul');
      } else {
        comprar(sala, j.id);
        if (sala.comprou) { const t = j.mao[j.mao.length - 1]; jogar(sala, j.id, t.id, 'azul'); }
      }
      emitir();
    }, 1300 + rnd(900));
  }

  function mesaRota(metodo, rota, query, corpo, eu) {
    if (!eu) return erro(401, 'Faça login novamente.');
    const uid = eu.tipo + ':' + eu.id;
    const minha = () => sala && sala.jogadores.some(j => j.id === uid) ? sala : null;
    if (rota === 'minha') return ok({ codigo: minha() ? sala.codigo : null });
    if (rota === 'criar' || rota === 'entrar') {
      const codigo = rota === 'entrar' ? String(corpo.codigo || '').toUpperCase() : Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[rnd(24)]).join('');
      if (rota === 'entrar' && (!sala || sala.codigo !== codigo)) return erro(404, 'Não encontramos essa sala. No modo de apresentação, crie uma sala: dois pinguins-robô entram para jogar com você.');
      if (rota === 'criar') {
        sala = { codigo, dono: uid, euId: uid, estado: 'espera', jogadores: [{ id: uid, nome: eu.nickname, mao: [] }], log: [] };
        // Os robôs entram aos poucos, como pessoas de verdade
        BOTS.forEach((b, i) => setTimeout(() => { if (sala && sala.codigo === codigo && sala.estado === 'espera' && !sala.jogadores.some(j => j.id === b.id)) { sala.jogadores.push({ ...b, mao: [] }); emitir(); } }, 900 + i * 900));
      }
      return ok({ codigo });
    }
    if (rota === 'sair') { clearTimeout(roboTimer); sala = null; return ok({ ok: true }); }
    const s = minha(); if (!s || s.codigo !== String(corpo.codigo || '').toUpperCase()) return erro(404, 'Sala não encontrada.');
    let out = {};
    if (rota === 'iniciar') {
      if (s.dono !== uid) out = { erro: 'Só quem criou a sala pode começar.' };
      else if (s.estado === 'jogando') out = { erro: 'A partida já começou.' };
      else if (s.jogadores.length < 2) out = { erro: 'Espere os outros jogadores entrarem.' };
      else novaPartida(s);
    } else if (rota === 'jogar') out = jogar(s, uid, Number(corpo.carta), corpo.cor);
    else if (rota === 'comprar') out = comprar(s, uid);
    else if (rota === 'passar') out = passar(s, uid);
    else return erro(404, 'Rota não encontrada.');
    if (out.erro) return erro(400, out.erro);
    setTimeout(emitir, 0);
    return ok({ ok: true });
  }

  // EventSource falso para /api/mesa/eventos (o jogo usa tempo real via SSE)
  class EventSourceDemo {
    constructor(url) {
      this.url = url; this.readyState = 0; this.onmessage = null; this.onerror = null;
      this._ouvinte = v => { if (this.readyState !== 2 && this.onmessage) this.onmessage({ data: JSON.stringify(v) }); };
      decisao.then(m => {
        if (m === 'real' && EventSourceOriginal) { this._real = new EventSourceOriginal(url); this._real.onmessage = e => this.onmessage && this.onmessage(e); this._real.onerror = e => { this.readyState = this._real.readyState; this.onerror && this.onerror(e); }; this.readyState = 1; return; }
        this.readyState = 1; ouvintes.add(this._ouvinte); setTimeout(emitir, 0);
      });
    }
    close() { this.readyState = 2; ouvintes.delete(this._ouvinte); if (this._real) this._real.close(); }
    addEventListener(tipo, fn) { if (tipo === 'message') this.onmessage = fn; if (tipo === 'error') this.onerror = fn; }
  }
  window.EventSource = function (url, opcoes) {
    return /\/api\/mesa\/eventos/.test(String(url)) ? new EventSourceDemo(url) : new EventSourceOriginal(url, opcoes);
  };

  // ================= INTERCEPTA O fetch =================
  window.fetch = async function (entrada, opcoes = {}) {
    const url = typeof entrada === 'string' ? entrada : entrada.url;
    let u; try { u = new URL(url, location.href); } catch (e) { return fetchOriginal(entrada, opcoes); }
    if (!u.pathname.startsWith('/api/')) return fetchOriginal(entrada, opcoes);
    if ((await decisao) === 'real') return fetchOriginal(entrada, opcoes);

    const metodo = (opcoes.method || 'GET').toUpperCase();
    const cabecalhos = new Headers(opcoes.headers || {});
    let corpo = {};
    try { corpo = opcoes.body ? JSON.parse(opcoes.body) : {}; } catch (e) { return json(400, { erro: 'Requisição inválida.' }); }
    await atraso();
    try {
      const r = await rotear(metodo, u.pathname, u.searchParams, corpo || {}, cabecalhos.get('Authorization') || '');
      return json(r.status, r.dados);
    } catch (e) {
      console.error('[demo] erro na rota', u.pathname, e);
      return json(500, { erro: 'Erro interno no servidor. Tente novamente.' });
    }
  };

  // ================= SELO "MODO APRESENTAÇÃO" =================
  decisao.then(m => {
    if (m !== 'demo') return;
    const montar = () => {
      if (document.getElementById('selo-demo')) return;
      const D = window.PINGUINISMO_DADOS_DEMO;
      const selo = document.createElement('div');
      selo.id = 'selo-demo';
      selo.className = 'selo-demo';
      selo.setAttribute('role', 'note');
      selo.innerHTML = `<details><summary><span class="selo-ponto" aria-hidden="true"></span><span class="selo-longo">Modo apresentação</span><span class="selo-curto">Demo</span></summary>
        <div class="selo-corpo"><p>O site está usando um banco de dados de exemplo salvo neste navegador. Tudo funciona: publicar, comentar, votar e editar o perfil.</p>
        <p>Conta para entrar:<br><b>${D.CONTA_DEMO.usuario}</b> / <b>${D.CONTA_DEMO.senha}</b></p>
        <button type="button" onclick="restaurarDadosDemo()">Restaurar dados de exemplo</button></div></details>`;
      document.body.appendChild(selo);
    };
    const estilo = document.createElement('style');
    estilo.textContent = `
      .selo-demo{position:fixed;left:16px;bottom:16px;z-index:60;max-width:300px;font:inherit;font-size:.875rem;color:var(--ink,#16202a)}
      body:has(.nav-itens) .selo-demo{bottom:88px}
      .selo-demo summary{display:inline-flex;align-items:center;gap:8px;cursor:pointer;list-style:none;padding:7px 12px;border-radius:999px;background:var(--surface,#fff);border:1px solid var(--line,#d3dae1);font-weight:700;box-shadow:0 2px 8px rgba(16,21,26,.08)}
      .selo-demo summary::-webkit-details-marker{display:none}
      .selo-demo summary:focus-visible{outline:3px solid var(--focus,#0b63ce);outline-offset:2px}
      .selo-ponto{width:8px;height:8px;border-radius:50%;background:var(--ok,#1d7448)}
      .selo-corpo{margin-top:8px;padding:14px;border-radius:12px;background:var(--surface,#fff);border:1px solid var(--line,#d3dae1);box-shadow:0 8px 24px rgba(16,21,26,.12)}
      .selo-corpo p{margin:0 0 10px;line-height:1.45;color:var(--muted,#54606d)} .selo-corpo b{color:var(--ink,#16202a)}
      .selo-corpo button,.btn-demo-login{font:inherit;font-weight:700;cursor:pointer;border-radius:8px;padding:8px 12px;border:1px solid var(--line,#d3dae1);background:var(--surface-2,#e8edf1);color:var(--ink,#16202a)}
      .btn-demo-login{width:100%;margin-top:10px;padding:12px;background:var(--accent-soft,#dce9f0);border-color:transparent;color:var(--accent,#1c5a77)}
      .aviso-servidor{display:none!important}
      .selo-curto{display:none}
      @media (max-width:600px){.selo-demo{left:10px}.selo-demo summary{padding:5px 10px;font-size:.8rem}.selo-longo{display:none}.selo-curto{display:inline}.selo-demo[open] .selo-longo{display:inline}.selo-demo[open] .selo-curto{display:none}}`;
    const montarTudo = () => {
      if (!document.getElementById('estilo-demo')) { estilo.id = 'estilo-demo'; document.head.appendChild(estilo); }
      montar();
      // Na tela de login: um toque entra com a conta de exemplo
      const form = document.getElementById('form-login');
      if (form && !document.getElementById('btn-demo-login')) {
        const D = window.PINGUINISMO_DADOS_DEMO, b = document.createElement('button');
        b.type = 'button'; b.id = 'btn-demo-login'; b.className = 'btn-demo-login';
        b.textContent = 'Entrar com a conta de demonstração';
        b.onclick = () => { document.getElementById('username').value = D.CONTA_DEMO.usuario; document.getElementById('password').value = D.CONTA_DEMO.senha; form.requestSubmit(); };
        form.appendChild(b);
      }
    };
    // O login.html recria a página no DOMContentLoaded, então monta de novo no "load"
    if (document.readyState !== 'loading') montarTudo();
    document.addEventListener('DOMContentLoaded', montarTudo);
    window.addEventListener('load', montarTudo);
  });
})();
