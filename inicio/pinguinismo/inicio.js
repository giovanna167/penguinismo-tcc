/* inicio.js — topo da página inicial: números da comunidade e as conversas mais recentes.
   Usa as rotas /api/feed e /api/comunidades (do server.js ou do modo apresentação). */
async function carregarInicio() {
  const lista = document.getElementById('agora-lista');
  try {
    const [feed, comunidades] = await Promise.all([api('/api/feed?ordem=recentes'), api('/api/comunidades')]);
    const posts = comunidades.reduce((s, c) => s + Number(c.posts || 0), 0);
    const coms = comunidades.reduce((s, c) => s + Number(c.comentarios || 0), 0);
    document.getElementById('num-posts').textContent = formatarNumero(posts);
    document.getElementById('num-comentarios').textContent = formatarNumero(coms);

    const recentes = feed.slice(0, 4);
    if (!recentes.length) {
      lista.innerHTML = '<li class="agora-vazio">Ainda não há publicações. Escolha uma comunidade e comece a primeira conversa.</li>';
      return;
    }
    lista.innerHTML = recentes.map(p => {
      postDoBanco(p, true); // guarda no cache para abrir o post sem recarregar
      return `<li><button class="agora-item" onclick="abrirPostGlobal(${Number(p.id_post)})">
        ${htmlAvatarUsuario(p.nickname, p.avatar, 'avatar-p')}
        <span class="agora-corpo"><span class="agora-meta"><b>${escaparHTML(p.categoria)}</b> <span>${escaparHTML(tempoDesde(p.data_postagem))}</span></span>
        <span class="agora-titulo">${escaparHTML(p.titulo_post)}</span>
        <span class="agora-info">@${escaparHTML(nomeVisivel(p.nickname))}, ${p.total_comentarios} ${Number(p.total_comentarios) === 1 ? 'resposta' : 'respostas'}</span></span>
      </button></li>`;
    }).join('');
  } catch (erro) {
    lista.innerHTML = '<li class="agora-vazio">Não foi possível carregar as conversas. Confira se o servidor está ligado.</li>';
  }
}
carregarInicio();
