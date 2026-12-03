/* The familiar community interface. API and threaded comments remain in forum.js. */
const interfaceOriginal = {
  mudarAba: window.mudarAba, mostrarPosts: window.mostrarPosts,
  abrirPost: window.abrirPost, abrirFormPost: window.abrirFormPost,
  fecharFormPost: window.fecharFormPost, htmlDoPost: window.htmlDoPost
};
const gruposComunidades = {
  Games:['Jogos de Terror','Sonic','Analog Horror','Jogos Diversos','Jogos Indie','Minecraft','Roblox'],
  Cultura:['Música','Desenhos','Cultura Pop','Cultura Geek','Artes','Idiomas e Cultura','Colecionáveis','Minions','K-pop','Doramas'],
  Ciência:['Dinossauros','Biologia Marinha','Tecnologia e Mecânica','Humanas e Registros Históricos','Números & Matemática','Astronomia'],
  'Vida real':['Busologia','Culinária','Carros','Lojas & Supermercados','Animais','Futebol','Aviação']
};
const comunidades = [...document.querySelectorAll('#aba-home .card-link')].map(card=>{
  const nome=card.querySelector('h3').textContent.trim();
  const categoria=Object.keys(gruposComunidades).find(g=>gruposComunidades[g].includes(nome))||'Cultura';
  card.dataset.nome=nome;card.dataset.categoria=categoria;
  const categoriaEl=document.createElement('span');categoriaEl.className='community-category';categoriaEl.textContent=categoria;
  card.querySelector('.card-content').prepend(categoriaEl);
  return {nome,categoria,card,imagem:card.querySelector('img').getAttribute('src'),descricao:card.querySelector('p').textContent};
});
let filtroCategoria='Todas';
let toastTimer;
const focosModais=new Map();
function lerPreferencia(chave,padrao){
  try{const valor=JSON.parse(localStorage.getItem('pinguinismo:'+chave));if(valor===null)return padrao;return Array.isArray(padrao)?(Array.isArray(valor)?valor:padrao):(typeof valor===typeof padrao?valor:padrao);}catch{return padrao;}
}
function salvarPreferencia(chave,valor){try{localStorage.setItem('pinguinismo:'+chave,JSON.stringify(valor));return true;}catch{mostrarToast('Não foi possível salvar neste navegador.');return false;}}
function normalizarBusca(texto){return String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');}
function mostrarToast(texto){const el=document.getElementById('toast');el.textContent=texto;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3500);}
function comunidadePorNome(nome){return comunidades.find(c=>c.nome===nome);}
function scrollSemMovimento(){return document.documentElement.classList.contains('leitura-sem-movimento')||window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
window.mudarAba=function(id){
  const aba=document.getElementById(id);if(!aba)return;
  interfaceOriginal.mudarAba(id);
  const titulos={'aba-home':'Início','aba-explorar':'Explorar','aba-batepapo':'Conversas','aba-perfil':'Perfil','aba-jogos':'Joguinhos tranquilos'};
  document.title=(titulos[id]||forumAtual||'Discussão')+' — Pinguinismo';
  document.querySelectorAll('.btn-aba').forEach(b=>{
    const ativo=b.dataset.aba===id||((id==='aba-forum'||id==='aba-post')&&b.dataset.aba==='aba-home');
    b.classList.toggle('active',ativo);if(ativo)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  });
  if(id==='aba-perfil')atualizarPerfil();
  document.dispatchEvent(new CustomEvent('pinguinismo:aba',{detail:id}));
};
function irParaComunidades(){
  if(!document.getElementById('aba-home').classList.contains('active'))mudarAba('aba-home');
  document.getElementById('catalogo-comunidades').scrollIntoView({block:'start',behavior:scrollSemMovimento()?'instant':'smooth'});
}
function categoriaComunidades(nome,botao){
  filtroCategoria=nome;
  document.querySelectorAll('.community-filters button').forEach(b=>{b.classList.toggle('active',b===botao);b.setAttribute('aria-pressed',String(b===botao));});
  filtrarComunidades();
}
function filtrarComunidades(){
  const termo=normalizarBusca(document.getElementById('busca-comunidades').value);let total=0;
  comunidades.forEach(c=>{const mostra=(filtroCategoria==='Todas'||c.categoria===filtroCategoria)&&normalizarBusca(c.nome+' '+c.descricao).includes(termo);c.card.hidden=!mostra;if(mostra)total++;});
  document.getElementById('contagem-comunidades').textContent=total===30?'Mostrando todas as 30 comunidades':total+' '+(total===1?'comunidade encontrada':'comunidades encontradas');
  document.getElementById('comunidades-vazio').hidden=total!==0;
}
function limparFiltroComunidades(){document.getElementById('busca-comunidades').value='';categoriaComunidades('Todas',document.querySelector('[data-categoria="Todas"]'));}
window.nomeComunidade=nome=>nome;
window.abrirForumPorNome=function(nome){const c=comunidadePorNome(nome);if(c)return abrirForum(c.card);};
window.abrirForum=async function(card){
  const c=comunidades.find(c=>c.card===card);if(!c)return;
  forumAtual=c.nome;document.getElementById('post-pagina').classList.remove('is-example');
  document.getElementById('forum-banner').style.setProperty('--banner-img','url("'+c.imagem+'")');
  document.getElementById('forum-icone').src=c.imagem;
  document.getElementById('forum-titulo').textContent=c.nome;
  document.getElementById('forum-descricao').textContent=c.descricao;
  document.getElementById('forum-status').textContent='Carregando publicações…';
  document.getElementById('forum-posts').innerHTML='';atualizarBotaoComunidade();mudarAba('aba-forum');
  await mostrarPosts(c.nome);
};
window.mostrarPosts=async function(nome){
  await interfaceOriginal.mostrarPosts(nome);if(nome!==forumAtual)return;
  document.getElementById('forum-status').textContent=Object.keys(postsCarregados).length?'Publicações da comunidade':'Prévia · publicações de exemplo';
  if(typeof atualizarAvatares==='function')atualizarAvatares();
};
window.htmlDoPost=function(post){
  if(post.id)return interfaceOriginal.htmlDoPost(post);
  const indice=(postsPorForum[forumAtual]||[]).indexOf(post);
  return htmlExemplo(forumAtual,indice);
};
function htmlExemplo(nome,indice){
  const p=postsPorForum[nome]?.[indice];if(!p)return '';
  const chave=nome+':'+indice;const salvo=lerPreferencia('salvos',[]).includes(chave);
  return `<article class="post-card"><div class="post-header"><span>@${escaparHTML(p.autor)}</span> · ${escaparHTML(p.tempo)} <span class="example-badge">Exemplo</span></div><button class="post-title-link" data-nome="${escaparHTML(nome)}" data-indice="${indice}" onclick="abrirExemplo(this.dataset.nome,Number(this.dataset.indice))"><h2 class="post-title">${escaparHTML(p.titulo)}</h2></button><p class="post-content">${escaparHTML(p.texto)}</p><div class="post-footer"><span>↑ ${p.votos} votos</span><button class="acao-post" data-nome="${escaparHTML(nome)}" data-indice="${indice}" onclick="abrirExemplo(this.dataset.nome,Number(this.dataset.indice))">${p.comentarios} comentários de exemplo</button><button class="acao-post save-example ${salvo?'salvo':''}" data-chave="${escaparHTML(chave)}" onclick="alternarSalvo(this.dataset.chave)" aria-pressed="${salvo}">${salvo?'✓ Salvo':'Salvar'}</button></div></article>`;
}
function abrirExemplo(nome,indice){
  const p=postsPorForum[nome]?.[indice];if(!p)return;
  forumAtual=nome;postAtual={...p,exemplo:true,indice};
  document.getElementById('post-pagina').classList.add('is-example');
  document.getElementById('post-voltar-nome').textContent='Voltar para '+nome;
  document.getElementById('post-detalhe').innerHTML=`<article class="post-card post-aberto"><div class="post-header">${escaparHTML(nome)} · @${escaparHTML(p.autor)} · Publicação de exemplo</div><h1>${escaparHTML(p.titulo)}</h1><p class="post-content">${escaparHTML(p.texto)}</p><div class="post-footer"><span>↑ ${p.votos} votos ilustrativos</span><button class="acao-post" onclick="compartilhar(event)">Compartilhar</button></div></article>`;
  document.getElementById('lista-comentarios').innerHTML=`<div class="example-notice"><strong>Uma amostra desta comunidade.</strong><p>Este tópico é ilustrativo. Entre na comunidade para ver publicações reais ou começar a sua.</p><button class="primary-btn" data-nome="${escaparHTML(nome)}" onclick="abrirForumPorNome(this.dataset.nome)">Abrir comunidade</button></div>`;
  mudarAba('aba-post');
}
window.abrirPost=async function(id){document.getElementById('post-pagina').classList.remove('is-example');await interfaceOriginal.abrirPost(id);};
window.voltarParaForum=()=>abrirForumPorNome(forumAtual);
function guardarComunidade(){
  let salvas=lerPreferencia('colonias',[]);const tirar=salvas.includes(forumAtual);
  salvas=tirar?salvas.filter(n=>n!==forumAtual):[...salvas,forumAtual];
  if(salvarPreferencia('colonias',salvas)){atualizarBotaoComunidade();mostrarToast(tirar?'Comunidade removida dos favoritos.':'Comunidade guardada neste navegador.');}
}
function atualizarBotaoComunidade(){const b=document.getElementById('guardar-comunidade');const ativa=lerPreferencia('colonias',[]).includes(forumAtual);b.textContent=ativa?'✓ Comunidade guardada':'Guardar comunidade';b.setAttribute('aria-pressed',String(ativa));}
function alternarSalvo(chave){let lista=lerPreferencia('salvos',[]);const remover=lista.includes(chave);lista=remover?lista.filter(x=>x!==chave):[...lista,chave];if(!salvarPreferencia('salvos',lista))return;document.querySelectorAll('.save-example').forEach(b=>{if(b.dataset.chave===chave){b.textContent=remover?'Salvar':'✓ Salvo';b.classList.toggle('salvo',!remover);b.setAttribute('aria-pressed',String(!remover));}});mostrarToast(remover?'Publicação removida dos salvos.':'Publicação salva neste navegador.');renderizarSalvos();}
function abrirModalInterface(id){
  const el=document.getElementById(id);if(!el)return;focosModais.set(id,document.activeElement);
  el.classList.add('aberto');document.body.style.overflow='hidden';
  const alvo=el.querySelector('.modal');alvo?.focus();
}
function fecharModalInterface(id){const el=document.getElementById(id);if(!el)return;el.classList.remove('aberto');if(!document.querySelector('.modal-fundo.aberto'))document.body.style.overflow='';const foco=focosModais.get(id);if(foco?.isConnected)foco.focus();}
window.abrirFormPost=function(){focosModais.set('modal-post',document.activeElement);interfaceOriginal.abrirFormPost();if(document.getElementById('modal-post').classList.contains('aberto'))document.body.style.overflow='hidden';};
window.fecharFormPost=function(){interfaceOriginal.fecharFormPost();document.body.style.overflow='';focosModais.get('modal-post')?.focus();};
const modalBio=document.createElement('div');modalBio.className='modal-fundo';modalBio.id='modal-bio';
modalBio.onclick=e=>{if(e.target===modalBio)fecharModalInterface('modal-bio');};
modalBio.innerHTML='<div class="modal" role="dialog" aria-modal="true" aria-labelledby="bio-title" tabindex="-1"><h2 id="bio-title">Editar perfil</h2><button class="modal-close" aria-label="Fechar" onclick="fecharModalInterface(\'modal-bio\')">×</button><label class="field-label" for="editar-bio">Sua bio</label><textarea id="editar-bio" maxlength="280" rows="4"></textarea><div class="modal-botoes"><button class="secondary-btn" onclick="fecharModalInterface(\'modal-bio\')">Cancelar</button><button class="primary-btn" onclick="salvarBio()">Salvar alterações</button></div></div>';
document.body.append(modalBio);
function chaveBio(){return 'bio:'+(usuarioLogado()?.nickname||'previa');}
window.editarPerfil=function(){document.getElementById('editar-bio').value=document.getElementById('perfil-bio').textContent;abrirModalInterface('modal-bio');document.getElementById('editar-bio').focus();};
function salvarBio(){const texto=document.getElementById('editar-bio').value.trim();if(!salvarPreferencia(chaveBio(),texto))return;atualizarPerfil();fecharModalInterface('modal-bio');mostrarToast('Bio atualizada neste navegador.');}
function atualizarPerfil(){
  const u=usuarioLogado();document.getElementById('perfil-nome').textContent=u?.nickname||'Penguin';
  document.getElementById('perfil-arroba').textContent='@'+(u?.nickname||'penguin');
  document.getElementById('perfil-bio').textContent=lerPreferencia(chaveBio(),'Gosto de jogos, música e de descobrir coisas novas.');
  const auth=document.getElementById('perfil-auth');auth.textContent=u?'Sair':'Entrar';auth.onclick=u?sair:()=>{window.location.href='login.html';};
  document.getElementById('perfil-status').textContent=(u?'Seu perfil':'Perfil de demonstração')+' · publicações abaixo são exemplos';
  if(typeof atualizarAvatares==='function')atualizarAvatares();renderizarSalvos();
}
function renderizarSalvos(){
  const el=document.getElementById('perfil-salvos');if(!el)return;
  const lista=lerPreferencia('salvos',[]);const blocos=[];
  Object.entries(postsPorForum).forEach(([nome,posts])=>posts.forEach((p,i)=>{if(lista.includes(nome+':'+i))blocos.push(htmlExemplo(nome,i));}));
  el.innerHTML=blocos.length?blocos.join(''):'<div class="empty-state">As publicações que você salvar aparecem aqui.</div>';
}
// Keep the former saved discussions accessible without replacing profile publications.
const abasPerfil=document.querySelector('#aba-perfil .abas-internas');
const botaoSalvos=document.createElement('button');botaoSalvos.textContent='Salvos';botaoSalvos.onclick=()=>{trocarPainel('perfil','painel-salvos',botaoSalvos);renderizarSalvos();};abasPerfil.append(botaoSalvos);
const painelSalvos=document.createElement('div');painelSalvos.className='painel';painelSalvos.id='painel-salvos';painelSalvos.innerHTML='<div id="perfil-salvos"></div>';document.querySelector('.perfil-pagina').append(painelSalvos);
window.compartilhar=async function(evento){
  evento?.stopPropagation();const url=new URL(location.href);
  if(document.getElementById('aba-perfil').classList.contains('active'))url.hash='perfil';
  else{const p=new URLSearchParams({comunidade:forumAtual});if(postAtual?.exemplo)p.set('topico',postAtual.indice);else if(postAtual?.id)p.set('post',postAtual.id);url.hash=p.toString();}
  try{await navigator.clipboard.writeText(url.href);mostrarToast('Link copiado.');}catch{history.replaceState(null,'',url);mostrarToast('Copie o endereço desta página para compartilhar.');}
};
// Give the original example cards a complete reading flow.
const atalhosExemplos=[['Jogos de Terror',0],['Música',0],['Dinossauros',0],['Cultura Pop',1],['Animais',0],['Números & Matemática',0]];
document.querySelectorAll('.exp-post').forEach((card,i)=>{const alvo=atalhosExemplos[i];card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label','Abrir exemplo: '+card.querySelector('h3').textContent);card.onclick=()=>abrirExemplo(...alvo);card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();abrirExemplo(...alvo);}};});
document.querySelectorAll('.trend,.comunidade-item').forEach(el=>{el.tabIndex=0;el.setAttribute('role','button');el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}};});
document.querySelectorAll('#aba-perfil .acoes button').forEach(b=>{if(b.textContent.includes('↗')){b.setAttribute('aria-label','Compartilhar');b.onclick=compartilhar;}else if(!b.hasAttribute('onclick'))b.onclick=()=>mostrarToast('Os comentários desta publicação são ilustrativos.');});
document.querySelectorAll('.busca input').forEach(el=>{if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label',el.placeholder);});
document.addEventListener('keydown',e=>{
  const modal=[...document.querySelectorAll('.modal-fundo.aberto')].at(-1);if(!modal)return;
  if(e.key==='Escape'){e.preventDefault();modal.id==='modal-post'?fecharFormPost():fecharModalInterface(modal.id);return;}
  if(e.key==='Tab'){
    const campos=[...modal.querySelectorAll('button,input,textarea,select,a[href]')].filter(el=>!el.disabled&&el.getClientRects().length);
    if(!campos.length)return;const primeiro=campos[0],ultimo=campos.at(-1);
    if(e.shiftKey&&(document.activeElement===primeiro||document.activeElement===modal.querySelector('.modal'))){e.preventDefault();ultimo.focus();}
    else if(!e.shiftKey&&document.activeElement===ultimo){e.preventDefault();primeiro.focus();}
  }
});
filtrarComunidades();atualizarPerfil();
const paramsIniciais=new URLSearchParams(location.hash.slice(1));const nomeInicial=paramsIniciais.get('comunidade')||paramsIniciais.get('colonia');
if(comunidadePorNome(nomeInicial)){if(paramsIniciais.has('topico'))abrirExemplo(nomeInicial,Number(paramsIniciais.get('topico')));else abrirForumPorNome(nomeInicial).then(()=>{if(paramsIniciais.has('post'))abrirPost(Number(paramsIniciais.get('post')));});}
else if(location.hash==='#perfil')mudarAba('aba-perfil');
