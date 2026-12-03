// social.js — Explorar e Perfil com dados reais do servidor
// (posts de todas as comunidades, pessoas, comunidades ativas, perfil, publicações e respostas)

const cachePosts = {};   // todo post já carregado, pelo id (para abrir de qualquer tela)
let origemPost = null;   // de onde a pessoa abriu o post (para o botão Voltar)

// ================= APOIO =================

function abaAtual() {
  const aba = document.querySelector('.aba-conteudo.active');
  return aba ? aba.id : 'aba-home';
}

// Converte o formato do banco para o formato que htmlDoPost entende
function postDoBanco(p, mostrarComunidade) {
  meusVotos['post_' + p.id_post] = p.meu_voto || 0;
  const post = {
    id: p.id_post,
    autor: p.nickname || 'anônimo',
    avatar: p.avatar,
    tempo: tempoDesde(p.data_postagem),
    titulo: p.titulo_post,
    texto: p.conteudo_post,
    comentarios: p.total_comentarios || 0,
    votos: p.votos || 0,
    categoria: p.categoria,
    mostrarComunidade: mostrarComunidade
  };
  cachePosts[post.id] = post;
  return post;
}

function htmlVazio(texto, botao) {
  return `<div class="empty-state">${escaparHTML(texto)}${botao || ''}</div>`;
}

function htmlServidorDesligado() {
  return htmlVazio('Não foi possível falar com o servidor. Ele está ligado? (node server.js)');
}

// ================= PEÇAS NO VISUAL DA 1ª VERSÃO =================

const ICONE_CORACAO = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
const ICONE_CALENDARIO = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>';

// Curtir = voto para cima. Usa a mesma API e a mesma tabela Votos dos fóruns.
function htmlCurtir(tipo, id, total) {
  const curtido = meuVoto(tipo, id) === 1;
  return `<span class="votos votos-coracao ${curtido ? 'subiu' : ''}" data-tipo="${tipo}" data-id="${id}" data-total="${total}"><button class="cima ${curtido ? 'ativo' : ''}" aria-label="Curtir" onclick="votar(event, '${tipo}', ${id}, 1)">${ICONE_CORACAO}</button><b>${formatarNumero(total)}</b><button class="baixo" hidden tabindex="-1" aria-hidden="true"></button></span>`;
}

function htmlAcoes(post) {
  return `<div class="acoes">
      ${htmlCurtir('post', post.id, post.votos)}
      <button aria-label="Comentários" onclick="event.stopPropagation(); abrirPostGlobal(${post.id})">${ICONE.comentario} <span>${formatarNumero(post.comentarios)}</span></button>
      <button aria-label="Compartilhar" onclick="compartilhar(event)">${ICONE.compartilhar}</button>
    </div>`;
}

function semEspacos(texto) {
  return String(texto).replace(/[^A-Za-zÀ-ÿ0-9]/g, '');
}

function abrirPeloTeclado(evento, id) {
  if (evento.target === evento.currentTarget && (evento.key === 'Enter' || evento.key === ' ')) {
    evento.preventDefault();
    abrirPostGlobal(id);
  }
}

// Post do Explorar (formato da 1ª versão: autor, título, texto, hashtag da comunidade)
function htmlExpPost(post) {
  return `
    <article class="exp-post clicavel" tabindex="0" onclick="abrirPostGlobal(${post.id})" onkeydown="abrirPeloTeclado(event, ${post.id})">
      <div class="exp-post-topo">${htmlAvatarUsuario(post.autor, post.avatar, 'avatar')}<b>u/${escaparHTML(nomeVisivel(post.autor))}</b> • ${escaparHTML(post.tempo)}</div>
      <h3>${escaparHTML(post.titulo)}</h3>
      <p>${escaparHTML(post.texto)}</p>
      <div class="hashtags"><button class="tag-comunidade" data-comunidade="${escaparHTML(post.categoria)}" onclick="event.stopPropagation(); abrirForumPorNome(this.dataset.comunidade)">#${escaparHTML(semEspacos(post.categoria))}</button></div>
      ${htmlAcoes(post)}
    </article>`;
}

// Post do Perfil (formato da 1ª versão: avatar, nome @arroba · tempo, texto, ações)
function htmlPerfilPost(post, usuario) {
  return `
    <article class="perfil-post clicavel" tabindex="0" onclick="abrirPostGlobal(${post.id})" onkeydown="abrirPeloTeclado(event, ${post.id})">
      ${htmlAvatarUsuario(usuario.nickname, usuario.avatar, 'avatar')}
      <div class="perfil-post-corpo">
        <div class="topo"><b>${escaparHTML(nomeVisivel(usuario.nickname))}</b> @${escaparHTML(usuario.nickname)} · ${escaparHTML(post.tempo)} · em <b>${escaparHTML(post.categoria)}</b></div>
        <p><strong>${escaparHTML(post.titulo)}</strong><br>${escaparHTML(post.texto)}</p>
        ${htmlAcoes(post)}
      </div>
    </article>`;
}

function htmlTendencia(c) {
  return `
    <div class="trend" role="button" tabindex="0" data-comunidade="${escaparHTML(c.categoria)}" onclick="abrirForumPorNome(this.dataset.comunidade)" onkeydown="if (event.key === 'Enter') this.click()">
      <small>${escaparHTML(c.categoria)} · Em alta</small>
      <strong>#${escaparHTML(semEspacos(c.categoria))}</strong>
      <span>${c.posts} ${c.posts === 1 ? 'publicação' : 'publicações'} · ${c.comentarios} ${c.comentarios === 1 ? 'comentário' : 'comentários'}</span>
    </div>`;
}

// ================= ABRIR UM POST DE QUALQUER LUGAR =================

async function abrirPostGlobal(id) {
  let post = cachePosts[id] || postsCarregados[id];

  if (!post) {
    try {
      post = postDoBanco(await api('/api/postagens/' + id), false);
    } catch (erro) {
      mostrarToast(erro.message === 'Failed to fetch' ? 'Servidor desligado.' : erro.message);
      return;
    }
  }

  origemPost = abaAtual();
  if (post.categoria) forumAtual = post.categoria;
  postsCarregados[id] = post;

  await abrirPost(id);

  const rotulos = { 'aba-explorar': 'Voltar para Explorar', 'aba-perfil': 'Voltar para o perfil' };
  document.getElementById('post-voltar-nome').textContent = rotulos[origemPost] || 'Voltar para ' + forumAtual;
}

window.voltarParaForum = function () {
  if (origemPost === 'aba-explorar' || origemPost === 'aba-perfil') {
    mudarAba(origemPost);
    if (origemPost === 'aba-explorar') carregarExplorar();
    return;
  }
  abrirForumPorNome(forumAtual);
};

// ================= EXPLORAR =================

let explorarCarregado = false;

async function carregarExplorar() {
  const recentes = document.getElementById('feed-recentes');
  const emAlta = document.getElementById('feed-em-alta');
  const pessoas = document.getElementById('lista-pessoas');
  const lateralComunidades = document.getElementById('lateral-comunidades');

  if (!explorarCarregado) recentes.innerHTML = '<p class="carregando">Carregando publicações…</p>';

  try {
    const [listaRecentes, listaEmAlta, listaPessoas, comunidadesAtivas, todasComunidades] = await Promise.all([
      api('/api/feed?ordem=recentes'),
      api('/api/feed?ordem=em-alta'),
      api('/api/pessoas'),
      api('/api/em-alta'),
      api('/api/comunidades')
    ]);

    document.getElementById('tendencias').innerHTML = comunidadesAtivas.slice(0, 4).map(htmlTendencia).join('');

    recentes.innerHTML = listaRecentes.length
      ? listaRecentes.map(p => htmlExpPost(postDoBanco(p, true))).join('')
      : htmlVazio('Ainda não há publicações.');

    emAlta.innerHTML = listaEmAlta.length
      ? listaEmAlta.map(p => htmlExpPost(postDoBanco(p, true))).join('')
      : htmlVazio('Ainda não há publicações.');

    pessoas.innerHTML = listaPessoas.length
      ? listaPessoas.map(htmlPessoa).join('')
      : htmlVazio('Ninguém por aqui ainda.');

    lateralComunidades.innerHTML = comunidadesAtivas.slice(0, 4).map(htmlTendencia).join('');

    document.getElementById('lateral-populares').innerHTML = todasComunidades.map(c => `
      <div class="comunidade-item" role="button" tabindex="0" data-comunidade="${escaparHTML(c.categoria)}" onclick="abrirForumPorNome(this.dataset.comunidade)" onkeydown="if (event.key === 'Enter') this.click()">
        <strong>r/${escaparHTML(semEspacos(c.categoria))}</strong>
        <span>${c.posts} ${c.posts === 1 ? 'publicação' : 'publicações'}</span>
      </div>`).join('');

    explorarCarregado = true;
    pesquisarExplorar(document.getElementById('busca-explorar').value);
  } catch (erro) {
    recentes.innerHTML = htmlServidorDesligado();
    emAlta.innerHTML = htmlServidorDesligado();
    pessoas.innerHTML = htmlServidorDesligado();
    lateralComunidades.innerHTML = '';
    document.getElementById('lateral-populares').innerHTML = '';
    document.getElementById('tendencias').innerHTML = '';
  }
}

function htmlPessoa(pessoa) {
  return `
    <div class="pessoa">
      ${htmlAvatarUsuario(pessoa.nickname, pessoa.avatar, 'avatar')}
      <div>
        <strong>${escaparHTML(nomeVisivel(pessoa.nickname))}</strong>
        <small>${pessoa.bio ? escaparHTML(pessoa.bio) : pessoa.total_posts + ' ' + (pessoa.total_posts === 1 ? 'publicação' : 'publicações')}</small>
      </div>
    </div>`;
}

// Busca dentro do que está carregado no Explorar (posts e pessoas)
window.pesquisarExplorar = function (texto) {
  const termo = normalizarBusca(texto || '');
  document.querySelectorAll('#aba-explorar .exp-post, #aba-explorar .pessoa, #painel-para-voce .trend').forEach(item => {
    item.hidden = termo !== '' && !normalizarBusca(item.textContent).includes(termo);
  });
};

// ================= PERFIL =================

const mesesAno = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function botaoEntrar() {
  return `<button class="primary-btn" onclick="window.location.href='login.html'">Entrar</button>`;
}

window.atualizarPerfil = async function () {
  const usuario = usuarioLogado();
  const nome = document.getElementById('perfil-nome');
  const arroba = document.getElementById('perfil-arroba');
  const bio = document.getElementById('perfil-bio');
  const status = document.getElementById('perfil-status');
  const numeros = document.getElementById('perfil-numeros');
  const publicacoes = document.getElementById('perfil-publicacoes');
  const respostas = document.getElementById('perfil-respostas');
  const auth = document.getElementById('perfil-auth');

  auth.textContent = usuario ? 'Sair' : 'Entrar';
  auth.onclick = usuario ? sair : () => { window.location.href = 'login.html'; };
  atualizarAvatares();

  // Visitante
  if (!usuario || !usuario.token) {
    nome.textContent = 'Visitante';
    arroba.textContent = '';
    bio.textContent = 'Entre na sua conta para ver seu perfil, suas publicações e suas respostas.';
    status.textContent = '';
    numeros.hidden = true;
    publicacoes.innerHTML = htmlVazio('Você ainda não entrou.', botaoEntrar());
    respostas.innerHTML = htmlVazio('Você ainda não entrou.', botaoEntrar());
    return;
  }

  nome.textContent = nomeVisivel(usuario.nickname);
  arroba.textContent = '@' + usuario.nickname;

  // Especialistas ainda não publicam (o banco liga posts só à tabela Usuarios)
  if (usuario.tipo !== 'autista') {
    bio.textContent = 'Conta de especialista.';
    status.textContent = '';
    numeros.hidden = true;
    publicacoes.innerHTML = htmlVazio('Contas de especialista ainda não publicam nem comentam.');
    respostas.innerHTML = '';
    return;
  }

  try {
    const [eu, meusPosts, meusComentarios] = await Promise.all([
      api('/api/eu'),
      api('/api/eu/postagens'),
      api('/api/eu/comentarios')
    ]);

    // O ícone que vale é o do banco (pode ter sido trocado em outro computador)
    if ((eu.avatar || 0) !== (usuario.avatar || 0)) {
      usuario.avatar = eu.avatar || 0;
      localStorage.setItem('usuarioLogado', JSON.stringify(usuario));
      atualizarAvatares();
    }

    bio.textContent = eu.bio || 'Você ainda não escreveu uma bio. Toque em Editar perfil.';
    bio.classList.toggle('bio-vazia', !eu.bio);
    const desde = new Date(eu.data_cadastro);
    status.innerHTML = ICONE_CALENDARIO + ' Entrou no Pinguinismo em ' + mesesAno[desde.getMonth()] + ' de ' + desde.getFullYear();

    numeros.hidden = false;
    document.getElementById('perfil-num-posts').textContent = formatarNumero(eu.total_posts);
    document.getElementById('perfil-num-comentarios').textContent = formatarNumero(eu.total_comentarios);
    document.getElementById('perfil-num-votos').textContent = formatarNumero(Number(eu.votos_recebidos));

    publicacoes.innerHTML = meusPosts.length
      ? meusPosts.map(p => htmlPerfilPost(postDoBanco(p, true), { nickname: usuario.nickname, avatar: eu.avatar })).join('')
      : htmlVazio('Você ainda não publicou. Entre numa comunidade e escreva o primeiro post.');

    meusComentarios.forEach(c => meusVotos['comentario_' + c.id_comentario] = c.meu_voto || 0);
    respostas.innerHTML = meusComentarios.length
      ? meusComentarios.map(c => `
          <article class="perfil-post clicavel" tabindex="0" onclick="abrirPostGlobal(${c.id_post})" onkeydown="abrirPeloTeclado(event, ${c.id_post})">
            ${htmlAvatarUsuario(usuario.nickname, eu.avatar, 'avatar')}
            <div class="perfil-post-corpo">
              <div class="topo"><b>${escaparHTML(nomeVisivel(usuario.nickname))}</b> @${escaparHTML(usuario.nickname)} · ${tempoDesde(c.data_comentario)} · respondendo em <b>${escaparHTML(c.titulo_post)}</b></div>
              <p>${escaparHTML(c.conteudo)}</p>
              <div class="acoes">${htmlCurtir('comentario', c.id_comentario, c.votos)}</div>
            </div>
          </article>`).join('')
      : htmlVazio('Você ainda não comentou em nenhum post.');
  } catch (erro) {
    if (erro.message === 'Sessão expirada.') return;
    publicacoes.innerHTML = htmlServidorDesligado();
    respostas.innerHTML = htmlServidorDesligado();
  }

  if (typeof renderizarSalvos === 'function') renderizarSalvos();
};

// Editar a bio (salva no banco)
window.editarPerfil = function () {
  if (!exigirLogin('editar seu perfil')) return;
  const bio = document.getElementById('perfil-bio');
  document.getElementById('editar-bio').value = bio.classList.contains('bio-vazia') ? '' : bio.textContent;
  abrirModalInterface('modal-bio');
  document.getElementById('editar-bio').focus();
};

window.salvarBio = async function () {
  const texto = document.getElementById('editar-bio').value.trim();
  try {
    await api('/api/eu', { method: 'PUT', body: JSON.stringify({ bio: texto }) });
    fecharModalInterface('modal-bio');
    mostrarToast('Perfil atualizado.');
    atualizarPerfil();
  } catch (erro) {
    mostrarToast(erro.message === 'Failed to fetch' ? 'Servidor desligado.' : erro.message);
  }
};

// ================= CATÁLOGO: TODAS AS COMUNIDADES EM DESTAQUE =================
// Os 30 cards ficam sempre visíveis, separados por grupo (Games, Cultura, Ciência, Vida real),
// e cada card mostra quantas publicações e comentários a comunidade tem.

function montarGruposDoCatalogo() {
  const grade = document.querySelector('#aba-home .cards');
  if (!grade || typeof gruposComunidades === 'undefined') return;

  const grupos = document.createElement('div');
  grupos.className = 'catalogo-grupos';

  Object.keys(gruposComunidades).forEach(nomeGrupo => {
    const membros = comunidades.filter(c => c.categoria === nomeGrupo);
    const secao = document.createElement('section');
    secao.className = 'grupo-comunidades';
    secao.dataset.grupo = nomeGrupo;
    secao.innerHTML = `<div class="grupo-topo"><h3>${escaparHTML(nomeGrupo)}</h3><span>${membros.length} comunidades</span></div><div class="cards"></div>`;
    membros.forEach(c => {
      const estatistica = document.createElement('span');
      estatistica.className = 'card-stats';
      estatistica.dataset.comunidade = c.nome;
      c.card.querySelector('.card-content').append(estatistica);
      secao.querySelector('.cards').append(c.card);
    });
    grupos.append(secao);
  });

  grade.replaceWith(grupos);
}

// Esconde o título do grupo quando a busca/filtro não deixa nenhum card dele
function atualizarGruposDoCatalogo() {
  document.querySelectorAll('.grupo-comunidades').forEach(secao => {
    secao.hidden = !secao.querySelector('.card-link:not([hidden])');
  });
}

const filtrarComunidadesOriginal = filtrarComunidades;
window.filtrarComunidades = function () {
  filtrarComunidadesOriginal();
  atualizarGruposDoCatalogo();
};

async function carregarNumerosDasComunidades() {
  try {
    const lista = await api('/api/comunidades');
    const porNome = Object.fromEntries(lista.map(c => [c.categoria, c]));
    document.querySelectorAll('.card-stats').forEach(el => {
      const c = porNome[el.dataset.comunidade];
      el.textContent = c
        ? `${c.posts} ${c.posts === 1 ? 'publicação' : 'publicações'} · ${c.comentarios} ${c.comentarios === 1 ? 'comentário' : 'comentários'}`
        : 'Seja a primeira pessoa a publicar';
    });
  } catch (erro) {
    // servidor desligado: os cards ficam sem os números
  }
}

montarGruposDoCatalogo();
carregarNumerosDasComunidades();

// ================= AVISO: SERVIDOR OU BANCO COM PROBLEMA =================
// Sem servidor, votos, comentários, Explorar e login não funcionam.
// Em vez de a pessoa achar que "está quebrado", a página explica o que fazer.

async function checarServidor() {
  let mensagem = '';
  try {
    const saude = await api('/api/saude');
    if (!saude.banco) mensagem = 'O servidor está ligado, mas o banco de dados não está pronto. Rode o arquivo banco/instalar_tudo.sql no MySQL e reinicie o node server.js.';
  } catch (erro) {
    mensagem = 'O servidor está desligado. No terminal, dentro da pasta do projeto, rode: node server.js — depois abra http://localhost:3000';
  }

  let aviso = document.getElementById('aviso-servidor');
  if (!mensagem) {
    if (aviso) aviso.remove();
    return;
  }
  if (!aviso) {
    aviso = document.createElement('div');
    aviso.id = 'aviso-servidor';
    aviso.className = 'aviso-servidor';
    aviso.setAttribute('role', 'status');
    document.querySelector('header').after(aviso);
  }
  aviso.innerHTML = `<span>${escaparHTML(mensagem)}</span><button class="secondary-btn" onclick="checarServidor()">Tentar de novo</button>`;
}

checarServidor();

// ================= LIGAÇÕES COM AS ABAS =================

document.addEventListener('pinguinismo:aba', evento => {
  if (evento.detail === 'aba-explorar') carregarExplorar();
  if (evento.detail === 'aba-home') carregarNumerosDasComunidades();
});

if (abaAtual() === 'aba-perfil') atualizarPerfil();
