// salas.js — "Cartas Coloridas": jogo de cartas online para 2 a 6 pessoas (estilo Uno, com regras próprias).
// O servidor é quem manda: embaralha, confere cada jogada e só mostra a cada pessoa as cartas dela.
// Tempo real via SSE (EventSource), então não precisa instalar nada além do que o projeto já usa.
const crypto = require('crypto');
const CORES = ['azul', 'verde', 'amarelo', 'vermelho'];
const MAX_JOGADORES = 6;

// ================= MOTOR DO JOGO (funções puras, testáveis sem servidor) =================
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
function embaralhar(a) { for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function aviso(s, texto) { s.log = (s.log || []).concat(texto).slice(-6); }
function nomeCarta(c) { return c.cor === 'curinga' ? (c.valor === '+4' ? 'um curinga +4' : 'um curinga') : c.valor + ' ' + c.cor; }
function topo(s) { return s.descarte[s.descarte.length - 1]; }
function jogavel(s, c) { return c.cor === 'curinga' || c.cor === s.cor || c.valor === topo(s).valor; }
function avancar(s, n) { const t = s.jogadores.length; s.vez = (((s.vez + s.sentido * n) % t) + t) % t; }
function tirar(s) {
  if (!s.baralho.length && s.descarte.length > 1) { const t = s.descarte.pop(); s.baralho = embaralhar(s.descarte); s.descarte = [t]; }
  return s.baralho.pop() || null;
}
function novaPartida(s) {
  s.baralho = embaralhar(criarBaralho()); s.descarte = []; s.sentido = 1; s.vencedor = null; s.comprou = false; s.log = [];
  s.jogadores.forEach(j => { j.mao = []; });
  for (let i = 0; i < 7; i++) s.jogadores.forEach(j => j.mao.push(s.baralho.pop()));
  const k = s.baralho.findIndex(c => /^\d$/.test(c.valor));
  s.descarte.push(s.baralho.splice(k, 1)[0]);
  s.cor = topo(s).cor; s.vez = 0; s.estado = 'jogando';
  aviso(s, 'A partida começou. Não há tempo limite.');
}
function daVez(s, uid) {
  if (s.estado !== 'jogando') return { erro: 'A partida não está em andamento.' };
  const j = s.jogadores[s.vez];
  if (j.id !== uid) return { erro: 'Ainda não é a sua vez.' };
  return { j };
}
function jogar(s, uid, cartaId, corEsc) {
  const v = daVez(s, uid); if (v.erro) return v; const j = v.j;
  const k = j.mao.findIndex(c => c.id === cartaId);
  if (k < 0) return { erro: 'Essa carta não está na sua mão.' };
  const c = j.mao[k];
  if (!jogavel(s, c)) return { erro: 'Essa carta não combina com a da mesa.' };
  if (c.cor === 'curinga' && !CORES.includes(corEsc)) return { erro: 'Escolha uma cor para o curinga.' };
  j.mao.splice(k, 1); s.descarte.push(c); s.cor = c.cor === 'curinga' ? corEsc : c.cor; s.comprou = false;
  let msg = `${j.nome} jogou ${nomeCarta(c)}` + (c.cor === 'curinga' ? ` e escolheu ${corEsc}` : '') + '.';
  if (!j.mao.length) { s.estado = 'fim'; s.vencedor = j.id; aviso(s, msg); aviso(s, `${j.nome} ficou sem cartas e venceu!`); return { ok: true }; }
  const n = s.jogadores.length, prox = s.jogadores[(((s.vez + s.sentido) % n) + n) % n];
  let passos = 1;
  if (c.valor === 'pular') passos = 2;
  else if (c.valor === 'inverter') { s.sentido *= -1; passos = n === 2 ? 2 : 1; }
  else if (c.valor === '+2' || c.valor === '+4') {
    const q = c.valor === '+2' ? 2 : 4;
    for (let i = 0; i < q; i++) { const t = tirar(s); if (t) prox.mao.push(t); }
    msg += ` ${prox.nome} comprou ${q} e passou a vez.`; passos = 2;
  }
  aviso(s, msg); avancar(s, passos); return { ok: true };
}
function comprar(s, uid) {
  const v = daVez(s, uid); if (v.erro) return v; const j = v.j;
  if (s.comprou) return { erro: 'Você já comprou nesta vez. Jogue a carta ou toque em Passar.' };
  const t = tirar(s);
  if (!t) { aviso(s, 'Acabaram as cartas para comprar. A vez passou.'); avancar(s, 1); return { ok: true }; }
  j.mao.push(t);
  if (jogavel(s, t)) { s.comprou = true; aviso(s, `${j.nome} comprou uma carta.`); }
  else { s.comprou = false; aviso(s, `${j.nome} comprou uma carta e passou a vez.`); avancar(s, 1); }
  return { ok: true };
}
function passar(s, uid) {
  const v = daVez(s, uid); if (v.erro) return v;
  if (!s.comprou) return { erro: 'Compre uma carta antes de passar.' };
  s.comprou = false; aviso(s, `${v.j.nome} passou a vez.`); avancar(s, 1); return { ok: true };
}
function sair(s, uid) {
  const i = s.jogadores.findIndex(j => j.id === uid); if (i < 0) return;
  const [j] = s.jogadores.splice(i, 1);
  if (s.dono === uid && s.jogadores.length) s.dono = s.jogadores[0].id;
  if (s.estado !== 'jogando') return;
  s.baralho = embaralhar(s.baralho.concat(j.mao || []));
  if (s.jogadores.length < 2) { s.estado = 'fim'; s.vencedor = s.jogadores[0] ? s.jogadores[0].id : null; aviso(s, `${j.nome} saiu. A partida terminou.`); return; }
  if (i < s.vez) s.vez--; s.vez %= s.jogadores.length; s.comprou = false; aviso(s, `${j.nome} saiu da partida.`);
}
function visao(s, uid) {
  const eu = s.jogadores.find(j => j.id === uid);
  const vezJ = s.estado === 'jogando' ? s.jogadores[s.vez] : null;
  const minhaVez = !!vezJ && vezJ.id === uid;
  return {
    codigo: s.codigo, estado: s.estado, dono: s.dono, eu: uid, vez: vezJ && vezJ.id, cor: s.cor, sentido: s.sentido,
    topo: s.descarte && s.descarte.length ? topo(s) : null, baralho: s.baralho ? s.baralho.length : 0,
    vencedor: s.vencedor, comprou: minhaVez && !!s.comprou, log: (s.log || []).slice(-4),
    jogadores: s.jogadores.map(j => ({ id: j.id, nome: j.nome, cartas: j.mao ? j.mao.length : 0, conectado: j.conectado !== false })),
    mao: eu && eu.mao ? eu.mao : [], jogaveis: minhaVez ? eu.mao.filter(c => jogavel(s, c)).map(c => c.id) : []
  };
}

// ================= ROTAS (/api/mesa) =================
module.exports = function criarRotas({ JWT_SECRET }) {
  const express = require('express'), jwt = require('jsonwebtoken');
  const r = express.Router(), salas = new Map();
  const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

  r.use((req, res, next) => {
    const h = req.headers.authorization || '', t = h.startsWith('Bearer ') ? h.slice(7) : req.query.t;
    try { const d = jwt.verify(String(t), JWT_SECRET, { algorithms: ['HS256'] }); req.u = { id: d.tipo + ':' + d.id, nome: d.nickname }; next(); }
    catch (e) { res.status(401).json({ erro: 'Faça login novamente.' }); }
  });

  const salaDe = uid => [...salas.values()].find(s => s.jogadores.some(j => j.id === uid));
  const achar = req => salas.get(String((req.body && req.body.codigo) || req.query.codigo || '').toUpperCase().slice(0, 4));
  function emitir(s) {
    s.ultimo = Date.now();
    for (const c of s.clientes) c.res.write('data: ' + JSON.stringify(visao(s, c.uid)) + '\n\n');
  }
  function apagarSeVazia(s) { if (!s.jogadores.length) salas.delete(s.codigo); }
  function agir(req, res, fn) {
    const s = achar(req);
    if (!s || !s.jogadores.some(j => j.id === req.u.id)) return res.status(404).json({ erro: 'Sala não encontrada.' });
    const out = fn(s) || {};
    if (out.erro) return res.status(400).json(out);
    emitir(s); res.json({ ok: true });
  }

  r.get('/minha', (req, res) => { const s = salaDe(req.u.id); res.json({ codigo: s ? s.codigo : null }); });

  r.post('/criar', (req, res) => {
    const velha = salaDe(req.u.id);
    if (velha && velha.estado === 'jogando') return res.status(409).json({ erro: 'Você já está em uma partida.', codigo: velha.codigo });
    if (velha) { sair(velha, req.u.id); emitir(velha); apagarSeVazia(velha); }
    let codigo; do { codigo = Array.from({ length: 4 }, () => LETRAS[crypto.randomInt(LETRAS.length)]).join(''); } while (salas.has(codigo));
    const s = { codigo, dono: req.u.id, estado: 'espera', jogadores: [{ id: req.u.id, nome: req.u.nome, mao: [] }], clientes: new Set(), ultimo: Date.now() };
    salas.set(codigo, s); res.json({ codigo });
  });

  r.post('/entrar', (req, res) => {
    const s = achar(req);
    if (!s) return res.status(404).json({ erro: 'Não encontramos essa sala. Confira o código.' });
    if (s.jogadores.some(j => j.id === req.u.id)) return res.json({ codigo: s.codigo });
    if (s.estado === 'jogando') return res.status(400).json({ erro: 'Essa partida já começou.' });
    if (s.jogadores.length >= MAX_JOGADORES) return res.status(400).json({ erro: 'A sala está cheia (6 pessoas).' });
    const velha = salaDe(req.u.id);
    if (velha && velha.estado === 'jogando') return res.status(409).json({ erro: 'Você já está em uma partida.', codigo: velha.codigo });
    if (velha) { sair(velha, req.u.id); emitir(velha); apagarSeVazia(velha); }
    s.jogadores.push({ id: req.u.id, nome: req.u.nome, mao: [] }); s.estado = s.estado === 'fim' ? 'espera' : s.estado;
    emitir(s); res.json({ codigo: s.codigo });
  });

  r.get('/eventos', (req, res) => {
    const s = achar(req);
    if (!s || !s.jogadores.some(j => j.id === req.u.id)) return res.status(404).end();
    res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.flushHeaders();
    const c = { uid: req.u.id, res }; s.clientes.add(c);
    s.jogadores.find(j => j.id === c.uid).conectado = true;
    emitir(s);
    const bat = setInterval(() => res.write(': ok\n\n'), 25000);
    req.on('close', () => {
      clearInterval(bat); s.clientes.delete(c);
      const j = s.jogadores.find(x => x.id === c.uid);
      if (j && ![...s.clientes].some(x => x.uid === c.uid)) { j.conectado = false; emitir(s); }
    });
  });

  r.post('/iniciar', (req, res) => agir(req, res, s => {
    if (s.dono !== req.u.id) return { erro: 'Só quem criou a sala pode começar.' };
    if (s.estado === 'jogando') return { erro: 'A partida já começou.' };
    if (s.jogadores.length < 2) return { erro: 'Chame pelo menos mais uma pessoa.' };
    novaPartida(s);
  }));
  r.post('/jogar', (req, res) => agir(req, res, s => jogar(s, req.u.id, Number(req.body.carta), req.body.cor)));
  r.post('/comprar', (req, res) => agir(req, res, s => comprar(s, req.u.id)));
  r.post('/passar', (req, res) => agir(req, res, s => passar(s, req.u.id)));
  r.post('/sair', (req, res) => {
    const s = achar(req);
    if (s) { sair(s, req.u.id); for (const c of [...s.clientes]) if (c.uid === req.u.id) { s.clientes.delete(c); c.res.end(); } emitir(s); apagarSeVazia(s); }
    res.json({ ok: true });
  });

  setInterval(() => { for (const s of salas.values()) if (Date.now() - s.ultimo > 2 * 3600 * 1000) { s.clientes.forEach(c => c.res.end()); salas.delete(s.codigo); } }, 10 * 60 * 1000).unref();
  return r;
};
module.exports.motor = { criarBaralho, novaPartida, jogar, comprar, passar, sair, visao, jogavel, CORES };
