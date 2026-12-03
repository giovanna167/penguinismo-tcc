const ICONES_PERFIL = [
  {
    "id": 1,
    "nome": "Carinho",
    "src": "img/avatares/pinguim-01.png"
  },
  {
    "id": 2,
    "nome": "Boas-vindas",
    "src": "img/avatares/pinguim-02.png"
  },
  {
    "id": 3,
    "nome": "Aventureiro",
    "src": "img/avatares/pinguim-03.png"
  },
  {
    "id": 4,
    "nome": "Herói verde",
    "src": "img/avatares/pinguim-04.png"
  },
  {
    "id": 5,
    "nome": "Explorador",
    "src": "img/avatares/pinguim-05.png"
  },
  {
    "id": 6,
    "nome": "Ninja",
    "src": "img/avatares/pinguim-06.png"
  },
  {
    "id": 7,
    "nome": "Feiticeiro",
    "src": "img/avatares/pinguim-07.png"
  },
  {
    "id": 8,
    "nome": "Guerreiro",
    "src": "img/avatares/pinguim-08.png"
  },
  {
    "id": 9,
    "nome": "Asas amarelas",
    "src": "img/avatares/pinguim-09.png"
  },
  {
    "id": 10,
    "nome": "Espacial",
    "src": "img/avatares/pinguim-10.png"
  },
  {
    "id": 11,
    "nome": "Guerreiro do gelo",
    "src": "img/avatares/pinguim-11.png"
  },
  {
    "id": 12,
    "nome": "Unicórnio",
    "src": "img/avatares/pinguim-12.png"
  },
  {
    "id": 13,
    "nome": "Do campo",
    "src": "img/avatares/pinguim-13.png"
  },
  {
    "id": 14,
    "nome": "Festa",
    "src": "img/avatares/pinguim-14.png"
  },
  {
    "id": 15,
    "nome": "Elegante",
    "src": "img/avatares/pinguim-15.png"
  },
  {
    "id": 16,
    "nome": "Arco-íris",
    "src": "img/avatares/pinguim-16.png"
  },
  {
    "id": 17,
    "nome": "Super-herói",
    "src": "img/avatares/pinguim-17.png"
  },
  {
    "id": 18,
    "nome": "Heroína",
    "src": "img/avatares/pinguim-18.png"
  },
  {
    "id": 19,
    "nome": "Brincalhão",
    "src": "img/avatares/pinguim-19.png"
  },
  {
    "id": 20,
    "nome": "Da noite",
    "src": "img/avatares/pinguim-20.png"
  },
  {
    "id": 21,
    "nome": "Velocista",
    "src": "img/avatares/pinguim-21.png"
  },
  {
    "id": 22,
    "nome": "Mago",
    "src": "img/avatares/pinguim-22.png"
  },
  {
    "id": 23,
    "nome": "Cavaleiro de luz",
    "src": "img/avatares/pinguim-23.png"
  },
  {
    "id": 24,
    "nome": "Bambu",
    "src": "img/avatares/pinguim-24.png"
  },
  {
    "id": 25,
    "nome": "Exploradora",
    "src": "img/avatares/pinguim-25.png"
  },
  {
    "id": 26,
    "nome": "Três espadas",
    "src": "img/avatares/pinguim-26.png"
  },
  {
    "id": 27,
    "nome": "Olhar azul",
    "src": "img/avatares/pinguim-27.png"
  },
  {
    "id": 28,
    "nome": "Ninja das sombras",
    "src": "img/avatares/pinguim-28.png"
  }
];

// ================= ÍCONES DE PERFIL =================
// O ícone escolhido fica salvo no banco (coluna Usuarios.avatar),
// então aparece para todo mundo nos posts e comentários. 0 = usar a inicial.

function iconePorId(id) {
  return ICONES_PERFIL.find(i => i.id === Number(id)) || null;
}

function nomeVisivel(nickname) {
  return String(nickname || '?').replace(/^(usua_|espec_)/, '');
}

// Avatar de qualquer pessoa (posts, comentários, lista de pessoas)
function htmlAvatarUsuario(nickname, avatarId, classe) {
  const icone = iconePorId(avatarId);
  if (icone) return `<span class="${classe} tem-icone"><img src="${icone.src}" alt="" loading="lazy"></span>`;
  return `<span class="${classe}">${escaparHTML(nomeVisivel(nickname).slice(0, 1).toUpperCase())}</span>`;
}

let iconePerfilPendente = 0;

function idIconePerfil() {
  const usuario = usuarioLogado();
  return usuario && iconePorId(usuario.avatar) ? Number(usuario.avatar) : 0;
}

function iconePerfilAtual() {
  return iconePorId(idIconePerfil());
}

function preencherAvatar(el, icone, nome) {
  el.replaceChildren();
  el.classList.toggle('tem-icone', Boolean(icone));
  if (icone) {
    const img = document.createElement('img');
    img.src = icone.src;
    img.alt = '';
    img.className = 'profile-icon-image';
    el.append(img);
  } else {
    el.textContent = nomeVisivel(nome).slice(0, 1).toUpperCase();
  }
}

function atualizarAvatares() {
  const usuario = usuarioLogado();
  document.querySelectorAll('.avatar-do-usuario').forEach(el => preencherAvatar(el, iconePerfilAtual(), usuario ? usuario.nickname : '?'));
}

const galeriaPerfil = document.createElement('div');
galeriaPerfil.className = 'modal-fundo';
galeriaPerfil.id = 'modal-icones';
galeriaPerfil.onclick = e => { if (e.target === galeriaPerfil) fecharModalInterface('modal-icones'); };
galeriaPerfil.innerHTML = `<div class="modal avatar-modal" role="dialog" aria-modal="true" aria-labelledby="icones-titulo" tabindex="-1">
  <div class="avatar-modal-heading"><h2 id="icones-titulo">Escolha seu ícone</h2><p>É assim que as outras pessoas vão ver você nos posts e comentários.</p></div>
  <button class="modal-close" onclick="fecharModalInterface('modal-icones')" aria-label="Fechar">×</button>
  <div class="avatar-selection-preview"><span id="icone-previa" class="avatar-preview-image"></span><span><strong id="icone-nome">Minha inicial</strong><small>Prévia</small></span></div>
  <div class="avatar-gallery" aria-label="Galeria de ícones de perfil">${ICONES_PERFIL.map(i => `<button class="avatar-option" data-icone="${i.id}" aria-label="Ícone ${escaparHTML(i.nome)}" aria-pressed="false" onclick="selecionarIconePerfil(${i.id})"><img src="${i.src}" alt="" loading="lazy"><span>${escaparHTML(i.nome)}</span><span class="avatar-check" aria-hidden="true">✓</span></button>`).join('')}</div>
  <div class="avatar-modal-footer"><button class="text-button" onclick="selecionarIconePerfil(0)">Usar minha inicial</button><div><button class="secondary-btn" onclick="fecharModalInterface('modal-icones')">Cancelar</button><button class="primary-btn" id="confirmar-icone" onclick="confirmarIconePerfil()">Usar este ícone</button></div></div>
</div>`;
document.body.append(galeriaPerfil);

function selecionarIconePerfil(id) {
  if (id !== 0 && !iconePorId(id)) return;
  iconePerfilPendente = id;
  const icone = iconePorId(id);
  document.querySelectorAll('.avatar-option').forEach(b => {
    const ativa = Number(b.dataset.icone) === id;
    b.classList.toggle('selected', ativa);
    b.setAttribute('aria-pressed', String(ativa));
  });
  preencherAvatar(document.getElementById('icone-previa'), icone, usuarioLogado() ? usuarioLogado().nickname : '?');
  document.getElementById('icone-nome').textContent = icone ? icone.nome : 'Minha inicial';
}

function abrirGaleriaIcons() {
  if (!exigirLogin('trocar seu ícone')) return;
  selecionarIconePerfil(idIconePerfil());
  abrirModalInterface('modal-icones');
}

async function confirmarIconePerfil() {
  const botao = document.getElementById('confirmar-icone');
  botao.disabled = true;
  try {
    await api('/api/eu', { method: 'PUT', body: JSON.stringify({ avatar: iconePerfilPendente }) });
    const usuario = usuarioLogado();
    usuario.avatar = iconePerfilPendente;
    localStorage.setItem('usuarioLogado', JSON.stringify(usuario));
    atualizarAvatares();
    fecharModalInterface('modal-icones');
    mostrarToast('Ícone atualizado.');
    if (document.getElementById('aba-perfil').classList.contains('active')) atualizarPerfil();
  } catch (erro) {
    mostrarToast(erro.message === 'Failed to fetch' ? 'Servidor desligado. Rode "node server.js".' : erro.message);
  } finally {
    botao.disabled = false;
  }
}

atualizarAvatares();
